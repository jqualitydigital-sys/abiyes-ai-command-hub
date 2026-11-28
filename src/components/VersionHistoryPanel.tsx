import React, { useEffect, useState } from 'react';
import { Copy, History, Loader2, RotateCcw, X } from 'lucide-react';
import { fetchPromptVersions } from '../lib/knowledgeBankApi';
import { copyTextToClipboard } from '../lib/templates';
import type { KbPrompt, KbPromptVersion } from '../types';

interface VersionHistoryPanelProps {
  prompt: KbPrompt;
  onRestore: (prompt: KbPrompt, version: KbPromptVersion) => Promise<void>;
  onCopyVersion: (text: string) => void;
  onClose: () => void;
}

export const VersionHistoryPanel: React.FC<VersionHistoryPanelProps> = ({
  prompt,
  onRestore,
  onCopyVersion,
  onClose,
}) => {
  const [versions, setVersions] = useState<KbPromptVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPromptVersions(prompt.id)
      .then((rows) => {
        if (active) setVersions(rows);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load versions.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [prompt.id]);

  const handleRestore = async (v: KbPromptVersion) => {
    setRestoringId(v.id);
    try {
      await onRestore(prompt, v);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed.');
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800/90">
        <div className="flex items-center gap-2 min-w-0">
          <History className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              Version History
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {prompt.title}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {loading && (
          <div className="flex items-center justify-center py-10 text-slate-500 dark:text-slate-400 text-xs gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading snapshots…
          </div>
        )}

        {error && (
          <div className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-3">
            {error}
          </div>
        )}

        {!loading && versions.length === 0 && (
          <div className="text-center py-10 text-xs text-slate-500">
            No version snapshots saved for this prompt yet.
          </div>
        )}

        {versions.map((v, idx) => (
          <div
            key={v.id}
            className="rounded-xl bg-slate-50 dark:bg-[#0b0d12] border border-slate-200 dark:border-slate-800/90 p-3.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 text-sky-700 dark:text-sky-300 text-[11px] font-semibold font-mono">
                  v{v.version_number}
                </span>
                {idx === 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-medium">
                    Latest
                  </span>
                )}
                <span className="text-[11px] text-slate-500">
                  {new Date(v.created_at).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={async () => {
                    await copyTextToClipboard(v.prompt_text);
                    onCopyVersion(v.prompt_text);
                  }}
                  title="Copy this version"
                  className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                {idx > 0 && (
                  <button
                    type="button"
                    disabled={restoringId === v.id}
                    onClick={() => handleRestore(v)}
                    title="Restore this version as current"
                    className="px-2 py-1 rounded-lg text-[11px] font-medium text-sky-700 dark:text-sky-300 hover:text-sky-900 dark:hover:text-white bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/30 flex items-center gap-1 transition cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {restoringId === v.id ? 'Restoring…' : 'Restore'}
                  </button>
                )}
              </div>
            </div>

            {v.change_note && (
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                &ldquo;{v.change_note}&rdquo;
              </p>
            )}

            <pre className="text-xs text-slate-800 dark:text-slate-200 font-mono whitespace-pre-wrap bg-white dark:bg-[#121622] rounded-lg p-2.5 border border-slate-200 dark:border-slate-800/70 max-h-40 overflow-y-auto">
              {v.prompt_text}
            </pre>

            {v.outcome_notes && (
              <p className="text-[11px] text-amber-800 dark:text-amber-200/80 bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 rounded-lg px-2.5 py-1.5">
                <span className="font-semibold">Notes:</span> {v.outcome_notes}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
