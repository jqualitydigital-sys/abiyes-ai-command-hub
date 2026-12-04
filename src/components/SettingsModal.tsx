import React, { useEffect, useState } from 'react';
import {
  FolderOpen,
  Globe,
  Keyboard,
  LogOut,
  Moon,
  Rocket,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { AntigravityConfig, BrowserConfig, BrowserLaunchMode, ThemeMode } from '../types';

interface SettingsModalProps {
  user: User | null;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  user,
  theme,
  onSetTheme,
  onClose,
  onNotify,
}) => {
  const [agyConfig, setAgyConfig] = useState<AntigravityConfig>({
    currentPath: '',
    detectedPaths: [],
  });
  const [browserConfig, setBrowserConfig] = useState<BrowserConfig>({
    chromePath: '',
    browserMode: 'app',
  });

  useEffect(() => {
    window.aiHub?.getAntigravityConfig().then((cfg) => {
      if (cfg) setAgyConfig(cfg);
    });
    window.aiHub?.getBrowserConfig().then((cfg) => {
      if (cfg) setBrowserConfig(cfg);
    });
  }, []);

  const handleBrowseAgy = async () => {
    const res = await window.aiHub?.pickAntigravityPath();
    if (res && !res.canceled && res.path) {
      setAgyConfig((prev) => ({ ...prev, currentPath: res.path! }));
      onNotify('Updated Antigravity executable path.');
    }
  };

  const handlePickDetectedAgy = async (p: string) => {
    const res = await window.aiHub?.setAntigravityPath(p);
    if (res?.ok) {
      setAgyConfig((prev) => ({ ...prev, currentPath: p }));
      onNotify('Switched Antigravity launcher target.');
    }
  };

  const handleBrowserMode = async (mode: BrowserLaunchMode) => {
    const res = await window.aiHub?.setBrowserMode(mode);
    if (res?.ok) {
      setBrowserConfig((prev) => ({ ...prev, browserMode: mode }));
      onNotify(
        mode === 'app'
          ? 'AI tools will open in clean Chrome App Windows.'
          : 'AI tools will open as regular Chrome tabs.'
      );
    }
  };

  const handleBrowseChrome = async () => {
    const res = await window.aiHub?.pickChromePath();
    if (res && !res.canceled && res.path) {
      setBrowserConfig((prev) => ({ ...prev, chromePath: res.path! }));
      onNotify('Updated Google Chrome executable path.');
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    onNotify('Signed out of Knowledge Bank.');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl max-h-[88vh] rounded-2xl bg-[#eef2f7] dark:bg-[#262e40] border border-[#c5d0e0] dark:border-[#3a4661] shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#cfd8e6] dark:border-[#36425c]">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Settings &amp; Workspace Config
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Appearance */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {theme === 'light' ? (
                <Sun className="h-4 w-4 text-amber-500" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-400" />
              )}
              Appearance
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onSetTheme('light')}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold transition cursor-pointer ${
                  theme === 'light'
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-700 shadow-xs'
                    : 'bg-[#e2e8f1] dark:bg-[#1c2230] border-[#c4cfdf] dark:border-[#38445e] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sun className="h-4 w-4 text-amber-500" />
                Light Mode
              </button>
              <button
                type="button"
                onClick={() => onSetTheme('dark')}
                className={`p-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold transition cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200 shadow-xs'
                    : 'bg-[#e2e8f1] dark:bg-[#1c2230] border-[#c4cfdf] dark:border-[#38445e] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Moon className="h-4 w-4 text-indigo-400" />
                Dark Mode
              </button>
            </div>
          </section>

          {/* Google Chrome AI Launcher Settings */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Globe className="h-4 w-4 text-sky-500 dark:text-sky-400" />
              Google Chrome Integration
            </div>
            <div className="p-3.5 rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#c4cfdf] dark:border-[#38445e] space-y-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                ChatGPT, Claude, Gemini, Perplexity, Copilot, NotebookLM, Canva, YouTube, Google
                Apps Script, Google AI Studio, GitHub, Supabase, Google Vids, Google Flow, Vercel,
                Gmail, Yahoo Mail, Google Colab, and Google Drive open directly in your real Google
                Chrome profile so all logins stay active with zero Google security warnings.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleBrowserMode('app')}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    browserConfig.browserMode === 'app'
                      ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-400 dark:border-sky-500/50 text-sky-800 dark:text-sky-200'
                      : 'bg-[#eef2f7] dark:bg-[#262e40] border-[#c4cfdf] dark:border-[#38445e] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="text-xs font-semibold">Clean App Window</div>
                  <div className="text-[10px] opacity-80">Dedicated window per AI (snaps beside Hub)</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleBrowserMode('tab')}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    browserConfig.browserMode === 'tab'
                      ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-400 dark:border-sky-500/50 text-sky-800 dark:text-sky-200'
                      : 'bg-[#eef2f7] dark:bg-[#262e40] border-[#c4cfdf] dark:border-[#38445e] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="text-xs font-semibold">Regular Chrome Tab</div>
                  <div className="text-[10px] opacity-80">Opens inside your normal Chrome window</div>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate">
                  {browserConfig.chromePath || 'Using Windows default browser'}
                </p>
                <button
                  type="button"
                  onClick={handleBrowseChrome}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Browse…
                </button>
              </div>
            </div>
          </section>

          {/* Supabase Account */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              Supabase Knowledge Bank Account
            </div>
            <div className="p-3.5 rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#c4cfdf] dark:border-[#38445e] flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {user ? user.email : 'Not signed in'}
                </p>
                <p className="text-xs text-slate-500">
                  {user
                    ? 'Synced with your daily-assistant Supabase database'
                    : 'Sign in on the Knowledge Bank tab to sync prompts'}
                </p>
              </div>
              {user && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-700 dark:text-rose-300 hover:text-rose-900 dark:hover:text-white bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 dark:hover:bg-rose-500/30 border border-rose-200 dark:border-rose-500/30 flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              )}
            </div>
          </section>

          {/* Antigravity Desktop Launcher */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Rocket className="h-4 w-4 text-fuchsia-500 dark:text-fuchsia-400" />
              Antigravity Desktop App Launcher
            </div>
            <div className="p-3.5 rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#c4cfdf] dark:border-[#38445e] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-mono text-slate-700 dark:text-slate-300 truncate">
                  {agyConfig.currentPath || 'Not configured yet'}
                </p>
                <button
                  type="button"
                  onClick={handleBrowseAgy}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Browse…
                </button>
              </div>

              {agyConfig.detectedPaths.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] text-slate-500">Detected installations on this PC:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {agyConfig.detectedPaths.map((p) => {
                      const active = agyConfig.currentPath === p;
                      const label = p.split('\\').pop() || p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => handlePickDetectedAgy(p)}
                          className={`px-2.5 py-1 rounded-lg text-xs border transition cursor-pointer ${
                            active
                              ? 'bg-fuchsia-50 dark:bg-fuchsia-500/20 border-fuchsia-300 dark:border-fuchsia-500/40 text-fuchsia-700 dark:text-fuchsia-200'
                              : 'bg-[#eef2f7] dark:bg-[#262e40] border-[#c4cfdf] dark:border-[#38445e] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Keyboard Shortcuts */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Keyboard className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              Keyboard Shortcuts
            </div>
            <div className="p-3.5 rounded-xl bg-[#e2e8f1] dark:bg-[#1c2230] border border-[#c4cfdf] dark:border-[#38445e] grid grid-cols-2 gap-2 text-xs">
              {[
                ['Ctrl+Shift+K', 'Quick-Save Prompt (Global)'],
                ['Ctrl+J', 'Toggle Quick Scratchpad'],
                ['Ctrl+D', 'Toggle Side-by-Side Dock'],
                ['Alt+1', 'Knowledge Bank Home'],
                ['Alt+2', 'Launch / Focus ChatGPT'],
                ['Alt+3', 'Launch / Focus Claude'],
                ['Alt+4', 'Launch / Focus Gemini'],
                ['Alt+5', 'Launch / Focus Perplexity'],
                ['Alt+6', 'Launch / Focus Copilot'],
                ['Alt+7', 'Launch / Focus NotebookLM'],
                ['Alt+8', 'Launch / Focus Canva'],
                ['Alt+9', 'Launch / Focus YouTube'],
                ['Alt+0', 'Launch / Focus Apps Script'],
                ['Alt+G', 'Launch / Focus AI Studio'],
                ['Alt+H', 'Launch / Focus GitHub'],
                ['Alt+S', 'Launch / Focus Supabase'],
                ['Alt+V', 'Launch / Focus Google Vids'],
                ['Alt+F', 'Launch / Focus Google Flow'],
                ['Alt+E', 'Launch / Focus Vercel'],
                ['Alt+M', 'Launch / Focus Gmail'],
                ['Alt+Y', 'Launch / Focus Yahoo Mail'],
                ['Alt+C', 'Launch / Focus Google Colab'],
                ['Alt+D', 'Launch / Focus Google Drive'],
                ['Alt+A', 'Focus / Launch Antigravity'],
              ].map(([keys, desc]) => (
                <div key={keys} className="flex items-center justify-between gap-2 py-0.5">
                  <span className="text-slate-600 dark:text-slate-400">{desc}</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[10px] font-mono text-slate-700 dark:text-slate-200 shrink-0">
                    {keys}
                  </kbd>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
