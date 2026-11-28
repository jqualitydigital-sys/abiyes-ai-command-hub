import type { AiToolTag, ToolId, WebToolId } from '../types';

export interface ToolMeta {
  id: ToolId;
  name: string;
  shortName: string;
  description: string;
  url?: string;
  kind: 'internal' | 'web' | 'desktop';
  shortcut: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  dotColor: string;
  cardLightBg: string;
  topBarColor: string;
}

export const WORKSPACE_TOOLS: ToolMeta[] = [
  {
    id: 'knowledge-bank',
    name: 'Knowledge Bank',
    shortName: 'Bank',
    description: 'Saved prompts, templates & lessons learned',
    kind: 'internal',
    shortcut: 'Alt+1',
    accentBg: 'bg-indigo-100/90 dark:bg-indigo-500/15',
    accentText: 'text-indigo-700 dark:text-indigo-300',
    accentBorder: 'border-indigo-300 dark:border-indigo-500/40',
    dotColor: 'bg-indigo-500 dark:bg-indigo-400',
    cardLightBg: 'bg-gradient-to-br from-indigo-50 to-violet-50/80 border-indigo-200/90 hover:border-indigo-400',
    topBarColor: 'bg-indigo-500',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    shortName: 'GPT',
    description: 'OpenAI ChatGPT workspace',
    url: 'https://chatgpt.com/',
    kind: 'web',
    shortcut: 'Alt+2',
    accentBg: 'bg-emerald-100/90 dark:bg-emerald-500/15',
    accentText: 'text-emerald-800 dark:text-emerald-300',
    accentBorder: 'border-emerald-300 dark:border-emerald-500/40',
    dotColor: 'bg-emerald-500 dark:bg-emerald-400',
    cardLightBg: 'bg-gradient-to-br from-emerald-50 to-teal-50/70 border-emerald-200/90 hover:border-emerald-400',
    topBarColor: 'bg-emerald-500',
  },
  {
    id: 'claude',
    name: 'Claude',
    shortName: 'Claude',
    description: 'Anthropic Claude AI workspace',
    url: 'https://claude.ai/',
    kind: 'web',
    shortcut: 'Alt+3',
    accentBg: 'bg-orange-100/90 dark:bg-orange-500/15',
    accentText: 'text-orange-800 dark:text-orange-300',
    accentBorder: 'border-orange-300 dark:border-orange-500/40',
    dotColor: 'bg-orange-500 dark:bg-orange-400',
    cardLightBg: 'bg-gradient-to-br from-orange-50 to-amber-50/70 border-orange-200/90 hover:border-orange-400',
    topBarColor: 'bg-orange-500',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    shortName: 'Gemini',
    description: 'Google Gemini workspace',
    url: 'https://gemini.google.com/app',
    kind: 'web',
    shortcut: 'Alt+4',
    accentBg: 'bg-sky-100/90 dark:bg-sky-500/15',
    accentText: 'text-sky-800 dark:text-sky-300',
    accentBorder: 'border-sky-300 dark:border-sky-500/40',
    dotColor: 'bg-sky-500 dark:bg-sky-400',
    cardLightBg: 'bg-gradient-to-br from-sky-50 to-blue-50/70 border-sky-200/90 hover:border-sky-400',
    topBarColor: 'bg-sky-500',
  },
  {
    id: 'notebooklm',
    name: 'NotebookLM',
    shortName: 'Notes',
    description: 'Google NotebookLM research studio',
    url: 'https://notebooklm.google.com/',
    kind: 'web',
    shortcut: 'Alt+5',
    accentBg: 'bg-amber-100/90 dark:bg-amber-500/15',
    accentText: 'text-amber-800 dark:text-amber-300',
    accentBorder: 'border-amber-300 dark:border-amber-500/40',
    dotColor: 'bg-amber-500 dark:bg-amber-400',
    cardLightBg: 'bg-gradient-to-br from-amber-50 to-yellow-50/70 border-amber-200/90 hover:border-amber-400',
    topBarColor: 'bg-amber-500',
  },
  {
    id: 'canva',
    name: 'Canva',
    shortName: 'Canva',
    description: 'Canva visual design studio',
    url: 'https://www.canva.com/',
    kind: 'web',
    shortcut: 'Alt+6',
    accentBg: 'bg-cyan-100/90 dark:bg-cyan-500/15',
    accentText: 'text-cyan-800 dark:text-cyan-300',
    accentBorder: 'border-cyan-300 dark:border-cyan-500/40',
    dotColor: 'bg-cyan-500 dark:bg-cyan-400',
    cardLightBg: 'bg-gradient-to-br from-cyan-50 to-sky-50/70 border-cyan-200/90 hover:border-cyan-400',
    topBarColor: 'bg-cyan-500',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    shortName: 'YT',
    description: 'YouTube research, tutorials & studio',
    url: 'https://www.youtube.com/',
    kind: 'web',
    shortcut: 'Alt+7',
    accentBg: 'bg-rose-100/90 dark:bg-rose-500/15',
    accentText: 'text-rose-800 dark:text-rose-300',
    accentBorder: 'border-rose-300 dark:border-rose-500/40',
    dotColor: 'bg-rose-500 dark:bg-rose-400',
    cardLightBg: 'bg-gradient-to-br from-rose-50 to-pink-50/70 border-rose-200/90 hover:border-rose-400',
    topBarColor: 'bg-rose-500',
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    shortName: 'AGY',
    description: 'Launch or focus Antigravity desktop app',
    kind: 'desktop',
    shortcut: 'Alt+8',
    accentBg: 'bg-fuchsia-100/90 dark:bg-fuchsia-500/15',
    accentText: 'text-fuchsia-800 dark:text-fuchsia-300',
    accentBorder: 'border-fuchsia-300 dark:border-fuchsia-500/40',
    dotColor: 'bg-fuchsia-500 dark:bg-fuchsia-400',
    cardLightBg: 'bg-gradient-to-br from-fuchsia-50 to-purple-50/70 border-fuchsia-200/90 hover:border-fuchsia-400',
    topBarColor: 'bg-fuchsia-500',
  },
];

