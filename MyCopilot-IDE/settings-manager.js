/**
 * Settings Manager
 * Handles persistence and loading of all IDE settings
 */

class SettingsManager {
    constructor() {
        this.settings = {};
        this.defaults = this.getDefaultSettings();
        this.storageKey = 'mycopilot-ide-settings';
        this.listeners = new Map(); // Event listeners for settings changes
        
        this.init();
    }

    init() {
        console.log('[SettingsManager] Initializing...');
        this.loadSettings();
        this.applySettings();
        
        // Auto-save on changes
        this.setupAutoSave();
    }

    getDefaultSettings() {
        return {
            // Editor Settings
            editor: {
                fontSize: 14,
                fontFamily: 'Consolas, Monaco, monospace',
                theme: 'vs-dark',
                minimap: true,
                lineNumbers: true,
                wordWrap: true,
                folding: true,
                tabSize: 4,
                insertSpaces: true,
                autoSave: 'afterDelay',
                autoSaveDelay: 1000,
                formatOnSave: true,
                formatOnPaste: true,
                renderWhitespace: 'selection',
                cursorBlinking: 'smooth',
                smoothScrolling: true,
                mouseWheelZoom: true
            },

            // Theme Settings
            theme: {
                mode: 'dark', // 'dark', 'light', 'auto'
                accentColor: '#007acc',
                transparency: 100, // 0-100
                chameleonText: false,
                emojiSupport: true
            },

            // Window Settings
            window: {
                zoomLevel: 100,
                fullscreen: false,
                menuBarVisible: true,
                sidebarVisible: true,
                panelVisible: false,
                aiPaneVisible: false,
                statusBarVisible: true
            },

            // File Settings
            files: {
                encoding: 'utf8',
                eol: 'crlf', // 'crlf', 'lf'
                autoGuessEncoding: true,
                trimTrailingWhitespace: false,
                insertFinalNewline: false,
                exclude: ['node_modules', '.git', 'dist', 'build'],
                watcherExclude: ['**/.git/**', '**/node_modules/**']
            },

            // Search Settings
            search: {
                caseSensitive: false,
                wholeWord: false,
                useRegex: false,
                searchInPath: true,
                followSymlinks: true,
                exclude: ['**/node_modules/**', '**/.git/**']
            },

            // Git Settings
            git: {
                enabled: true,
                autoFetch: true,
                autoFetchInterval: 180,
                confirmSync: true,
                defaultBranch: 'main'
            },

            // Terminal Settings
            terminal: {
                fontSize: 13,
                fontFamily: 'Consolas, Monaco, monospace',
                cursorBlink: true,
                cursorStyle: 'block', // 'block', 'underline', 'line'
                scrollback: 1000,
                shell: 'pwsh.exe' // 'pwsh.exe', 'cmd.exe', 'bash.exe'
            },

            // Problems Panel Settings
            problems: {
                autoReveal: true,
                sortBy: 'severity',
                groupBy: 'file',
                showErrors: true,
                showWarnings: true,
                showInfo: true
            },

            // Output Panel Settings
            output: {
                wordWrap: true,
                autoscroll: true,
                maxLines: 1000,
                timestampFormat: 'HH:mm:ss'
            },

            // Debugger Settings
            debugger: {
                openDebugOnBP: true,
                focusEditorOnBreak: true,
                showVariables: true,
                showCallStack: true,
                inlineValues: true
            },

            // Browser Settings
            browser: {
                homePage: 'https://www.google.com',
                searchEngine: 'https://www.google.com/search?q=',
                enableJavaScript: true,
                enableImages: true,
                enablePopups: false,
                zoomLevel: 100
            },

            // AI Settings
            ai: {
                provider: 'ollama', // 'ollama', 'chatgpt', 'claude', etc.
                model: 'qwen2.5-coder-7b',
                temperature: 0.7,
                maxTokens: 2048,
                streamResponse: true,
                autoComplete: true,
                inlineSuggestions: true
            },

            // Keyboard Shortcuts
            keybindings: {
                // File
                'file.new': 'Ctrl+N',
                'file.open': 'Ctrl+O',
                'file.save': 'Ctrl+S',
                'file.saveAs': 'Ctrl+Shift+S',
                'file.close': 'Ctrl+W',
                
                // Edit
                'edit.undo': 'Ctrl+Z',
                'edit.redo': 'Ctrl+Y',
                'edit.cut': 'Ctrl+X',
                'edit.copy': 'Ctrl+C',
                'edit.paste': 'Ctrl+V',
                'edit.find': 'Ctrl+F',
                'edit.replace': 'Ctrl+H',
                
                // View
                'view.toggleSidebar': 'Ctrl+B',
                'view.togglePanel': 'Ctrl+J',
                'view.toggleAIPane': 'Ctrl+Alt+B',
                'view.zoomIn': 'Ctrl+=',
                'view.zoomOut': 'Ctrl+-',
                'view.zoomReset': 'Ctrl+0',
                
                // Terminal
                'terminal.new': 'Ctrl+Shift+`',
                'terminal.split': 'Ctrl+Shift+5',
                
                // Debug
                'debug.start': 'F5',
                'debug.stop': 'Shift+F5',
                'debug.stepOver': 'F10',
                'debug.stepInto': 'F11',
                'debug.stepOut': 'Shift+F11'
            },

            // Advanced Settings
            advanced: {
                experimentalFeatures: false,
                telemetry: false,
                crashReporter: false,
                devTools: false,
                performanceMonitoring: false
            }
        };
    }

