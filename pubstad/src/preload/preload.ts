// The only door between the window and the main process. It passes named calls and nothing else.
import { contextBridge, ipcRenderer } from 'electron';

const NAMES = new Set([
  'status', 'makeKey', 'openExamples', 'group', 'act', 'startGroup', 'join', 'linkComputer', 'approveApp',
  'recoveryWords', 'restoreFromWords', 'attack', 'ask', 'helperTrySign', 'copyText', 'resetExamples',
  'removeExamples', 'settings', 'setSettings', 'notices', 'exportStudyCounts', 'checkUpdates',
  'removeFromComputer', 'bringBack',
]);

contextBridge.exposeInMainWorld('pubstad', {
  invoke: (name: string, ...args: unknown[]) => {
    if (!NAMES.has(name)) return Promise.reject(new Error('no such call'));
    return ipcRenderer.invoke('pubstad', name, args);
  },
  onChanged: (cb: () => void) => {
    ipcRenderer.on('pubstad:changed', () => cb());
  },
  onOpen: (cb: (to: { id: string; tab: string; select?: string }) => void) => {
    ipcRenderer.on('pubstad:open', (_e, to) => cb(to));
  },
});
