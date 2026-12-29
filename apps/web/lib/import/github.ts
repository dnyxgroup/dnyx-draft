import { z } from 'zod';

export function parseGitHub(input: string, override = '') {
  const url = new URL(input);
  if (
    !['https://github.com', 'https://raw.githubusercontent.com'].includes(url.origin) ||
    url.username ||
    url.password ||
    url.protocol !== 'https:'
  )
    throw Error('Use an HTTPS GitHub URL.');
  const parts = url.pathname.split('/').slice(1).map(decodeURIComponent);
  if (parts.at(-1) === '') parts.pop();
  const [owner, repo, ...tail] = parts;
  if (!owner || !repo || !/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repo))
    throw Error('Enter a repository URL.');
  if (
    url.hostname === 'github.com' &&
    tail.length &&
    !['blob', 'tree'].includes(tail.shift() ?? '')
  )
    throw Error('Use a repository, tree or blob URL.');
  if (tail[0] === 'refs' && ['heads', 'tags'].includes(tail[1])) tail.splice(0, 2);
  const ref = override.trim() || tail[0] || '';
  if (tail.length)
    tail.splice(
      0,
      tail.join('/').startsWith(ref + '/') || tail.join('/') === ref ? ref.split('/').length : 1,
    );
  return { owner, repo: repo.replace(/\.git$/, ''), ref, path: tail.join('/') };
}
export type Target = ReturnType<typeof parseGitHub>;
const entry = z.object({ type: z.string(), name: z.string(), path: z.string(), size: z.number() });
export async function readGitHub(target: Target, token: string | undefined, signal: AbortSignal) {
  const { owner, repo, ref, path } = target;
  const endpoint = new URL(
    'https://api.github.com/repos/' +
      [owner, repo].map(encodeURIComponent).join('/') +
      '/contents/' +
      path.split('/').map(encodeURIComponent).join('/'),
  );
  if (ref) endpoint.searchParams.set('ref', ref);
  const request = async (raw: boolean) => {
    const res = await fetch(endpoint, {
      redirect: 'error',
      credentials: 'omit',
      signal,
      headers: {
        Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
    });
    if (!res.ok)
      throw Error(
        [403, 429].includes(res.status)
          ? 'Access denied or GitHub rate limit reached.'
          : 'GitHub returned ' +
              res.status +
              '. Check the path, permissions and branch (enter the full name for branches containing /).',
      );
    return res;
  };
  const metadata = await (await request(false)).json();
  if (Array.isArray(metadata))
    return {
      entries: z
        .array(entry)
        .parse(metadata)
        .filter(
          (e) =>
            e.type === 'dir' || (e.type === 'file' && /\.(md|markdown|mdx|txt)$/i.test(e.name)),
        )
        .sort(
          (a, b) =>
            a.type.localeCompare(b.type) ||
            a.name.localeCompare(b.name, undefined, { numeric: true }),
        ),
    };
  const file = entry.parse(metadata);
  if (file.type !== 'file' || file.size > 5242880) throw Error('Select a file up to 5 MB.');
  const bytes = await (await request(true)).arrayBuffer();
  if (bytes.byteLength > 5242880) throw Error('File exceeds 5 MB.');
  return { name: file.name, content: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
}
