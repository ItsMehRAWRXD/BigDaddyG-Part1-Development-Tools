/**
 * Extension Host - Manages extension lifecycle and provides VS Code API
 */

const { EventEmitter } = require('events');
const path = require('path');
const vm = require('vm');

class ExtensionHost extends EventEmitter {
    constructor(mainWindow) {
        super();
        this.mainWindow = mainWindow;
        this.activeExtensions = new Map();
        this.commands = new Map();
        this.contextValues = new Map();
        this.disposables = [];
    }

    async initialize() {
        console.log('[EXTENSION-HOST] Initializing...');
        
        // Register core commands
        this.registerCoreCommands();
        
        console.log('[EXTENSION-HOST] Ready');
    }

    /**
     * Activate an extension
     */
    async activateExtension(extension) {
        if (this.activeExtensions.has(extension.id)) {
            console.log(`[EXTENSION-HOST] ${extension.id} already active`);
            return;
        }

        try {
            console.log(`[EXTENSION-HOST] Activating ${extension.id}...`);

            // Create extension context
            const context = this.createExtensionContext(extension);

            // Load extension module
            const extensionModule = require(extension.mainPath);

            // Call activate function
            if (typeof extensionModule.activate === 'function') {
                await extensionModule.activate(context);
            }

            // Store active extension
            this.activeExtensions.set(extension.id, {
                extension,
                context,
                module: extensionModule
            });

            console.log(`[EXTENSION-HOST] ${extension.id} activated successfully`);
            this.emit('extension-activated', extension);

        } catch (error) {
            console.error(`[EXTENSION-HOST] Failed to activate ${extension.id}:`, error);
            throw error;
        }
    }

    /**
     * Deactivate an extension
     */
    async deactivateExtension(extensionId) {
        const active = this.activeExtensions.get(extensionId);
        if (!active) return;

        try {
            console.log(`[EXTENSION-HOST] Deactivating ${extensionId}...`);

            // Call deactivate function
            if (typeof active.module.deactivate === 'function') {
                await active.module.deactivate();
            }

            // Dispose context
            active.context.subscriptions.forEach(d => {
                if (typeof d.dispose === 'function') d.dispose();
            });

            this.activeExtensions.delete(extensionId);
            console.log(`[EXTENSION-HOST] ${extensionId} deactivated`);
            this.emit('extension-deactivated', extensionId);

        } catch (error) {
            console.error(`[EXTENSION-HOST] Error deactivating ${extensionId}:`, error);
        }
    }

    /**
     * Deactivate all extensions
     */
    async deactivateAll() {
        const extensionIds = Array.from(this.activeExtensions.keys());
        for (const id of extensionIds) {
            await this.deactivateExtension(id);
        }
    }

