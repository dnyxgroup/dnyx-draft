'use client';
import { nanoid } from 'nanoid';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

type Snapshot = { title: string; content: string; version: number; accessMode: 'view' | 'edit' };
export default function Guest() {
  const { id } = useParams<{ id: string }>();
  const client = useRef(nanoid());
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [draft, setDraft] = useState<{ content: string; version: number }>();
  const [status, setStatus] = useState('Connecting…');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch('/api/live-room?id=' + encodeURIComponent(id) + '&name=Guest', {
          headers: { 'x-room-client': client.current },
          cache: 'no-store',
        });
        if (!active) return;
        if (!res.ok) {
          setStatus('Room closed or unavailable');
          return;
        }
        const data: Snapshot = await res.json();
        if (active) {
          setSnapshot((prev) => (prev && prev.version > data.version ? prev : data));
          setStatus(data.accessMode === 'view' ? 'View only' : 'Can edit');
        }
      } catch {
        if (active) setStatus('Reconnecting…');
      }
    };
    void poll();
    const timer = setInterval(poll, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id]);
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">{snapshot?.title ?? 'Live Share'}</h1>
      <p role="status">{status}</p>
      {snapshot && (
        <textarea
          aria-label="Shared Markdown"
          className="flex-1 rounded border bg-transparent p-4 font-mono"
          readOnly={snapshot.accessMode === 'view' || saving}
          value={draft?.content ?? snapshot.content}
          onChange={(e) =>
            setDraft({ content: e.target.value, version: draft?.version ?? snapshot.version })
          }
        />
      )}
      {draft &&
        snapshot &&
        (draft.version !== snapshot.version ? (
          <>
            <p>The shared document changed. Copy your edits before loading the latest version.</p>
            <Button onClick={() => setDraft(undefined)}>Discard edits and reload</Button>
          </>
        ) : (
          <Button
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                const r = await fetch('/api/live-room', {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...draft, clientId: client.current, roomId: id }),
                });
                if (!r.ok) throw Error();
                setSnapshot({ ...snapshot, content: draft.content, version: draft.version + 1 });
                setDraft(undefined);
              } catch {
                setStatus('Save failed. Local edits kept.');
              } finally {
                setSaving(false);
              }
            }}
          >
            Publish edits
          </Button>
        ))}
    </main>
  );
}
