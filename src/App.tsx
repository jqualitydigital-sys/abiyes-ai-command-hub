import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { WORKSPACE_TOOLS } from './lib/tools';
import { copyTextToClipboard, extractVariables } from './lib/templates';
import {
  createPrompt,
  deletePrompt,
  fetchPrompts,
  recordPromptUse,
  restorePromptVersion,
  toggleFavoritePrompt,
  updatePrompt,
} from './lib/knowledgeBankApi';
import type {
  AiToolTag,
  DockMode,
  KbPrompt,
  KbPromptInput,
  KbPromptVersion,
  ThemeMode,
  ToolId,
} from './types';
import { Sidebar } from './components/Sidebar';
import { KnowledgeBankView } from './components/KnowledgeBankView';
import { PromptEditorForm } from './components/PromptEditorForm';
import { TemplateFillPanel } from './components/TemplateFillPanel';
import { VersionHistoryPanel } from './components/VersionHistoryPanel';
import { SettingsModal } from './components/SettingsModal';

function getInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem('aihub-theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const isElectron = Boolean(window.aiHub?.isElectron);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [dockMode, setDockMode] = useState<DockMode>('full');
  const [alwaysOnTop, setAlwaysOnTop] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [prompts, setPrompts] = useState<KbPrompt[]>([]);
  const [loadingPrompts, setLoadingPrompts] = useState(false);
  const [lastLaunchedTool, setLastLaunchedTool] = useState<ToolId | null>(null);

  const [editorModal, setEditorModal] = useState<{
    open: boolean;
    prompt: KbPrompt | null;
    defaultText?: string;
    defaultTool?: AiToolTag;
  }>({ open: false, prompt: null });
  const [templateModalPrompt, setTemplateModalPrompt] = useState<KbPrompt | null>(null);
  const [historyModalPrompt, setHistoryModalPrompt] = useState<KbPrompt | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  // Sync theme to <html>, localStorage, and Electron nativeTheme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('aihub-theme', theme);
    } catch {
      // ignore storage errors
    }
    window.aiHub?.setTheme(theme);
  }, [theme]);

  // Load persisted Electron dock & pin state
  useEffect(() => {
    window.aiHub?.getDockState().then((state) => {
      if (state) {
        setDockMode(state.dockMode);
        setAlwaysOnTop(state.alwaysOnTop);
      }
    });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleToggleDock = useCallback(async () => {
    if (!window.aiHub) return;
    const next: DockMode = dockMode === 'full' ? 'dock-right' : 'full';
    const res = await window.aiHub.setDockMode(next);
    if (res.ok) {
      setDockMode(res.dockMode);
      showToast(
        res.dockMode === 'dock-right'
          ? 'Docked Side-by-Side! Click any AI to open it beside your Knowledge Bank.'
          : 'Expanded to Full Dashboard.'
      );
    }
  }, [dockMode, showToast]);

  const handleTogglePin = useCallback(async () => {
    if (!window.aiHub) return;
    const next = !alwaysOnTop;
    const res = await window.aiHub.setAlwaysOnTop(next);
    if (res.ok) {
      setAlwaysOnTop(res.alwaysOnTop);
      showToast(res.alwaysOnTop ? 'Hub pinned on top.' : 'Hub unpinned.');
    }
  }, [alwaysOnTop, showToast]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  // Auth listener (persisted session stays logged in across restarts)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadAllPrompts = useCallback(async () => {
    if (!user) {
      setPrompts([]);
      return;
    }
    setLoadingPrompts(true);
    try {
      const rows = await fetchPrompts();
      setPrompts(rows);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load prompts.');
    } finally {
      setLoadingPrompts(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    loadAllPrompts();
  }, [loadAllPrompts]);

  // Global Quick-Capture (Ctrl+Shift+K) listener
  useEffect(() => {
    if (!window.aiHub) return;
    return window.aiHub.onQuickCapture((payload) => {
      const defaultTool: AiToolTag =
        lastLaunchedTool && lastLaunchedTool !== 'knowledge-bank'
          ? lastLaunchedTool
          : payload.aiTool || 'all';
      setEditorModal({
        open: true,
        prompt: null,
        defaultText: payload.promptText || '',
        defaultTool,
      });
      showToast('Quick Capture ready — edit & save to Knowledge Bank');
    });
  }, [lastLaunchedTool, showToast]);

  // Launch or focus any of the 5 AI tools in real Google Chrome or native Antigravity
  const handleSelectTool = useCallback(
    async (id: ToolId) => {
      if (id === 'knowledge-bank') {
        setLastLaunchedTool(null);
        return;
      }

      const meta = WORKSPACE_TOOLS.find((t) => t.id === id);
      setLastLaunchedTool(id);

      if (!window.aiHub) {
        if (meta?.url) {
          window.open(meta.url, `aihub_${id}`);
          showToast(`Opened ${meta.name} in a Chrome tab.`);
        } else {
          showToast('Use the Desktop shortcut to launch Antigravity directly.');
        }
        return;
      }

      const res = await window.aiHub.launchTool(id);
      if (res.ok) {
        const label = res.toolName || meta?.name || id;
        showToast(
          res.action === 'focused'
            ? `Switched to your ${label} window.`
            : `Opening ${label} in Google Chrome…`
        );
      } else {
        showToast(res.error || `Could not launch ${meta?.name || id}.`);
        setSettingsOpen(true);
      }
    },
    [showToast]
  );

  // Keyboard shortcuts inside app (Alt+1..9, Alt+0, Alt+A, Ctrl+D)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const keyLower = e.key.toLowerCase();
        if (keyLower === 'a') {
          e.preventDefault();
          handleSelectTool('antigravity');
          return;
        }
        if (keyLower === 'g') {
          e.preventDefault();
          handleSelectTool('aistudio');
          return;
        }
        if (e.key === '0' && WORKSPACE_TOOLS[9]) {
          e.preventDefault();
          handleSelectTool(WORKSPACE_TOOLS[9].id);
          return;
        }
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < 9 && WORKSPACE_TOOLS[idx]) {
          e.preventDefault();
          handleSelectTool(WORKSPACE_TOOLS[idx].id);
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        if (isElectron) {
          e.preventDefault();
          handleToggleDock();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectTool, handleToggleDock, isElectron]);

  // Knowledge Bank CRUD handlers
  const handleSaveNewPrompt = async (input: KbPromptInput) => {
    const created = await createPrompt(input);
    setPrompts((prev) => [created, ...prev]);
    showToast('Saved to Knowledge Bank!');
  };

  const handleSaveEditedPrompt = async (input: KbPromptInput, changeNote: string) => {
    if (!editorModal.prompt) {
      await handleSaveNewPrompt(input);
      setEditorModal({ open: false, prompt: null });
      return;
    }
    const updated = await updatePrompt(editorModal.prompt.id, input, editorModal.prompt, changeNote);
    setPrompts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setEditorModal({ open: false, prompt: null });
    showToast('Prompt updated & new version saved.');
  };

  const handleDeletePrompt = async (prompt: KbPrompt) => {
    const ok = window.confirm(`Delete "${prompt.title}" from your Knowledge Bank?`);
    if (!ok) return;
    await deletePrompt(prompt.id);
    setPrompts((prev) => prev.filter((p) => p.id !== prompt.id));
    showToast('Prompt deleted.');
  };

  const handleToggleFavorite = async (prompt: KbPrompt) => {
    const updated = await toggleFavoritePrompt(prompt.id, !prompt.is_favorite);
    setPrompts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const bumpUseCount = async (prompt: KbPrompt) => {
    try {
      const updated = await recordPromptUse(prompt.id, prompt.use_count);
      setPrompts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } catch {
      // non-fatal
    }
  };

  const handleDirectCopy = async (prompt: KbPrompt) => {
    await copyTextToClipboard(prompt.prompt_text);
    showToast(`Copied "${prompt.title}" — paste straight into your AI!`);
    await bumpUseCount(prompt);
  };

  const handleUseFromFullView = (prompt: KbPrompt) => {
    const vars = extractVariables(prompt.prompt_text);
    if (vars.length > 0) {
      setTemplateModalPrompt(prompt);
    } else {
      handleDirectCopy(prompt);
    }
  };

  const handleRestoreVersion = async (prompt: KbPrompt, version: KbPromptVersion) => {
    const updated = await restorePromptVersion(prompt, version);
    setPrompts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showToast(`Restored "${prompt.title}" to v${version.version_number}.`);
  };

  const handleQuickAddTrigger = () => {
    const defaultTool: AiToolTag =
      lastLaunchedTool && lastLaunchedTool !== 'knowledge-bank' ? lastLaunchedTool : 'all';
    setEditorModal({ open: true, prompt: null, defaultTool, defaultText: '' });
  };

  return (
    <div className="w-screen h-screen flex bg-[#dfe5ee] dark:bg-[#1e2433] text-slate-900 dark:text-slate-100 overflow-hidden transition-colors">
      {/* Persistent Left AI Dock */}
      <Sidebar
        lastLaunchedTool={lastLaunchedTool}
        theme={theme}
        dockMode={dockMode}
        alwaysOnTop={alwaysOnTop}
        isElectron={isElectron}
        onToggleTheme={handleToggleTheme}
        onToggleDock={handleToggleDock}
        onTogglePin={handleTogglePin}
        onSelectTool={handleSelectTool}
        onQuickAdd={handleQuickAddTrigger}
        onOpenSettings={() => setSettingsOpen(true)}
        promptCount={prompts.length}
      />

      {/* Main Knowledge Bank + AI Launcher Area */}
      <KnowledgeBankView
        user={user}
        prompts={prompts}
        loading={loadingPrompts}
        theme={theme}
        dockMode={dockMode}
        isElectron={isElectron}
        lastLaunchedTool={lastLaunchedTool}
        onToggleTheme={handleToggleTheme}
        onToggleDock={handleToggleDock}
        onRefresh={loadAllPrompts}
        onCreateNew={handleQuickAddTrigger}
        onEdit={(prompt) => setEditorModal({ open: true, prompt })}
        onDelete={handleDeletePrompt}
        onToggleFavorite={handleToggleFavorite}
        onUsePrompt={handleUseFromFullView}
        onOpenHistory={(prompt) => setHistoryModalPrompt(prompt)}
        onSelectWorkspaceTool={handleSelectTool}
      />

      {/* Prompt Create/Edit Modal */}
      {editorModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] rounded-2xl bg-[#eef2f7] dark:bg-[#262e40] border border-[#c5d0e0] dark:border-[#3a4661] shadow-2xl p-5 flex flex-col">
            <PromptEditorForm
              initialPrompt={editorModal.prompt}
              defaultAiTool={editorModal.defaultTool}
              defaultPromptText={editorModal.defaultText}
              compact={dockMode !== 'full'}
              onSave={handleSaveEditedPrompt}
              onCancel={() => setEditorModal({ open: false, prompt: null })}
            />
          </div>
        </div>
      )}

      {/* Template Variable Filler Modal */}
      {templateModalPrompt && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl max-h-[88vh] rounded-2xl bg-[#eef2f7] dark:bg-[#262e40] border border-[#c5d0e0] dark:border-[#3a4661] shadow-2xl p-5 flex flex-col">
            <TemplateFillPanel
              prompt={templateModalPrompt}
              onCopied={(prompt) => {
                showToast(`Filled & copied "${prompt.title}"!`);
                bumpUseCount(prompt);
              }}
              onClose={() => setTemplateModalPrompt(null)}
            />
          </div>
        </div>
      )}

      {/* Version History Modal */}
      {historyModalPrompt && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[88vh] rounded-2xl bg-[#eef2f7] dark:bg-[#262e40] border border-[#c5d0e0] dark:border-[#3a4661] shadow-2xl p-5 flex flex-col">
            <VersionHistoryPanel
              prompt={historyModalPrompt}
              onRestore={handleRestoreVersion}
              onCopyVersion={() => showToast('Copied historical prompt version!')}
              onClose={() => setHistoryModalPrompt(null)}
            />
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          user={user}
          theme={theme}
          onSetTheme={(next) => {
            setTheme(next);
            showToast(next === 'light' ? 'Switched to Light Mode' : 'Switched to Dark Mode');
          }}
          onClose={() => setSettingsOpen(false)}
          onNotify={showToast}
        />
      )}

      {/* Floating Toast */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-[#283556] dark:bg-[#2d3852] border border-indigo-400/50 text-xs font-medium text-white shadow-2xl max-w-xs">
          {toast}
        </div>
      )}
    </div>
  );
}