    /**
     * Create VS Code API context for extension
     */
    createExtensionContext(extension) {
        const subscriptions = [];

        // VS Code API implementation
        const vscode = {
            version: '1.85.0', // VS Code API version
            
            // Commands
            commands: {
                registerCommand: (command, callback) => {
                    this.commands.set(command, callback);
                    const disposable = { dispose: () => this.commands.delete(command) };
                    subscriptions.push(disposable);
                    return disposable;
                },
                executeCommand: async (command, ...args) => {
                    return await this.executeCommand(command, args);
                },
                getCommands: async () => {
                    return Array.from(this.commands.keys());
                }
            },

            // Window
            window: {
                showInformationMessage: (message, ...items) => {
                    console.log('[INFO]', message);
                    this.mainWindow.webContents.send('show-message', { type: 'info', message, items });
                    return Promise.resolve(items[0]);
                },
                showWarningMessage: (message, ...items) => {
                    console.warn('[WARN]', message);
                    this.mainWindow.webContents.send('show-message', { type: 'warning', message, items });
                    return Promise.resolve(items[0]);
                },
                showErrorMessage: (message, ...items) => {
                    console.error('[ERROR]', message);
                    this.mainWindow.webContents.send('show-message', { type: 'error', message, items });
                    return Promise.resolve(items[0]);
                },
                showQuickPick: (items, options) => {
                    return new Promise((resolve) => {
                        this.mainWindow.webContents.send('show-quick-pick', { items, options });
                        // TODO: Wait for response
                        resolve(items[0]);
                    });
                },
                showInputBox: (options) => {
                    return new Promise((resolve) => {
                        this.mainWindow.webContents.send('show-input-box', options);
                        // TODO: Wait for response
                        resolve('');
                    });
                },
                createStatusBarItem: (alignment, priority) => {
                    return {
                        text: '',
                        tooltip: '',
                        command: null,
                        show: () => {},
                        hide: () => {},
                        dispose: () => {}
                    };
                },
                createOutputChannel: (name) => {
                    return {
                        name,
                        append: (text) => console.log(`[${name}]`, text),
                        appendLine: (text) => console.log(`[${name}]`, text),
                        clear: () => {},
                        show: () => {},
                        hide: () => {},
                        dispose: () => {}
                    };
                },
                activeTextEditor: null,
                visibleTextEditors: [],
                onDidChangeActiveTextEditor: () => ({ dispose: () => {} }),
                onDidChangeVisibleTextEditors: () => ({ dispose: () => {} }),
                onDidChangeTextEditorSelection: () => ({ dispose: () => {} })
            },

            // Workspace
            workspace: {
                workspaceFolders: [],
                rootPath: null,
                name: 'Workspace',
                getConfiguration: (section) => {
                    return {
                        get: (key, defaultValue) => defaultValue,
                        update: () => Promise.resolve(),
                        has: () => false,
                        inspect: () => ({})
                    };
                },
                onDidChangeConfiguration: () => ({ dispose: () => {} }),
                onDidChangeWorkspaceFolders: () => ({ dispose: () => {} }),
                onDidOpenTextDocument: () => ({ dispose: () => {} }),
                onDidCloseTextDocument: () => ({ dispose: () => {} }),
                onDidSaveTextDocument: () => ({ dispose: () => {} }),
                openTextDocument: async (uri) => {
                    return {
                        uri,
                        fileName: uri.fsPath,
                        getText: () => '',
                        lineCount: 0
                    };
                },
                save: () => Promise.resolve(true),
                saveAll: () => Promise.resolve(true)
            },

            // Languages
            languages: {
                registerCompletionItemProvider: (selector, provider) => {
                    const disposable = { dispose: () => {} };
                    subscriptions.push(disposable);
                    return disposable;
                },
                registerCodeActionsProvider: (selector, provider) => {
                    const disposable = { dispose: () => {} };
                    subscriptions.push(disposable);
                    return disposable;
                },
                registerHoverProvider: (selector, provider) => {
                    const disposable = { dispose: () => {} };
                    subscriptions.push(disposable);
                    return disposable;
                },
                registerDefinitionProvider: (selector, provider) => {
                    const disposable = { dispose: () => {} };
                    subscriptions.push(disposable);
                    return disposable;
                },
                registerSignatureHelpProvider: (selector, provider) => {
                    const disposable = { dispose: () => {} };
                    subscriptions.push(disposable);
                    return disposable;
                }
            },

            // URI
            Uri: {
                file: (path) => ({
                    scheme: 'file',
                    path,
                    fsPath: path,
                    toString: () => `file://${path}`
                }),
                parse: (str) => ({
                    scheme: 'file',
                    path: str,
                    fsPath: str,
                    toString: () => str
                })
            },

            // Position, Range, Selection
            Position: class Position {
                constructor(line, character) {
                    this.line = line;
                    this.character = character;
                }
            },
            Range: class Range {
                constructor(startLine, startChar, endLine, endChar) {
                    this.start = new vscode.Position(startLine, startChar);
                    this.end = new vscode.Position(endLine, endChar);
                }
            },
            Selection: class Selection extends vscode.Range {
                constructor(anchorLine, anchorChar, activeLine, activeChar) {
                    super(anchorLine, anchorChar, activeLine, activeChar);
                    this.anchor = new vscode.Position(anchorLine, anchorChar);
                    this.active = new vscode.Position(activeLine, activeChar);
                }
            },

            // CompletionItem
            CompletionItem: class CompletionItem {
                constructor(label, kind) {
                    this.label = label;
                    this.kind = kind;
                }
            },
            CompletionItemKind: {
                Text: 0,
                Method: 1,
                Function: 2,
                Constructor: 3,
                Field: 4,
                Variable: 5,
                Class: 6,
                Interface: 7,
                Module: 8,
                Property: 9,
                Unit: 10,
                Value: 11,
                Enum: 12,
                Keyword: 13,
                Snippet: 14,
                Color: 15,
                File: 16,
                Reference: 17,
                Folder: 18,
                EnumMember: 19,
                Constant: 20,
                Struct: 21,
                Event: 22,
                Operator: 23,
                TypeParameter: 24
            },

            // Diagnostic
            DiagnosticSeverity: {
                Error: 0,
                Warning: 1,
                Information: 2,
                Hint: 3
            },

            // Event Emitter
            EventEmitter: class VSCodeEventEmitter {
                constructor() {
                    this.listeners = [];
                }
                event = (listener) => {
                    this.listeners.push(listener);
                    return { dispose: () => {
                        const index = this.listeners.indexOf(listener);
                        if (index > -1) this.listeners.splice(index, 1);
                    }};
                }
                fire = (data) => {
                    this.listeners.forEach(l => l(data));
                }
                dispose = () => {
                    this.listeners = [];
                }
            }
        };

        // Extension context
        const context = {
            subscriptions,
            workspaceState: {
                get: (key, defaultValue) => defaultValue,
                update: () => Promise.resolve()
            },
            globalState: {
                get: (key, defaultValue) => defaultValue,
                update: () => Promise.resolve()
            },
            extensionPath: extension.path,
            extensionUri: vscode.Uri.file(extension.path),
            storagePath: path.join(extension.path, '.storage'),
            globalStoragePath: path.join(extension.path, '.global-storage'),
            logPath: path.join(extension.path, '.logs'),
            extensionMode: 1, // Production
            asAbsolutePath: (relativePath) => path.join(extension.path, relativePath),
            environmentVariableCollection: {
                persistent: false,
                replace: () => {},
                append: () => {},
                prepend: () => {},
                get: () => undefined,
                forEach: () => {},
                delete: () => {},
                clear: () => {}
            }
        };

        // Expose vscode API
        global.vscode = vscode;

        return context;
    }

    /**
     * Execute a command
     */
    async executeCommand(commandId, args) {
        const handler = this.commands.get(commandId);
        if (handler) {
            try {
                return await handler(...(args || []));
            } catch (error) {
                console.error(`[EXTENSION-HOST] Command ${commandId} failed:`, error);
                throw error;
            }
        }
        throw new Error(`Command ${commandId} not found`);
    }

    /**
     * Register core commands
     */
    registerCoreCommands() {
        this.commands.set('workbench.action.openSettings', () => {
            this.mainWindow.webContents.send('open-settings');
        });

        this.commands.set('workbench.action.showCommands', () => {
            this.mainWindow.webContents.send('show-command-palette');
        });

        this.commands.set('workbench.action.quickOpen', () => {
            this.mainWindow.webContents.send('quick-open');
        });
    }
}

module.exports = ExtensionHost;

