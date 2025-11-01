const { app, BrowserWindow, Menu, ipcMain, dialog, shell, Tray, nativeImage, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

let mainWindow;
let tray;
let isQuitting = false;

// Enhanced configuration
const config = {
    window: {
        width: 1600,
        height: 1000,
        minWidth: 1000,
        minHeight: 700
    },
    features: {
        autoSave: true,
        autoSaveInterval: 30000, // 30 seconds
        maxRecentFiles: 10,
        enableTray: true,
        enableGlobalShortcuts: true
    }
};

// Application state
let appState = {
    recentFiles: [],
    openFiles: new Map(),
    currentFile: null,
    autoSaveTimer: null,
    processes: new Map()
};

function createWindow() {
    // Create the enhanced browser window
    mainWindow = new BrowserWindow({
        width: config.window.width,
        height: config.window.height,
        minWidth: config.window.minWidth,
        minHeight: config.window.minHeight,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'enhanced-preload.js'),
            webSecurity: true,
            allowRunningInsecureContent: false
        },
        title: 'MyCopilot++ IDE - Enhanced Edition',
        show: false,
        frame: true,
        titleBarStyle: 'default',
        backgroundColor: '#1e1e1e'
    });

    // Load the Monaco IDE
    mainWindow.loadFile('MONACO-IDE.html');

    // Enhanced window events
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        if (process.platform === 'darwin') {
            app.dock.show();
        }
    });

    mainWindow.on('close', (event) => {
        if (!isQuitting && config.features.enableTray) {
            event.preventDefault();
            mainWindow.hide();
            return false;
        }
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    // Create enhanced menu and tray
    createEnhancedMenu();
    if (config.features.enableTray) {
        createTray();
    }
    
    // Setup global shortcuts
    if (config.features.enableGlobalShortcuts) {
        setupGlobalShortcuts();
    }

    // Load application state
    loadAppState();
}

function createEnhancedMenu() {
    const template = [
        {
            label: 'File',
            submenu: [
                {
                    label: 'New File',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => sendToRenderer('menu-action', 'new-file')
                },
                {
                    label: 'New Project',
                    accelerator: 'CmdOrCtrl+Shift+N',
                    click: () => sendToRenderer('menu-action', 'new-project')
                },
                { type: 'separator' },
                {
                    label: 'Open File',
                    accelerator: 'CmdOrCtrl+O',
                    click: openFile
                },
                {
                    label: 'Open Folder',
                    accelerator: 'CmdOrCtrl+Shift+O',
                    click: openFolder
                },
                {
                    label: 'Open Recent',
                    submenu: getRecentFilesMenu()
                },
                { type: 'separator' },
                {
                    label: 'Save',
                    accelerator: 'CmdOrCtrl+S',
                    click: () => sendToRenderer('menu-action', 'save-file')
                },
                {
                    label: 'Save All',
                    accelerator: 'CmdOrCtrl+Shift+S',
                    click: () => sendToRenderer('menu-action', 'save-all')
                },
                {
                    label: 'Save As',
                    accelerator: 'CmdOrCtrl+Alt+S',
                    click: saveAsFile
                },
                { type: 'separator' },
                {
                    label: 'Close File',
                    accelerator: 'CmdOrCtrl+W',
                    click: () => sendToRenderer('menu-action', 'close-file')
                },
                {
                    label: 'Close All',
                    accelerator: 'CmdOrCtrl+Shift+W',
                    click: () => sendToRenderer('menu-action', 'close-all')
                },
                { type: 'separator' },
                {
                    label: 'Exit',
                    accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                    click: () => {
                        isQuitting = true;
                        app.quit();
                    }
                }
            ]
        },
        {
            label: 'Edit',
            submenu: [
                {
                    label: 'Undo',
                    accelerator: 'CmdOrCtrl+Z',
                    click: () => sendToRenderer('menu-action', 'undo')
                },
                {
                    label: 'Redo',
                    accelerator: 'CmdOrCtrl+Y',
                    click: () => sendToRenderer('menu-action', 'redo')
                },
                { type: 'separator' },
                {
                    label: 'Cut',
                    accelerator: 'CmdOrCtrl+X',
                    click: () => sendToRenderer('menu-action', 'cut')
                },
                {
                    label: 'Copy',
                    accelerator: 'CmdOrCtrl+C',
                    click: () => sendToRenderer('menu-action', 'copy')
                },
                {
                    label: 'Paste',
                    accelerator: 'CmdOrCtrl+V',
                    click: () => sendToRenderer('menu-action', 'paste')
                },
                {
                    label: 'Select All',
                    accelerator: 'CmdOrCtrl+A',
                    click: () => sendToRenderer('menu-action', 'select-all')
                },
                { type: 'separator' },
                {
                    label: 'Find',
                    accelerator: 'CmdOrCtrl+F',
                    click: () => sendToRenderer('menu-action', 'find')
                },
                {
                    label: 'Find in Files',
                    accelerator: 'CmdOrCtrl+Shift+F',
                    click: () => sendToRenderer('menu-action', 'find-in-files')
                },
                {
                    label: 'Replace',
                    accelerator: 'CmdOrCtrl+H',
                    click: () => sendToRenderer('menu-action', 'replace')
                },
                {
                    label: 'Replace in Files',
                    accelerator: 'CmdOrCtrl+Shift+H',
                    click: () => sendToRenderer('menu-action', 'replace-in-files')
                },
                { type: 'separator' },
                {
                    label: 'Format Document',
                    accelerator: 'Shift+Alt+F',
                    click: () => sendToRenderer('menu-action', 'format-document')
                },
                {
                    label: 'Format Selection',
                    accelerator: 'CmdOrCtrl+K CmdOrCtrl+F',
                    click: () => sendToRenderer('menu-action', 'format-selection')
                }
            ]
        },
        {
            label: 'View',
            submenu: [
                {
                    label: 'Toggle Sidebar',
                    accelerator: 'CmdOrCtrl+B',
                    click: () => sendToRenderer('menu-action', 'toggle-sidebar')
                },
                {
                    label: 'Toggle Terminal',
                    accelerator: 'CmdOrCtrl+`',
                    click: () => sendToRenderer('menu-action', 'toggle-terminal')
                },
                {
                    label: 'Toggle AI Panel',
                    accelerator: 'CmdOrCtrl+Shift+A',
                    click: () => sendToRenderer('menu-action', 'toggle-ai-panel')
                },
                {
                    label: 'Toggle Minimap',
                    accelerator: 'CmdOrCtrl+Shift+M',
                    click: () => sendToRenderer('menu-action', 'toggle-minimap')
                },
                { type: 'separator' },
                {
                    label: 'Zoom In',
                    accelerator: 'CmdOrCtrl+Plus',
                    click: () => sendToRenderer('menu-action', 'zoom-in')
                },
                {
                    label: 'Zoom Out',
                    accelerator: 'CmdOrCtrl+-',
                    click: () => sendToRenderer('menu-action', 'zoom-out')
                },
                {
                    label: 'Reset Zoom',
                    accelerator: 'CmdOrCtrl+0',
                    click: () => sendToRenderer('menu-action', 'reset-zoom')
                },
                { type: 'separator' },
                {
                    label: 'Toggle Full Screen',
                    accelerator: 'F11',
                    click: () => {
                        mainWindow.setFullScreen(!mainWindow.isFullScreen());
                    }
                },
                {
                    label: 'Toggle Developer Tools',
                    accelerator: 'F12',
                    click: () => {
                        mainWindow.webContents.toggleDevTools();
                    }
                }
            ]
        },
        {
            label: 'Go',
            submenu: [
                {
                    label: 'Go to Line',
                    accelerator: 'CmdOrCtrl+G',
                    click: () => sendToRenderer('menu-action', 'go-to-line')
                },
                {
                    label: 'Go to Symbol',
                    accelerator: 'CmdOrCtrl+Shift+O',
                    click: () => sendToRenderer('menu-action', 'go-to-symbol')
                },
                {
                    label: 'Go to Definition',
                    accelerator: 'F12',
                    click: () => sendToRenderer('menu-action', 'go-to-definition')
                },
                {
                    label: 'Go to References',
                    accelerator: 'Shift+F12',
                    click: () => sendToRenderer('menu-action', 'go-to-references')
                },
                { type: 'separator' },
                {
                    label: 'Back',
                    accelerator: 'CmdOrCtrl+Alt+Left',
                    click: () => sendToRenderer('menu-action', 'navigate-back')
                },
                {
                    label: 'Forward',
                    accelerator: 'CmdOrCtrl+Alt+Right',
                    click: () => sendToRenderer('menu-action', 'navigate-forward')
                }
            ]
        },
        {
            label: 'Run',
            submenu: [
                {
                    label: 'Run Project',
                    accelerator: 'F5',
                    click: () => sendToRenderer('menu-action', 'run-project')
                },
                {
                    label: 'Run Without Debugging',
                    accelerator: 'Ctrl+F5',
                    click: () => sendToRenderer('menu-action', 'run-without-debugging')
                },
                {
                    label: 'Stop',
                    accelerator: 'Shift+F5',
                    click: () => sendToRenderer('menu-action', 'stop-execution')
                },
                { type: 'separator' },
                {
                    label: 'Run Tests',
                    accelerator: 'Ctrl+Shift+T',
                    click: () => sendToRenderer('menu-action', 'run-tests')
                },
                {
                    label: 'Run All Tests',
                    accelerator: 'Ctrl+Shift+A',
                    click: () => sendToRenderer('menu-action', 'run-all-tests')
                },
                { type: 'separator' },
                {
                    label: 'Build Project',
                    accelerator: 'Ctrl+Shift+B',
                    click: () => sendToRenderer('menu-action', 'build-project')
                },
                {
                    label: 'Clean Project',
                    accelerator: 'Ctrl+Shift+C',
                    click: () => sendToRenderer('menu-action', 'clean-project')
                },
                { type: 'separator' },
                {
                    label: 'Debug Project',
                    accelerator: 'F9',
                    click: () => sendToRenderer('menu-action', 'debug-project')
                },
                {
                    label: 'Toggle Breakpoint',
                    accelerator: 'F9',
                    click: () => sendToRenderer('menu-action', 'toggle-breakpoint')
                }
            ]
        },
        {
            label: 'Terminal',
            submenu: [
                {
                    label: 'New Terminal',
                    accelerator: 'Ctrl+Shift+`',
                    click: () => sendToRenderer('menu-action', 'new-terminal')
                },
                {
                    label: 'Split Terminal',
                    accelerator: 'Ctrl+Shift+5',
                    click: () => sendToRenderer('menu-action', 'split-terminal')
                },
                {
                    label: 'Clear Terminal',
                    accelerator: 'Ctrl+K',
                    click: () => sendToRenderer('menu-action', 'clear-terminal')
                },
                { type: 'separator' },
                {
                    label: 'Run npm start',
                    accelerator: 'Ctrl+Shift+N',
                    click: () => sendToRenderer('menu-action', 'run-npm-start')
                },
                {
                    label: 'Run npm test',
                    accelerator: 'Ctrl+Shift+T',
                    click: () => sendToRenderer('menu-action', 'run-npm-test')
                },
                {
                    label: 'Run npm run build',
                    accelerator: 'Ctrl+Shift+B',
                    click: () => sendToRenderer('menu-action', 'run-npm-build')
                },
                { type: 'separator' },
                {
                    label: 'Open External Terminal',
                    click: () => sendToRenderer('menu-action', 'open-external-terminal')
                }
            ]
        },
        {
            label: 'AI',
            submenu: [
                {
                    label: 'AI Chat',
                    accelerator: 'Ctrl+Shift+I',
                    click: () => sendToRenderer('menu-action', 'ai-chat')
                },
                {
                    label: 'Explain Code',
                    accelerator: 'Ctrl+Shift+E',
                    click: () => sendToRenderer('menu-action', 'ai-explain')
                },
                {
                    label: 'Fix Bugs',
                    accelerator: 'Ctrl+Shift+F',
                    click: () => sendToRenderer('menu-action', 'ai-fix')
                },
                {
                    label: 'Optimize Code',
                    accelerator: 'Ctrl+Shift+O',
                    click: () => sendToRenderer('menu-action', 'ai-optimize')
                },
                {
                    label: 'Add Comments',
                    accelerator: 'Ctrl+Shift+C',
                    click: () => sendToRenderer('menu-action', 'ai-comment')
                },
                {
                    label: 'Refactor Code',
                    accelerator: 'Ctrl+Shift+R',
                    click: () => sendToRenderer('menu-action', 'ai-refactor')
                },
                { type: 'separator' },
                {
                    label: 'Generate Tests',
                    click: () => sendToRenderer('menu-action', 'ai-generate-tests')
                },
                {
                    label: 'Generate Documentation',
                    click: () => sendToRenderer('menu-action', 'ai-generate-docs')
                },
                {
                    label: 'Code Review',
                    click: () => sendToRenderer('menu-action', 'ai-code-review')
                }
            ]
        },
        {
            label: 'Tools',
            submenu: [
                {
                    label: 'Command Palette',
                    accelerator: 'CmdOrCtrl+Shift+P',
                    click: () => sendToRenderer('menu-action', 'command-palette')
                },
                {
                    label: 'Quick Open',
                    accelerator: 'CmdOrCtrl+P',
                    click: () => sendToRenderer('menu-action', 'quick-open')
                },
                { type: 'separator' },
                {
                    label: 'Git',
                    submenu: [
                        {
                            label: 'Git Status',
                            click: () => sendToRenderer('menu-action', 'git-status')
                        },
                        {
                            label: 'Git Commit',
                            click: () => sendToRenderer('menu-action', 'git-commit')
                        },
                        {
                            label: 'Git Push',
                            click: () => sendToRenderer('menu-action', 'git-push')
                        },
                        {
                            label: 'Git Pull',
                            click: () => sendToRenderer('menu-action', 'git-pull')
                        }
                    ]
                },
                { type: 'separator' },
                {
                    label: 'Extensions',
                    click: () => sendToRenderer('menu-action', 'extensions')
                },
                {
                    label: 'Settings',
                    accelerator: 'CmdOrCtrl+,',
                    click: () => sendToRenderer('menu-action', 'settings')
                }
            ]
        },
        {
            label: 'Help',
            submenu: [
                {
                    label: 'About',
                    click: showAbout
                },
                {
                    label: 'Documentation',
                    click: () => shell.openExternal('https://github.com/mycopilot-ide/docs')
                },
                {
                    label: 'Keyboard Shortcuts',
                    click: () => sendToRenderer('menu-action', 'show-shortcuts')
                },
                {
                    label: 'Welcome Guide',
                    click: () => sendToRenderer('menu-action', 'welcome-guide')
                },
                { type: 'separator' },
                {
                    label: 'Report Bug',
                    click: () => shell.openExternal('https://github.com/mycopilot-ide/issues')
                },
                {
                    label: 'Feature Request',
                    click: () => shell.openExternal('https://github.com/mycopilot-ide/discussions')
                },
                {
                    label: 'Check Updates',
                    click: () => sendToRenderer('menu-action', 'check-updates')
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

function createTray() {
    try {
        const iconPath = path.join(__dirname, 'assets', 'tray-icon.png');
        const icon = nativeImage.createFromPath(iconPath);
        
        if (icon.isEmpty()) {
            // Create a simple icon if file doesn't exist
            const canvas = document.createElement('canvas');
            canvas.width = 16;
            canvas.height = 16;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#007acc';
            ctx.fillRect(0, 0, 16, 16);
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Arial';
            ctx.fillText('M', 4, 12);
            
            const dataURL = canvas.toDataURL();
            const icon = nativeImage.createFromDataURL(dataURL);
        }
        
        tray = new Tray(icon);
        tray.setToolTip('MyCopilot++ IDE');
    } catch (error) {
        console.log('Tray icon not available, skipping tray creation');
        return;
    }
    
    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Show IDE',
            click: () => {
                mainWindow.show();
                mainWindow.focus();
            }
        },
        {
            label: 'Hide IDE',
            click: () => {
                mainWindow.hide();
            }
        },
        { type: 'separator' },
        {
            label: 'Quit',
            click: () => {
                isQuitting = true;
                app.quit();
            }
        }
    ]);
    
    tray.setContextMenu(contextMenu);
    
    tray.on('double-click', () => {
        mainWindow.show();
        mainWindow.focus();
    });
}

function setupGlobalShortcuts() {
    globalShortcut.register('CommandOrControl+Shift+I', () => {
        if (mainWindow) {
            if (mainWindow.isVisible()) {
                mainWindow.hide();
            } else {
                mainWindow.show();
                mainWindow.focus();
            }
        }
    });
}

function getRecentFilesMenu() {
    return appState.recentFiles.map(file => ({
        label: path.basename(file),
        click: () => openRecentFile(file)
    }));
}

// Enhanced file operations
async function openFile() {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile', 'multiSelections'],
        filters: [
            { name: 'All Files', extensions: ['*'] },
            { name: 'Web Files', extensions: ['html', 'htm', 'css', 'js', 'ts', 'jsx', 'tsx'] },
            { name: 'Python', extensions: ['py', 'pyw'] },
            { name: 'C/C++', extensions: ['c', 'cpp', 'h', 'hpp'] },
            { name: 'Java', extensions: ['java'] },
            { name: 'JSON', extensions: ['json'] },
            { name: 'XML', extensions: ['xml'] },
            { name: 'Markdown', extensions: ['md', 'markdown'] }
        ]
    });
    
    if (!result.canceled) {
        for (const filePath of result.filePaths) {
            await openFileByPath(filePath);
        }
    }
}

async function openFolder() {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory']
    });
    
    if (!result.canceled) {
        const folderPath = result.filePaths[0];
        sendToRenderer('folder-opened', { folderPath });
        addToRecentFiles(folderPath);
    }
}