    loadSettings() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const loaded = JSON.parse(stored);
                // Merge with defaults (add any new default settings)
                this.settings = this.deepMerge(this.defaults, loaded);
                console.log('[SettingsManager] Settings loaded from storage');
            } else {
                this.settings = { ...this.defaults };
                console.log('[SettingsManager] Using default settings');
            }
        } catch (error) {
            console.error('[SettingsManager] Error loading settings:', error);
            this.settings = { ...this.defaults };
        }
    }

    saveSettings() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.settings, null, 2));
            console.log('[SettingsManager] Settings saved');
            return true;
        } catch (error) {
            console.error('[SettingsManager] Error saving settings:', error);
            return false;
        }
    }

    applySettings() {
        console.log('[SettingsManager] Applying settings...');
        
        // Apply editor settings
        if (window.editorManager && this.settings.editor) {
            this.applyEditorSettings();
        }

        // Apply theme settings
        if (this.settings.theme) {
            this.applyThemeSettings();
        }

        // Apply window settings
        if (this.settings.window) {
            this.applyWindowSettings();
        }

        // Notify listeners
        this.notifyListeners('applied', this.settings);
    }

    applyEditorSettings() {
        const editorSettings = this.settings.editor;
        
        // These will be applied when creating new editors
        if (window.editorManager && window.editorManager.currentEditor) {
            const editor = window.editorManager.currentEditor.instance;
            if (editor && editor.updateOptions) {
                editor.updateOptions({
                    fontSize: editorSettings.fontSize,
                    wordWrap: editorSettings.wordWrap ? 'on' : 'off',
                    minimap: { enabled: editorSettings.minimap },
                    lineNumbers: editorSettings.lineNumbers ? 'on' : 'off',
                    folding: editorSettings.folding,
                    tabSize: editorSettings.tabSize,
                    insertSpaces: editorSettings.insertSpaces,
                    renderWhitespace: editorSettings.renderWhitespace,
                    cursorBlinking: editorSettings.cursorBlinking,
                    smoothScrolling: editorSettings.smoothScrolling,
                    mouseWheelZoom: editorSettings.mouseWheelZoom
                });
            }
        }
    }

    applyThemeSettings() {
        const theme = this.settings.theme;
        
        // Apply transparency
        if (theme.transparency !== undefined) {
            document.documentElement.style.setProperty('--transparency', theme.transparency / 100);
        }

        // Apply accent color
        if (theme.accentColor) {
            document.documentElement.style.setProperty('--accent-color', theme.accentColor);
        }

        // Apply chameleon text
        if (window.chameleonText) {
            if (theme.chameleonText) {
                window.chameleonText.enable();
            } else {
                window.chameleonText.disable();
            }
        }
    }

    applyWindowSettings() {
        const window = this.settings.window;
        
        // Sidebar
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.style.display = window.sidebarVisible ? 'flex' : 'none';
        }

        // Status bar
        const statusBar = document.getElementById('statusBar');
        if (statusBar) {
            statusBar.style.display = window.statusBarVisible ? 'flex' : 'none';
        }
    }

    get(path) {
        const keys = path.split('.');
        let value = this.settings;
        
        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                return undefined;
            }
        }
        
        return value;
    }

    set(path, value) {
        const keys = path.split('.');
        let obj = this.settings;
        
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!(key in obj)) {
                obj[key] = {};
            }
            obj = obj[key];
        }
        
        const lastKey = keys[keys.length - 1];
        const oldValue = obj[lastKey];
        obj[lastKey] = value;
        
        // Auto-save
        this.saveSettings();
        
        // Notify listeners
        this.notifyListeners('changed', { path, oldValue, newValue: value });
        
        console.log(`[SettingsManager] Set ${path} = ${JSON.stringify(value)}`);
    }

    reset() {
        this.settings = { ...this.defaults };
        this.saveSettings();
        this.applySettings();
        console.log('[SettingsManager] Settings reset to defaults');
    }

    export() {
        return JSON.stringify(this.settings, null, 2);
    }

    import(json) {
        try {
            const imported = JSON.parse(json);
            this.settings = this.deepMerge(this.defaults, imported);
            this.saveSettings();
            this.applySettings();
            console.log('[SettingsManager] Settings imported');
            return true;
        } catch (error) {
            console.error('[SettingsManager] Error importing settings:', error);
            return false;
        }
    }

    deepMerge(target, source) {
        const result = { ...target };
        
        for (const key in source) {
            if (source[key] instanceof Object && key in target) {
                result[key] = this.deepMerge(target[key], source[key]);
            } else {
                result[key] = source[key];
            }
        }
        
        return result;
    }

    onChange(listener) {
        const id = Math.random().toString(36).substr(2, 9);
        this.listeners.set(id, listener);
        return () => this.listeners.delete(id); // Return unsubscribe function
    }

    notifyListeners(event, data) {
        this.listeners.forEach(listener => {
            try {
                listener(event, data);
            } catch (error) {
                console.error('[SettingsManager] Listener error:', error);
            }
        });
    }

    setupAutoSave() {
        // Save settings on window unload
        window.addEventListener('beforeunload', () => {
            this.saveSettings();
        });

        // Periodic save (every 30 seconds)
        setInterval(() => {
            this.saveSettings();
        }, 30000);
    }
}

// Create global instance
window.settingsManager = new SettingsManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SettingsManager;
}

