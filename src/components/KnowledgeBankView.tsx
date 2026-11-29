import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  Copy,
  Download,
  Edit3,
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
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { AI_TOOL_BADGES, WORKSPACE_TOOLS } from '../lib/tools';
import {
  exportPromptsAsJson,
  exportPromptsAsMarkdown,
  extractVariables,
} from '../lib/templates';
import type { AiToolTag, DockMode, KbPrompt, ThemeMode, ToolId } from '../types';
import { AuthCard } from './AuthCard';

interface KnowledgeBankViewProps {
  user: User | null;
  prompts: KbPrompt[];
  loading: boolean;
  theme: ThemeMode;
  dockMode: DockMode;
  isElectron: boolean;
  lastLaunchedTool: ToolId | null;
  onToggleTheme: () => void;
  onToggleDock: () => void;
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
  'antigravity',
];

export const KnowledgeBankView: React.FC<KnowledgeBankViewProps> = ({
  user,
  prompts,
  loading,
  theme,
  dockMode,
  isElectron,
  lastLaunchedTool,
  onToggleTheme,
  onToggleDock,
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

  const isDocked = dockMode !== 'full';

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
  }, [prompts, search, toolFilter, categoryFilter, favoritesOnly, sortBy]);

  const stats = useMemo(() => {
    const totalUses = prompts.reduce((acc, p) => acc + p.use_count, 0);
    const favCount = prompts.filter((p) => p.is_favorite).length;
    const templatesCount = prompts.filter((p) => extractVariables(p.prompt_text).length > 0).length;
    return { total: prompts.length, favCount, totalUses, templatesCount };
  }, [prompts]);

  const launchableTools = WORKSPACE_TOOLS.filter((t) => t.id !== 'knowledge-bank');

  return (
    <div className="flex-1 h-full overflow-y-auto bg-gradient-to-br from-indigo-50/90 via-sky-50/60 to-violet-100/70 dark:from-[#0b0d12] dark:via-[#0b0d12] dark:to-[#0b0d12] transition-colors">
      <div
        className={`max-w-7xl mx-auto ${
          isDocked ? 'px-3.5 py-4 space-y-4' : 'px-6 py-6 space-y-6'
        }`}
      >
        {/* Colorful Hero Banner */}
        <div
          className={`${
            isDocked ? 'p-3.5' : 'px-5 py-4'
          } rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 dark:from-[#151a2b] dark:via-[#171c2e] dark:to-[#1d1730] border border-indigo-500/30 dark:border-slate-800/90 shadow-lg shadow-indigo-500/15 dark:shadow-none flex flex-col lg:flex-row lg:items-center justify-between gap-3.5`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-white/15 dark:bg-indigo-500/20 border border-white/25 dark:border-indigo-400/30 flex items-center justify-center text-white dark:text-indigo-300 backdrop-blur-xs">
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
                <p className="text-xs text-indigo-100/90 dark:text-slate-400">
                  Launch your daily AI tools in Google Chrome &amp; sync your Prompt Knowledge Bank
                  with Supabase.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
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
                    ? 'bg-white text-indigo-700 border-white shadow-xs dark:bg-indigo-600 dark:text-white dark:border-indigo-500'
                    : 'bg-white/15 hover:bg-white/25 text-white border-white/25 dark:bg-[#0f1320] dark:hover:bg-slate-800 dark:border-slate-700/80 dark:text-slate-200'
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
                className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 dark:bg-[#0f1320] dark:hover:bg-slate-800 border border-white/25 dark:border-slate-700/80 text-xs font-medium text-white dark:text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-300" />
                    Light
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-amber-200" />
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
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 dark:bg-[#0f1320] dark:hover:bg-slate-800 border border-white/25 dark:border-slate-700/80 text-white dark:text-slate-300 transition cursor-pointer"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>

                {!isDocked && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setExportOpen((v) => !v)}
                      disabled={prompts.length === 0}
                      className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 dark:bg-[#0f1320] dark:hover:bg-slate-800 disabled:opacity-40 border border-white/25 dark:border-slate-700/80 text-xs font-medium text-white dark:text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export
                    </button>
                    {exportOpen && (
                      <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white dark:bg-[#151a28] border border-indigo-200 dark:border-slate-700/80 shadow-xl py-1 z-30">
                        <button
                          type="button"
                          onClick={() => {
                            exportPromptsAsMarkdown(prompts);
                            setExportOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Export as Markdown (.md)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            exportPromptsAsJson(prompts);
                            setExportOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer"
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
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 dark:text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  New Prompt
                </button>
              </>
            )}
          </div>
        </div>

        {/* Quick-Launch AI Tool Strip */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-indigo-900/70 dark:text-slate-400">
              Launch Your AI Tools
            </h2>
            {!isDocked && (
              <span className="text-[11px] text-slate-600 dark:text-slate-500">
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
                      ? `${tool.accentBg} ${tool.accentText} ${tool.accentBorder} ring-2 ring-indigo-400/40`
                      : `${tool.accentBg} ${tool.accentText} ${tool.accentBorder} opacity-95 hover:opacity-100`
                  }`}
                >
                  <span>{tool.name}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {launchableTools.map((tool) => {
                const isLast = lastLaunchedTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onSelectWorkspaceTool(tool.id)}
                    className={`group relative overflow-hidden text-left p-3.5 rounded-2xl ${tool.cardLightBg} dark:bg-none dark:bg-[#121622] dark:hover:bg-[#171c2b] border shadow-sm hover:shadow-md transition flex flex-col justify-between gap-2.5 cursor-pointer ${
                      isLast
                        ? 'ring-2 ring-indigo-500/40 dark:border-indigo-500/60'
                        : 'dark:border-slate-800/90 dark:hover:border-slate-700'
                    }`}
                  >
                    <span className={`absolute top-0 left-0 right-0 h-1 ${tool.topBarColor}`} />
                    <div className="flex items-center justify-between pt-0.5">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold border ${tool.accentBg} ${tool.accentText} ${tool.accentBorder}`}
                      >
                        {tool.name}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                    </div>
                    <p className="text-[11px] text-slate-700 dark:text-slate-400 leading-snug">
                      {tool.description}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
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
            {/* Color-Coded Stats Strip */}
            {!isDocked && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  {
                    label: 'Saved Prompts',
                    value: stats.total,
                    card: 'bg-gradient-to-br from-indigo-50 to-indigo-100/60 border-indigo-200 dark:from-[#121622] dark:to-[#121622] dark:border-slate-800/90',
                    labelColor: 'text-indigo-800/80 dark:text-slate-400',
                    valColor: 'text-indigo-700 dark:text-indigo-300',
                  },
                  {
                    label: 'Pinned Favorites',
                    value: stats.favCount,
                    card: 'bg-gradient-to-br from-amber-50 to-orange-100/50 border-amber-200 dark:from-[#121622] dark:to-[#121622] dark:border-slate-800/90',
                    labelColor: 'text-amber-800/80 dark:text-slate-400',
                    valColor: 'text-amber-700 dark:text-amber-300',
                  },
                  {
                    label: 'Smart Templates',
                    value: stats.templatesCount,
                    card: 'bg-gradient-to-br from-violet-50 to-fuchsia-100/50 border-violet-200 dark:from-[#121622] dark:to-[#121622] dark:border-slate-800/90',
                    labelColor: 'text-violet-800/80 dark:text-slate-400',
                    valColor: 'text-violet-700 dark:text-violet-300',
                  },
                  {
                    label: 'Total Prompt Uses',
                    value: stats.totalUses,
                    card: 'bg-gradient-to-br from-emerald-50 to-teal-100/50 border-emerald-200 dark:from-[#121622] dark:to-[#121622] dark:border-slate-800/90',
                    labelColor: 'text-emerald-800/80 dark:text-slate-400',
                    valColor: 'text-emerald-700 dark:text-emerald-300',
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

            {/* Search & Filter Bar */}
            <div
              className={`${
                isDocked ? 'p-3' : 'p-3.5'
              } rounded-2xl bg-white/85 dark:bg-[#121622] backdrop-blur-sm border border-indigo-200/70 dark:border-slate-800/90 shadow-sm space-y-2.5`}
            >
              <div className={`flex ${isDocked ? 'flex-col' : 'flex-col md:flex-row'} gap-2`}>
                <div className="relative flex-1">
                  <Search className="h-4 w-4 text-indigo-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search prompts, tags, or lessons learned..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-indigo-50/50 dark:bg-[#0b0d12] border border-indigo-200/80 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-[#0b0d12]"
                  />
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-xl bg-indigo-50/50 dark:bg-[#0b0d12] border border-indigo-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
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
                    className="px-2.5 py-1.5 text-xs rounded-xl bg-indigo-50/50 dark:bg-[#0b0d12] border border-indigo-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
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
                        ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300'
                        : 'bg-indigo-50/50 dark:bg-[#0b0d12] border-indigo-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-indigo-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        favoritesOnly ? 'fill-amber-400 dark:fill-amber-300' : ''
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
                          : 'bg-white dark:bg-[#0b0d12] border-slate-200/90 dark:border-slate-800/90 text-slate-600 dark:text-slate-400 hover:border-indigo-300 hover:text-slate-900 dark:hover:text-slate-200'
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
              <div className="py-16 text-center text-sm text-indigo-700/70 dark:text-slate-400">
                Loading your Knowledge Bank from Supabase…
              </div>
            ) : filteredPrompts.length === 0 ? (
              <div className="py-12 px-5 rounded-2xl bg-white/85 dark:bg-[#121622] border border-dashed border-indigo-300 dark:border-slate-800 text-center space-y-3 shadow-xs">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white mx-auto shadow-md shadow-indigo-500/20">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {prompts.length === 0
                    ? 'Your Knowledge Bank is ready'
                    : 'No prompts match these filters'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  {prompts.length === 0
                    ? 'Save your first prompt here — or press Ctrl+Shift+K anytime while working in Chrome or Antigravity.'
                    : 'Try clearing your search or selecting "All AIs".'}
                </p>
                {prompts.length === 0 && (
                  <button
                    type="button"
                    onClick={onCreateNew}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 cursor-pointer"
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

                  return (
                    <article
                      key={prompt.id}
                      className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-[#121622] border border-indigo-200/70 dark:border-slate-800/90 hover:border-indigo-300 dark:hover:border-slate-700/90 p-3.5 pt-4 flex flex-col justify-between gap-2.5 transition shadow-sm hover:shadow-md"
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
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-indigo-50 dark:bg-slate-800/80 text-indigo-700 dark:text-slate-300">
                                {prompt.category}
                              </span>
                              {vars.length > 0 && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] bg-violet-100/80 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-500/30 text-violet-700 dark:text-violet-300 font-mono">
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
                            className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-amber-500 dark:hover:text-amber-300 transition cursor-pointer shrink-0"
                          >
                            <Star
                              className={`h-4 w-4 ${
                                prompt.is_favorite ? 'fill-amber-400 text-amber-400' : ''
                              }`}
                            />
                          </button>
                        </div>

                        {/* Prompt snippet */}
                        <pre className="p-2.5 rounded-xl bg-indigo-50/55 dark:bg-[#0b0d12] border border-indigo-100 dark:border-slate-800/80 text-xs text-slate-800 dark:text-slate-200 font-mono whitespace-pre-wrap line-clamp-4 leading-relaxed">
                          {prompt.prompt_text}
                        </pre>

                        {/* Outcome & Lessons Learned */}
                        {prompt.outcome_notes && (
                          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/[0.06] border border-amber-200 dark:border-amber-500/20 flex items-start gap-2">
                            <Lightbulb className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
                            <p className="text-[11px] text-amber-900 dark:text-amber-100/85 line-clamp-3 leading-relaxed">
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
                                className="px-2 py-0.5 rounded-full bg-violet-50 dark:bg-slate-800/70 text-violet-700 dark:text-slate-400 text-[10px] font-medium"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Action Footer */}
                      <div className="pt-2 border-t border-indigo-100/80 dark:border-slate-800/80 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-500 font-mono">
                          Used {prompt.use_count}×
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onUsePrompt(prompt)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                              vars.length > 0
                                ? 'bg-violet-600 hover:bg-violet-500 text-white dark:bg-violet-600/25 dark:hover:bg-violet-600/40 dark:text-violet-200 border border-violet-600 dark:border-violet-500/35'
                                : 'bg-indigo-600 hover:bg-indigo-500 text-white dark:bg-indigo-600/25 dark:hover:bg-indigo-600/40 dark:text-indigo-200 border border-indigo-600 dark:border-indigo-500/35'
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
                            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-800 transition cursor-pointer"
                          >
                            <History className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(prompt)}
                            title="Edit prompt"
                            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-indigo-700 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-slate-800 transition cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(prompt)}
                            title="Delete prompt"
                            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800 transition cursor-pointer"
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