async function openFileByPath(filePath) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        const fileName = path.basename(filePath);
        const fileExt = path.extname(filePath);
        
        sendToRenderer('file-opened', { 
            fileName, 
            content, 
            filePath,
            fileExt,
            isNew: false
        });
        
        addToRecentFiles(filePath);
        appState.currentFile = filePath;
        
    } catch (error) {
        dialog.showErrorBox('Error', `Failed to open file: ${error.message}`);
    }
}

async function openRecentFile(filePath) {
    if (fs.existsSync(filePath)) {
        await openFileByPath(filePath);
    } else {
        // Remove from recent files if it doesn't exist
        appState.recentFiles = appState.recentFiles.filter(f => f !== filePath);
        saveAppState();
        dialog.showErrorBox('Error', 'File no longer exists');
    }
}

async function saveAsFile() {
    const result = await dialog.showSaveDialog(mainWindow, {
        filters: [
            { name: 'All Files', extensions: ['*'] },
            { name: 'HTML', extensions: ['html'] },
            { name: 'CSS', extensions: ['css'] },
            { name: 'JavaScript', extensions: ['js'] },
            { name: 'TypeScript', extensions: ['ts'] },
            { name: 'Python', extensions: ['py'] },
            { name: 'C++', extensions: ['cpp'] },
            { name: 'JSON', extensions: ['json'] },
            { name: 'Markdown', extensions: ['md'] }
        ]
    });
    
    if (!result.canceled) {
        sendToRenderer('save-as', result.filePath);
    }
}

