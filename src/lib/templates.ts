import type { KbPrompt } from '../types';
import { AI_TOOL_BADGES } from './tools';

const VAR_REGEX = /\{\{\s*([a-zA-Z0-9_ -]+?)\s*\}\}/g;

/**
 * Extracts unique {{variable}} names from a prompt template in order of appearance.
 */
export function extractVariables(promptText: string): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  let match: RegExpExecArray | null;
  VAR_REGEX.lastIndex = 0;

  while ((match = VAR_REGEX.exec(promptText)) !== null) {
    const key = match[1].trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      ordered.push(key);
    }
  }
  return ordered;
}

/**
 * Replaces every {{variable}} occurrence with the supplied user value.
 */
export function fillTemplate(promptText: string, values: Record<string, string>): string {
  return promptText.replace(VAR_REGEX, (_full, rawName: string) => {
    const key = rawName.trim();
    const val = values[key];
    return val !== undefined && val !== '' ? val : `{{${key}}}`;
  });
}

export async function copyTextToClipboard(text: string): Promise<void> {
  if (window.aiHub?.writeClipboard) {
    await window.aiHub.writeClipboard(text);
    return;
  }
  await navigator.clipboard.writeText(text);
}

export async function readTextFromClipboard(): Promise<string> {
  if (window.aiHub?.readClipboard) {
    return window.aiHub.readClipboard();
  }
  try {
    return await navigator.clipboard.readText();
  } catch {
    return '';
  }
}

export function exportPromptsAsJson(prompts: KbPrompt[]): void {
  const blob = new Blob([JSON.stringify(prompts, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `knowledge-bank-${new Date().toISOString().slice(0, 10)}.json`);
}

export function exportPromptsAsMarkdown(prompts: KbPrompt[]): void {
  const lines: string[] = [
    "# Abiye's AI Command Hub — Knowledge Bank Export",
    `_Exported on ${new Date().toLocaleString()}_`,
    '',
  ];

  for (const p of prompts) {
    const toolLabel = AI_TOOL_BADGES[p.ai_tool]?.label ?? p.ai_tool;
    lines.push(`## ${p.is_favorite ? '★ ' : ''}${p.title}`);
    lines.push(
      `**Tool:** ${toolLabel} | **Category:** ${p.category} | **Used:** ${p.use_count}×${
        p.tags.length ? ` | **Tags:** ${p.tags.map((t) => `\`${t}\``).join(', ')}` : ''
      }`
    );
    lines.push('');
    lines.push('```text');
    lines.push(p.prompt_text);
    lines.push('```');
    if (p.outcome_notes.trim()) {
      lines.push('');
      lines.push(`> **Outcome & Lessons Learned:** ${p.outcome_notes.trim().replace(/\n/g, '\n> ')}`);
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  triggerDownload(blob, `knowledge-bank-${new Date().toISOString().slice(0, 10)}.md`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
