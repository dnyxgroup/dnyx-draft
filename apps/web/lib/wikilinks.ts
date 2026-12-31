import type { DocumentItem } from '@/lib/db/schema';

export type WikiDocSummary = Pick<
  DocumentItem,
  'id' | 'title' | 'content' | 'isTrash' | 'isSecret' | 'fileType'
>;

export interface ParsedWikiLink {
  target: string;
  alias?: string;
}

export interface WikiLinkMatch {
  target: string;
  alias?: string;
  line: number;
  snippet: string;
}

export interface BacklinkEntry {
  sourceDocId: string;
  sourceTitle: string;
  line: number;
  snippet: string;
  alias?: string;
}

export interface OutgoingLinkEntry {
  target: string;
  alias?: string;
  line: number;
  count: number;
  resolvedDocId?: string;
  resolvedTitle?: string;
}

export interface UnlinkedMentionEntry {
  sourceDocId: string;
  sourceTitle: string;
  line: number;
  snippet: string;
  matchStart: number;
  matchEnd: number;
  matchedText: string;
}

/**
 * Strips a trailing `.md` extension (case-insensitive) and trims whitespace.
 */
export function stripMdExtension(title: string): string {
  return title.trim().replace(/\.md$/i, '');
}

/**
 * Normalizes a document title or wiki-link target for case-insensitive matching.
 */
export function normalizeWikiTarget(raw: string): string {
  return stripMdExtension(raw).toLowerCase();
}

/**
 * Parses the inner text of `[[...]]` into a target and optional display alias (`[[Target|Alias]]`).
 */
export function parseWikiLinkInner(inner: string): ParsedWikiLink {
  const pipeIndex = inner.indexOf('|');
  if (pipeIndex === -1) {
    return { target: inner.trim() };
  }
  const target = inner.slice(0, pipeIndex).trim();
  const rawAlias = inner.slice(pipeIndex + 1).trim();
  return rawAlias ? { target, alias: rawAlias } : { target };
}

/**
 * Replaces inline code spans (`` `...` ``) with equal-length spaces so regex scans
 * skip code while preserving exact character offsets on the line.
 */
