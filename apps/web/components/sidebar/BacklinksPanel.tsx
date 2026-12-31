'use client';

import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  FilePlus,
  FileText,
  Link2,
  Lock,
  Sparkles,
} from 'lucide-react';
import type React from 'react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import {
  getBacklinks,
  getOutgoingLinks,
  getUnlinkedMentions,
  linkUnlinkedMentionInContent,
  stripMdExtension,
  type UnlinkedMentionEntry,
} from '@/lib/wikilinks';

export const BacklinksPanel: React.FC = () => {
  const { documents, activeDocumentId, setActiveDocument, updateDocument, createDocument } =
    useWorkspaceStore();

  const [incomingOpen, setIncomingOpen] = useState(true);
  const [outgoingOpen, setOutgoingOpen] = useState(true);
  const [mentionsOpen, setMentionsOpen] = useState(true);

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === activeDocumentId),
    [documents, activeDocumentId],
  );

  const backlinks = useMemo(() => {
    if (!activeDoc) return [];
    return getBacklinks(activeDoc, documents);
  }, [activeDoc, documents]);

  const outgoingLinks = useMemo(() => {
    if (!activeDoc) return [];
    return getOutgoingLinks(activeDoc, documents);
  }, [activeDoc, documents]);

  const unlinkedMentions = useMemo(() => {
    if (!activeDoc) return [];
    return getUnlinkedMentions(activeDoc, documents);
  }, [activeDoc, documents]);

  const jumpToDocLine = (docId: string, line?: number) => {
    setActiveDocument(docId);
    if (line && line > 0) {
      // Allow CodeMirror to mount/update for the newly selected document before scrolling
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('draft-heading', { detail: line }));
      }, 60);
    }
  };

  const handleCreateMissingNote = async (target: string) => {
    const filename = target.toLowerCase().endsWith('.md') ? target : `${target}.md`;
    const cleanTitle = stripMdExtension(target);
    await createDocument(filename, null, `# ${cleanTitle}\n\n`);
    toast.success(`Created "${filename}"`);
  };

  const handleLinkMention = (mention: UnlinkedMentionEntry) => {
    const sourceDoc = documents.find((d) => d.id === mention.sourceDocId);
    if (!sourceDoc || sourceDoc.isSecret) return;

    const updated = linkUnlinkedMentionInContent(
      sourceDoc.content,
      mention.line,
      mention.matchStart,
      mention.matchEnd,
    );
    if (updated === sourceDoc.content) return;

    updateDocument(sourceDoc.id, { content: updated });
    toast.success(`Linked mention in "${stripMdExtension(sourceDoc.title)}"`);
  };

  if (!activeDoc) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-xs text-slate-400 space-y-2">
        <Link2 className="h-7 w-7 opacity-30" />
        <p className="font-medium text-slate-500 dark:text-slate-400">No document selected</p>
        <p className="opacity-75">Open a note to inspect its incoming and outgoing wiki-links.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Panel Header */}
      <div className="p-2.5 border-b border-slate-200 dark:border-slate-800/80 space-y-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Link2 className="h-3.5 w-3.5 text-blue-500" />
            Backlinks
          </span>
          <span className="text-[10px] font-mono text-slate-400 bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 rounded">
            {backlinks.length} in · {outgoingLinks.length} out
          </span>
        </div>
        <p className="px-1 text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
          {stripMdExtension(activeDoc.title)}
        </p>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
        {activeDoc.isSecret && (
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-[11px] text-amber-700 dark:text-amber-300 flex items-start gap-2">
            <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              This note is locked. Outgoing links are hidden until unlocked; incoming backlinks from
              unlocked notes are shown below.
            </span>
          </div>
        )}

        {/* Section 1: Incoming Backlinks */}
        <section className="space-y-1.5">
          <button
            type="button"
            onClick={() => setIncomingOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-1.5 py-1 rounded-md hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {incomingOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <ArrowDownLeft className="h-3 w-3 text-emerald-500" />
              Linked Mentions
            </span>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
              {backlinks.length}
            </span>
          </button>

          {incomingOpen && (
            <div className="space-y-1.5">
              {backlinks.length === 0 ? (
                <p className="px-2 py-2 text-[11px] text-slate-400 dark:text-slate-500">
                  No other notes link to{' '}
                  <code className="font-mono text-slate-600 dark:text-slate-300">
                    [[{stripMdExtension(activeDoc.title)}]]
                  </code>{' '}
                  yet.
                </p>
              ) : (
                backlinks.map((entry, idx) => (
                  <button
                    type="button"
                    key={`${entry.sourceDocId}-${entry.line}-${idx}`}
                    onClick={() => jumpToDocLine(entry.sourceDocId, entry.line)}
                    className="w-full text-left p-2 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0d1117] hover:border-blue-400 dark:hover:border-blue-600 transition-colors space-y-1 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                        <FileText className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                        <span className="truncate">{stripMdExtension(entry.sourceTitle)}</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                        L{entry.line}
                      </span>
                    </div>
                    {entry.alias && (
                      <div className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                        as &ldquo;{entry.alias}&rdquo;
                      </div>
                    )}
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 break-words">
                      {entry.snippet}
                    </p>
                  </button>
                ))
              )}
            </div>
          )}
        </section>

        {/* Section 2: Outgoing Links */}
        <section className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
          <button
            type="button"
            onClick={() => setOutgoingOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-1.5 py-1 rounded-md hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {outgoingOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <ArrowUpRight className="h-3 w-3 text-blue-500" />
              Outgoing Links
            </span>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
              {outgoingLinks.length}
            </span>
          </button>

          {outgoingOpen && (
            <div className="space-y-1">
              {outgoingLinks.length === 0 ? (
                <p className="px-2 py-2 text-[11px] text-slate-400 dark:text-slate-500">
                  Type <code className="font-mono text-slate-600 dark:text-slate-300">[[</code> in
                  the editor to link to another note.
                </p>
              ) : (
                outgoingLinks.map((link) =>
                  link.resolvedDocId ? (
                    <button
                      type="button"
                      key={link.target}
                      onClick={() => {
                        if (link.resolvedDocId) setActiveDocument(link.resolvedDocId);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-[#0d1117] hover:border-blue-400 dark:hover:border-blue-600 transition-colors text-left cursor-pointer group"
                    >
                      <span className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                        <FileText className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                        <span className="truncate">
                          {stripMdExtension(link.resolvedTitle ?? link.target)}
                        </span>
                      </span>
                      {link.count > 1 && (
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                          ×{link.count}
                        </span>
                      )}
                    </button>
                  ) : (
                    <div
                      key={link.target}
                      className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg border border-dashed border-amber-300/90 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20"
                    >
                      <button
                        type="button"
                        onClick={() => jumpToDocLine(activeDoc.id, link.line)}
                        className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300 truncate text-left cursor-pointer hover:underline"
                        title={`Jump to line ${link.line}`}
                      >
                        <FilePlus className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        <span className="truncate">{link.target}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCreateMissingNote(link.target)}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 shrink-0 transition-colors cursor-pointer"
                      >
                        Create
                      </button>
                    </div>
                  ),
                )
              )}
            </div>
          )}
        </section>

        {/* Section 3: Unlinked Mentions */}
        <section className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800/70">
          <button
            type="button"
            onClick={() => setMentionsOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-1.5 py-1 rounded-md hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {mentionsOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <Sparkles className="h-3 w-3 text-purple-500" />
              Unlinked Mentions
            </span>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
              {unlinkedMentions.length}
            </span>
          </button>

          {mentionsOpen && (
            <div className="space-y-1.5">
              {unlinkedMentions.length === 0 ? (
                <p className="px-2 py-2 text-[11px] text-slate-400 dark:text-slate-500">
                  No unlinked plain-text mentions found in other notes.
                </p>
              ) : (
                unlinkedMentions.map((mention, idx) => (
                  <div
                    key={`${mention.sourceDocId}-${mention.line}-${idx}`}
                    className="p-2 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0d1117] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => jumpToDocLine(mention.sourceDocId, mention.line)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 truncate cursor-pointer text-left"
                      >
                        <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{stripMdExtension(mention.sourceTitle)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLinkMention(mention)}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 shrink-0 transition-colors cursor-pointer"
                        title={`Convert "${mention.matchedText}" to [[${mention.matchedText}]]`}
                      >
                        Link
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 break-words">
                      {mention.snippet}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
