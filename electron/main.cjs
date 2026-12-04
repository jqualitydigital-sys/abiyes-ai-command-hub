const {
  app,
  BrowserWindow,
  ipcMain,
  shell,
  globalShortcut,
  clipboard,
  dialog,
  nativeTheme,
  screen,
} = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { spawn, execFile } = require('node:child_process');

const useDevServer = process.env.AIHUB_DEV === '1';
const DEV_SERVER_URL = 'http://localhost:5177';

const WEB_TOOLS = {
  chatgpt: {
    id: 'chatgpt',
    name: 'ChatGPT',
    url: 'https://chatgpt.com/',
    titlePatterns: ['ChatGPT'],
  },
  claude: {
    id: 'claude',
    name: 'Claude',
    url: 'https://claude.ai/',
    titlePatterns: ['Claude'],
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    url: 'https://gemini.google.com/app',
    titlePatterns: ['Gemini', 'Google Gemini'],
  },
  perplexity: {
    id: 'perplexity',
    name: 'Perplexity',
    url: 'https://www.perplexity.ai/',
    titlePatterns: ['Perplexity'],
  },
  copilot: {
    id: 'copilot',
    name: 'Copilot',
    url: 'https://copilot.microsoft.com/',
    titlePatterns: ['Copilot', 'Microsoft Copilot'],
  },
  notebooklm: {
    id: 'notebooklm',
    name: 'NotebookLM',
    url: 'https://notebooklm.google.com/',
    titlePatterns: ['NotebookLM'],
  },
  canva: {
    id: 'canva',
    name: 'Canva',
    url: 'https://www.canva.com/',
    titlePatterns: ['Canva'],
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    url: 'https://www.youtube.com/',
    titlePatterns: ['YouTube'],
  },
  appsscript: {
    id: 'appsscript',
    name: 'Apps Script',
    url: 'https://script.google.com/',
    titlePatterns: ['Apps Script'],
  },
  aistudio: {
    id: 'aistudio',
    name: 'AI Studio',
    url: 'https://aistudio.google.com/',
    titlePatterns: ['AI Studio', 'Google AI Studio'],
  },
  github: {
    id: 'github',
    name: 'GitHub',
    url: 'https://github.com/',
    titlePatterns: ['GitHub'],
  },
  supabase: {
    id: 'supabase',
    name: 'Supabase',
    url: 'https://supabase.com/dashboard',
    titlePatterns: ['Supabase'],
  },
  googlevids: {
    id: 'googlevids',
    name: 'Google Vids',
    url: 'https://docs.google.com/videos/',
    titlePatterns: ['Google Vids', 'Vids'],
  },
  googleflow: {
    id: 'googleflow',
    name: 'Google Flow',
    url: 'https://flow.google/',
    titlePatterns: ['Flow', 'Google Flow'],
  },
  vercel: {
    id: 'vercel',
    name: 'Vercel',
    url: 'https://vercel.com/dashboard',
    titlePatterns: ['Vercel'],
  },
  gmail: {
    id: 'gmail',
    name: 'Gmail',
    url: 'https://mail.google.com/',
    titlePatterns: ['Gmail'],
  },
  yahoomail: {
    id: 'yahoomail',
    name: 'Yahoo Mail',
    url: 'https://mail.yahoo.com/',
    titlePatterns: ['Yahoo Mail', 'Yahoo'],
  },
  colab: {
    id: 'colab',
    name: 'Google Colab',
    url: 'https://colab.research.google.com/',
    titlePatterns: ['Colab', 'Colaboratory'],
  },
  googledrive: {
    id: 'googledrive',
    name: 'Google Drive',
    url: 'https://drive.google.com/',
    titlePatterns: ['Google Drive', 'My Drive'],
  },
};

function getSettingsPath() {
  return path.join(app.getPath('userData'), 'hub-settings.json');
}

