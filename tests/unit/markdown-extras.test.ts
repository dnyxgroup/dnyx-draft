import { expect, it } from 'vitest';
import { markdownExtras } from '@/lib/markdown-extras';

it('only transforms prose and keeps source blocks intact', () => {
  const code = { type: 'code' as const, value: 'a^b^c == x' };
  const tree = {
    type: 'root' as const,
    children: [
      code,
      {
        type: 'paragraph' as const,
        children: [{ type: 'text' as const, value: 'Use ^2^ and [[Notes]] or [[Notes|My Notes]]' }],
      },
    ],
  };
  markdownExtras()(tree);
  expect(code.value).toBe('a^b^c == x');
  expect(JSON.stringify(tree)).toContain('#wikilink:Notes');
  expect(JSON.stringify(tree)).toContain('"value":"My Notes"');
  expect(JSON.stringify(tree)).toContain('"hName":"sup"');
});
