import type { DocumentItem } from '../db/schema';

type Link = NonNullable<DocumentItem['linkedFile']>;
async function fingerprint(file: File) {
  const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return Array.from(new Uint8Array(hash)).join('-');
}
export async function saveOriginal(link: Link, content: string): Promise<Link> {
  const { handle } = link;
  const writable = handle as FileSystemFileHandle & {
    requestPermission?: (opts: { mode: 'readwrite' }) => Promise<PermissionState>;
  };
  if (
    writable.requestPermission &&
    (await writable.requestPermission({ mode: 'readwrite' })) !== 'granted'
  )
    throw Error('Write access denied. Draft retained.');
  if (new Blob([content]).size > 20 * 1024 * 1024)
    throw Error('Draft exceeds the linked file limit of 20 MB.');
  const file = await handle.getFile();
  if (file.size > 20 * 1024 * 1024 || (await fingerprint(file)) !== link.fingerprint)
    throw Error(
      'Original changed outside Draft. Reopen the folder to compare copies. Your draft was kept.',
    );
  const stream = await handle.createWritable();
  try {
    if ((await fingerprint(await handle.getFile())) !== link.fingerprint)
      throw Error('The file changed during save.');
    await stream.write(content);
    await stream.close();
  } catch (error) {
    await stream.abort().catch(() => {});
    throw error;
  }
  return { handle, fingerprint: await fingerprint(new File([content], handle.name)) };
}
export async function openLocalDirectory() {
  if (!('showDirectoryPicker' in window))
    throw Error('Use a browser with local folder access such as Chrome or Edge.');
  const root = await (
    window as Window & { showDirectoryPicker: () => Promise<FileSystemDirectoryHandle> }
  ).showDirectoryPicker();
  const files: { title: string; content: string; link: Link; parents: string[] }[] = [];
  let size = 0,
    entries = 0;
  async function walk(dir: FileSystemDirectoryHandle, parents: string[]) {
    if (parents.length > 32) throw Error('Folder is too deep.');
    for await (const entry of dir.values()) {
      if (++entries > 10000) throw Error('Too many folder entries.');
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      if (entry.kind === 'directory') {
        await walk(entry, [...parents, entry.name]);
        continue;
      }
      if (!/\.(md|markdown|txt)$/i.test(entry.name)) continue;
      const file = await entry.getFile();
      size += file.size;
      if (size > 100 * 1024 * 1024 || file.size > 20 * 1024 * 1024 || files.length >= 2000)
        throw Error('Choose a smaller folder (100 MB total, 20 MB per file, 2,000 files).');
      files.push({
        parents,
        title: file.name,
        content: new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()),
        link: { handle: entry, fingerprint: await fingerprint(file) },
      });
    }
  }
  await walk(root, []);
  return { folderName: root.name, files };
}
