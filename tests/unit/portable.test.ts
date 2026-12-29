import { expect, it, vi } from 'vitest';
import { packDocument, unpackDocument } from '@/lib/crypto/portable';
import { db } from '@/lib/db';

vi.mock('@/lib/db', () => ({
  db: {
    blobs: {
      get: async () => ({
        name: 'a.png',
        mimeType: 'image/png',
        data: new Uint8Array([1, 2, 3]).buffer,
      }),
      bulkAdd: vi.fn(),
    },
  },
}));
it('round trips attachments without using IDs from the old workspace', async () => {
  const body = await packDocument({
    id: 'a',
    title: 'photo',
    content: '![a](dnyx-blob:old)',
    blobId: 'old',
    createdAt: 0,
    updatedAt: 0,
  });
  const unlocked = await unpackDocument(body);
  expect(unlocked.blobId).not.toBe('old');
  expect(unlocked.content).toBe('![a](dnyx-blob:' + unlocked.blobId + ')');
  expect(db?.blobs.bulkAdd).toHaveBeenCalledOnce();
});
