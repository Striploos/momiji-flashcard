const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('NojiFlowDesktop', {
  isDesktop: true,
  platform: process.platform,
});
