import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ClipboardPaste,
  Cloud,
  Copy,
  Loader2,
  NotebookPen,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { copyTextToClipboard, readTextFromClipboard } from '../lib/templates';
import { fetchScratchpad, saveScratchpad } from '../lib/knowledgeBankApi';

interface ScratchpadDrawerProps {
  user: User | null;
  compact?: boolean;
  onPromoteToPrompt: (text: string) => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

const LOCAL_STORAGE_KEY = 'aihub-scratchpad-local';

export const ScratchpadDrawer: React.FC<ScratchpadDrawerProps> = ({
  user,
  compact = false,
  onPromoteToPrompt,
  onNotify,
  onClose,
}) => {
  const [text, setText] = useState<string>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [loading, setLoading] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);

  // Load cloud scratchpad when signed in
  useEffect(() => {
    if (!user) {
      initializedRef.current = true;
      return;
    }
    let active = true;
    setLoading(true);
    fetchScratchpad()
      .then((row) => {
        if (!active) return;
        if (row && typeof row.content === 'string') {
          setText(row.content);
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, row.content);
          } catch {
            // ignore
          }
        }
        initializedRef.current = true;
      })
      .catch(() => {
        if (active) initializedRef.current = true;
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  // Debounced auto-save to localStorage + Supabase
  const scheduleSave = (nextValue: string) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, nextValue);
    } catch {
      // ignore
    }

    if (!user) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveState('saving');
    saveTimerRef.current = setTimeout(async () => {
      try {
        await saveScratchpad(nextValue);
        setSaveState('saved');
      } catch {
        setSaveState('error');
      }
    }, 650);
  };

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleChange = (nextValue: string) => {
    setText(nextValue);
    if (initializedRef.current) {
      scheduleSave(nextValue);
    }
  };

  const handlePaste = async () => {
    const clip = await readTextFromClipboard();
    if (!clip) return;
    const next = text.trim() ? `${text}\n\n${clip}` : clip;
    handleChange(next);
    onNotify('Pasted from clipboard into Scratchpad.');
  };

  const handleCopy = async () => {
    if (!text.trim()) return;
    await copyTextToClipboard(text);
    setCopied(true);
    onNotify('Copied Scratchpad to clipboard!');
    setTimeout(() => setCopied(false), 1200);
  };

  const handlePromote = () => {
    const el = textareaRef.current;
    let chosen = text.trim();
    if (el && el.selectionStart !== el.selectionEnd) {
      const selected = text.slice(el.selectionStart, el.selectionEnd).trim();
      if (selected) chosen = selected;
    }
    if (!chosen) {
      onNotify('Write or paste something in the Scratchpad first.');
      return;
    }
    onPromoteToPrompt(chosen);
  };

  const handleClear = () => {
    if (!text.trim()) return;
    if (!window.confirm('Clear your Quick Scratchpad?')) return;
    handleChange('');
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <aside
      className={`${
        compact
          ? 'fixed inset-y-0 right-0 z-40 w-[360px] max-w-[90vw] shadow-2xl'
          : 'w-[370px] shrink-0 h-full'
      } bg-[#e6ecf4] dark:bg-[#212839] border-l border-[#bec9db] dark:border-[#36425c] flex flex-col p-4 transition-colors`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#c7d2e2] dark:border-[#36425c]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-7 w-7 rounded-lg bg-amber-200/80 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-400/40 flex items-center justify-center text-amber-800 dark:text-amber-300">
            <NotebookPen className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
              Quick Scratchpad
            </h3>
            <p className="text-[10px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
              {loading ? (
                <>
                  <Loader2 className="h-2.5 w-2.5 animate-spin" /> Loading cloud note…
                </>
              ) : !user ? (
                'Saved locally (sign in for cloud sync)'
              ) : saveState === 'saving' ? (
                <>
                  <Loader2 className="h-2.5 w-2.5 animate-spin text-indigo-500" /> Syncing to
                  Supabase…
                </>
              ) : saveState === 'error' ? (
                <span className="text-rose-600 dark:text-rose-400">Sync error — saved locally</span>
              ) : (
                <>
                  <Cloud className="h-2.5 w-2.5 text-emerald-600 dark:text-emerald-400" /> Auto-synced
                  to Supabase
                </>
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Close Scratchpad (Ctrl+J)"
          className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-[#d5deec] dark:hover:bg-[#313c54] transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Action Bar */}
      <div className="flex items-center justify-between gap-1.5 mb-2.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePaste}
            title="Append clipboard text"
            className="px-2 py-1.5 rounded-lg bg-[#dce3ef] dark:bg-[#2a3347] hover:bg-[#cfd8e7] dark:hover:bg-[#343f57] border border-[#c2cde0] dark:border-[#3c4863] text-[11px] font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1 transition cursor-pointer"
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            Paste
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!text.trim()}
            title="Copy all scratchpad text"
            className="px-2 py-1.5 rounded-lg bg-[#dce3ef] dark:bg-[#2a3347] hover:bg-[#cfd8e7] dark:hover:bg-[#343f57] disabled:opacity-40 border border-[#c2cde0] dark:border-[#3c4863] text-[11px] font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1 transition cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleClear}
          disabled={!text.trim()}
          title="Clear scratchpad"
          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-100 dark:hover:bg-[#313c54] disabled:opacity-30 transition cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Scratchpad Editor */}
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Park rough prompts, AI snippets, URLs, or quick notes here while switching between tools…&#10;&#10;Tip: Highlight any lines and click 'Save to Knowledge Bank' below to turn a draft into a permanent prompt!"
        className="flex-1 w-full p-3 rounded-xl bg-[#f0f3f8] dark:bg-[#1a202e] border border-[#c4cfdf] dark:border-[#38445e] text-xs font-mono leading-relaxed text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
      />

      {/* Footer: word count + Promote to Knowledge Bank */}
      <div className="pt-3 mt-3 border-t border-[#c7d2e2] dark:border-[#36425c] flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono text-slate-600 dark:text-slate-400">
          {words} word{words === 1 ? '' : 's'} · {text.length} chars
        </span>

        <button
          type="button"
          onClick={handlePromote}
          disabled={!text.trim()}
          title="Turn scratchpad (or highlighted text) into a Knowledge Bank prompt"
          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-semibold text-white flex items-center gap-1.5 shadow-xs transition cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Save to Knowledge Bank
        </button>
      </div>
    </aside>
  );
};
