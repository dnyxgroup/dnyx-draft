import { expect, it, vi } from 'vitest';
import { saveOriginal } from '@/lib/fs/local-folder';

it('refuses to open a writer if the original changed', async () => {
  const createWritable = vi.fn();
  const handle = {
    getFile: async () => ({ size: 4, arrayBuffer: async () => new ArrayBuffer(4) }),
    createWritable,
  } as unknown as FileSystemFileHandle;
  await expect(saveOriginal({ handle, fingerprint: 'stale' }, 'draft')).rejects.toThrow(
    'changed outside',
  );
  expect(createWritable).not.toHaveBeenCalled();
});
