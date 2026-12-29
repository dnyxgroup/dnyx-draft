'use client';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { outline, formatOutline } from '@/lib/outline';

export function OutlinePanel({ content }: { content: string }) {
  const [depth, setDepth] = useState(6),
    [style, setStyle] = useState('bullets'),
    [normalize, setNormalize] = useState(true),
    [wrap, setWrap] = useState(false);
  const [closed, setClosed] = useState<string[]>([]);
  const items = useMemo(() => outline(content).filter((x) => x.level <= depth), [content, depth]);
  if (!content) return <p className="p-3 text-sm">No document selected</p>;
  let hidden = 7;
  return (
    <section aria-label="Document outline" className="flex min-h-0 flex-col gap-2 p-3 text-xs">
      <div className="flex items-center justify-between">
        <strong>Outline · {items.length}</strong>
        <button
          type="button"
          onClick={() => setClosed(closed.length ? [] : items.map((x) => x.id))}
        >
          {closed.length ? 'Expand all' : 'Collapse all'}
        </button>
      </div>
      <div className="overflow-y-auto min-h-16">
        {!items.length && 'No headings at this depth.'}
        {items.map((item, i) => {
          if (item.level > hidden) return null;
          const collapsed = closed.includes(item.id);
          hidden = collapsed ? item.level : 7;
          return (
            <div
              key={item.line}
              className="flex items-center hover:bg-muted"
              style={{ paddingLeft: (item.level - 1) * 10 }}
            >
              {items[i + 1]?.level > item.level && (
                <button
                  type="button"
                  className="w-5"
                  aria-label={'Toggle ' + item.text}
                  aria-expanded={!collapsed}
                  onClick={() =>
                    setClosed(
                      collapsed ? closed.filter((x) => x !== item.id) : [...closed, item.id],
                    )
                  }
                >
                  {collapsed ? '▸' : '▾'}
                </button>
              )}
              <button
                type="button"
                className="truncate text-left flex-1 py-1.5"
                title={item.text}
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('draft-heading', { detail: item.line }));
                  document.getElementById('draft-' + item.id)?.scrollIntoView({ block: 'start' });
                }}
              >
                {item.text}
              </button>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2 border-t pt-2">
        <select
          className="bg-background"
          aria-label="Heading depth"
          value={depth}
          onChange={(e) => setDepth(Number(e.target.value))}
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option value={n} key={n}>
              Through H{n}
            </option>
          ))}
        </select>
        <select
          className="bg-background"
          aria-label="List style"
          value={style}
          onChange={(e) => setStyle(e.target.value)}
        >
          <option value="bullets">Bullets</option>
          <option value="numbers">Numbered</option>
          <option value="plain">Plain text</option>
        </select>
        <label>
          <input
            type="checkbox"
            checked={normalize}
            onChange={(e) => setNormalize(e.target.checked)}
          />{' '}
          Normalize levels
        </label>
        <label>
          <input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} />{' '}
          Collapsible
        </label>
      </div>
      <button
        disabled={!items.length}
        type="button"
        className="rounded bg-primary text-primary-foreground py-2"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(formatOutline(items, style, normalize, wrap));
            toast.success('Contents copied');
          } catch {
            toast.error('Clipboard unavailable');
          }
        }}
      >
        Copy contents
      </button>
    </section>
  );
}
export function TableOfContents({ content }: { content: string }) {
  return (
    <details className="absolute top-3 right-14 z-10 rounded-lg border bg-background shadow-sm text-xs print:hidden">
      <summary className="p-2 cursor-pointer">Outline</summary>
      <div className="w-72 max-w-[65vw] resize-x overflow-auto max-h-[65vh]">
        <OutlinePanel content={content} />
      </div>
    </details>
  );
}
