const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('aiHub', {
  isElectron: true,

  launchTool: (toolId) => ipcRenderer.invoke('tool:launch', toolId),

  getDockState: () => ipcRenderer.invoke('window:get-dock-state'),
  setDockMode: (mode) => ipcRenderer.invoke('window:set-dock-mode', mode),
  setAlwaysOnTop: (value) => ipcRenderer.invoke('window:set-always-on-top', value),

  getBrowserConfig: () => ipcRenderer.invoke('browser:get-config'),
  setBrowserMode: (mode) => ipcRenderer.invoke('browser:set-mode', mode),
  pickChromePath: () => ipcRenderer.invoke('browser:pick-chrome'),

  getAntigravityConfig: () => ipcRenderer.invoke('antigravity:get-config'),
  pickAntigravityPath: () => ipcRenderer.invoke('antigravity:pick-path'),
  setAntigravityPath: (chosenPath) => ipcRenderer.invoke('antigravity:set-path', chosenPath),

  readClipboard: () => ipcRenderer.invoke('clipboard:read'),
  writeClipboard: (text) => ipcRenderer.invoke('clipboard:write', text),
  openExternal: (url) => ipcRenderer.invoke('shell:open-external', url),
  setTheme: (theme) => ipcRenderer.invoke('theme:set', theme),

  onQuickCapture: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('kb:quick-capture', handler);
    return () => ipcRenderer.removeListener('kb:quick-capture', handler);
  },
});