function maskInlineCode(line: string): string {
  return line.replace(/(`+)(?:(?!\1).)*\1/g, (match) => ' '.repeat(match.length));
}

/**
 * Masks inline code, existing `[[...]]` wiki-links, and markdown link/image URLs `](...)`
 * with equal-length spaces for unlinked mention scanning.
 */
function maskNonMentionSpans(line: string): string {
  return maskInlineCode(line)
    .replace(/\[\[[^\]\n]+\]\]/g, (m) => ' '.repeat(m.length))
    .replace(/\]\([^)\n]+\)/g, (m) => ' '.repeat(m.length));
}

/**
 * Iterates over non-fenced-code lines in a Markdown document, yielding 1-based line numbers.
 */
function forEachProseLine(
  content: string,
  visitor: (lineText: string, lineNumber: number) => void,
): void {
  const lines = content.split(/\r?\n/);
  let activeFence: { char: string; length: number } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);

    if (fenceMatch) {
      const marker = fenceMatch[1];
      const char = marker[0];
      const length = marker.length;

      if (!activeFence) {
        activeFence = { char, length };
        continue;
      }
      if (activeFence.char === char && length >= activeFence.length && line.trim() === marker) {
        activeFence = null;
        continue;
      }
    }

    if (activeFence) continue;
    visitor(line, i + 1);
  }
}

/**
 * Extracts all `[[Target]]` and `[[Target|Alias]]` wiki-links from Markdown prose,
 * ignoring fenced code blocks and inline code spans.
 */
export function extractWikiLinks(content: string): WikiLinkMatch[] {
  const matches: WikiLinkMatch[] = [];
  const wikiRegex = /\[\[([^\]\n]+)\]\]/g;

  forEachProseLine(content, (line, lineNumber) => {
    const masked = maskInlineCode(line);
    wikiRegex.lastIndex = 0;
    let match = wikiRegex.exec(masked);
    while (match !== null) {
      // Slice from original line to preserve exact characters
      const rawInner = line.slice(match.index + 2, match.index + match[0].length - 2);
      const parsed = parseWikiLinkInner(rawInner);
      if (parsed.target) {
        matches.push({
          target: parsed.target,
          alias: parsed.alias,
          line: lineNumber,
          snippet: line.trim(),
        });
      }
      match = wikiRegex.exec(masked);
    }
  });

  return matches;
}

/**
 * Resolves a wiki-link target to the matching non-trashed document in the workspace.
 */
export function resolveWikiTarget<T extends Pick<DocumentItem, 'id' | 'title' | 'isTrash'>>(
  target: string,
  documents: T[],
): T | undefined {
  const normalized = normalizeWikiTarget(target);
  if (!normalized) return undefined;
  return documents.find((doc) => !doc.isTrash && normalizeWikiTarget(doc.title) === normalized);
}

function isScannableMarkdownDoc(doc: WikiDocSummary): boolean {
  if (doc.isTrash || doc.isSecret) return false;
  return !doc.fileType || doc.fileType === 'markdown';
}

/**
 * Finds all incoming backlinks from other workspace notes that reference `activeDoc`.
 */
export function getBacklinks(
  activeDoc: Pick<DocumentItem, 'id' | 'title'>,
  documents: WikiDocSummary[],
): BacklinkEntry[] {
  const targetKey = normalizeWikiTarget(activeDoc.title);
  if (!targetKey) return [];

  const backlinks: BacklinkEntry[] = [];

  for (const doc of documents) {
    if (doc.id === activeDoc.id || !isScannableMarkdownDoc(doc)) continue;

    const links = extractWikiLinks(doc.content);
    for (const link of links) {
      if (normalizeWikiTarget(link.target) === targetKey) {
        backlinks.push({
          sourceDocId: doc.id,
          sourceTitle: doc.title,
          line: link.line,
          snippet: link.snippet,
          alias: link.alias,
        });
      }
    }
  }

  return backlinks;
}

/**
 * Returns deduplicated outgoing wiki-links from `activeDoc`, annotated with resolution status.
 */
export function getOutgoingLinks(
  activeDoc: Pick<DocumentItem, 'id' | 'title' | 'content' | 'isSecret'>,
  documents: Pick<DocumentItem, 'id' | 'title' | 'isTrash'>[],
): OutgoingLinkEntry[] {
  if (activeDoc.isSecret) return [];

  const links = extractWikiLinks(activeDoc.content);
  const byTarget = new Map<string, OutgoingLinkEntry>();

  for (const link of links) {
    const key = normalizeWikiTarget(link.target);
    if (!key) continue;

    const existing = byTarget.get(key);
    if (existing) {
      existing.count += 1;
      continue;
    }

    const resolved = resolveWikiTarget(link.target, documents);
    byTarget.set(key, {
      target: link.target,
      alias: link.alias,
      line: link.line,
      count: 1,
      resolvedDocId: resolved?.id,
      resolvedTitle: resolved?.title,
    });
  }

  return Array.from(byTarget.values());
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Finds plain-text mentions of `activeDoc`'s title in other workspace notes that are not
 * yet wrapped in `[[...]]`. Ignores titles shorter than 3 characters to avoid noise.
 */
export function getUnlinkedMentions(
  activeDoc: Pick<DocumentItem, 'id' | 'title'>,
  documents: WikiDocSummary[],
): UnlinkedMentionEntry[] {
  const baseTitle = stripMdExtension(activeDoc.title);
  if (baseTitle.length < 3) return [];

  const escaped = escapeRegExp(baseTitle);
  const startsWithWord = /^\w/.test(baseTitle);
  const endsWithWord = /\w$/.test(baseTitle);
  const pattern = `${startsWithWord ? '\\b' : ''}${escaped}${endsWithWord ? '\\b' : ''}`;
  const mentionRegex = new RegExp(pattern, 'gi');

  const mentions: UnlinkedMentionEntry[] = [];

  for (const doc of documents) {
    if (doc.id === activeDoc.id || !isScannableMarkdownDoc(doc)) continue;

    forEachProseLine(doc.content, (line, lineNumber) => {
      const masked = maskNonMentionSpans(line);
      mentionRegex.lastIndex = 0;
      let match = mentionRegex.exec(masked);
      while (match) {
        const matchStart = match.index;
        const matchEnd = matchStart + match[0].length;
        mentions.push({
          sourceDocId: doc.id,
          sourceTitle: doc.title,
          line: lineNumber,
          snippet: line.trim(),
          matchStart,
          matchEnd,
          matchedText: line.slice(matchStart, matchEnd),
        });
        match = mentionRegex.exec(masked);
      }
    });
  }

  return mentions;
}

/**
 * Wraps a specific unlinked mention on a 1-based line in `[[...]]` wiki-link syntax.
 */
export function linkUnlinkedMentionInContent(
  content: string,
  line: number,
  matchStart: number,
  matchEnd: number,
): string {
  const lineBreak = content.includes('\r\n') ? '\r\n' : '\n';
  const lines = content.split(/\r?\n/);
  const idx = line - 1;
  if (idx < 0 || idx >= lines.length) return content;

  const targetLine = lines[idx];
  if (matchStart < 0 || matchEnd > targetLine.length || matchStart >= matchEnd) {
    return content;
  }

  const matchedText = targetLine.slice(matchStart, matchEnd);
  lines[idx] = `${targetLine.slice(0, matchStart)}[[${matchedText}]]${targetLine.slice(matchEnd)}`;
  return lines.join(lineBreak);
}
