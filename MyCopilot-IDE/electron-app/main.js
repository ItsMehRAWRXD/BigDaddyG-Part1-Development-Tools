const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

// Keep a global reference of the window object
let mainWindow;

function createWindow() {
    // Create the browser window
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            preload: path.join(__dirname, 'preload.js')
        },
        icon: path.join(__dirname, 'assets', 'icon.png'),
        title: 'MyCopilot++ IDE v4.0',
        show: false
    });

    // Load the IDE HTML file
    const idePath = path.join(__dirname, '..', 'IDE-PRODUCTION-READY.html');
    mainWindow.loadFile(idePath);

    // Show window when ready
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        console.log('[ELECTRON] MyCopilot++ IDE loaded successfully');
    });

    // Handle window closed
    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    // Open DevTools in development
    if (process.env.NODE_ENV === 'development') {
        mainWindow.webContents.openDevTools();
    }
}

// Create application menu
function createMenu() {
    const template = [
        {
            label: 'File',
            submenu: [
                {
                    label: 'New File',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => {
                        mainWindow.webContents.send('menu-new-file');
                    }
                },
                {
                    label: 'Open File',
                    accelerator: 'CmdOrCtrl+O',
                    click: async () => {
                        const result = await dialog.showOpenDialog(mainWindow, {
                            properties: ['openFile'],
                            filters: [
                                { name: 'All Files', extensions: ['*'] },
                                { name: 'JavaScript', extensions: ['js'] },
                                { name: 'HTML', extensions: ['html', 'htm'] },
                                { name: 'CSS', extensions: ['css'] },
                                { name: 'Python', extensions: ['py'] },
                                { name: 'Text', extensions: ['txt'] }
                            ]
                        });
                        
                        if (!result.canceled) {
                            const filePath = result.filePaths[0];
                            const content = fs.readFileSync(filePath, 'utf8');
                            mainWindow.webContents.send('menu-open-file', {
                                path: filePath,
                                content: content
                            });
                        }
                    }
                },
                {
                    label: 'Save File',
                    accelerator: 'CmdOrCtrl+S',
                    click: () => {
                        mainWindow.webContents.send('menu-save-file');
                    }
                },
                { type: 'separator' },
                {
                    label: 'Exit',
                    accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                    click: () => {
                        app.quit();
                    }
                }
            ]
        },
        {
            label: 'Edit',
            submenu: [
                { role: 'undo' },
                { role: 'redo' },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { role: 'selectall' }
            ]
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { role: 'forceReload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'resetZoom' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { type: 'separator' },
                { role: 'togglefullscreen' }
            ]
        },
        {
            label: 'Editor',
            submenu: [
                {
                    label: 'Switch to Monaco',
                    click: () => {
                        mainWindow.webContents.send('menu-switch-editor', 'monaco');
                    }
                },
                {
                    label: 'Switch to Quill',
                    click: () => {
                        mainWindow.webContents.send('menu-switch-editor', 'quill');
                    }
                },
                {
                    label: 'Switch to CodeMirror',
                    click: () => {
                        mainWindow.webContents.send('menu-switch-editor', 'codemirror');
                    }
                }
            ]
        },
        {
            label: 'AI Assistant',
            submenu: [
                {
                    label: 'Open AI Panel',
                    click: () => {
                        mainWindow.webContents.send('menu-ai-panel');
                    }
                },
                {
                    label: 'Load Custom Model',
                    click: async () => {
                        const result = await dialog.showOpenDialog(mainWindow, {
                            properties: ['openFile'],
                            filters: [
                                { name: 'Model Files', extensions: ['gguf', 'bin', 'safetensors', 'pt', 'pth', 'onnx'] }
                            ]
                        });
                        
                        if (!result.canceled) {
                            mainWindow.webContents.send('menu-load-model', result.filePaths[0]);
                        }
                    }
                }
            ]
        },
        {
            label: 'Help',
            submenu: [
                {
                    label: 'About MyCopilot++ IDE',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'About MyCopilot++ IDE',
                            message: 'MyCopilot++ IDE v4.0',
                            detail: 'Production-ready IDE with embedded AI system\n\nFeatures:\n• Multiple editors (Monaco, Quill, CodeMirror)\n• Embedded AI assistant\n• Custom model support\n• File management\n• Terminal integration\n\nBuilt with Electron and modern web technologies.'
                        });
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// App event handlers
app.whenReady().then(() => {
    createWindow();
    createMenu();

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

// IPC handlers
ipcMain.handle('get-app-version', () => {
    return app.getVersion();
});

ipcMain.handle('show-save-dialog', async (event, options) => {
    const result = await dialog.showSaveDialog(mainWindow, options);
    return result;
});

ipcMain.handle('show-open-dialog', async (event, options) => {
    const result = await dialog.showOpenDialog(mainWindow, options);
    return result;
});

ipcMain.handle('read-file', async (event, filePath) => {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        return { success: true, content };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('write-file', async (event, filePath, content) => {
    try {
        fs.writeFileSync(filePath, content, 'utf8');
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

console.log('[ELECTRON] MyCopilot++ IDE Electron app starting...');
