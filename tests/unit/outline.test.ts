import { it, expect } from 'vitest';
import { outline, formatOutline } from '@/lib/outline';
it('ignores code, resolves duplicate unicode anchors and normalizes skipped levels', () => {
  const items = outline('# ??\n~~~\n# code\n~~~\n#### ??');
  expect(items.map((x) => x.id)).toEqual(['??', '??-1']);
  expect(formatOutline(items, 'numbers')).toContain('\n   1. [??](#??-1)');
});
