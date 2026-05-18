const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('vibraDesktop', {
  platform: process.platform,
  isDesktop: true,
});