function loadSettings() {
  try {
    const raw = fs.readFileSync(getSettingsPath(), 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveSettings(partial) {
  const current = loadSettings();
  const next = { ...current, ...partial };
  try {
    fs.writeFileSync(getSettingsPath(), JSON.stringify(next, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
  return next;
}

function detectChromePath() {
  const settings = loadSettings();
  if (settings.chromePath && fs.existsSync(settings.chromePath)) {
    return settings.chromePath;
  }
  const candidates = [
    path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
  ];
  return candidates.find((p) => p && fs.existsSync(p)) || '';
}

function detectAntigravityCandidates() {
  const localAppData = process.env.LOCALAPPDATA || '';
  const candidates = [
    path.join(localAppData, 'Programs', 'Antigravity', 'Antigravity.exe'),
    path.join(localAppData, 'Programs', 'Antigravity IDE', 'Antigravity IDE.exe'),
  ];
  return candidates.filter((p) => p && fs.existsSync(p));
}

function getAntigravityPath() {
  const settings = loadSettings();
  if (settings.antigravityPath && fs.existsSync(settings.antigravityPath)) {
    return settings.antigravityPath;
  }
  return detectAntigravityCandidates()[0] || '';
}

let mainWindow = null;
let dockMode = 'full'; // 'full' | 'dock-right' | 'dock-left'
let alwaysOnTop = false;
const DOCK_WIDTH = 440;

function getPartnerRect() {
  const workArea = screen.getPrimaryDisplay().workArea;
  if (dockMode === 'dock-right') {
    return {
      x: workArea.x,
      y: workArea.y,
      width: Math.max(600, workArea.width - DOCK_WIDTH),
      height: workArea.height,
    };
  }
  if (dockMode === 'dock-left') {
    return {
      x: workArea.x + DOCK_WIDTH,
      y: workArea.y,
      width: Math.max(600, workArea.width - DOCK_WIDTH),
      height: workArea.height,
    };
  }
  return null;
}

function focusWindowByTitle(processLike, titleKeywords, positionRect) {
  return new Promise((resolve) => {
    const safePatterns = titleKeywords
      .map((k) => k.replace(/'/g, "''"))
      .map((k) => `$_.MainWindowTitle -like '*${k}*'`)
      .join(' -or ');

    const moveCmd = positionRect
      ? `[WinUtil]::MoveWindow($hwnd, ${Math.round(positionRect.x)}, ${Math.round(positionRect.y)}, ${Math.round(positionRect.width)}, ${Math.round(positionRect.height)}, $true) | Out-Null`
      : '';

    const psScript = `
      Add-Type @"
        using System;
        using System.Runtime.InteropServices;
        public class WinUtil {
          [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
          [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
          [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
          [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr hWnd, int X, int Y, int nWidth, int nHeight, bool bRepaint);
        }
"@
      $proc = Get-Process | Where-Object {
        ($_.ProcessName -like '${processLike}') -and ($_.MainWindowHandle -ne 0) -and (${safePatterns})
      } | Select-Object -First 1
      if ($proc) {
        $hwnd = $proc.MainWindowHandle
        if ([WinUtil]::IsIconic($hwnd)) { [WinUtil]::ShowWindow($hwnd, 9) | Out-Null }
        else { [WinUtil]::ShowWindow($hwnd, 1) | Out-Null }
        ${moveCmd}
        [WinUtil]::SetForegroundWindow($hwnd) | Out-Null
        Write-Output "FOCUSED"
      } else {
        Write-Output "NOT_FOUND"
      }
    `;

    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', psScript],
      { windowsHide: true, timeout: 4000 },
      (err, stdout) => {
        resolve(!err && (stdout || '').trim() === 'FOCUSED');
      }
    );
  });
}

async function launchOrFocusWebTool(toolId) {
  const config = WEB_TOOLS[toolId];
  if (!config) return { ok: false, error: 'Unknown tool' };

  const settings = loadSettings();
  const browserMode = settings.browserMode === 'tab' ? 'tab' : 'app';
  const partnerRect = getPartnerRect();

  // First try focusing an already-open Chrome window for this AI tool
  const focused = await focusWindowByTitle('chrome', config.titlePatterns, partnerRect);
  if (focused) {
    return { ok: true, action: 'focused', toolName: config.name };
  }

  const chromePath = detectChromePath();
  if (!chromePath) {
    await shell.openExternal(config.url);
    return { ok: true, action: 'launched-default', toolName: config.name };
  }

  const args = [];
  if (browserMode === 'app') {
    args.push(`--app=${config.url}`);
    if (partnerRect) {
      args.push(`--window-position=${Math.round(partnerRect.x)},${Math.round(partnerRect.y)}`);
      args.push(`--window-size=${Math.round(partnerRect.width)},${Math.round(partnerRect.height)}`);
    }
  } else {
    args.push(config.url);
  }

  try {
    const child = spawn(chromePath, args, {
      detached: true,
      stdio: 'ignore',
      windowsHide: false,
    });
    child.unref();
    return { ok: true, action: 'launched', toolName: config.name, mode: browserMode };
  } catch (err) {
    await shell.openExternal(config.url);
    return { ok: true, action: 'launched-default', toolName: config.name };
  }
}

async function focusOrLaunchAntigravity() {
  const exePath = getAntigravityPath();
  const partnerRect = getPartnerRect();

  const focused = await focusWindowByTitle('*Antigravity*', [''], partnerRect);
  if (focused) {
    return { ok: true, action: 'focused', path: exePath };
  }

  if (!exePath) {
    return {
      ok: false,
      error: 'Antigravity executable was not found automatically. You can pick it in Settings.',
    };
  }

  try {
    const child = spawn(exePath, [], {
      detached: true,
      stdio: 'ignore',
      windowsHide: false,
    });
    child.unref();
    return { ok: true, action: 'launched', path: exePath };
  } catch (err) {
    return { ok: false, error: `Could not launch Antigravity: ${err.message}` };
  }
}

function applyDockMode(nextMode) {
  dockMode = nextMode === 'dock-right' || nextMode === 'dock-left' ? nextMode : 'full';
  saveSettings({ dockMode });

  if (!mainWindow || mainWindow.isDestroyed()) return;

  const workArea = screen.getPrimaryDisplay().workArea;
  if (mainWindow.isMaximized()) mainWindow.unmaximize();

  if (dockMode === 'dock-right') {
    mainWindow.setMinimumSize(380, 560);
    mainWindow.setBounds({
      x: workArea.x + workArea.width - DOCK_WIDTH,
      y: workArea.y,
      width: DOCK_WIDTH,
      height: workArea.height,
    });
  } else if (dockMode === 'dock-left') {
    mainWindow.setMinimumSize(380, 560);
    mainWindow.setBounds({
      x: workArea.x,
      y: workArea.y,
      width: DOCK_WIDTH,
      height: workArea.height,
    });
  } else {
    mainWindow.setMinimumSize(720, 560);
    const width = Math.min(1360, workArea.width - 40);
    const height = Math.min(860, workArea.height - 40);
    mainWindow.setBounds({
      x: Math.round(workArea.x + (workArea.width - width) / 2),
      y: Math.round(workArea.y + (workArea.height - height) / 2),
      width,
      height,
    });
  }
}

function applyTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  nativeTheme.themeSource = normalized;
  const bg = normalized === 'light' ? '#dfe5ee' : '#1e2433';
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setBackgroundColor(bg);
  }
  return normalized;
}

function createMainWindow() {
  const settings = loadSettings();
  const initialTheme = settings.theme === 'light' ? 'light' : 'dark';
  nativeTheme.themeSource = initialTheme;
  const initialBg = initialTheme === 'light' ? '#dfe5ee' : '#1e2433';
  const iconPath = path.join(__dirname, '..', 'assets', 'app.ico');

  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 380,
    minHeight: 560,
    title: "Abiye's AI Command Hub",
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    backgroundColor: initialBg,
    autoHideMenuBar: true,
    show: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      partition: 'persist:aihub-ui',
    },
  });

  if (settings.dockMode === 'dock-right' || settings.dockMode === 'dock-left') {
    applyDockMode(settings.dockMode);
  }

  if (settings.alwaysOnTop) {
    alwaysOnTop = true;
    mainWindow.setAlwaysOnTop(true, 'floating');
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  if (useDevServer) {
    mainWindow.loadURL(DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers() {
  ipcMain.handle('tool:launch', async (_event, toolId) => {
    if (toolId === 'antigravity') {
      return focusOrLaunchAntigravity();
    }
    return launchOrFocusWebTool(toolId);
  });

  ipcMain.handle('window:get-dock-state', () => {
    return { dockMode, alwaysOnTop };
  });

  ipcMain.handle('window:set-dock-mode', (_event, nextMode) => {
    applyDockMode(nextMode);
    return { ok: true, dockMode };
  });

  ipcMain.handle('window:set-always-on-top', (_event, value) => {
    alwaysOnTop = Boolean(value);
    saveSettings({ alwaysOnTop });
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setAlwaysOnTop(alwaysOnTop, 'floating');
    }
    return { ok: true, alwaysOnTop };
  });

  ipcMain.handle('browser:get-config', () => {
    const settings = loadSettings();
    return {
      chromePath: detectChromePath(),
      browserMode: settings.browserMode === 'tab' ? 'tab' : 'app',
    };
  });

  ipcMain.handle('browser:set-mode', (_event, mode) => {
    const normalized = mode === 'tab' ? 'tab' : 'app';
    saveSettings({ browserMode: normalized });
    return { ok: true, browserMode: normalized };
  });

  ipcMain.handle('browser:pick-chrome', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Select Google Chrome Executable',
      filters: [{ name: 'Executable', extensions: ['exe'] }],
      properties: ['openFile'],
    });
    if (result.canceled || !result.filePaths[0]) return { canceled: true };
    const chosen = result.filePaths[0];
    saveSettings({ chromePath: chosen });
    return { canceled: false, path: chosen };
  });

  ipcMain.handle('antigravity:get-config', () => {
    return {
      currentPath: getAntigravityPath(),
      detectedPaths: detectAntigravityCandidates(),
    };
  });

  ipcMain.handle('antigravity:pick-path', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Select Antigravity Executable',
      filters: [{ name: 'Executable', extensions: ['exe'] }],
      properties: ['openFile'],
    });
    if (result.canceled || !result.filePaths[0]) return { canceled: true };
    const chosen = result.filePaths[0];
    saveSettings({ antigravityPath: chosen });
    return { canceled: false, path: chosen };
  });

  ipcMain.handle('antigravity:set-path', (_event, chosenPath) => {
    if (typeof chosenPath === 'string' && fs.existsSync(chosenPath)) {
      saveSettings({ antigravityPath: chosenPath });
      return { ok: true, path: chosenPath };
    }
    return { ok: false };
  });

  ipcMain.handle('clipboard:read', () => clipboard.readText() || '');

  ipcMain.handle('clipboard:write', (_event, text) => {
    clipboard.writeText(String(text || ''));
    return { ok: true };
  });

  ipcMain.handle('shell:open-external', (_event, url) => {
    if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'))) {
      shell.openExternal(url);
      return { ok: true };
    }
    return { ok: false };
  });

  ipcMain.handle('theme:set', (_event, theme) => {
    const normalized = applyTheme(theme);
    saveSettings({ theme: normalized });
    return { ok: true, theme: normalized };
  });
}

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    registerIpcHandlers();
    createMainWindow();

    // Global shortcut Ctrl+Shift+K for quick prompt capture from Chrome / Antigravity / anywhere
    try {
      globalShortcut.register('CommandOrControl+Shift+K', () => {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
        const clipText = (clipboard.readText() || '').trim();
        mainWindow.webContents.send('kb:quick-capture', {
          promptText: clipText.length <= 4000 ? clipText : '',
          aiTool: 'all',
          fromShortcut: true,
        });
      });
    } catch (err) {
      console.warn('Could not register global shortcut:', err);
    }
  });

  app.on('will-quit', () => {
    globalShortcut.unregisterAll();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
