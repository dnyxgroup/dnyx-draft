export function suggestTitle(content: string, taken: string[]) {
  const lines = content
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s && !/^(#\s*)?Untitled$|^Start typing\.\.\.$/i.test(s));
  const first = lines.find((s) => /^#{1,6}\s/.test(s)) ?? lines[0];
  const base = first
    ?.replace(/^#{1,6}\s*/, '')
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 85);
  if (!base) return;
  const used = new Set(taken.map((s) => s.toLowerCase()));
  let name = base + '.md';
  for (let i = 2; used.has(name.toLowerCase()); i++) name = base + ' (' + i + ').md';
  return name;
}
