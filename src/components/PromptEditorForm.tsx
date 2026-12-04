import React, { useMemo, useState } from 'react';
import { ClipboardPaste, Sparkles, Star, X } from 'lucide-react';
import { AI_TOOL_BADGES, SUGGESTED_CATEGORIES } from '../lib/tools';
import { extractVariables, readTextFromClipboard } from '../lib/templates';
import type { AiToolTag, KbFolder, KbPrompt, KbPromptInput } from '../types';

interface PromptEditorFormProps {
  initialPrompt?: KbPrompt | null;
  folders: KbFolder[];
  defaultFolderId?: number | null;
  defaultAiTool?: AiToolTag;
  defaultPromptText?: string;
  compact?: boolean;
  onSave: (input: KbPromptInput, changeNote: string) => Promise<void>;
  onCancel: () => void;
}

const TOOL_OPTIONS: AiToolTag[] = [
  'all',
  'chatgpt',
  'claude',
  'gemini',
  'perplexity',
  'copilot',
  'notebooklm',
  'canva',
  'youtube',
  'appsscript',
  'aistudio',
  'github',
  'supabase',
  'googlevids',
  'googleflow',
  'vercel',
  'gmail',
  'yahoomail',
  'colab',
  'googledrive',
  'antigravity',
];

export const PromptEditorForm: React.FC<PromptEditorFormProps> = ({
  initialPrompt,
  folders,
  defaultFolderId = null,
  defaultAiTool = 'all',
  defaultPromptText = '',
  compact = false,
  onSave,
  onCancel,
}) => {
  const [title, setTitle] = useState(initialPrompt?.title ?? '');
  const [promptText, setPromptText] = useState(initialPrompt?.prompt_text ?? defaultPromptText);
  const [aiTool, setAiTool] = useState<AiToolTag>(initialPrompt?.ai_tool ?? defaultAiTool);
  const [folderId, setFolderId] = useState<number | null>(
    initialPrompt ? initialPrompt.folder_id : defaultFolderId
  );
  const [category, setCategory] = useState(initialPrompt?.category ?? 'General');
  const [tagsRaw, setTagsRaw] = useState(initialPrompt?.tags.join(', ') ?? '');
  const [outcomeNotes, setOutcomeNotes] = useState(initialPrompt?.outcome_notes ?? '');
  const [isFavorite, setIsFavorite] = useState(initialPrompt?.is_favorite ?? false);
  const [changeNote, setChangeNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detectedVars = useMemo(() => extractVariables(promptText), [promptText]);

  const handlePasteClipboard = async () => {
    const clip = await readTextFromClipboard();
    if (clip.trim()) {
      setPromptText((prev) => (prev.trim() ? `${prev}\n${clip}` : clip));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !promptText.trim()) {
      setError('Please enter both a title and prompt text.');
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const tags = tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await onSave(
        {
          folder_id: folderId,
          title: title.trim(),
          prompt_text: promptText.trim(),
          ai_tool: aiTool,
          category: category.trim() || 'General',
          tags,
          outcome_notes: outcomeNotes.trim(),
          is_favorite: isFavorite,
        },
        changeNote.trim()
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save prompt.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#cfd8e6] dark:border-[#36425c]">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {initialPrompt ? 'Edit Prompt' : 'Save New Prompt'}
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsFavorite((v) => !v)}
            title={isFavorite ? 'Remove from Favorites' : 'Pin as Favorite'}
            className={`p-1.5 rounded-lg border transition cursor-pointer ${
              isFavorite
                ? 'bg-amber-200/80 dark:bg-amber-500/20 border-amber-400 dark:border-amber-400/40 text-amber-800 dark:text-amber-300'
                : 'bg-[#e2e8f1] dark:bg-[#1c2230] border-[#c4cfdf] dark:border-[#38445e] text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-300'
            }`}
          >
            <Star className={`h-4 w-4 ${isFavorite ? 'fill-amber-500 dark:fill-amber-300' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#dfe6f1] dark:hover:bg-[#313c54] transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Executive Summary from Research Notes"
            className="w-full px-3 py-2 text-sm rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* AI Tool Selector */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Best AI Tool
          </label>
          <div className="flex flex-wrap gap-1.5">
            {TOOL_OPTIONS.map((tool) => {
              const badge = AI_TOOL_BADGES[tool];
              const active = aiTool === tool;
              return (
                <button
                  key={tool}
                  type="button"
                  onClick={() => setAiTool(tool)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                    active
                      ? `${badge.bg} ${badge.text} ${badge.border}`
                      : 'bg-[#e2e8f1] dark:bg-[#1c2230] border-[#c4cfdf] dark:border-[#38445e] text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {badge.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Prompt Body */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Prompt{' '}
              <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                (use {'{{variable}}'} for reusable blanks)
              </span>
            </label>
            <button
              type="button"
              onClick={handlePasteClipboard}
              className="text-[11px] text-indigo-700 dark:text-indigo-300 hover:text-indigo-500 dark:hover:text-indigo-200 flex items-center gap-1 cursor-pointer"
            >
              <ClipboardPaste className="h-3 w-3" />
              Paste Clipboard
            </button>
          </div>
          <textarea
            required
            rows={compact ? 5 : 7}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Write or paste your prompt here...&#10;Tip: Use {{topic}} or {{audience}} to turn this into a fillable template."
            className="w-full px-3 py-2 text-sm font-mono leading-relaxed rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500 resize-y"
          />
          {detectedVars.length > 0 && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                Template variables:
              </span>
              {detectedVars.map((v) => (
                <span
                  key={v}
                  className="px-2 py-0.5 rounded-md bg-violet-200/70 dark:bg-violet-500/20 border border-violet-300 dark:border-violet-400/35 text-violet-900 dark:text-violet-200 text-[11px] font-mono"
                >
                  {`{{${v}}}`}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Project Folder + Category + Tags */}
        <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-3'} gap-3`}>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Project Folder
            </label>
            <select
              value={folderId === null ? '' : String(folderId)}
              onChange={(e) => setFolderId(e.target.value ? Number(e.target.value) : null)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="">Unfiled</option>
              {folders.map((f) => (
                <option key={f.id} value={String(f.id)}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Category
            </label>
            <input
              type="text"
              list="kb-category-suggestions"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="General"
              className="w-full px-3 py-2 text-sm rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />
            <datalist id="kb-category-suggestions">
              {SUGGESTED_CATEGORIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Tags <span className="text-[11px] font-normal text-slate-500">(comma)</span>
            </label>
            <input
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="copywriting, youtube"
              className="w-full px-3 py-2 text-sm rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Outcome & Lessons Learned */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Outcome &amp; Lessons Learned
          </label>
          <textarea
            rows={3}
            value={outcomeNotes}
            onChange={(e) => setOutcomeNotes(e.target.value)}
            placeholder="What worked well? Which model gave the best result? Paste a key snippet or takeaway..."
            className="w-full px-3 py-2 text-sm rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500 resize-y"
          />
        </div>

        {/* Optional version change note when editing */}
        {initialPrompt && (
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Version Note{' '}
              <span className="text-[11px] font-normal text-slate-500">(optional)</span>
            </label>
            <input
              type="text"
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
              placeholder="e.g., Added tone constraint for tighter output"
              className="w-full px-3 py-2 text-sm rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}

        {error && (
          <div className="text-xs text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/30 rounded-xl p-2.5">
            {error}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 mt-3 border-t border-[#cfd8e6] dark:border-[#36425c]">
        <button
          type="button"
          onClick={onCancel}
          className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white bg-[#dfe6f1] dark:bg-[#313c54] hover:bg-[#cfd8e6] dark:hover:bg-[#3c4966] transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition cursor-pointer"
        >
          {saving ? 'Saving…' : initialPrompt ? 'Save & Version' : 'Save to Knowledge Bank'}
        </button>
      </div>
    </form>
  );
};
