import React from 'react';
import {
  BookMarked,
  Bot,
  BrainCircuit,
  Sparkles,
  Compass,
  Cpu,
  BookOpen,
  Palette,
  Youtube,
  FileCode2,
  Rocket,
  Plus,
  Settings,
  Sun,
  Moon,
  PanelRight,
  Maximize2,
  Pin,
} from 'lucide-react';
import { WORKSPACE_TOOLS } from '../lib/tools';
import type { DockMode, ThemeMode, ToolId } from '../types';

interface SidebarProps {
  lastLaunchedTool: ToolId | null;
  theme: ThemeMode;
  dockMode: DockMode;
  alwaysOnTop: boolean;
  isElectron: boolean;
  onToggleTheme: () => void;
  onToggleDock: () => void;
  onTogglePin: () => void;
  onSelectTool: (id: ToolId) => void;
  onQuickAdd: () => void;
  onOpenSettings: () => void;
  promptCount: number;
}

const TOOL_ICONS: Record<ToolId, React.ComponentType<{ className?: string }>> = {
  'knowledge-bank': BookMarked,
  chatgpt: Bot,
  claude: BrainCircuit,
  gemini: Sparkles,
  perplexity: Compass,
  copilot: Cpu,
  notebooklm: BookOpen,
  canva: Palette,
  youtube: Youtube,
  appsscript: FileCode2,
  antigravity: Rocket,
};

export const Sidebar: React.FC<SidebarProps> = ({
  lastLaunchedTool,
  theme,
  dockMode,
  alwaysOnTop,
  isElectron,
  onToggleTheme,
  onToggleDock,
  onTogglePin,
  onSelectTool,
  onQuickAdd,
  onOpenSettings,
  promptCount,
}) => {
  const isDocked = dockMode !== 'full';

  return (
    <aside
      className={`${
        isDocked ? 'w-[64px]' : 'w-[78px]'
      } shrink-0 h-full bg-gradient-to-b from-indigo-100/80 via-slate-50 to-violet-100/70 dark:from-[#0e1118] dark:via-[#0e1118] dark:to-[#0e1118] border-r border-indigo-200/80 dark:border-slate-800/90 flex flex-col items-center py-3 select-none z-20 transition-all`}
    >
      {/* Brand badge */}
      <button
        type="button"
        onClick={() => onSelectTool('knowledge-bank')}
        title="Abiye's AI Command Hub"
        className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-indigo-500/20 mb-3 hover:scale-105 transition cursor-pointer"
      >
        AI
      </button>

      {/* Main workspace navigation */}
      <nav className="flex-1 w-full px-1.5 flex flex-col items-center gap-1.5 overflow-y-auto">
        {WORKSPACE_TOOLS.map((tool, idx) => {
          const Icon = TOOL_ICONS[tool.id];
          const isHighlighted =
            tool.id === 'knowledge-bank' || lastLaunchedTool === tool.id;

          return (
            <React.Fragment key={tool.id}>
              {idx === 1 && <div className="w-7 h-px bg-slate-200 dark:bg-slate-800 my-1" />}
              {tool.kind === 'desktop' && (
                <div className="w-7 h-px bg-slate-200 dark:bg-slate-800 my-1" />
              )}
              <button
                type="button"
                onClick={() => onSelectTool(tool.id)}
                title={`${tool.name} (${tool.shortcut}) — ${tool.description}`}
                className={`relative group w-full py-2 px-1 rounded-xl flex flex-col items-center gap-1 border transition cursor-pointer ${
                  isHighlighted
                    ? `${tool.accentBg} ${tool.accentBorder} ${tool.accentText} shadow-xs`
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-white/80 dark:hover:bg-slate-800/60 hover:text-indigo-700 dark:hover:text-slate-100'
                }`}
              >
                {lastLaunchedTool === tool.id && (
                  <span
                    className={`absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full ${tool.dotColor}`}
                  />
                )}
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium leading-none tracking-tight">
                  {tool.shortName}
                </span>
                {tool.id === 'knowledge-bank' && promptCount > 0 && (
                  <span className="absolute top-1 right-1 px-1 min-w-[16px] h-4 rounded-full bg-indigo-100 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 text-[9px] font-semibold flex items-center justify-center">
                    {promptCount > 99 ? '99+' : promptCount}
                  </span>
                )}
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {/* Bottom quick actions */}
      <div className="w-full px-1.5 pt-2 border-t border-slate-200 dark:border-slate-800/80 flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={onQuickAdd}
          title="Quick-Save Prompt (Ctrl+Shift+K)"
          className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 transition cursor-pointer"
        >
          <Plus className="h-5 w-5" />
        </button>

        {isElectron && (
          <>
            <button
              type="button"
              onClick={onToggleDock}
              title={
                isDocked
                  ? 'Expand to Full Dashboard'
                  : 'Dock Side-by-Side beside Chrome AI Windows'
              }
              className={`w-10 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
                isDocked
                  ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              {isDocked ? <Maximize2 className="h-4 w-4" /> : <PanelRight className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onTogglePin}
              title={alwaysOnTop ? 'Unpin from Top' : 'Keep Hub Always on Top'}
              className={`w-10 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
                alwaysOnTop
                  ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <Pin className="h-4 w-4" />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-10 h-9 rounded-xl text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 flex items-center justify-center transition cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title="Settings & Accounts"
          className="w-10 h-9 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 flex items-center justify-center transition cursor-pointer"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
};
