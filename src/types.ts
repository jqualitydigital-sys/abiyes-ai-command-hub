export type ThemeMode = 'light' | 'dark';
export type DockMode = 'full' | 'dock-right' | 'dock-left';
export type BrowserLaunchMode = 'app' | 'tab';
export type WebToolId =
  | 'chatgpt'
  | 'claude'
  | 'gemini'
  | 'perplexity'
  | 'copilot'
  | 'notebooklm'
  | 'canva'
  | 'youtube'
  | 'appsscript'
  | 'aistudio'
  | 'github'
  | 'supabase'
  | 'googlevids'
  | 'googleflow'
  | 'vercel'
  | 'gmail'
  | 'yahoomail'
  | 'colab'
  | 'googledrive';
export type ToolId = 'knowledge-bank' | WebToolId | 'antigravity';
export type AiToolTag = 'all' | WebToolId | 'antigravity';

export type FolderColor =
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'sky'
  | 'violet'
  | 'teal'
  | 'orange';

export interface KbFolder {
  id: number;
  user_id: string;
  name: string;
  color: FolderColor;
  created_at: string;
}

export interface KbScratchpad {
  id: number;
  user_id: string;
  content: string;
  updated_at: string;
}

export interface KbPrompt {
  id: number;
  user_id: string;
  folder_id: number | null;
  title: string;
  prompt_text: string;
  ai_tool: AiToolTag;
  category: string;
  tags: string[];
  outcome_notes: string;
  is_favorite: boolean;
  use_count: number;
  last_used_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface KbPromptInput {
  folder_id?: number | null;
  title: string;
  prompt_text: string;
  ai_tool: AiToolTag;
  category: string;
  tags: string[];
  outcome_notes: string;
  is_favorite?: boolean;
}

export interface KbPromptVersion {
  id: number;
  prompt_id: number;
  user_id: string;
  version_number: number;
  title: string;
  prompt_text: string;
  outcome_notes: string;
  change_note: string;
  created_at: string;
}

export interface QuickCapturePayload {
  promptText: string;
  aiTool: AiToolTag;
  fromShortcut?: boolean;
}

export interface AntigravityConfig {
  currentPath: string;
  detectedPaths: string[];
}

export interface BrowserConfig {
  chromePath: string;
  browserMode: BrowserLaunchMode;
}

export interface LaunchToolResult {
  ok: boolean;
  action?: 'focused' | 'launched' | 'launched-default';
  toolName?: string;
  mode?: BrowserLaunchMode;
  path?: string;
  error?: string;
}

export interface AiHubBridge {
  isElectron: boolean;
  launchTool: (toolId: WebToolId | 'antigravity') => Promise<LaunchToolResult>;
  getDockState: () => Promise<{ dockMode: DockMode; alwaysOnTop: boolean }>;
  setDockMode: (mode: DockMode) => Promise<{ ok: boolean; dockMode: DockMode }>;
  setAlwaysOnTop: (value: boolean) => Promise<{ ok: boolean; alwaysOnTop: boolean }>;
  getBrowserConfig: () => Promise<BrowserConfig>;
  setBrowserMode: (mode: BrowserLaunchMode) => Promise<{ ok: boolean; browserMode: BrowserLaunchMode }>;
  pickChromePath: () => Promise<{ canceled: boolean; path?: string }>;
  getAntigravityConfig: () => Promise<AntigravityConfig>;
  pickAntigravityPath: () => Promise<{ canceled: boolean; path?: string }>;
  setAntigravityPath: (chosenPath: string) => Promise<{ ok: boolean; path?: string }>;
  readClipboard: () => Promise<string>;
  writeClipboard: (text: string) => Promise<{ ok: boolean }>;
  openExternal: (url: string) => Promise<{ ok: boolean }>;
  setTheme: (theme: ThemeMode) => Promise<{ ok: boolean; theme: ThemeMode }>;
  onQuickCapture: (cb: (payload: QuickCapturePayload) => void) => () => void;
}

declare global {
  interface Window {
    aiHub?: AiHubBridge;
  }
}
