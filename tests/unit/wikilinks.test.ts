import { describe, expect, it } from 'vitest';
import {
  extractWikiLinks,
  getBacklinks,
  getOutgoingLinks,
  getUnlinkedMentions,
  linkUnlinkedMentionInContent,
  normalizeWikiTarget,
  parseWikiLinkInner,
  resolveWikiTarget,
  stripMdExtension,
  type WikiDocSummary,
} from '@/lib/wikilinks';

const DOCS: WikiDocSummary[] = [
  {
    id: 'doc-1',
    title: 'Architecture.md',
    content: [
      '# Architecture',
      'See [[Roadmap]] and [[Roadmap|Q4 Plan]] for milestones.',
      'Also track [[Missing Spec]] before launch.',
      'Inline code `[[Not A Link]]` should be ignored.',
      '```markdown',
      '[[Fenced Link]]',
      '```',
    ].join('\n'),
  },
  {
    id: 'doc-2',
    title: 'Roadmap.md',
    content: [
      '# Roadmap',
      'Built on top of [[Architecture|Core Architecture]].',
      'We also discuss Architecture in plain prose here.',
      'And mention `Architecture` inside inline code.',
    ].join('\n'),
  },
  {
    id: 'doc-3',
    title: 'Meeting Notes.md',
    content: [
      'Reviewed architecture decisions with the team.',
      'Link to [docs](https://example.com/architecture) stays untouched.',
      'Directly links [[architecture.md]] on line 3.',
    ].join('\n'),
  },
  {
    id: 'doc-secret',
    title: 'Secrets.md',
    content: 'Encrypted payload referencing [[Architecture]] and Architecture.',
    isSecret: true,
  },
  {
    id: 'doc-trash',
    title: 'Old Draft.md',
    content: 'Trashed reference to [[Architecture]] and Architecture.',
    isTrash: true,
  },
  {
    id: 'doc-csv',
    title: 'Metrics.csv',
    content: 'name,notes\nArchitecture,[[Architecture]]',
    fileType: 'csv',
  },
];

describe('wikilinks utilities', () => {
  it('normalizes titles and strips .md extensions', () => {
    expect(stripMdExtension('  Architecture.MD  ')).toBe('Architecture');
    expect(normalizeWikiTarget('Roadmap.md')).toBe('roadmap');
    expect(normalizeWikiTarget('  Roadmap  ')).toBe('roadmap');
  });

  it('parses plain and aliased wiki-link inner text', () => {
    expect(parseWikiLinkInner('Architecture')).toEqual({ target: 'Architecture' });
    expect(parseWikiLinkInner(' Architecture | System Design ')).toEqual({
      target: 'Architecture',
      alias: 'System Design',
    });
    expect(parseWikiLinkInner('Architecture|')).toEqual({ target: 'Architecture' });
  });

  it('extracts prose wiki-links while ignoring fenced and inline code', () => {
    const links = extractWikiLinks(DOCS[0].content);
    expect(links).toEqual([
      {
        target: 'Roadmap',
        alias: undefined,
        line: 2,
        snippet: 'See [[Roadmap]] and [[Roadmap|Q4 Plan]] for milestones.',
      },
      {
        target: 'Roadmap',
        alias: 'Q4 Plan',
        line: 2,
        snippet: 'See [[Roadmap]] and [[Roadmap|Q4 Plan]] for milestones.',
      },
      {
        target: 'Missing Spec',
        alias: undefined,
        line: 3,
        snippet: 'Also track [[Missing Spec]] before launch.',
      },
    ]);
  });

  it('ignores tilde code fences when extracting links', () => {
    const content = '~~~\n[[Inside Tilde]]\n~~~\n[[Outside]]';
    const links = extractWikiLinks(content);
    expect(links).toHaveLength(1);
    expect(links[0].target).toBe('Outside');
    expect(links[0].line).toBe(4);
  });

  it('resolves non-trashed targets case-insensitively', () => {
    expect(resolveWikiTarget('roadmap', DOCS)?.id).toBe('doc-2');
    expect(resolveWikiTarget('Roadmap.MD', DOCS)?.id).toBe('doc-2');
    expect(resolveWikiTarget('Old Draft', DOCS)).toBeUndefined();
    expect(resolveWikiTarget('Missing Spec', DOCS)).toBeUndefined();
  });

  it('computes incoming backlinks and excludes secret, trashed, and non-markdown docs', () => {
    const backlinks = getBacklinks(DOCS[0], DOCS);
    expect(backlinks).toEqual([
      {
        sourceDocId: 'doc-2',
        sourceTitle: 'Roadmap.md',
        line: 2,
        snippet: 'Built on top of [[Architecture|Core Architecture]].',
        alias: 'Core Architecture',
      },
      {
        sourceDocId: 'doc-3',
        sourceTitle: 'Meeting Notes.md',
        line: 3,
        snippet: 'Directly links [[architecture.md]] on line 3.',
        alias: undefined,
      },
    ]);
  });

  it('computes deduplicated outgoing links with resolution status and counts', () => {
    const outgoing = getOutgoingLinks(DOCS[0], DOCS);
    expect(outgoing).toEqual([
      {
        target: 'Roadmap',
        alias: undefined,
        line: 2,
        count: 2,
        resolvedDocId: 'doc-2',
        resolvedTitle: 'Roadmap.md',
      },
      {
        target: 'Missing Spec',
        alias: undefined,
        line: 3,
        count: 1,
        resolvedDocId: undefined,
        resolvedTitle: undefined,
      },
    ]);
    expect(getOutgoingLinks(DOCS[3], DOCS)).toEqual([]);
  });

  it('finds unlinked plain-text mentions while skipping code, URLs, and existing links', () => {
    const mentions = getUnlinkedMentions(DOCS[0], DOCS);
    expect(mentions).toHaveLength(2);
    expect(mentions[0]).toMatchObject({
      sourceDocId: 'doc-2',
      line: 3,
      matchedText: 'Architecture',
    });
    expect(mentions[1]).toMatchObject({
      sourceDocId: 'doc-3',
      line: 1,
      matchedText: 'architecture',
    });

    // Short titles (< 3 chars) are skipped to avoid noise
    expect(getUnlinkedMentions({ id: 'short', title: 'UI.md' }, DOCS)).toEqual([]);
  });

  it('finds every unlinked mention on the same line', () => {
    const docs: WikiDocSummary[] = [
      { id: 'target', title: 'Architecture.md', content: '' },
      {
        id: 'source',
        title: 'Notes.md',
        content: 'Architecture informs architecture, but [[Architecture]] is already linked.',
      },
    ];

    expect(getUnlinkedMentions(docs[0], docs)).toMatchObject([
      { sourceDocId: 'source', matchedText: 'Architecture', matchStart: 0 },
      { sourceDocId: 'source', matchedText: 'architecture', matchStart: 21 },
    ]);
  });

  it('converts a specific unlinked mention into a wiki-link preserving casing and line endings', () => {
    const mentions = getUnlinkedMentions(DOCS[0], DOCS);
    const second = mentions[1];
    const updated = linkUnlinkedMentionInContent(
      DOCS[2].content,
      second.line,
      second.matchStart,
      second.matchEnd,
    );
    expect(updated.split('\n')[0]).toBe('Reviewed [[architecture]] decisions with the team.');

    // Preserves CRLF
    const crlf = 'Line one\r\nSee architecture here\r\nEnd';
    const updatedCrlf = linkUnlinkedMentionInContent(crlf, 2, 4, 16);
    expect(updatedCrlf).toBe('Line one\r\nSee [[architecture]] here\r\nEnd');
  });
});
