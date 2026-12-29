import { expect, it } from 'vitest';
import { formatOutline, outline } from '@/lib/outline';

it('ignores code, resolves duplicate unicode anchors and normalizes skipped levels', () => {
  const items = outline('# 東京\n~~~\n# code\n~~~\n#### 東京');
  expect(items.map((x) => x.id)).toEqual(['東京', '東京-1']);
  expect(formatOutline(items, 'numbers')).toContain('\n   1. [東京](#東京-1)');
});
