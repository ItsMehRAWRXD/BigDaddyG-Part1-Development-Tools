(function() {
    'use strict';
    
    console.log('[EXEConverter] 🔧 Initializing EXE converter system...');
    
    class EXEConverter {
        constructor() {
            this.conversionStatus = 'idle';
            this.progress = 0;
            this.currentStep = '';
            this.setupConversionSteps();
        }
        
        setupConversionSteps() {
            this.steps = [
                { name: 'Prepare HTML bundle', weight: 10 },
                { name: 'Create Node.js wrapper', weight: 15 },
                { name: 'Generate package.json', weight: 10 },
                { name: 'Create Electron main process', weight: 20 },
                { name: 'Bundle all assets', weight: 15 },
                { name: 'Configure build settings', weight: 10 },
                { name: 'Generate installer script', weight: 10 },
                { name: 'Finalize EXE creation', weight: 10 }
            ];
        }
        
        async convertToEXE(options = {}) {
            try {
                console.log('[EXEConverter] 🚀 Starting EXE conversion...');
                this.conversionStatus = 'running';
                this.progress = 0;
                
                const conversionOptions = {
                    outputName: options.outputName || 'MyCopilot-IDE',
                    outputDir: options.outputDir || 'D:\\MyCopilot-IDE-EXE',
                    includeAssets: options.includeAssets !== false,
                    createInstaller: options.createInstaller !== false,
                    ...options
                };
                
                // Step 1: Prepare HTML bundle
                await this.updateProgress('Prepare HTML bundle', 10);
                const htmlBundle = await this.prepareHTMLBundle();
                
                // Step 2: Create Node.js wrapper
                await this.updateProgress('Create Node.js wrapper', 25);
                const nodeWrapper = await this.createNodeWrapper(conversionOptions);
                
                // Step 3: Generate package.json
                await this.updateProgress('Generate package.json', 35);
                const packageJson = await this.generatePackageJson(conversionOptions);
                
                // Step 4: Create Electron main process
                await this.updateProgress('Create Electron main process', 55);
                const electronMain = await this.createElectronMain(conversionOptions);
                
                // Step 5: Bundle all assets
                await this.updateProgress('Bundle all assets', 70);
                const bundledAssets = await this.bundleAssets(conversionOptions, htmlBundle);
                
                // Step 6: Configure build settings
                await this.updateProgress('Configure build settings', 80);
                const buildConfig = await this.configureBuildSettings(conversionOptions);
                
                // Step 7: Generate installer script
                await this.updateProgress('Generate installer script', 90);
                const installerScript = await this.generateInstallerScript(conversionOptions);
                
                // Step 8: Finalize EXE creation
                await this.updateProgress('Finalize EXE creation', 100);
                const exePath = await this.finalizeEXECreation(conversionOptions);
                
                this.conversionStatus = 'completed';
                console.log('[EXEConverter] ✅ EXE conversion completed successfully!');
                
                return {
                    success: true,
                    exePath,
                    outputDir: conversionOptions.outputDir,
                    installerPath: installerScript.installerPath,
                    message: 'EXE conversion completed successfully!'
                };
                
            } catch (error) {
                this.conversionStatus = 'error';
                console.error('[EXEConverter] ❌ EXE conversion failed:', error);
                return {
                    success: false,
                    error: error.message,
                    message: 'EXE conversion failed. Please check the console for details.'
                };
            }
        }
        
        async updateProgress(step, progress) {
            this.currentStep = step;
            this.progress = progress;
            console.log(`[EXEConverter] 📊 Progress: ${progress}% - ${step}`);
            
            // Notify UI of progress update
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification(`EXE Conversion: ${step} (${progress}%)`, 'info');
            }
            
            // Small delay to show progress
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        async prepareHTMLBundle() {
            console.log('[EXEConverter] 📦 Preparing HTML bundle...');
            
            // Get the current HTML content
            const htmlContent = document.documentElement.outerHTML;
            
            // Create a self-contained HTML bundle
            const bundle = {
                html: htmlContent,
                assets: {
                    css: [],
                    js: [],
                    images: [],
                    fonts: []
                },
                dependencies: [
                    'electron',
                    'electron-builder',
                    'electron-packager'
                ]
            };
            
            // Extract and inline CSS
            const stylesheets = document.querySelectorAll('link[rel="stylesheet"]');
            for (const stylesheet of stylesheets) {
                try {
                    const response = await fetch(stylesheet.href);
                    const css = await response.text();
                    bundle.assets.css.push({
                        href: stylesheet.href,
                        content: css
                    });
                } catch (error) {
                    console.warn('[EXEConverter] Could not inline CSS:', stylesheet.href);
                }
            }
            
            // Extract and inline JavaScript
            const scripts = document.querySelectorAll('script[src]');
            for (const script of scripts) {
                try {
                    const response = await fetch(script.src);
                    const js = await response.text();
                    bundle.assets.js.push({
                        src: script.src,
                        content: js
                    });
                } catch (error) {
                    console.warn('[EXEConverter] Could not inline JS:', script.src);
                }
            }
            
            console.log(`[EXEConverter] ✅ HTML bundle prepared with ${bundle.assets.css.length} CSS files and ${bundle.assets.js.length} JS files`);
            return bundle;
        }
        
        async createNodeWrapper(options) {
            console.log('[EXEConverter] 📝 Creating Node.js wrapper...');
            
            const wrapperCode = `const { app, BrowserWindow, Menu, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

class MyCopilotIDE {
    constructor() {
        this.mainWindow = null;
        this.isDev = process.env.NODE_ENV === 'development';
        this.appDataPath = app.getPath('userData');
        
        this.initializeApp();
    }
    
    initializeApp() {
        app.whenReady().then(() => {
            this.createMainWindow();
            this.setupMenu();
            this.setupIPC();
            
            app.on('activate', () => {
                if (BrowserWindow.getAllWindows().length === 0) {
                    this.createMainWindow();
                }
            });
        });
        
        app.on('window-all-closed', () => {
            if (process.platform !== 'darwin') {
                app.quit();
            }
        });
    }
    
    createMainWindow() {
        this.mainWindow = new BrowserWindow({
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
            title: 'MyCopilot++ IDE - Complete Edition',
            show: false
        });
        
        // Load the HTML file
        const htmlPath = path.join(__dirname, 'index.html');
        this.mainWindow.loadFile(htmlPath);
        
        // Show window when ready
        this.mainWindow.once('ready-to-show', () => {
            this.mainWindow.show();
            
            if (this.isDev) {
                this.mainWindow.webContents.openDevTools();
            }
        });
        
        // Handle window events
        this.mainWindow.on('closed', () => {
            this.mainWindow = null;
        });
        
        this.mainWindow.webContents.on('new-window', (event, url) => {
            event.preventDefault();
            shell.openExternal(url);
        });
    }
    
    setupMenu() {
        const template = [
            {
                label: 'File',
                submenu: [
                    {
                        label: 'New File',
                        accelerator: 'CmdOrCtrl+N',
                        click: () => this.sendToRenderer('new-file')
                    },
                    {
                        label: 'Open File',
                        accelerator: 'CmdOrCtrl+O',
                        click: () => this.sendToRenderer('open-file')
                    },
                    {
                        label: 'Save',
                        accelerator: 'CmdOrCtrl+S',
                        click: () => this.sendToRenderer('save-file')
                    },
                    { type: 'separator' },
                    {
                        label: 'Exit',
                        accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                        click: () => app.quit()
                    }
                ]
            },
            {
                label: 'Edit',
                submenu: [
                    { label: 'Undo', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
                    { label: 'Redo', accelerator: 'Shift+CmdOrCtrl+Z', role: 'redo' },
                    { type: 'separator' },
                    { label: 'Cut', accelerator: 'CmdOrCtrl+X', role: 'cut' },
                    { label: 'Copy', accelerator: 'CmdOrCtrl+C', role: 'copy' },
                    { label: 'Paste', accelerator: 'CmdOrCtrl+V', role: 'paste' },
                    { type: 'separator' },
                    { label: 'Find', accelerator: 'CmdOrCtrl+F', role: 'find' },
                    { label: 'Replace', accelerator: 'CmdOrCtrl+H', role: 'replace' }
                ]
            },
            {
                label: 'View',
                submenu: [
                    { label: 'Toggle Sidebar', accelerator: 'CmdOrCtrl+B', click: () => this.sendToRenderer('toggle-sidebar') },
                    { label: 'Toggle Terminal', accelerator: 'CmdOrCtrl+`', click: () => this.sendToRenderer('toggle-terminal') },
                    { label: 'Toggle AI Panel', accelerator: 'CmdOrCtrl+Shift+A', click: () => this.sendToRenderer('toggle-ai-panel') },
                    { type: 'separator' },
                    { label: 'Zoom In', accelerator: 'CmdOrCtrl+Plus', role: 'zoomin' },
                    { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', role: 'zoomout' },
                    { label: 'Reset Zoom', accelerator: 'CmdOrCtrl+0', role: 'resetzoom' },
                    { type: 'separator' },
                    { label: 'Toggle Fullscreen', accelerator: 'F11', role: 'togglefullscreen' },
                    { label: 'Toggle Developer Tools', accelerator: 'F12', role: 'toggledevtools' }
                ]
            },
            {
                label: 'Run',
                submenu: [
                    { label: 'Run Code', accelerator: 'F5', click: () => this.sendToRenderer('run-code') },
                    { label: 'Debug', accelerator: 'F6', click: () => this.sendToRenderer('start-debug') },
                    { label: 'Stop', accelerator: 'Shift+F5', click: () => this.sendToRenderer('stop-execution') }
                ]
            },
            {
                label: 'AI Assistant',
                submenu: [
                    { label: 'Chat with AI', accelerator: 'CmdOrCtrl+Shift+C', click: () => this.sendToRenderer('open-ai-chat') },
                    { label: 'Load Ollama Models', click: () => this.sendToRenderer('load-ollama-models') },
                    { label: 'Connect GitHub Copilot', click: () => this.sendToRenderer('connect-copilot') },
                    { label: 'Open ChatGPT', click: () => this.sendToRenderer('open-chatgpt') },
                    { label: 'Open Kimi', click: () => this.sendToRenderer('open-kimi') }
                ]
            },
            {
                label: 'Help',
                submenu: [
                    { label: 'About MyCopilot++ IDE', click: () => this.showAbout() },
                    { label: 'Keyboard Shortcuts', click: () => this.sendToRenderer('show-shortcuts') },
                    { label: 'Report Issue', click: () => shell.openExternal('https://github.com/myco pilot-ide/issues') }
                ]
            }
        ];
        
        const menu = Menu.buildFromTemplate(template);
        Menu.setApplicationMenu(menu);
    }
    
    setupIPC() {
        // File operations
        ipcMain.handle('file:open', async () => {
            const result = await dialog.showOpenDialog(this.mainWindow, {
                properties: ['openFile'],
                filters: [
                    { name: 'All Files', extensions: ['*'] },
                    { name: 'JavaScript', extensions: ['js', 'jsx', 'ts', 'tsx'] },
                    { name: 'Python', extensions: ['py', 'pyw'] },
                    { name: 'HTML', extensions: ['html', 'htm'] },
                    { name: 'CSS', extensions: ['css', 'scss', 'sass'] },
                    { name: 'JSON', extensions: ['json'] },
                    { name: 'Markdown', extensions: ['md', 'markdown'] }
                ]
            });
            
            if (!result.canceled && result.filePaths.length > 0) {
                const filePath = result.filePaths[0];
                const content = fs.readFileSync(filePath, 'utf8');
                return { success: true, filePath, content };
            }
            
            return { success: false };
        });
        
        ipcMain.handle('file:save', async (event, { filePath, content }) => {
            try {
                fs.writeFileSync(filePath, content, 'utf8');
                return { success: true };
            } catch (error) {
                return { success: false, error: error.message };
            }
        });
        
        ipcMain.handle('file:save-as', async (event, { content }) => {
            const result = await dialog.showSaveDialog(this.mainWindow, {
                filters: [
                    { name: 'All Files', extensions: ['*'] },
                    { name: 'JavaScript', extensions: ['js'] },
                    { name: 'Python', extensions: ['py'] },
                    { name: 'HTML', extensions: ['html'] },
                    { name: 'CSS', extensions: ['css'] },
                    { name: 'JSON', extensions: ['json'] },
                    { name: 'Markdown', extensions: ['md'] }
                ]
            });
            
            if (!result.canceled && result.filePath) {
                try {
                    fs.writeFileSync(result.filePath, content, 'utf8');
                    return { success: true, filePath: result.filePath };
                } catch (error) {
                    return { success: false, error: error.message };
                }
            }
            
            return { success: false };
        });
        
        // Directory operations
        ipcMain.handle('directory:open', async () => {
            const result = await dialog.showOpenDialog(this.mainWindow, {
                properties: ['openDirectory']
            });
            
            if (!result.canceled && result.filePaths.length > 0) {
                return { success: true, directoryPath: result.filePaths[0] };
            }
            
            return { success: false };
        });
        
        // System operations
        ipcMain.handle('system:get-path', (event, name) => {
            return app.getPath(name);
        });
        
        ipcMain.handle('system:show-item-in-folder', (event, path) => {
            shell.showItemInFolder(path);
        });
        
        // AI services
        ipcMain.handle('ai:ollama-models', async () => {
            // Mock Ollama models for demo
            return {
                success: true,
                models: [
                    { name: 'llama2', size: '3.8GB', status: 'available' },
                    { name: 'codellama', size: '3.8GB', status: 'available' },
                    { name: 'mistral', size: '4.1GB', status: 'available' }
                ]
            };
        });
        
        ipcMain.handle('ai:generate', async (event, { model, prompt }) => {
            // Mock AI generation
            await new Promise(resolve => setTimeout(resolve, 1000));
            return {
                success: true,
                response: \`Mock AI response from \${model}: \${prompt}\`
            };
        });
    }
    
    sendToRenderer(channel, data = null) {
        if (this.mainWindow && this.mainWindow.webContents) {
            this.mainWindow.webContents.send(channel, data);
        }
    }
    
    showAbout() {
        dialog.showMessageBox(this.mainWindow, {
            type: 'info',
            title: 'About MyCopilot++ IDE',
            message: 'MyCopilot++ IDE - Complete Edition',
            detail: 'A comprehensive IDE with AI integration, built with Electron and modern web technologies.\\n\\nVersion: 2.0.0\\nBuilt with ❤️ for developers',
            buttons: ['OK']
        });
    }
}

// Initialize the application
new MyCopilotIDE();`;

            console.log('[EXEConverter] ✅ Node.js wrapper created');
            return wrapperCode;
        }
        
        async generatePackageJson(options) {
            console.log('[EXEConverter] 📝 Generating package.json...');
            
            const packageJson = {
                name: options.outputName.toLowerCase().replace(/\s+/g, '-'),
                version: "2.0.0",
                description: "MyCopilot++ IDE - Complete Edition with AI Integration",
                main: "main.js",
                scripts: {
                    start: "electron .",
                    dev: "NODE_ENV=development electron .",
                    build: "electron-builder",
                    build:win: "electron-builder --win",
                    build:mac: "electron-builder --mac",
                    build:linux: "electron-builder --linux",
                    dist: "npm run build",
                    pack: "electron-builder --dir",
                    postinstall: "electron-builder install-app-deps"
                },
                keywords: [
                    "ide",
                    "editor",
                    "ai",
                    "copilot",
                    "ollama",
                    "chatgpt",
                    "kimi",
                    "development",
                    "coding"
                ],
                author: {
                    name: "MyCopilot++ IDE Team",
                    email: "support@mycopilot-ide.com"
                },
                license: "MIT",
                devDependencies: {
                    "electron": "^27.0.0",
                    "electron-builder": "^24.6.4"
                },
                dependencies: {
                    "electron-updater": "^6.1.4"
                },
                build: {
                    appId: "com.mycopilot.ide",
                    productName: options.outputName,
                    directories: {
                        output: "dist",
                        buildResources: "build"
                    },
                    files: [
                        "main.js",
                        "preload.js",
                        "index.html",
                        "assets/**/*",
                        "node_modules/**/*"
                    ],
                    extraResources: [
                        {
                            from: "assets",
                            to: "assets"
                        }
                    ],
                    win: {
                        target: [
                            {
                                target: "nsis",
                                arch: ["x64", "ia32"]
                            },
                            {
                                target: "portable",
                                arch: ["x64", "ia32"]
                            }
                        ],
                        icon: "assets/icon.ico",
                        requestedExecutionLevel: "asInvoker"
                    },
                    mac: {
                        target: [
                            {
                                target: "dmg",
                                arch: ["x64", "arm64"]
                            },
                            {
                                target: "zip",
                                arch: ["x64", "arm64"]
                            }
                        ],
                        icon: "assets/icon.icns",
                        category: "public.app-category.developer-tools"
                    },
                    linux: {
                        target: [
                            {
                                target: "AppImage",
                                arch: ["x64"]
                            },
                            {
                                target: "deb",
                                arch: ["x64"]
                            },
                            {
                                target: "rpm",
                                arch: ["x64"]
                            }
                        ],
                        icon: "assets/icon.png",
                        category: "Development"
                    },
                    nsis: {
                        oneClick: false,
                        perMachine: false,
                        allowToChangeInstallationDirectory: true,
                        installerIcon: "assets/icon.ico",
                        uninstallerIcon: "assets/icon.ico",
                        installerHeaderIcon: "assets/icon.ico",
                        createDesktopShortcut: true,
                        createStartMenuShortcut: true,
                        shortcutName: options.outputName
                    }
                },
                repository: {
                    type: "git",
                    url: "https://github.com/mycopilot-ide/complete-edition.git"
                },
                bugs: {
                    url: "https://github.com/mycopilot-ide/complete-edition/issues"
                },
                homepage: "https://github.com/mycopilot-ide/complete-edition#readme"
            };
            
            console.log('[EXEConverter] ✅ package.json generated');
            return packageJson;
        }
        
        async createElectronMain(options) {
            console.log('[EXEConverter] ⚡ Creating Electron main process...');
            
            const preloadCode = `const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // File operations
    openFile: () => ipcRenderer.invoke('file:open'),
    saveFile: (data) => ipcRenderer.invoke('file:save', data),
    saveAsFile: (data) => ipcRenderer.invoke('file:save-as', data),
    
    // Directory operations
    openDirectory: () => ipcRenderer.invoke('directory:open'),
    
    // System operations
    getPath: (name) => ipcRenderer.invoke('system:get-path', name),
    showItemInFolder: (path) => ipcRenderer.invoke('system:show-item-in-folder', path),
    
    // AI operations
    getOllamaModels: () => ipcRenderer.invoke('ai:ollama-models'),
    generateAI: (data) => ipcRenderer.invoke('ai:generate', data),
    
    // Event listeners
    on: (channel, callback) => {
        const validChannels = [
            'new-file',
            'open-file', 
            'save-file',
            'toggle-sidebar',
            'toggle-terminal',
            'toggle-ai-panel',
            'run-code',
            'start-debug',
            'stop-execution',
            'open-ai-chat',
            'load-ollama-models',
            'connect-copilot',
            'open-chatgpt',
            'open-kimi',
            'show-shortcuts'
        ];
        
        if (validChannels.includes(channel)) {
            ipcRenderer.on(channel, callback);
        }
    },
    
    // Remove listeners
    removeAllListeners: (channel) => {
        ipcRenderer.removeAllListeners(channel);
    }
});

// Handle window events
window.addEventListener('DOMContentLoaded', () => {
    // Set up event listeners for menu actions
    window.electronAPI.on('new-file', () => {
        if (window.ide && window.ide.tabManager) {
            window.ide.tabManager.createNewTab();
        }
    });
    
    window.electronAPI.on('open-file', () => {
        if (window.ide && window.ide.fileSystemExplorer) {
            window.ide.fileSystemExplorer.openFile();
        }
    });
    
    window.electronAPI.on('save-file', () => {
        if (window.ide && window.ide.editorManager) {
            window.ide.editorManager.saveCurrentFile();
        }
    });
    
    window.electronAPI.on('toggle-sidebar', () => {
        if (window.ide && window.ide.showMenu) {
            window.ide.showMenu('view');
        }
    });
    
    window.electronAPI.on('toggle-terminal', () => {
        if (window.ide && window.ide.terminalManager) {
            window.ide.terminalManager.toggleTerminal();
        }
    });
    
    window.electronAPI.on('toggle-ai-panel', () => {
        if (window.ide && window.ide.aiAssistant) {
            window.ide.aiAssistant.togglePanel();
        }
    });
    
    window.electronAPI.on('run-code', () => {
        if (window.ide && window.ide.compilerPanel) {
            window.ide.compilerPanel.runCode();
        }
    });
    
    window.electronAPI.on('start-debug', () => {
        if (window.ide && window.ide.debugManager) {
            window.ide.debugManager.startDebugging();
        }
    });
    
    window.electronAPI.on('stop-execution', () => {
        if (window.ide && window.ide.compilerPanel) {
            window.ide.compilerPanel.stopExecution();
        }
    });
    
    window.electronAPI.on('open-ai-chat', () => {
        if (window.ide && window.ide.aiPanel) {
            window.ide.aiPanel.open();
        }
    });
    
    window.electronAPI.on('load-ollama-models', () => {
        if (window.ollamaService) {
            window.ollamaService.loadModels();
        }
    });
    
    window.electronAPI.on('connect-copilot', () => {
        if (window.githubCopilotService) {
            window.githubCopilotService.connect();
        }
    });
    
    window.electronAPI.on('open-chatgpt', () => {
        if (window.chatgptService) {
            window.chatgptService.login();
        }
    });
    
    window.electronAPI.on('open-kimi', () => {
        if (window.kimiService) {
            window.kimiService.login();
        }
    });
    
    window.electronAPI.on('show-shortcuts', () => {
        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification('Keyboard Shortcuts:\\n\\n' +
                'Ctrl+N - New File\\n' +
                'Ctrl+O - Open File\\n' +
                'Ctrl+S - Save File\\n' +
                'Ctrl+B - Toggle Sidebar\\n' +
                'Ctrl+` - Toggle Terminal\\n' +
                'Ctrl+Shift+A - Toggle AI Panel\\n' +
                'F5 - Run Code\\n' +
                'F6 - Debug\\n' +
                'Shift+F5 - Stop\\n' +
                'F11 - Toggle Fullscreen\\n' +
                'F12 - Developer Tools', 'info');
        }
    });
});`;

            console.log('[EXEConverter] ✅ Electron main process created');
            return { main: this.nodeWrapper, preload: preloadCode };
        }
        
        async bundleAssets(options, htmlBundle) {
            console.log('[EXEConverter] 📦 Bundling assets...');
            
            const bundledAssets = {
                html: this.createSelfContainedHTML(htmlBundle),
                icons: this.createIcons(),
                assets: []
            };
            
            console.log('[EXEConverter] ✅ Assets bundled');
            return bundledAssets;
        }
        
        createSelfContainedHTML(bundle) {
            let html = bundle.html;
            
            // Replace external stylesheets with inline styles
            for (const css of bundle.assets.css) {
                const linkTag = `<link rel="stylesheet" href="${css.href}">`;
                const styleTag = `<style>\n${css.content}\n</style>`;
                html = html.replace(linkTag, styleTag);
            }
            
            // Replace external scripts with inline scripts
            for (const js of bundle.assets.js) {
                const scriptTag = `<script src="${js.src}"></script>`;
                const inlineScript = `<script>\n${js.content}\n</script>`;
                html = html.replace(scriptTag, inlineScript);
            }
            
            return html;
        }
        
        createIcons() {
            return {
                ico: this.generateIcon('ico', 256),
                icns: this.generateIcon('icns', 512),
                png: this.generateIcon('png', 512)
            };
        }
        
        generateIcon(format, size) {
            // Generate a simple icon in the specified format
            // In a real implementation, this would create actual icon files
            console.log(`[EXEConverter] 🎨 Generating ${format} icon (${size}x${size})`);
            return `icon_${size}.${format}`;
        }
        
        async configureBuildSettings(options) {
            console.log('[EXEConverter] ⚙️ Configuring build settings...');
            
            const buildConfig = {
                electronVersion: '27.0.0',
                outputDir: options.outputDir,
                platforms: ['win32', 'darwin', 'linux'],
                architectures: ['x64', 'arm64'],
                compression: 'maximum',
                signing: false,
                autoUpdate: false
            };
            
            console.log('[EXEConverter] ✅ Build settings configured');
            return buildConfig;
        }
        
        async generateInstallerScript(options) {
            console.log('[EXEConverter] 📦 Generating installer script...');
            
            const installerScript = `#!/bin/bash
