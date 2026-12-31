import type { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';
import { parseWikiLinkInner } from '@/lib/wikilinks';

type Root = ReturnType<typeof fromMarkdown>;
export function markdownExtras() {
  return (tree: Root) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index === undefined || parent.type === 'link') return;
      const parts = node.value.split(/(\[\[[^\]\n]+\]\]|==[^=\n]+==|\^[^\s^]+\^)/g);
      if (parts.length === 1) return;
      const nodes = parts.map((value, i) => {
        if (!(i % 2)) return { type: 'text' as const, value };
        if (value.startsWith('[[')) {
          const { target, alias } = parseWikiLinkInner(value.slice(2, -2));
          if (!target) return { type: 'text' as const, value };
          return {
            type: 'link' as const,
            url: '#wikilink:' + encodeURIComponent(target),
            children: [{ type: 'text' as const, value: alias ?? target }],
          };
        }
        const sup = value.startsWith('^');
        return {
          type: 'emphasis' as const,
          data: { hName: sup ? 'sup' : 'mark' },
          children: [
            { type: 'text' as const, value: sup ? value.slice(1, -1) : value.slice(2, -2) },
          ],
        };
      });
      parent.children.splice(index, 1, ...nodes);
      return index + nodes.length;
    });
    visit(tree, 'paragraph', (node) => {
      const child = node.children[0];
      if (node.children.length !== 1 || child.type !== 'text') return;
      const [term, ...definitions] = child.value.split(/\n:[ \t]+/);
      if (!definitions.length || term.includes('\n')) return;
      node.data = { ...node.data, hName: 'dl' };
      node.children = [term, ...definitions].map((value, i) => ({
        type: 'emphasis',
        data: { hName: i ? 'dd' : 'dt' },
        children: [{ type: 'text', value }],
      }));
    });
  };
}
