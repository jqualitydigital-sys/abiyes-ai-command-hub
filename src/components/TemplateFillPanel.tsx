import React, { useMemo, useState } from 'react';
import { Check, Copy, Wand2, X } from 'lucide-react';
import { copyTextToClipboard, extractVariables, fillTemplate } from '../lib/templates';
import type { KbPrompt } from '../types';

interface TemplateFillPanelProps {
  prompt: KbPrompt;
  onCopied: (prompt: KbPrompt) => void;
  onClose: () => void;
}

export const TemplateFillPanel: React.FC<TemplateFillPanelProps> = ({
  prompt,
  onCopied,
  onClose,
}) => {
  const variables = useMemo(() => extractVariables(prompt.prompt_text), [prompt.prompt_text]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const preview = useMemo(
    () => fillTemplate(prompt.prompt_text, values),
    [prompt.prompt_text, values]
  );

  const handleCopy = async () => {
    await copyTextToClipboard(preview);
    setCopied(true);
    onCopied(prompt);
    setTimeout(() => {
      setCopied(false);
      onClose();
    }, 650);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800/90">
        <div className="flex items-center gap-2 min-w-0">
          <Wand2 className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              Fill Template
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
        {variables.map((varName) => (
          <div key={varName}>
            <label className="block text-xs font-medium text-violet-700 dark:text-violet-300 font-mono mb-1">
              {`{{${varName}}}`}
            </label>
            <input
              type="text"
              value={values[varName] ?? ''}
              onChange={(e) => setValues((prev) => ({ ...prev, [varName]: e.target.value }))}
              placeholder={`Enter ${varName}...`}
              className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-[#0b0d12] border border-slate-300 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
        ))}

        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Live Preview
          </label>
          <pre className="p-3 rounded-xl bg-slate-50 dark:bg-[#0b0d12] border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 font-mono whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
            {preview}
          </pre>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 mt-3 border-t border-slate-200 dark:border-slate-800/90">
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white bg-slate-100 dark:bg-slate-800/70 hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 flex items-center gap-1.5 transition cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy Filled Prompt'}
        </button>
      </div>
    </div>
  );
};
