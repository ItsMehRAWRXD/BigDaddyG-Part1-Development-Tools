// Complete IDE Integration - Connects all backends and features
// Minimal implementation with maximum functionality

class IDEIntegration {
    constructor() {
        this.backends = {
            search: 'http://localhost:3002',
            git: 'http://localhost:3001',
            debugger: 'http://localhost:3003'
        };
        this.theme = 'dark';
        this.settings = this.loadSettings();
    }

    async initialize() {
        console.log('[IDE] Initializing complete integration...');
        
        // Connect backends
        await this.connectBackends();
        
        // Setup file operations
        this.setupFileOperations();
        
        // Setup theme system
        this.setupThemeSystem();
        
        // Setup split panes
        this.setupSplitPanes();
        
        // Setup IntelliSense
        this.setupIntelliSense();
        
        // Setup command palette
        this.setupCommandPalette();
        
        // Setup settings
        this.setupSettings();
        
        // Setup workspace
        this.setupWorkspace();
        
        console.log('[IDE] Integration complete');
    }

    async connectBackends() {
        // Check backend health
        for (const [name, url] of Object.entries(this.backends)) {
            try {
                const response = await fetch(`${url}/health`);
                if (response.ok) {
                    console.log(`[IDE] ${name} backend connected`);
                } else {
                    console.warn(`[IDE] ${name} backend not responding`);
                }
            } catch (e) {
                console.warn(`[IDE] ${name} backend not available:`, e.message);
            }
        }
    }

    setupFileOperations() {
        // Real file operations using Electron API
        window.fileOps = {
            read: async (path) => {
                if (window.electronAPI?.readFile) {
                    const result = await window.electronAPI.readFile(path);
                    return result.success ? result.content : null;
                }
                const res = await fetch(path);
                return res.ok ? await res.text() : null;
            },
            
            write: async (path, content) => {
                if (window.electronAPI?.writeFile) {
                    return await window.electronAPI.writeFile(path, content);
                }
                console.warn('[IDE] File write requires Electron');
                return { success: false, error: 'Electron required' };
            },
            
            delete: async (path) => {
                if (window.electronAPI?.deleteFile) {
                    return await window.electronAPI.deleteFile(path);
                }
                return { success: false, error: 'Electron required' };
            },
            
            rename: async (oldPath, newPath) => {
                if (window.electronAPI?.renameFile) {
                    return await window.electronAPI.renameFile(oldPath, newPath);
                }
                return { success: false, error: 'Electron required' };
            },
            
            createDir: async (path) => {
                if (window.electronAPI?.createDirectory) {
                    return await window.electronAPI.createDirectory(path);
                }
                return { success: false, error: 'Electron required' };
            }
        };
    }

    setupThemeSystem() {
        const themes = {
            dark: {
                '--bg-primary': '#1e1e1e',
                '--bg-secondary': '#252526',
                '--bg-tertiary': '#2d2d30',
                '--text-primary': '#cccccc',
                '--text-secondary': '#858585',
                '--border': '#3c3c3c',
                '--accent': '#007acc',
                '--error': '#f48771',
                '--success': '#4ec9b0',
                '--warning': '#dcdcaa'
            },
            light: {
                '--bg-primary': '#ffffff',
                '--bg-secondary': '#f3f3f3',
                '--bg-tertiary': '#e8e8e8',
                '--text-primary': '#333333',
                '--text-secondary': '#666666',
                '--border': '#d4d4d4',
                '--accent': '#0078d4',
                '--error': '#e51400',
                '--success': '#107c10',
                '--warning': '#f9a825'
            }
        };

        window.themeManager = {
            current: this.theme,
            
            apply: (themeName) => {
                const theme = themes[themeName];
                if (!theme) return;
                
                Object.entries(theme).forEach(([key, value]) => {
                    document.documentElement.style.setProperty(key, value);
                });
                
                window.themeManager.current = themeName;
                localStorage.setItem('ide-theme', themeName);
                
                // Update Monaco theme
                if (window.monaco) {
                    monaco.editor.setTheme(themeName === 'dark' ? 'vs-dark' : 'vs');
                }
            },
            
            toggle: () => {
                const newTheme = window.themeManager.current === 'dark' ? 'light' : 'dark';
                window.themeManager.apply(newTheme);
            }
        };

        // Apply saved theme
        const savedTheme = localStorage.getItem('ide-theme') || 'dark';
        window.themeManager.apply(savedTheme);
    }

