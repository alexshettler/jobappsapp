const { contextBridge } = require('electron');

// Expose minimal API to renderer process
// Currently no custom APIs needed - Firebase works directly in renderer
contextBridge.exposeInMainWorld('electron', {
  platform: process.platform,
  version: process.versions.electron,
});

console.log('Preload script loaded');


