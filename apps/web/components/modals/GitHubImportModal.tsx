'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Key, Loader2, Plus, Trash2 } from 'lucide-react';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { addToken, deleteToken, getToken, listTokens } from '@/lib/crypto/pat-vault';
import { parseGitHub, readGitHub, type Target } from '@/lib/import/github';
import { useWorkspaceStore } from '@/lib/store/useWorkspaceStore';
import { type GitHubImportInput, githubImportSchema } from '@/lib/validations';
import { GithubIcon } from '../icons/GithubIcon';

interface GitHubImportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const GitHubImportModal: React.FC<GitHubImportModalProps> = ({ open, onOpenChange }) => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showVault, setShowVault] = useState(false);
  const [tokens, setTokens] = useState<Array<{ id: string; name: string; createdAt: number }>>([]);
  const [selectedTokenId, setSelectedTokenId] = useState<string>('');
  const [newTokenName, setNewTokenName] = useState('');
  const [newTokenValue, setNewTokenValue] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [addingToken, setAddingToken] = useState(false);

  const [branch, setBranch] = useState('');
  const [directory, setDirectory] = useState<{
    target: Target;
    entries: { name: string; type: string; path: string }[];
  }>();
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    if (!open) {
      controller.current?.abort();
      setDirectory(undefined);
      setNewTokenValue('');
      setShowToken(false);
      setShowVault(false);
      setBranch('');
      setSelectedTokenId('');
      setErrorMessage(null);
    }
    return () => controller.current?.abort();
  }, [open]);
  const { createDocument } = useWorkspaceStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GitHubImportInput>({
    resolver: zodResolver(githubImportSchema),
  });

  const loadTokens = async () => {
    const list = await listTokens();
    setTokens(list);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: loadTokens is stable for this dep
  useEffect(() => {
    if (open) loadTokens();
  }, [open]);

  const handleAddToken = async () => {
    if (!newTokenName.trim() || !newTokenValue.trim()) return;
    if (tokens.length >= 50) {
      toast.error('Maximum 50 tokens allowed');
      return;
    }
    setAddingToken(true);
    try {
      await addToken(newTokenName.trim(), newTokenValue.trim());
      setNewTokenName('');
      setNewTokenValue('');
      toast.success(`Token "${newTokenName}" saved`);
      await loadTokens();
    } finally {
      setAddingToken(false);
    }
  };

  const handleDeleteToken = async (id: string, name: string) => {
    if (!confirm(`Delete token "${name}"?`)) return;
    await deleteToken(id);
    if (selectedTokenId === id) setSelectedTokenId('');
    toast.success(`Token "${name}" deleted`);
    await loadTokens();
  };

  const browse = async (target: Target) => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setLoading(true);
    setErrorMessage(null);
    try {
      const token = selectedTokenId ? await getToken(selectedTokenId) : undefined;
      if (selectedTokenId && !token) throw Error('Unlock your token first.');
      const result = await readGitHub(target, token || undefined, current.signal);
      if (current.signal.aborted) return;
      if (result.entries) {
        setDirectory({ target, entries: result.entries });
        return;
      }
      const fileName = result.name;
      await createDocument(fileName, null, result.content);
      reset();
      onOpenChange(false);
      toast.success(`Imported "${fileName}" successfully`);
    } catch (err: unknown) {
      if (!current.signal.aborted)
        setErrorMessage(
          err instanceof Error ? err.message : 'Failed to fetch markdown from GitHub',
        );
    } finally {
      if (controller.current === current) setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GithubIcon className="h-5 w-5" />
            Import from GitHub
          </DialogTitle>
          <DialogDescription>
            Browse a repository or paste a GitHub folder or file URL.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((data: GitHubImportInput) =>
            browse(parseGitHub(data.url, branch)),
          )}
          className="space-y-4"
        >
          <div className="space-y-1">
            <input
              {...register('url', { onChange: () => setDirectory(undefined) })}
              type="url"
              placeholder="https://github.com/user/repo/blob/main/README.md"
              className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090d16] text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
            />
            {errors.url && <p className="text-xs text-red-500">{errors.url.message}</p>}
          </div>

          <input
            aria-label="Branch, tag or commit"
            placeholder="Branch, tag or commit (optional)"
            className="w-full rounded-md border bg-transparent p-2 text-sm"
            value={branch}
            onChange={(e) => {
              setBranch(e.target.value);
              setDirectory(undefined);
            }}
          />
          {directory && (
            <div className="max-h-48 overflow-auto text-sm">
              <strong>/{directory.target.path}</strong>
              {directory.target.path && (
                <button
                  type="button"
                  disabled={loading}
                  className="block p-1"
                  onClick={() =>
                    browse({
                      ...directory.target,
                      path: directory.target.path.split('/').slice(0, -1).join('/'),
                    })
                  }
                >
                  ↑ Parent folder
                </button>
              )}
              {!directory.entries.length && <p>No Markdown files or folders here.</p>}
              {directory.entries.map((e) => (
                <button
                  type="button"
                  key={e.path}
                  disabled={loading}
                  className="block w-full truncate rounded p-1 text-left hover:bg-muted"
                  onClick={() => browse({ ...directory.target, path: e.path })}
                >
                  {e.type === 'dir' ? e.name + '/' : 'Import ' + e.name}
                </button>
              ))}
            </div>
          )}
          {tokens.length > 0 && (
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-medium">Auth Token (optional)</label>
              <select
                value={selectedTokenId}
                onChange={(e) => setSelectedTokenId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090d16] text-slate-800 dark:text-slate-200 outline-none"
              >
                <option value="">No authentication</option>
                {tokens.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {errorMessage && (
            <p className="text-xs text-red-500 bg-red-50 dark:bg-red-950/40 p-2 rounded-md">
              {errorMessage}
            </p>
          )}

          <div className="flex gap-2">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Import
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowVault((v) => !v)}
              title="Manage PAT tokens"
            >
              <Key className="h-4 w-4" />
            </Button>
          </div>
        </form>

        {/* PAT Vault */}
        {showVault && (
          <div className="mt-4 border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
            <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Key className="h-3.5 w-3.5 text-amber-500" />
              GitHub PAT Vault ({tokens.length}/50)
            </h4>

            {/* Add new token */}
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Token name (e.g. My Work PAT)"
                value={newTokenName}
                onChange={(e) => setNewTokenName(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090d16] outline-none focus:border-blue-500"
              />
              <div className="flex gap-1">
                <div className="relative flex-1">
                  <input
                    type={showToken ? 'text' : 'password'}
                    placeholder="ghp_xxxx..."
                    value={newTokenValue}
                    onChange={(e) => setNewTokenValue(e.target.value)}
                    className="w-full pl-2.5 pr-8 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090d16] outline-none focus:border-blue-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showToken ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  </button>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddToken}
                  disabled={addingToken || !newTokenName.trim() || !newTokenValue.trim()}
                  className="h-7 px-2"
                >
                  {addingToken ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            </div>

            {/* Token list */}
            {tokens.length > 0 && (
              <div className="space-y-1">
                {tokens.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800"
                  >
                    <span className="text-xs text-slate-700 dark:text-slate-200">{t.name}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteToken(t.id, t.name)}
                      className="text-red-400 hover:text-red-600 p-0.5 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
