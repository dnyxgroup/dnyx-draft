import { expect, it, vi } from 'vitest';
import { parseGitHub, readGitHub } from '@/lib/import/github';

it('rejects non-GitHub origins before requesting a token', () => {
  for (const url of [
    'http://github.com/a/b',
    'https://example.org/github.com/a/b',
    'https://github.com.example.org/a/b',
    'https://github.com@example.org/a/b',
  ])
    expect(() => parseGitHub(url)).toThrow();
});
it('resolves nested paths and explicit slash refs', async () => {
  const target = parseGitHub('https://github.com/a/b/blob/feat/docs/dir/a%20b.md', 'feat/docs');
  expect(target.path).toBe('dir/a b.md');
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ type: 'file', size: 3, path: target.path, name: 'a b.md' })),
    )
    .mockResolvedValueOnce(new Response('abc'));
  vi.stubGlobal('fetch', fetcher);
  try {
    expect((await readGitHub(target, 'test', new AbortController().signal)).content).toBe('abc');
    for (const [url, options] of fetcher.mock.calls) {
      expect(String(url)).toBe(
        'https://api.github.com/repos/a/b/contents/dir/a%20b.md?ref=feat%2Fdocs',
      );
      expect(options.redirect).toBe('error');
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
