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
  FlaskConical,
  GitBranch,
  Database,
  Clapperboard,
  Film,
  Triangle,
  Mail,
  Inbox,
  TerminalSquare,
  HardDrive,
  Rocket,
  Plus,
  Settings,
  Sun,
  Moon,
  PanelRight,
  Maximize2,
  Pin,
  NotebookPen,
} from 'lucide-react';
import { WORKSPACE_TOOLS } from '../lib/tools';
import type { DockMode, ThemeMode, ToolId } from '../types';

interface SidebarProps {
  lastLaunchedTool: ToolId | null;
  theme: ThemeMode;
  dockMode: DockMode;
  alwaysOnTop: boolean;
  scratchpadOpen: boolean;
  isElectron: boolean;
  onToggleTheme: () => void;
  onToggleDock: () => void;
  onTogglePin: () => void;
  onToggleScratchpad: () => void;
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
  aistudio: FlaskConical,
  github: GitBranch,
  supabase: Database,
  googlevids: Clapperboard,
  googleflow: Film,
  vercel: Triangle,
  gmail: Mail,
  yahoomail: Inbox,
  colab: TerminalSquare,
  googledrive: HardDrive,
  antigravity: Rocket,
};

export const Sidebar: React.FC<SidebarProps> = ({
  lastLaunchedTool,
  theme,
  dockMode,
  alwaysOnTop,
  scratchpadOpen,
  isElectron,
  onToggleTheme,
  onToggleDock,
  onTogglePin,
  onToggleScratchpad,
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
      } shrink-0 h-full bg-[#ced7e5] dark:bg-[#171c28] border-r border-[#b7c4d8] dark:border-[#313b52] flex flex-col items-center py-3 select-none z-20 transition-all`}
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
              {idx === 1 && <div className="w-7 h-px bg-[#b3c0d4] dark:bg-[#313b52] my-1" />}
              {tool.kind === 'desktop' && (
                <div className="w-7 h-px bg-[#b3c0d4] dark:bg-[#313b52] my-1" />
              )}
              <button
                type="button"
                onClick={() => onSelectTool(tool.id)}
                title={`${tool.name} (${tool.shortcut}) — ${tool.description}`}
                className={`relative group w-full py-2 px-1 rounded-xl flex flex-col items-center gap-1 border transition cursor-pointer ${
                  isHighlighted
                    ? `${tool.accentBg} ${tool.accentBorder} ${tool.accentText} shadow-xs`
                    : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-[#dde4f0] dark:hover:bg-[#262f42] hover:text-slate-950 dark:hover:text-white'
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
      <div className="w-full px-1.5 pt-2 border-t border-[#b3c0d4] dark:border-[#313b52] flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={onQuickAdd}
          title="Quick-Save Prompt (Ctrl+Shift+K)"
          className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 transition cursor-pointer"
        >
          <Plus className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onToggleScratchpad}
          title="Toggle Quick Scratchpad (Ctrl+J)"
          className={`w-10 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
            scratchpadOpen
              ? 'bg-amber-200/85 dark:bg-amber-500/25 text-amber-900 dark:text-amber-200'
              : 'text-slate-700 dark:text-slate-300 hover:text-amber-800 dark:hover:text-amber-300 hover:bg-[#dde4f0] dark:hover:bg-[#262f42]'
          }`}
        >
          <NotebookPen className="h-4 w-4" />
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
                  ? 'bg-indigo-200/80 dark:bg-indigo-500/25 text-indigo-800 dark:text-indigo-200'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-[#dde4f0] dark:hover:bg-[#262f42]'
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
                  ? 'bg-amber-200/80 dark:bg-amber-500/25 text-amber-800 dark:text-amber-200'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-[#dde4f0] dark:hover:bg-[#262f42]'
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
          className="w-10 h-9 rounded-xl text-slate-700 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-[#dde4f0] dark:hover:bg-[#262f42] flex items-center justify-center transition cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title="Settings & Accounts"
          className="w-10 h-9 rounded-xl text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-[#dde4f0] dark:hover:bg-[#262f42] flex items-center justify-center transition cursor-pointer"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
};
