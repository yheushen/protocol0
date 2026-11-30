// The main process of Pubstad. protocol0 runs here. The window talks to it through the bridge.
import './netwatch';
import { app, BrowserWindow, ipcMain, Notification, protocol, session } from 'electron';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname, sep } from 'node:path';
import { Service } from './service';
import { API_NAMES, type ApiName, type NoticeLine } from '../shared/api';

// Tests set these so nothing touches the real data folder or the system key store.
if (process.env.PUBSTAD_DATA) app.setPath('userData', process.env.PUBSTAD_DATA);
/**
 * Set only by the test launchers. A test window is invisible to the person who works on this Mac:
 * it opens with showInactive and never takes the focus, its opacity is 0, mouse clicks pass through it,
 * and the app shows no dock icon. The tests drive the page through Playwright, which needs none of these.
 */
const INACTIVE = process.env.PUBSTAD_TEST_INACTIVE === '1';

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true } }]);

const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

app.whenReady().then(async () => {
  if (INACTIVE) app.dock?.hide();
  const rendererDir = join(__dirname, '..', 'renderer');
  protocol.handle('app', async (req) => {
    const url = new URL(req.url);
    let path = decodeURIComponent(url.pathname);
    if (path === '/' || path === '') path = '/index.html';
    const file = normalize(join(rendererDir, path));
    if (!file.startsWith(rendererDir + sep)) return new Response('not found', { status: 404 });
    try {
      const body = await readFile(file);
      return new Response(body, { headers: { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-security-policy': CSP } });
    } catch {
      return new Response('not found', { status: 404 });
    }
  });
  // The window loads nothing from the network.
  session.defaultSession.webRequest.onBeforeRequest((details, cb) => {
    cb({ cancel: !(details.url.startsWith('app://') || details.url.startsWith('devtools://')) });
  });
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));

  const service = await Service.create({
    dataDir: app.getPath('userData'),
    home: process.env.PROTOCOL0_HOME ?? join(app.getPath('appData'), 'protocol0'),
    testKeyFile: process.env.PUBSTAD_KEYSTORE,
  });
  ipcMain.handle('pubstad', async (event, name: string, args: unknown[]) => {
    // Only the app's own page may call.
    if (!event.senderFrame?.url.startsWith('app://pubstad/')) throw new Error('not allowed');
    if (!API_NAMES.includes(name as ApiName)) throw new Error('no such call');
    return service.call(name as ApiName, Array.isArray(args) ? args : []);
  });

  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1280,
    minHeight: 800,
    useContentSize: true,
    title: 'Pubstad',
    backgroundColor: '#ffffff',
    // Under the tests the window opens without taking the focus of the person who works on this Mac.
    show: !INACTIVE,
    webPreferences: {
      preload: join(__dirname, '..', 'preload', 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
      // An invisible test window must not be slowed down as a hidden one.
      backgroundThrottling: !INACTIVE,
    },
  });
  if (INACTIVE) {
    win.setOpacity(0);
    win.setIgnoreMouseEvents(true);
    win.showInactive();
  }
  service.onChange(() => {
    if (!win.isDestroyed()) win.webContents.send('pubstad:changed');
  });
  // D3: a system notification for each line of the notifier. A click brings the window forward and opens the item.
  // Under the tests the line is kept in `notices` but no banner shows on the screen of the person who works on this Mac.
  const shown = new Set<Notification>();
  service.onNotice((n: NoticeLine) => {
    if (INACTIVE || !Notification.isSupported()) return;
    const note = new Notification({ title: n.title, body: n.body });
    shown.add(note);
    note.on('click', () => {
      if (win.isDestroyed()) return;
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
      win.webContents.send('pubstad:open', n.open);
    });
    note.on('close', () => shown.delete(note));
    note.show();
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  await win.loadURL('app://pubstad/index.html');
});

app.on('window-all-closed', () => app.quit());
