const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('NojiFlowDesktop', {
  isDesktop: true,
  platform: process.platform,
  googleSignIn: () => ipcRenderer.invoke('nf-google-oauth'),
  notify: (payload) => ipcRenderer.send('nf-notify', payload || {}),
  onOpenDeck: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('nf-open-deck', (_e, deckId) => cb(deckId));
  },
  onMouseNav: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('nf-mouse-nav', (_e, dir) => cb(dir));
  },
});
