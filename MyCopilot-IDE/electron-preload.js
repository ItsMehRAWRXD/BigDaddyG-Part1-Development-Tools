const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  processRequest: (request) => ipcRenderer.invoke('process-request', request),
  platform: process.platform,
  versions: process.versions
});