function showAbout() {
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'About MyCopilot++ IDE',
        message: 'MyCopilot++ IDE v2.0 - Enhanced Edition',
        detail: `A professional code editor with advanced AI features

Features:
• Multi-language support (40+ languages)
• AI-powered code assistance
• Integrated terminal and debugger
• Git integration
• Extensible architecture
• Real-time collaboration
• Advanced search and replace
• Code formatting and linting
• Project management
• Plugin system

Built with Electron and modern web technologies.`
    });
}

// Application state management
function loadAppState() {
    const statePath = path.join(app.getPath('userData'), 'app-state.json');
    try {
        if (fs.existsSync(statePath)) {
            const data = fs.readFileSync(statePath, 'utf8');
            appState = { ...appState, ...JSON.parse(data) };
        }
    } catch (error) {
        console.error('Failed to load app state:', error);
    }
}

function saveAppState() {
    const statePath = path.join(app.getPath('userData'), 'app-state.json');
    try {
        fs.writeFileSync(statePath, JSON.stringify(appState, null, 2));
    } catch (error) {
        console.error('Failed to save app state:', error);
    }
}

function addToRecentFiles(filePath) {
    appState.recentFiles = appState.recentFiles.filter(f => f !== filePath);
    appState.recentFiles.unshift(filePath);
    appState.recentFiles = appState.recentFiles.slice(0, config.features.maxRecentFiles);
    saveAppState();
}

