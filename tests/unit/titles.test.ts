import { expect, it } from 'vitest';
import { suggestTitle } from '@/lib/store/document-title';

it('skips placeholders and disambiguates headings', () => {
  expect(suggestTitle('# Untitled\nStart typing...', [])).toBeUndefined();
  expect(suggestTitle('Intro\n## Notes', ['notes.md'])).toBe('Notes (2).md');
});
