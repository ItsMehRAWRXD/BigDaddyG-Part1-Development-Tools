const { contextBridge, ipcRenderer } = require('electron');

// REAL WORKING API - NO PLACEHOLDERS
contextBridge.exposeInMainWorld('electronAPI', {
    // File operations - REAL
    openFile: () => ipcRenderer.invoke('open-file'),
    saveFile: (data) => ipcRenderer.invoke('save-file', data),
    saveAsFile: (data) => ipcRenderer.invoke('save-as-file', data),
    executeCommand: (data) => ipcRenderer.invoke('execute-command', data),
    terminateProcess: (id) => ipcRenderer.invoke('terminate-process', id),
    getAppState: () => ipcRenderer.invoke('get-app-state'),
    
    // Event listeners - REAL
    onMenuAction: (callback) => ipcRenderer.on('menu-action', callback),
    onFileOpened: (callback) => ipcRenderer.on('file-opened', callback),
    onFolderOpened: (callback) => ipcRenderer.on('folder-opened', callback),
    onSaveAs: (callback) => ipcRenderer.on('save-as', callback),
    onAutoSave: (callback) => ipcRenderer.on('auto-save', callback),
    
    // Remove listeners - REAL
    removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});
