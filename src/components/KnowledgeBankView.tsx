import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  Copy,
  Download,
  Edit3,
  Folder,
  FolderPlus,
  History,
  Lightbulb,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Wand2,
  RefreshCw,
  ArrowUpRight,
  Sun,
  Moon,
  PanelRight,
  Maximize2,
  NotebookPen,
  X,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { AI_TOOL_BADGES, FOLDER_COLORS, WORKSPACE_TOOLS } from '../lib/tools';
import {
  exportPromptsAsJson,
  exportPromptsAsMarkdown,
  extractVariables,
} from '../lib/templates';
import type {
  AiToolTag,
  DockMode,
  FolderColor,
  KbFolder,
  KbPrompt,
  ThemeMode,
  ToolId,
} from '../types';
import { AuthCard } from './AuthCard';

interface KnowledgeBankViewProps {
  user: User | null;
  prompts: KbPrompt[];
  folders: KbFolder[];
  selectedFolder: 'ALL' | 'UNFILED' | number;
  loading: boolean;
  theme: ThemeMode;
  dockMode: DockMode;
  scratchpadOpen: boolean;
  isElectron: boolean;
  lastLaunchedTool: ToolId | null;
  onSelectFolder: (folder: 'ALL' | 'UNFILED' | number) => void;
  onCreateFolder: (name: string, color: FolderColor) => Promise<void>;
  onDeleteFolder: (folder: KbFolder) => Promise<void>;
  onToggleTheme: () => void;
  onToggleDock: () => void;
  onToggleScratchpad: () => void;
  onRefresh: () => void;
  onCreateNew: () => void;
  onEdit: (prompt: KbPrompt) => void;
  onDelete: (prompt: KbPrompt) => void;
  onToggleFavorite: (prompt: KbPrompt) => void;
  onUsePrompt: (prompt: KbPrompt) => void;
  onOpenHistory: (prompt: KbPrompt) => void;
  onSelectWorkspaceTool: (id: ToolId) => void;
}

