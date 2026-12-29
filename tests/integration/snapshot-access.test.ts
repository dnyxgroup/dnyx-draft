import { expect, it } from 'vitest';
import { PATCH } from '@/app/api/share/[id]/route';
import { POST } from '@/app/api/share/route';

it('checks edit permission and rejects stale updates', async () => {
  for (const canEdit of [false, true]) {
    const { id } = await (
      await POST(
        new Request('http://localhost/api/share', {
          method: 'POST',
          body: JSON.stringify({ content: 'test', title: 'Note', canEdit }),
        }),
      )
    ).json();
    const save = () =>
      PATCH(
        new Request('http://localhost/api/share/' + id, {
          method: 'PATCH',
          body: JSON.stringify({ content: 'edited', version: 0 }),
        }),
        { params: Promise.resolve({ id }) },
      );
    expect((await save()).status).toBe(canEdit ? 200 : 403);
    if (canEdit) expect((await save()).status).toBe(409);
  }
});
