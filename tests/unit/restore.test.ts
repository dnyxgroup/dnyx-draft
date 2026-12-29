import { expect, it } from 'vitest';
import { generateWorkspaceZip, prepareRestore } from '@/lib/export/zip';

it('restores duplicate names and empty directories with new IDs, excluding locked files and trash by default', async () => {
  const folders = ['A', 'B', 'Notes', 'Notes', 'Empty'].map((name, i) => ({
    name,
    id: String(i),
    createdAt: 0,
    parentId: i === 2 ? '0' : i === 3 ? '1' : null,
  }));
  const docs = ['2', '3', '3', '3', '3'].map((folderId, i) => ({
    folderId,
    id: 'd' + i,
    title: 'same.md',
    content: 'test' + i,
    isTrash: i === 3,
    isSecret: i === 4,
    createdAt: 0,
    updatedAt: 0,
  }));
  const blob = await generateWorkspaceZip(docs, folders);
  const bytes = await new Promise<ArrayBuffer>((ok, fail) => {
    const reader = new FileReader();
    reader.onload = () => ok(reader.result as ArrayBuffer);
    reader.onerror = fail;
    reader.readAsArrayBuffer(blob);
  });
  const backup = await prepareRestore(bytes);
  expect(backup.folders).toHaveLength(6);
  expect(backup.documents.map((d) => d.content)).toEqual(['test0', 'test1', 'test2']);
  expect(backup.documents[0].folderId).not.toBe(backup.documents[1].folderId);
  expect(backup.documents[0].id).not.toBe('d0');
});