    setupSplitPanes() {
        window.splitManager = {
            splits: [],
            
            splitHorizontal: () => {
                console.log('[IDE] Split horizontal');
                const container = document.querySelector('.editor-container');
                if (!container) return;
                
                const split = document.createElement('div');
                split.className = 'editor-split horizontal';
                split.innerHTML = '<div class="editor-pane"></div><div class="editor-pane"></div>';
                container.appendChild(split);
                
                window.splitManager.splits.push(split);
            },
            
            splitVertical: () => {
                console.log('[IDE] Split vertical');
                const container = document.querySelector('.editor-container');
                if (!container) return;
                
                const split = document.createElement('div');
                split.className = 'editor-split vertical';
                split.innerHTML = '<div class="editor-pane"></div><div class="editor-pane"></div>';
                container.appendChild(split);
                
                window.splitManager.splits.push(split);
            },
            
            closeSplit: (index) => {
                if (window.splitManager.splits[index]) {
                    window.splitManager.splits[index].remove();
                    window.splitManager.splits.splice(index, 1);
                }
            }
        };
    }

    setupIntelliSense() {
        window.intelliSense = {
            providers: new Map(),
            
            register: (language, provider) => {
                window.intelliSense.providers.set(language, provider);
            },
            
            getSuggestions: async (language, model, position) => {
                const provider = window.intelliSense.providers.get(language);
                if (!provider) return [];
                
                return await provider.provideCompletionItems(model, position);
            }
        };

        // Register basic providers
        if (window.monaco) {
            // JavaScript/TypeScript
            monaco.languages.registerCompletionItemProvider('javascript', {
                provideCompletionItems: (model, position) => {
                    const suggestions = [
                        { label: 'console.log', kind: monaco.languages.CompletionItemKind.Function, insertText: 'console.log($1);', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                        { label: 'function', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'function ${1:name}($2) {\n\t$3\n}', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet },
                        { label: 'const', kind: monaco.languages.CompletionItemKind.Keyword, insertText: 'const ${1:name} = $2;', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet }
                    ];
                    return { suggestions };
                }
            });
        }
    }

    setupCommandPalette() {
        window.commandPalette = {
            commands: new Map(),
            
            register: (id, label, callback, keybinding) => {
                window.commandPalette.commands.set(id, { label, callback, keybinding });
            },
            
            show: () => {
                const existing = document.getElementById('command-palette');
                if (existing) existing.remove();
                
                const palette = document.createElement('div');
                palette.id = 'command-palette';
                palette.innerHTML = `
                    <div class="command-palette-backdrop"></div>
                    <div class="command-palette-container">
                        <input type="text" class="command-palette-input" placeholder="Type a command..." autofocus>
                        <div class="command-palette-list"></div>
                    </div>
                `;
                document.body.appendChild(palette);
                
                const input = palette.querySelector('.command-palette-input');
                const list = palette.querySelector('.command-palette-list');
                
                const updateList = (filter = '') => {
                    const filtered = Array.from(window.commandPalette.commands.entries())
                        .filter(([id, cmd]) => cmd.label.toLowerCase().includes(filter.toLowerCase()));
                    
                    list.innerHTML = filtered.map(([id, cmd]) => `
                        <div class="command-palette-item" data-id="${id}">
                            <span>${cmd.label}</span>
                            ${cmd.keybinding ? `<span class="command-keybinding">${cmd.keybinding}</span>` : ''}
                        </div>
                    `).join('');
                    
                    list.querySelectorAll('.command-palette-item').forEach(item => {
                        item.onclick = () => {
                            const cmd = window.commandPalette.commands.get(item.dataset.id);
                            if (cmd) cmd.callback();
                            palette.remove();
                        };
                    });
                };
                
                input.oninput = () => updateList(input.value);
                updateList();
                
                palette.querySelector('.command-palette-backdrop').onclick = () => palette.remove();
                input.onkeydown = (e) => {
                    if (e.key === 'Escape') palette.remove();
                };
            }
        };

        // Register default commands
        window.commandPalette.register('file.new', 'File: New File', () => {
            if (window.ide?.tabManager) window.ide.tabManager.createNewFile();
        }, 'Ctrl+N');
        
        window.commandPalette.register('file.save', 'File: Save', () => {
            if (window.ide?.tabManager) window.ide.tabManager.saveCurrentFile();
        }, 'Ctrl+S');
        
        window.commandPalette.register('search.files', 'Search: Find in Files', () => {
            document.getElementById('searchPanel')?.classList.add('show');
        }, 'Ctrl+Shift+F');
        
        window.commandPalette.register('git.commit', 'Git: Commit', () => {
            document.getElementById('gitPanel')?.classList.add('show');
        }, 'Ctrl+Shift+G');
        
        window.commandPalette.register('debug.start', 'Debug: Start Debugging', () => {
            window.debuggerPanel?.startDebugging();
        }, 'F5');
        
        window.commandPalette.register('theme.toggle', 'Theme: Toggle Dark/Light', () => {
            window.themeManager?.toggle();
        }, 'Ctrl+K Ctrl+T');

        // Keyboard shortcut
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
                e.preventDefault();
                window.commandPalette.show();
            }
        });
    }

    setupSettings() {
        window.settingsManager = {
            settings: this.settings,
            
            get: (key, defaultValue) => {
                return window.settingsManager.settings[key] ?? defaultValue;
            },
            
            set: (key, value) => {
                window.settingsManager.settings[key] = value;
                localStorage.setItem('ide-settings', JSON.stringify(window.settingsManager.settings));
            },
            
            show: () => {
                const existing = document.getElementById('settings-panel');
                if (existing) {
                    existing.classList.add('show');
                    return;
                }
                
                const panel = document.createElement('div');
                panel.id = 'settings-panel';
                panel.className = 'settings-panel';
                panel.innerHTML = `
                    <div class="settings-header">
                        <h2>Settings</h2>
                        <button class="settings-close">×</button>
                    </div>
                    <div class="settings-content">
                        <div class="setting-item">
                            <label>Font Size</label>
                            <input type="number" id="setting-fontSize" value="${window.settingsManager.get('fontSize', 14)}" min="8" max="32">
                        </div>
                        <div class="setting-item">
                            <label>Tab Size</label>
                            <input type="number" id="setting-tabSize" value="${window.settingsManager.get('tabSize', 4)}" min="2" max="8">
                        </div>
                        <div class="setting-item">
                            <label>Auto Save</label>
                            <input type="checkbox" id="setting-autoSave" ${window.settingsManager.get('autoSave', false) ? 'checked' : ''}>
                        </div>
                        <div class="setting-item">
                            <label>Word Wrap</label>
                            <input type="checkbox" id="setting-wordWrap" ${window.settingsManager.get('wordWrap', false) ? 'checked' : ''}>
                        </div>
                        <div class="setting-item">
                            <label>Minimap</label>
                            <input type="checkbox" id="setting-minimap" ${window.settingsManager.get('minimap', true) ? 'checked' : ''}>
                        </div>
                    </div>
                `;
                document.body.appendChild(panel);
                
                panel.querySelector('.settings-close').onclick = () => panel.classList.remove('show');
                
                // Save on change
                panel.querySelectorAll('input').forEach(input => {
                    input.onchange = () => {
                        const key = input.id.replace('setting-', '');
                        const value = input.type === 'checkbox' ? input.checked : 
                                     input.type === 'number' ? parseInt(input.value) : input.value;
                        window.settingsManager.set(key, value);
                        
                        // Apply to Monaco
                        if (window.monaco && window.ide?.editorManager?.currentEditor) {
                            const editor = window.ide.editorManager.currentEditor.instance;
                            editor.updateOptions({
                                fontSize: window.settingsManager.get('fontSize', 14),
                                tabSize: window.settingsManager.get('tabSize', 4),
                                wordWrap: window.settingsManager.get('wordWrap', false) ? 'on' : 'off',
                                minimap: { enabled: window.settingsManager.get('minimap', true) }
                            });
                        }
                    };
                });
            }
        };
    }

    setupWorkspace() {
        window.workspaceManager = {
            roots: [],
            
            addFolder: async (path) => {
                if (!window.workspaceManager.roots.includes(path)) {
                    window.workspaceManager.roots.push(path);
                    localStorage.setItem('ide-workspace', JSON.stringify(window.workspaceManager.roots));
                    
                    // Load file tree
                    if (window.fileTreeSystem) {
                        await window.fileTreeSystem.loadWorkspace(path);
                    }
                }
            },
            
            removeFolder: (path) => {
                const index = window.workspaceManager.roots.indexOf(path);
                if (index > -1) {
                    window.workspaceManager.roots.splice(index, 1);
                    localStorage.setItem('ide-workspace', JSON.stringify(window.workspaceManager.roots));
                }
            },
            
            getWorkspace: () => {
                return window.workspaceManager.roots;
            }
        };

        // Load saved workspace
        const saved = localStorage.getItem('ide-workspace');
        if (saved) {
            try {
                window.workspaceManager.roots = JSON.parse(saved);
            } catch (e) {
                console.error('[IDE] Failed to load workspace:', e);
            }
        }
    }

    loadSettings() {
        const saved = localStorage.getItem('ide-settings');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('[IDE] Failed to load settings:', e);
            }
        }
        return {
            fontSize: 14,
            tabSize: 4,
            autoSave: false,
            wordWrap: false,
            minimap: true
        };
    }
}

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.ideIntegration = new IDEIntegration();
        window.ideIntegration.initialize();
    });
} else {
    window.ideIntegration = new IDEIntegration();
    window.ideIntegration.initialize();
}
