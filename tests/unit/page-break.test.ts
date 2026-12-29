import { expect, it } from 'vitest';
import { nextBreak } from '@/lib/export/pdf';

it('prefers row boundaries, progresses through oversized blocks and stops at the final pixel', () => {
  expect(nextBreak(0, 100, 240, [60, 92, 101])).toBe(92);
  expect(nextBreak(92, 100, 240, [101])).toBe(192);
  expect(nextBreak(192, 100, 240, [230])).toBe(240);
});
