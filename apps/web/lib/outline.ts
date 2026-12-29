import GithubSlugger from 'github-slugger';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString as headingText } from 'mdast-util-to-string';
export function outline(content: string) {
  const slugger = new GithubSlugger();
  return fromMarkdown(content).children.flatMap((node) => {
    if (node.type !== 'heading') return [];
    const text = headingText(node);
    return [
      { level: node.depth, text, id: slugger.slug(text), line: node.position?.start.line ?? 1 },
    ];
  });
}
export function formatOutline(
  items: ReturnType<typeof outline>,
  style = 'bullets',
  normalize = true,
  wrap = false,
) {
  const levels: number[] = [];
  const body = items
    .map(({ text, level, id }) => {
      while (levels.length && levels[levels.length - 1] >= level) levels.pop();
      levels.push(level);
      const indent = '   '.repeat(normalize ? levels.length - 1 : level - 1);
      return (
        indent +
        (style === 'plain'
          ? text
          : (style === 'numbers' ? '1. ' : '- ') +
            '[' +
            text.replace(/[[\]]/g, '\\$&') +
            '](#' +
            id +
            ')')
      );
    })
    .join('\n');
  return wrap ? '<details>\n<summary>Contents</summary>\n\n' + body + '\n\n</details>' : body;
}