const TOOL_FILTERS: AiToolTag[] = [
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

const FOLDER_COLOR_OPTIONS: FolderColor[] = [
  'indigo',
  'emerald',
  'amber',
  'rose',
  'sky',
  'violet',
  'teal',
  'orange',
];

export const KnowledgeBankView: React.FC<KnowledgeBankViewProps> = ({
  user,
  prompts,
  folders,
  selectedFolder,
  loading,
  theme,
  dockMode,
  scratchpadOpen,
  isElectron,
  lastLaunchedTool,
  onSelectFolder,
  onCreateFolder,
  onDeleteFolder,
  onToggleTheme,
  onToggleDock,
  onToggleScratchpad,
  onRefresh,
  onCreateNew,
  onEdit,
  onDelete,
  onToggleFavorite,
  onUsePrompt,
  onOpenHistory,
  onSelectWorkspaceTool,
}) => {
  const [search, setSearch] = useState('');
  const [toolFilter, setToolFilter] = useState<AiToolTag>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'most-used' | 'alpha'>('recent');
  const [exportOpen, setExportOpen] = useState(false);

  // Inline New Folder form state
  const [addingFolder, setAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState<FolderColor>('indigo');
  const [creatingFolder, setCreatingFolder] = useState(false);

  const isDocked = dockMode !== 'full';

  const folderMap = useMemo(() => {
    const map = new Map<number, KbFolder>();
    folders.forEach((f) => map.set(f.id, f));
    return map;
  }, [folders]);

  const folderCounts = useMemo(() => {
    const counts = new Map<number, number>();
    let unfiled = 0;
    for (const p of prompts) {
      if (p.folder_id === null) {
        unfiled += 1;
      } else {
        counts.set(p.folder_id, (counts.get(p.folder_id) ?? 0) + 1);
      }
    }
    return { counts, unfiled };
  }, [prompts]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    prompts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['ALL', ...Array.from(set).sort()];
  }, [prompts]);

  const filteredPrompts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = prompts.filter((p) => {
      if (selectedFolder === 'UNFILED' && p.folder_id !== null) return false;
      if (typeof selectedFolder === 'number' && p.folder_id !== selectedFolder) return false;
      if (toolFilter !== 'all' && p.ai_tool !== toolFilter && p.ai_tool !== 'all') return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (favoritesOnly && !p.is_favorite) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.prompt_text.toLowerCase().includes(q) ||
        p.outcome_notes.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'most-used') {
        if (b.use_count !== a.use_count) return b.use_count - a.use_count;
        return b.updated_at.localeCompare(a.updated_at);
      }
      if (sortBy === 'alpha') {
        return a.title.localeCompare(b.title);
      }
      if (a.is_favorite !== b.is_favorite) return a.is_favorite ? -1 : 1;
      return b.updated_at.localeCompare(a.updated_at);
    });
  }, [prompts, selectedFolder, search, toolFilter, categoryFilter, favoritesOnly, sortBy]);

  const stats = useMemo(() => {
    const totalUses = prompts.reduce((acc, p) => acc + p.use_count, 0);
    const favCount = prompts.filter((p) => p.is_favorite).length;
    const templatesCount = prompts.filter((p) => extractVariables(p.prompt_text).length > 0).length;
    return { total: prompts.length, favCount, totalUses, templatesCount };
  }, [prompts]);

  const handleSubmitFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    setCreatingFolder(true);
    try {
      await onCreateFolder(newFolderName.trim(), newFolderColor);
      setNewFolderName('');
      setAddingFolder(false);
    } finally {
      setCreatingFolder(false);
    }
  };

  const launchableTools = WORKSPACE_TOOLS.filter((t) => t.id !== 'knowledge-bank');

  return (
    <div className="flex-1 h-full overflow-y-auto bg-gradient-to-br from-[#dbe2ec] via-[#e2e8f0] to-[#d9e0ec] dark:from-[#1c2230] dark:via-[#1e2433] dark:to-[#1b2232] transition-colors">
      <div
        className={`max-w-7xl mx-auto ${
          isDocked ? 'px-3.5 py-4 space-y-4' : 'px-6 py-6 space-y-6'
        }`}
      >
        {/* Executive Header Banner */}
        <div
          className={`${
            isDocked ? 'p-3.5' : 'px-5 py-4'
          } rounded-2xl bg-gradient-to-r from-[#283556] via-[#313e69] to-[#3c366b] dark:from-[#26314c] dark:via-[#2c3759] dark:to-[#332f58] border border-[#3d4d78] dark:border-[#43527a] shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-3.5`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center text-indigo-100">
              <BookMarked className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1
                className={`${
                  isDocked ? 'text-base' : 'text-xl'
                } font-bold text-white tracking-tight truncate`}
              >
                Abiye&apos;s AI Command Hub
              </h1>
              {!isDocked && (
                <p className="text-xs text-slate-200/85">
                  Launch your daily AI &amp; builder tools in Chrome &amp; organize your Knowledge
                  Bank in Supabase.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={onToggleScratchpad}
              title="Toggle Quick Scratchpad (Ctrl+J)"
              className={`px-2.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                scratchpadOpen
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xs font-semibold'
                  : 'bg-white/12 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <NotebookPen className="h-3.5 w-3.5" />
              {!isDocked && 'Scratchpad'}
            </button>

            {isElectron && (
              <button
                type="button"
                onClick={onToggleDock}
                title={
                  isDocked
                    ? 'Expand back to full dashboard'
                    : 'Snap beside Chrome so your Knowledge Bank stays visible while using AIs'
                }
                className={`px-2.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  isDocked
                    ? 'bg-indigo-100 text-indigo-900 border-indigo-200 dark:bg-indigo-500 dark:text-white dark:border-indigo-400'
                    : 'bg-white/12 hover:bg-white/20 text-white border-white/20'
                }`}
              >
                {isDocked ? (
                  <>
                    <Maximize2 className="h-3.5 w-3.5" />
                    Expand
                  </>
                ) : (
                  <>
                    <PanelRight className="h-3.5 w-3.5" />
                    Side-by-Side Dock
                  </>
                )}
              </button>
            )}

            {!isDocked && (
              <button
                type="button"
                onClick={onToggleTheme}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="px-3 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-xs font-medium text-white flex items-center gap-1.5 transition cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-300" />
                    Light
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-sky-200" />
                    Dark
                  </>
                )}
              </button>
            )}

            {user && (
              <>
                <button
                  type="button"
                  onClick={onRefresh}
                  title="Refresh from Supabase"
                  className="p-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white transition cursor-pointer"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>

                {!isDocked && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setExportOpen((v) => !v)}
                      disabled={prompts.length === 0}
                      className="px-3 py-2 rounded-xl bg-white/12 hover:bg-white/20 disabled:opacity-40 border border-white/20 text-xs font-medium text-white flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export
                    </button>
                    {exportOpen && (
                      <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-[#eef2f7] dark:bg-[#262e40] border border-[#c4cfdf] dark:border-[#3c4863] shadow-xl py-1 z-30">
                        <button
                          type="button"
                          onClick={() => {
                            exportPromptsAsMarkdown(prompts);
                            setExportOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 text-xs text-slate-800 dark:text-slate-100 hover:bg-[#dfe6f1] dark:hover:bg-[#313c54] cursor-pointer"
                        >
                          Export as Markdown (.md)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            exportPromptsAsJson(prompts);
                            setExportOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 text-xs text-slate-800 dark:text-slate-100 hover:bg-[#dfe6f1] dark:hover:bg-[#313c54] cursor-pointer"
                        >
                          Export as JSON (.json)
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={onCreateNew}
                  className="px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  New Prompt
                </button>
              </>
            )}
          </div>
        </div>

        {/* Quick-Launch AI & Builder Tool Strip */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Launch Your AI &amp; Builder Tools
            </h2>
            {!isDocked && (
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                Opens in your logged-in Google Chrome profile (zero Google sign-in blocks)
              </span>
            )}
          </div>

          {isDocked ? (
            <div className="flex flex-wrap gap-1.5">
              {launchableTools.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onSelectWorkspaceTool(tool.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 transition cursor-pointer shadow-xs ${
                    lastLaunchedTool === tool.id
                      ? `${tool.accentBg} ${tool.accentText} ${tool.accentBorder} ring-2 ring-indigo-400/50`
                      : `${tool.accentBg} ${tool.accentText} ${tool.accentBorder} opacity-95 hover:opacity-100`
                  }`}
                >
                  <span>{tool.name}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
              {launchableTools.map((tool) => {
                const isLast = lastLaunchedTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onSelectWorkspaceTool(tool.id)}
                    className={`group relative overflow-hidden text-left p-3.5 rounded-2xl ${tool.cardLightBg} dark:bg-[#262e40] dark:hover:bg-[#2d364b] border shadow-xs hover:shadow-md transition flex flex-col justify-between gap-2.5 cursor-pointer ${
                      isLast
                        ? 'ring-2 ring-indigo-500/50 dark:border-indigo-400/70'
                        : 'dark:border-[#3a4661] dark:hover:border-[#4e5d80]'
                    }`}
                  >
                    <span className={`absolute top-0 left-0 right-0 h-1 ${tool.topBarColor}`} />
                    <div className="flex items-center justify-between pt-0.5">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold border ${tool.accentBg} ${tool.accentText} ${tool.accentBorder}`}
                      >
                        {tool.name}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-600 dark:text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                    </div>
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                      {tool.description}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400 font-mono">
                      <span>{tool.kind === 'desktop' ? 'Desktop App' : 'Chrome'}</span>
                      <span>{tool.shortcut}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Auth Gate OR Knowledge Bank */}
        {!user ? (
          <div className="py-6 flex flex-col items-center justify-center">
            <AuthCard compact={isDocked} />
          </div>
        ) : (
          <>
            {/* Balanced Executive Stats Strip */}
            {!isDocked && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  {
                    label: 'Saved Prompts',
                    value: stats.total,
                    card: 'bg-[#e8edf6] border-[#c2cde0] dark:bg-[#262e40] dark:border-[#3a4661]',
                    labelColor: 'text-slate-700 dark:text-slate-300',
                    valColor: 'text-indigo-800 dark:text-indigo-300',
                  },
                  {
                    label: 'Project Folders',
                    value: folders.length,
                    card: 'bg-[#f0ede5] border-[#d6ccb6] dark:bg-[#262e40] dark:border-[#3a4661]',
                    labelColor: 'text-slate-700 dark:text-slate-300',
                    valColor: 'text-amber-800 dark:text-amber-300',
                  },
                  {
                    label: 'Smart Templates',
                    value: stats.templatesCount,
                    card: 'bg-[#edeaf4] border-[#ccc2de] dark:bg-[#262e40] dark:border-[#3a4661]',
                    labelColor: 'text-slate-700 dark:text-slate-300',
                    valColor: 'text-violet-800 dark:text-violet-300',
                  },
                  {
                    label: 'Total Prompt Uses',
                    value: stats.totalUses,
                    card: 'bg-[#e6f0ec] border-[#bcd4ca] dark:bg-[#262e40] dark:border-[#3a4661]',
                    labelColor: 'text-slate-700 dark:text-slate-300',
                    valColor: 'text-emerald-800 dark:text-emerald-300',
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`px-4 py-3 rounded-2xl border shadow-xs flex items-center justify-between ${stat.card}`}
                  >
                    <span className={`text-xs font-medium ${stat.labelColor}`}>{stat.label}</span>
                    <span className={`text-lg font-bold font-mono ${stat.valColor}`}>
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Project Folders Bar */}
            <div className="p-3 rounded-2xl bg-[#eef2f7] dark:bg-[#262e40] border border-[#c5d0e0] dark:border-[#3a4661] shadow-xs space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  <Folder className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  Project Folders
                </div>
                <button
                  type="button"
                  onClick={() => setAddingFolder((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-[#e2e8f1] dark:bg-[#1c2230] hover:bg-indigo-100 dark:hover:bg-indigo-500/20 border border-[#bfcadb] dark:border-[#38445e] text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 flex items-center gap-1 transition cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                  New Folder
                </button>
              </div>

              {addingFolder && (
                <form
                  onSubmit={handleSubmitFolder}
                  className="p-2.5 rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] flex flex-wrap items-center gap-2"
                >
                  <input
                    type="text"
                    autoFocus
                    required
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="Folder name (e.g., YouTube Scripts, Apps Script, Personal Apps)"
                    className="flex-1 min-w-[180px] px-2.5 py-1.5 text-xs rounded-lg bg-[#f0f3f8] dark:bg-[#262e40] border border-[#bfcadb] dark:border-[#3c4863] text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                  <div className="flex items-center gap-1">
                    {FOLDER_COLOR_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewFolderColor(c)}
                        title={c}
                        className={`h-5 w-5 rounded-full ${FOLDER_COLORS[c].dot} transition cursor-pointer ${
                          newFolderColor === c
                            ? 'ring-2 ring-offset-2 ring-slate-700 dark:ring-white dark:ring-offset-[#1c2230] scale-110'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="submit"
                      disabled={creatingFolder}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white cursor-pointer"
                    >
                      {creatingFolder ? 'Adding…' : 'Create'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingFolder(false)}
                      className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              )}

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => onSelectFolder('ALL')}
                  className={`px-2.5 py-1 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                    selectedFolder === 'ALL'
                      ? 'bg-indigo-200/80 dark:bg-indigo-500/25 border-indigo-400 dark:border-indigo-400/50 text-indigo-900 dark:text-indigo-200'
                      : 'bg-[#e2e8f1] dark:bg-[#1c2230] border-[#c4cfdf] dark:border-[#38445e] text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  <span>All Prompts</span>
                  <span className="text-[10px] opacity-75 font-mono">{prompts.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectFolder('UNFILED')}
                  className={`px-2.5 py-1 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                    selectedFolder === 'UNFILED'
                      ? 'bg-slate-300/80 dark:bg-slate-500/30 border-slate-500 dark:border-slate-400/50 text-slate-900 dark:text-slate-100'
                      : 'bg-[#e2e8f1] dark:bg-[#1c2230] border-[#c4cfdf] dark:border-[#38445e] text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  <span>Unfiled</span>
                  <span className="text-[10px] opacity-75 font-mono">{folderCounts.unfiled}</span>
                </button>

                {folders.map((folder) => {
                  const style = FOLDER_COLORS[folder.color] ?? FOLDER_COLORS.indigo;
                  const active = selectedFolder === folder.id;
                  const count = folderCounts.counts.get(folder.id) ?? 0;

                  return (
                    <div
                      key={folder.id}
                      className={`group flex items-center rounded-xl border transition ${
                        active
                          ? `${style.activeBg} ${style.activeBorder} ${style.activeText}`
                          : 'bg-[#e2e8f1] dark:bg-[#1c2230] border-[#c4cfdf] dark:border-[#38445e] text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectFolder(folder.id)}
                        className="px-2.5 py-1 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                      >
                        <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                        <span>{folder.name}</span>
                        <span className="text-[10px] opacity-75 font-mono">{count}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteFolder(folder)}
                        title={`Delete folder "${folder.name}" (prompts stay safe as Unfiled)`}
                        className="pr-2 pl-0.5 py-1 opacity-40 hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Search & Filter Bar */}
            <div
              className={`${
                isDocked ? 'p-3' : 'p-3.5'
              } rounded-2xl bg-[#eef2f7] dark:bg-[#262e40] border border-[#c5d0e0] dark:border-[#3a4661] shadow-xs space-y-2.5`}
            >
              <div className={`flex ${isDocked ? 'flex-col' : 'flex-col md:flex-row'} gap-2`}>
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search prompts, tags, or lessons learned..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-[#f5f7fb] dark:focus:bg-[#1a202e]"
                  />
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'ALL' ? 'All Categories' : cat}
                      </option>
                    ))}
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'recent' | 'most-used' | 'alpha')}
                    className="px-2.5 py-1.5 text-xs rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#bfcadb] dark:border-[#38445e] text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="recent">Pinned &amp; Recent</option>
                    <option value="most-used">Most Used</option>
                    <option value="alpha">A → Z</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setFavoritesOnly((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1 transition cursor-pointer ${
                      favoritesOnly
                        ? 'bg-amber-200/80 dark:bg-amber-500/25 border-amber-400 dark:border-amber-400/50 text-amber-900 dark:text-amber-200'
                        : 'bg-[#e2e8f1] dark:bg-[#1c2230] border-[#bfcadb] dark:border-[#38445e] text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        favoritesOnly ? 'fill-amber-500 dark:fill-amber-300' : ''
                      }`}
                    />
                    {!isDocked && 'Favorites'}
                  </button>
                </div>
              </div>

              {/* AI Tool filter pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {TOOL_FILTERS.map((tool) => {
                  const badge = AI_TOOL_BADGES[tool];
                  const active = toolFilter === tool;
                  return (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => setToolFilter(tool)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                        active
                          ? `${badge.bg} ${badge.text} ${badge.border} shadow-xs`
                          : 'bg-[#e2e8f1] dark:bg-[#1c2230] border-[#c4cfdf] dark:border-[#38445e] text-slate-700 dark:text-slate-300 hover:border-indigo-400 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {badge.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prompt Cards Grid */}
            {loading && prompts.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-600 dark:text-slate-300">
                Loading your Knowledge Bank from Supabase…
              </div>
            ) : filteredPrompts.length === 0 ? (
              <div className="py-12 px-5 rounded-2xl bg-[#eef2f7] dark:bg-[#262e40] border border-dashed border-[#b6c3d6] dark:border-[#42506d] text-center space-y-3 shadow-xs">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white mx-auto shadow-md">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {prompts.length === 0
                    ? 'Your Knowledge Bank is ready'
                    : 'No prompts match these filters'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  {prompts.length === 0
                    ? 'Save your first prompt here — or press Ctrl+Shift+K anytime while working in Chrome or Antigravity.'
                    : 'Try switching to "All Prompts" or clearing your search.'}
                </p>
                {prompts.length === 0 && (
                  <button
                    type="button"
                    onClick={onCreateNew}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-sm cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Your First Prompt
                  </button>
                )}
              </div>
            ) : (
              <div
                className={`grid ${
                  isDocked
                    ? 'grid-cols-1 gap-3'
                    : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
                } pb-8`}
              >
                {filteredPrompts.map((prompt) => {
                  const badge = AI_TOOL_BADGES[prompt.ai_tool] ?? AI_TOOL_BADGES.all;
                  const vars = extractVariables(prompt.prompt_text);
                  const folder = prompt.folder_id ? folderMap.get(prompt.folder_id) : undefined;
                  const folderStyle = folder
                    ? FOLDER_COLORS[folder.color] ?? FOLDER_COLORS.indigo
                    : null;

                  return (
                    <article
                      key={prompt.id}
                      className="relative overflow-hidden rounded-2xl bg-[#f0f3f8] dark:bg-[#262e40] border border-[#c5d0e0] dark:border-[#3a4661] hover:border-indigo-400 dark:hover:border-[#526389] p-3.5 pt-4 flex flex-col justify-between gap-2.5 transition shadow-xs hover:shadow-md"
                    >
                      {/* Colored AI accent bar along top of card */}
                      <span className={`absolute top-0 left-0 right-0 h-1 ${badge.bar}`} />

                      <div className="space-y-2">
                        {/* Header row */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap mb-1">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                              >
                                {badge.label}
                              </span>
                              {folder && folderStyle && (
                                <button
                                  type="button"
                                  onClick={() => onSelectFolder(folder.id)}
                                  className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#dfe6f1] dark:bg-[#323d54] text-slate-800 dark:text-slate-200 flex items-center gap-1 hover:underline cursor-pointer"
                                >
                                  <span className={`h-1.5 w-1.5 rounded-full ${folderStyle.dot}`} />
                                  {folder.name}
                                </button>
                              )}
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#dfe6f1] dark:bg-[#323d54] text-slate-700 dark:text-slate-200">
                                {prompt.category}
                              </span>
                              {vars.length > 0 && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] bg-violet-200/70 dark:bg-violet-500/20 border border-violet-300 dark:border-violet-400/35 text-violet-900 dark:text-violet-200 font-mono">
                                  {vars.length} var{vars.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                              {prompt.title}
                            </h3>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleFavorite(prompt)}
                            title={prompt.is_favorite ? 'Unpin favorite' : 'Pin favorite'}
                            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-300 transition cursor-pointer shrink-0"
                          >
                            <Star
                              className={`h-4 w-4 ${
                                prompt.is_favorite ? 'fill-amber-500 text-amber-500' : ''
                              }`}
                            />
                          </button>
                        </div>

                        {/* Prompt snippet */}
                        <pre className="p-2.5 rounded-xl bg-[#e3e9f2] dark:bg-[#1c2230] border border-[#c8d2e2] dark:border-[#36425c] text-xs text-slate-800 dark:text-slate-100 font-mono whitespace-pre-wrap line-clamp-4 leading-relaxed">
                          {prompt.prompt_text}
                        </pre>

                        {/* Outcome & Lessons Learned */}
                        {prompt.outcome_notes && (
                          <div className="p-2 rounded-xl bg-amber-100/70 dark:bg-amber-500/12 border border-amber-300/80 dark:border-amber-400/25 flex items-start gap-2">
                            <Lightbulb className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                            <p className="text-[11px] text-amber-950 dark:text-amber-100/90 line-clamp-3 leading-relaxed">
                              {prompt.outcome_notes}
                            </p>
                          </div>
                        )}

                        {/* Tags */}
                        {prompt.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {prompt.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-full bg-[#dfe6f1] dark:bg-[#323d54] text-slate-700 dark:text-slate-300 text-[10px] font-medium"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Action Footer */}
                      <div className="pt-2 border-t border-[#cfd8e6] dark:border-[#36425c] flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">
                          Used {prompt.use_count}×
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onUsePrompt(prompt)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                              vars.length > 0
                                ? 'bg-violet-600 hover:bg-violet-500 text-white border border-violet-600 dark:bg-violet-500/25 dark:hover:bg-violet-500/40 dark:text-violet-200 dark:border-violet-400/40'
                                : 'bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-600 dark:bg-indigo-500/25 dark:hover:bg-indigo-500/40 dark:text-indigo-200 dark:border-indigo-400/40'
                            }`}
                          >
                            {vars.length > 0 ? (
                              <>
                                <Wand2 className="h-3.5 w-3.5" />
                                Fill &amp; Copy
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenHistory(prompt)}
                            title="Version history"
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-300 hover:bg-[#dfe6f1] dark:hover:bg-[#323d54] transition cursor-pointer"
                          >
                            <History className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(prompt)}
                            title="Edit prompt"
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-white hover:bg-[#dfe6f1] dark:hover:bg-[#323d54] transition cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(prompt)}
                            title="Delete prompt"
                            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-100 dark:hover:bg-[#323d54] transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
