import { z } from 'zod';
import { db } from '../db';
import type { DocumentItem } from '../db/schema';
import { uint8ToBase64 } from './aes';

const inline = /dnyx-blob:([\w-]+)/g;
const payload = z.object({
  content: z.string(),
  blobId: z.string().optional(),
  assets: z.array(
    z.object({ id: z.string(), name: z.string(), mimeType: z.string(), encoded: z.string() }),
  ),
});
export async function packDocument(doc: DocumentItem) {
  const keys = new Set(Array.from(doc.content.matchAll(inline), (m) => m[1]));
  if (doc.blobId) keys.add(doc.blobId);
  const assets: z.infer<typeof payload>['assets'] = [];
  for (const id of keys) {
    const blob = await db?.blobs.get(id);
    if (!blob) throw Error('Cannot lock a document with missing attachments.');
    assets.push({
      id,
      name: blob.name,
      mimeType: blob.mimeType,
      encoded: uint8ToBase64(new Uint8Array(blob.data)),
    });
  }
  return JSON.stringify({ content: doc.content, blobId: doc.blobId, assets });
}
export async function unpackDocument(text: string) {
  const { content, blobId, assets } = payload.parse(JSON.parse(text));
  const mapping = new Map(assets.map((a) => [a.id, crypto.randomUUID()]));
  function lookup(id: string) {
    const replacement = mapping.get(id);
    if (!replacement) throw Error('Missing attachment.');
    return replacement;
  }
  const result = {
    content: content.replace(inline, (_, key) => 'dnyx-blob:' + lookup(key)),
    blobId: blobId ? lookup(blobId) : undefined,
  };
  if (assets.length) {
    if (!db) throw Error('Local storage unavailable.');
    await db.blobs.bulkAdd(
      assets.map((a) => ({
        id: lookup(a.id),
        name: a.name,
        mimeType: a.mimeType,
        createdAt: Date.now(),
        data: Uint8Array.from(atob(a.encoded), (c) => c.charCodeAt(0)).buffer,
      })),
    );
  }
  return result;
}