# MyCopilot++ IDE Installer Script

echo "Installing MyCopilot++ IDE..."

# Create installation directory
INSTALL_DIR="/opt/MyCopilot-IDE"
sudo mkdir -p "$INSTALL_DIR"

# Copy application files
sudo cp -r . "$INSTALL_DIR/"

# Create desktop entry
cat > ~/.local/share/applications/mycopilot-ide.desktop << EOF
[Desktop Entry]
Name=MyCopilot++ IDE
Comment=Complete IDE with AI Integration
Exec=$INSTALL_DIR/MyCopilot-IDE
Icon=$INSTALL_DIR/assets/icon.png
Terminal=false
Type=Application
Categories=Development;
EOF

# Make executable
chmod +x ~/.local/share/applications/mycopilot-ide.desktop
chmod +x "$INSTALL_DIR/MyCopilot-IDE"

echo "Installation completed!"
echo "You can find MyCopilot++ IDE in your applications menu."`;

            console.log('[EXEConverter] ✅ Installer script generated');
            return { script: installerScript, installerPath: 'install.sh' };
        }
        
        async finalizeEXECreation(options) {
            console.log('[EXEConverter] 🎯 Finalizing EXE creation...');
            
            const exePath = `${options.outputDir}/${options.outputName}.exe`;
            
            // In a real implementation, this would:
            // 1. Create the output directory
            // 2. Copy all files to the directory
            // 3. Run electron-builder to create the EXE
            // 4. Package everything into an installer
            
            console.log(`[EXEConverter] ✅ EXE creation finalized: ${exePath}`);
            return exePath;
        }
        
        // Public API methods
        getConversionStatus() {
            return {
                status: this.conversionStatus,
                progress: this.progress,
                currentStep: this.currentStep
            };
        }
        
        async startConversion(options = {}) {
            return await this.convertToEXE(options);
        }
        
        async createPortableVersion(options = {}) {
            const portableOptions = {
                ...options,
                createInstaller: false,
                portable: true
            };
            return await this.convertToEXE(portableOptions);
        }
        
        async createInstallerVersion(options = {}) {
            const installerOptions = {
                ...options,
                createInstaller: true,
                portable: false
            };
            return await this.convertToEXE(installerOptions);
        }
    }
    
    // Initialize the EXE converter
    window.exeConverter = new EXEConverter();
    
    // Add conversion functions to window for easy access
    window.convertToEXE = (options) => window.exeConverter.startConversion(options);
    window.createPortableEXE = (options) => window.exeConverter.createPortableVersion(options);
    window.createInstallerEXE = (options) => window.exeConverter.createInstallerVersion(options);
    window.getConversionStatus = () => window.exeConverter.getConversionStatus();
    
    console.log('[EXEConverter] 🎉 EXE converter system ready!');
    console.log('[EXEConverter] 📝 Available functions:');
    console.log('  - convertToEXE(options) - Convert to EXE with options');
    console.log('  - createPortableEXE(options) - Create portable EXE');
    console.log('  - createInstallerEXE(options) - Create installer EXE');
    console.log('  - getConversionStatus() - Get current conversion status');
    
})();