function sendToRenderer(channel, data) {
    if (mainWindow && mainWindow.webContents) {
        mainWindow.webContents.send(channel, data);
    }
}

// Enhanced IPC handlers
ipcMain.handle('get-app-state', () => appState);

ipcMain.handle('save-file', async (event, { content, filePath }) => {
    try {
        if (filePath) {
            fs.writeFileSync(filePath, content, 'utf8');
            addToRecentFiles(filePath);
            return { success: true, filePath };
        } else {
            const result = await dialog.showSaveDialog(mainWindow, {
                filters: [
                    { name: 'All Files', extensions: ['*'] },
                    { name: 'HTML', extensions: ['html'] },
                    { name: 'CSS', extensions: ['css'] },
                    { name: 'JavaScript', extensions: ['js'] },
                    { name: 'Python', extensions: ['py'] },
                    { name: 'C++', extensions: ['cpp'] },
                    { name: 'JSON', extensions: ['json'] }
                ]
            });
            
            if (!result.canceled) {
                fs.writeFileSync(result.filePath, content, 'utf8');
                addToRecentFiles(result.filePath);
                return { success: true, filePath: result.filePath };
            }
        }
        return { success: false };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('execute-command', async (event, { command, args, cwd }) => {
    return new Promise((resolve) => {
        const process = spawn(command, args, { 
            cwd: cwd || process.cwd(),
            shell: true 
        });
        
        let output = '';
        let error = '';
        
        process.stdout.on('data', (data) => {
            output += data.toString();
        });
        
        process.stderr.on('data', (data) => {
            error += data.toString();
        });
        
        process.on('close', (code) => {
            resolve({
                success: code === 0,
                output,
                error,
                code
            });
        });
        
        // Store process for potential termination
        const processId = Date.now();
        appState.processes.set(processId, process);
        
        // Clean up after 5 minutes
        setTimeout(() => {
            appState.processes.delete(processId);
        }, 300000);
    });
});

ipcMain.handle('terminate-process', (event, processId) => {
    const process = appState.processes.get(processId);
    if (process) {
        process.kill();
        appState.processes.delete(processId);
        return { success: true };
    }
    return { success: false };
});

// App event handlers
app.whenReady().then(() => {
    createWindow();
    
    // Setup auto-save if enabled
    if (config.features.autoSave) {
        appState.autoSaveTimer = setInterval(() => {
            sendToRenderer('auto-save', {});
        }, config.features.autoSaveInterval);
    }
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        isQuitting = true;
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

app.on('before-quit', () => {
    isQuitting = true;
    if (appState.autoSaveTimer) {
        clearInterval(appState.autoSaveTimer);
    }
    saveAppState();
});

app.on('will-quit', () => {
    // Unregister global shortcuts
    globalShortcut.unregisterAll();
    
    // Kill all running processes
    appState.processes.forEach(process => {
        process.kill();
    });
});
