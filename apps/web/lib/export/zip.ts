import type JSZip from 'jszip';
import { z } from 'zod';
import { db } from '../db';
import type { BlobItem, DocumentItem, FolderItem } from '../db/schema';

const reference = /dnyx-blob:([\w-]+)/g;
const id = z.string().min(1).max(200);
const folder = z.object({ id, name: z.string(), parentId: id.nullish(), createdAt: z.number() });
const doc = z.object({
  id,
  title: z.string(),
  content: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  folderId: id.nullish(),
  isFavorite: z.boolean().optional(),
  isSecret: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  blobId: id.optional(),
  fileType: z
    .enum([
      'markdown',
      'csv',
      'json',
      'code',
      'yaml',
      'image',
      'pdf',
      'notebook',
      'xlsx',
      'xml',
      'config',
      'archive',
    ])
    .optional(),
  sourceFormat: z.enum(['docx', 'html', 'pdf']).optional(),
  searchableText: z.string().optional(),
});
const manifest = z.object({
  version: z.literal(1),
  folders: z.array(folder),
  documents: z.array(doc),
  assets: z.array(
    z.object({
      id,
      name: z.string(),
      mimeType: z.string(),
      createdAt: z.number(),
      path: z.string(),
    }),
  ),
});

function paths(folders: FolderItem[]) {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const names = new Set(['assets', 'dnyx-backup.json']);
  function unique(parent: string, name: string) {
    const safe = name.replace(/[\\/:*?"<>|\p{Cc}]/gu, '_').replace(/[ .]+$/, '') || 'Untitled';
    let path = parent + safe;
    let n = 2;
    while (names.has(path.toLowerCase()))
      path = parent + safe.replace(/(\.[^.]+)?$/, ' (' + n++ + ')$1');
    names.add(path.toLowerCase());
    return path;
  }
  const cache = new Map<string, string>();
  function resolve(key?: string | null, depth = 0): string {
    if (!key) return '';
    if (depth > 100) throw Error('Invalid or excessively deep folder hierarchy.');
    const f = byId.get(key);
    if (!f) throw Error('Backup references a missing folder.');
    if (!cache.has(key)) cache.set(key, unique(resolve(f.parentId, depth + 1), f.name) + '/');
    return cache.get(key) as string;
  }
  for (const f of folders) resolve(f.id);
  return { resolve, unique };
}

export async function generateWorkspaceZip(
  documents: DocumentItem[],
  folders: FolderItem[],
  includeLocked = false,
) {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  const { resolve, unique } = paths(folders);
  for (const f of folders) zip.folder(resolve(f.id));
  const data = manifest.parse({
    version: 1,
    folders,
    documents: documents
      .filter((d) => !d.isTrash && (!d.isSecret || includeLocked))
      .map((d) =>
        d.isSecret ? { ...d, blobId: undefined, searchableText: undefined, tags: [] } : d,
      ),
    assets: [],
  });
  let total = 0;
  async function asset(key: string) {
    const existing = data.assets.find((a) => a.id === key);
    if (existing) return existing.path;
    const blob = await db?.blobs.get(key);
    if (!blob) throw Error('Missing attachment. Backup cancelled.');
    const { data: bytes, ...meta } = blob;
    const path = unique('assets/', blob.name);
    zip.file(path, bytes);
    total += bytes.byteLength;
    data.assets.push({ ...meta, path });
    return path;
  }
  for (const d of data.documents) {
    const parent = resolve(d.folderId);
    const markdown = !d.fileType || d.fileType === 'markdown';
    const filename = unique(
      parent,
      (d.blobId && !markdown ? (await db?.blobs.get(d.blobId))?.name || d.title : d.title) +
        (markdown && !/\.(md|markdown|txt)$/i.test(d.title) ? '.md' : ''),
    );
    if (d.blobId) {
      const path = await asset(d.blobId);
      if (!markdown) {
        const bytes = await zip.file(path)?.async('arraybuffer');
        if (!bytes) throw Error('Missing attachment');
        zip.file(filename, bytes);
        continue;
      }
    }
    let body = d.content;
    if (!d.isSecret)
      for (const key of new Set(Array.from(body.matchAll(reference), (m) => m[1]))) {
        const path = await asset(key);
        body = body.replace(reference, (match, k) =>
          k === key
            ? '../'.repeat(parent.split('/').length - 1) +
              path.split('/').map(encodeURIComponent).join('/')
            : match,
        );
      }
    zip.file(filename, body);
  }
  const json = JSON.stringify(data);
  if (total + new TextEncoder().encode(json).length > 128 * 1024 * 1024)
    throw Error('Backup exceeds 128 MB. Export smaller folders.');
  zip.file('dnyx-backup.json', json);
  return zip.generateAsync({ type: 'blob' });
}

export async function prepareRestore(bytes: ArrayBuffer) {
  if (bytes.byteLength > 300 * 1024 * 1024) throw Error('Archive too large.');
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(bytes);
  let remaining = 128 * 1024 * 1024;
  async function unpack(path: string) {
    const file = zip.file(path);
    if (!file) throw Error('Missing ' + path + '. Choose a Dnyx workspace backup.');
    const chunks: Uint8Array[] = [];
    await new Promise<void>((ok, fail) => {
      // JSZip 3 exposes internalStream at runtime but omits it from JSZipObject.
      const stream = (
        file as typeof file & {
          internalStream(type: 'uint8array'): JSZip.JSZipStreamHelper<Uint8Array>;
        }
      ).internalStream('uint8array');
      stream
        .on('data', (chunk) => {
          remaining -= chunk.length;
          if (remaining < 0) {
            stream.pause();
            fail(Error('Backup exceeds restore limit.'));
            return;
          }
          chunks.push(chunk);
        })
        .on('error', fail)
        .on('end', () => ok())
        .resume();
    });
    const result = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }
    return result.buffer;
  }
  const data = manifest.parse(
    JSON.parse(new TextDecoder().decode(await unpack('dnyx-backup.json'))),
  );
  const { resolve } = paths(data.folders);
  const root = {
    id: crypto.randomUUID(),
    name: 'Restored ' + new Date().toISOString(),
    createdAt: Date.now(),
  };
  function remap(items: { id: string }[]) {
    const ids = new Map(items.map((x) => [x.id, crypto.randomUUID()]));
    if (ids.size !== items.length) throw Error('Duplicate backup identifiers.');
    return (key: string) => {
      const value = ids.get(key);
      if (!value) throw Error('Incomplete backup.');
      return value;
    };
  }
  const folderId = remap(data.folders),
    blobId = remap(data.assets);
  const folders = [
    root,
    ...data.folders.map((f) => ({
      ...f,
      id: folderId(f.id),
      parentId: f.parentId ? folderId(f.parentId) : root.id,
    })),
  ];
  const documents = data.documents.map((d) => {
    resolve(d.folderId);
    return {
      ...d,
      id: crypto.randomUUID(),
      folderId: d.folderId ? folderId(d.folderId) : root.id,
      blobId: d.blobId ? blobId(d.blobId) : undefined,
      content: d.isSecret
        ? d.content
        : d.content.replace(reference, (_, k) => 'dnyx-blob:' + blobId(k)),
    };
  });
  const blobs: BlobItem[] = [];
  for (const { path, ...a } of data.assets) {
    if (!/^assets\/[^/]+$/.test(path)) throw Error('Invalid asset path');
    blobs.push({ ...a, id: blobId(a.id), data: await unpack(path) });
  }
  return {
    folders,
    documents,
    async save() {
      const database = db;
      if (!database) throw Error('Storage unavailable');
      await database.transaction(
        'rw',
        database.folders,
        database.documents,
        database.blobs,
        async () => {
          await database.folders.bulkAdd(folders);
          await database.documents.bulkAdd(documents);
          await database.blobs.bulkAdd(blobs);
        },
      );
    },
  };
}
