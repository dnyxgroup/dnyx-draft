import { z } from 'zod';
import { NextResponse } from 'next/server';
import { snapshots } from '@/lib/share-store';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const snapshot = snapshots.get(id);

  if (!snapshot) {
    return NextResponse.json({ error: 'Snapshot not found' }, { status: 404 });
  }

  if (snapshot.expiresAt < Date.now()) {
    snapshots.delete(id);
    return NextResponse.json({ error: 'Snapshot has expired' }, { status: 410 });
  }

  return NextResponse.json({
    id: snapshot.id,
    canEdit: snapshot.canEdit ?? false,
    version: snapshot.version ?? 0,
    title: snapshot.title,
    content: snapshot.content,
    createdAt: snapshot.createdAt,
    expiresAt: snapshot.expiresAt,
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const input = z
    .object({ version: z.number().int().nonnegative(), content: z.string().min(1).max(8000000) })
    .safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: 'Invalid snapshot' }, { status: 400 });
  const snapshot = snapshots.get(id);
  if (!snapshot || snapshot.expiresAt <= Date.now())
    return NextResponse.json({ error: 'Snapshot unavailable' }, { status: 410 });
  if (!snapshot.canEdit) return NextResponse.json({ error: 'Read only' }, { status: 403 });
  if (snapshot.version !== input.data.version)
    return NextResponse.json({ error: 'Newer changes exist' }, { status: 409 });
  snapshot.content = input.data.content;
  snapshot.version++;
  return NextResponse.json({ version: snapshot.version });
}