export const WEB_TOOL_IDS: WebToolId[] = [
  'chatgpt',
  'claude',
  'gemini',
  'notebooklm',
  'canva',
  'youtube',
];

export function isWebTool(id: ToolId): id is WebToolId {
  return WEB_TOOL_IDS.includes(id as WebToolId);
}

export const AI_TOOL_BADGES: Record<
  AiToolTag,
  { label: string; bg: string; text: string; border: string; bar: string }
> = {
  all: {
    label: 'All AIs',
    bg: 'bg-indigo-100/80 dark:bg-slate-500/15',
    text: 'text-indigo-800 dark:text-slate-300',
    border: 'border-indigo-200 dark:border-slate-500/30',
    bar: 'bg-indigo-500',
  },
  chatgpt: {
    label: 'ChatGPT',
    bg: 'bg-emerald-100/90 dark:bg-emerald-500/15',
    text: 'text-emerald-800 dark:text-emerald-300',
    border: 'border-emerald-300 dark:border-emerald-500/30',
    bar: 'bg-emerald-500',
  },
  claude: {
    label: 'Claude',
    bg: 'bg-orange-100/90 dark:bg-orange-500/15',
    text: 'text-orange-800 dark:text-orange-300',
    border: 'border-orange-300 dark:border-orange-500/30',
    bar: 'bg-orange-500',
  },
  gemini: {
    label: 'Gemini',
    bg: 'bg-sky-100/90 dark:bg-sky-500/15',
    text: 'text-sky-800 dark:text-sky-300',
    border: 'border-sky-300 dark:border-sky-500/30',
    bar: 'bg-sky-500',
  },
  notebooklm: {
    label: 'NotebookLM',
    bg: 'bg-amber-100/90 dark:bg-amber-500/15',
    text: 'text-amber-800 dark:text-amber-300',
    border: 'border-amber-300 dark:border-amber-500/30',
    bar: 'bg-amber-500',
  },
  canva: {
    label: 'Canva',
    bg: 'bg-cyan-100/90 dark:bg-cyan-500/15',
    text: 'text-cyan-800 dark:text-cyan-300',
    border: 'border-cyan-300 dark:border-cyan-500/30',
    bar: 'bg-cyan-500',
  },
  youtube: {
    label: 'YouTube',
    bg: 'bg-rose-100/90 dark:bg-rose-500/15',
    text: 'text-rose-800 dark:text-rose-300',
    border: 'border-rose-300 dark:border-rose-500/30',
    bar: 'bg-rose-500',
  },
  antigravity: {
    label: 'Antigravity',
    bg: 'bg-fuchsia-100/90 dark:bg-fuchsia-500/15',
    text: 'text-fuchsia-800 dark:text-fuchsia-300',
    border: 'border-fuchsia-300 dark:border-fuchsia-500/30',
    bar: 'bg-fuchsia-500',
  },
};

export const SUGGESTED_CATEGORIES = [
  'General',
  'Coding',
  'Writing',
  'Research',
  'Design',
  'Video',
  'Brainstorming',
  'Strategy',
  'Learning',
  'Workflow',
];
