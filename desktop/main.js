const { app, BrowserWindow, ipcMain, Menu, Notification, session, shell } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PREFERRED_PORT = 45731;
const WWW_DIR = path.join(__dirname, 'www');
const ICON_PATH = path.join(__dirname, 'assets', 'icon.png');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

const AUTH_HOSTS = new Set([
  'accounts.google.com',
  'apis.google.com',
  'content.googleapis.com',
  'localhost',
  '127.0.0.1',
]);

let mainWindow = null;
let localServer = null;
let appUrl = null;

function isAuthPopupUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (AUTH_HOSTS.has(u.hostname)) return true;
    if (u.hostname.endsWith('.firebaseapp.com') || u.hostname.endsWith('.web.app')) return true;
    if (u.hostname.endsWith('.google.com') && u.pathname.includes('oauth')) return true;
    return false;
  } catch {
    return false;
  }
}

const ELECTRON_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://www.gstatic.com https://apis.google.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://firebasestorage.googleapis.com https://lh3.googleusercontent.com",
  "media-src 'self' data: blob:",
  "connect-src 'self' http://localhost:* http://127.0.0.1:* https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://api.github.com https://nojiflow.jeremy-cardoso-78.workers.dev https://cdn.jsdelivr.net https://www.gstatic.com",
  "frame-src https://*.firebaseapp.com https://accounts.google.com https://*.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

function startLocalServer() {
  return new Promise((resolve, reject) => {
    let boundPort = PREFERRED_PORT;
    const server = http.createServer((req, res) => {
      try {
        // Défense anti DNS Rebinding : n'accepter que localhost / 127.0.0.1 et GET/HEAD
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405);
          res.end('Method Not Allowed');
          return;
        }
        const hostHeader = String(req.headers.host || '').toLowerCase();
        const allowedHosts = new Set([
          `localhost:${boundPort}`,
          `127.0.0.1:${boundPort}`,
          'localhost',
          '127.0.0.1',
        ]);
        if (!allowedHosts.has(hostHeader)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }

        const reqUrl = new URL(req.url || '/', 'http://localhost');
        let relPath = decodeURIComponent(reqUrl.pathname);
        if (relPath === '/' || relPath === '') relPath = '/index.html';

        const resolved = path.resolve(WWW_DIR, '.' + relPath);
        const wwwPrefix = WWW_DIR.endsWith(path.sep) ? WWW_DIR : WWW_DIR + path.sep;
        if (resolved !== WWW_DIR && !resolved.startsWith(wwwPrefix)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }

        let targetFile = resolved;
        if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
          targetFile = path.join(WWW_DIR, 'index.html');
        }

        const ext = path.extname(targetFile).toLowerCase();
        const mime = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, {
          'Content-Type': mime,
          'Cache-Control': 'no-cache',
          'Content-Security-Policy': ELECTRON_CSP,
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
        });
        if (req.method === 'HEAD') {
          res.end();
          return;
        }
        fs.createReadStream(targetFile).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end('Internal Server Error');
      }
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        server.listen(0, '127.0.0.1');
      } else {
        reject(err);
      }
    });

    server.on('listening', () => {
      const addr = server.address();
      boundPort = typeof addr === 'object' && addr ? addr.port : PREFERRED_PORT;
      resolve({ server, url: `http://localhost:${boundPort}/` });
    });

    server.listen(PREFERRED_PORT, '127.0.0.1');
  });
}

function buildAppMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about', label: 'À propos de NojiFlow' },
              { type: 'separator' },
              { role: 'services' },
              { type: 'separator' },
              { role: 'hide', label: 'Masquer NojiFlow' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit', label: 'Quitter NojiFlow' },
            ],
          },
        ]
      : []),
    {
      label: 'Édition',
      submenu: [
        { role: 'undo', label: 'Annuler' },
        { role: 'redo', label: 'Rétablir' },
        { type: 'separator' },
        { role: 'cut', label: 'Couper' },
        { role: 'copy', label: 'Copier' },
        { role: 'paste', label: 'Coller' },
        { role: 'selectAll', label: 'Tout sélectionner' },
      ],
    },
    {
      label: 'Affichage',
      submenu: [
        { role: 'reload', label: 'Actualiser' },
        { role: 'resetZoom', label: 'Taille réelle' },
        { role: 'zoomIn', label: 'Zoom avant' },
        { role: 'zoomOut', label: 'Zoom arrière' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Plein écran' },
      ],
    },
    {
      label: 'Fenêtre',
      submenu: [
        { role: 'minimize', label: 'Réduire' },
        { role: 'close', label: 'Fermer' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 420,
    minHeight: 600,
    title: 'NojiFlow',
    icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
    backgroundColor: '#FFFFFF',
    autoHideMenuBar: process.platform !== 'darwin',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isAuthPopupUrl(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 520,
          height: 680,
          autoHideMenuBar: true,
          parent: mainWindow,
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
          },
        },
      };
    }
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    if (appUrl && navigationUrl.startsWith(appUrl)) return;
    if (isAuthPopupUrl(navigationUrl)) return;
    event.preventDefault();
    if (/^https?:\/\//i.test(navigationUrl)) {
      shell.openExternal(navigationUrl);
    }
  });

  mainWindow.webContents.on('will-attach-webview', (event) => {
    event.preventDefault();
  });

  mainWindow.loadURL(appUrl);

  // Relayer les boutons latéraux de la souris (Précédent / Suivant) au renderer
  mainWindow.on('app-command', (e, cmd) => {
    if (cmd === 'browser-backward' || cmd === 'browser-forward') {
      e.preventDefault();
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('nf-mouse-nav', cmd === 'browser-backward' ? 'back' : 'forward');
      }
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.on('nf-notify', (event, payload) => {
  try {
    const senderUrl = event?.senderFrame?.url || '';
    if (appUrl && !senderUrl.startsWith(appUrl)) return;
    if (!Notification.isSupported()) return;
    const title = String(payload?.title || 'NojiFlow').slice(0, 120);
    const body = String(payload?.body || '').slice(0, 240);
    const deckId = payload?.deckId ? String(payload.deckId) : '';
    const n = new Notification({
      title,
      body,
      icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
      silent: Boolean(payload?.silent),
    });
    n.on('click', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
        if (deckId) mainWindow.webContents.send('nf-open-deck', deckId);
      }
    });
    n.show();
  } catch {}
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    // Retirer le jeton "Electron/x.y.z" du User-Agent pour compatibilité Google OAuth
    const cleanUa = session.defaultSession.getUserAgent().replace(/\s*Electron\/[^\s]+/i, '');
    session.defaultSession.setUserAgent(cleanUa);

    buildAppMenu();
    const started = await startLocalServer();
    localServer = started.server;
    appUrl = started.url;
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('before-quit', () => {
    if (localServer) {
      try {
        localServer.close();
      } catch {}
      localServer = null;
    }
  });
}
