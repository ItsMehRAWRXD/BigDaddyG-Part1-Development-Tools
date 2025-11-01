/**
 * Keyboard Shortcuts Manager
 * Manages and displays keyboard shortcuts
 */

class KeyboardShortcutsManager {
    constructor() {
        this.shortcuts = {};
        this.customShortcuts = {};
        this.init();
    }

    init() {
        console.log('[KeyboardShortcuts] Initializing...');
        this.loadDefaultShortcuts();
        this.loadCustomShortcuts();
    }

    loadDefaultShortcuts() {
        this.shortcuts = {
            'File': [
                { key: 'Ctrl+N', command: 'New File', description: 'Create a new file' },
                { key: 'Ctrl+Shift+N', command: 'New Folder', description: 'Create a new folder' },
                { key: 'Ctrl+O', command: 'Open File', description: 'Open an existing file' },
                { key: 'Ctrl+S', command: 'Save', description: 'Save current file' },
                { key: 'Ctrl+Shift+S', command: 'Save As', description: 'Save file with new name' },
                { key: 'Ctrl+W', command: 'Close Editor', description: 'Close active editor' }
            ],
            'Edit': [
                { key: 'Ctrl+Z', command: 'Undo', description: 'Undo last action' },
                { key: 'Ctrl+Y', command: 'Redo', description: 'Redo last action' },
                { key: 'Ctrl+X', command: 'Cut', description: 'Cut selected text' },
                { key: 'Ctrl+C', command: 'Copy', description: 'Copy selected text' },
                { key: 'Ctrl+V', command: 'Paste', description: 'Paste from clipboard' },
                { key: 'Ctrl+F', command: 'Find', description: 'Find in current file' },
                { key: 'Ctrl+H', command: 'Replace', description: 'Find and replace' }
            ],
            'View': [
                { key: 'Ctrl+B', command: 'Toggle Sidebar', description: 'Show/hide sidebar' },
                { key: 'Ctrl+J', command: 'Toggle Terminal', description: 'Show/hide terminal' },
                { key: 'Ctrl+Alt+B', command: 'Toggle AI Pane', description: 'Show/hide AI assistant' },
                { key: 'Ctrl+Alt+W', command: 'Toggle Browser', description: 'Show/hide browser' },
                { key: 'Ctrl+Shift+E', command: 'Explorer', description: 'Show file explorer' },
                { key: 'Ctrl+Shift+F', command: 'Search Panel', description: 'Show search panel' },
                { key: 'Ctrl+Shift+G', command: 'Git Panel', description: 'Show git panel' },
                { key: 'Ctrl+Shift+T', command: 'Toggle Transparency', description: 'Toggle editor transparency' },
                { key: 'Ctrl+Shift+C', command: 'Toggle Chameleon Text', description: 'Toggle chameleon text effect' }
            ],
            'Debug': [
                { key: 'F12', command: 'Developer Tools', description: 'Open developer console' },
                { key: 'Ctrl+Shift+F12', command: 'Debug Helper', description: 'Toggle debug overlay' }
            ],
            'Run': [
                { key: 'F5', command: 'Run PowerShell', description: 'Run PowerShell script' },
                { key: 'Ctrl+Shift+R', command: 'Run File', description: 'Run current file' }
            ],
            'Settings': [
                { key: 'Ctrl+,', command: 'Settings', description: 'Open IDE settings' },
                { key: 'Ctrl+K E', command: 'Switch Editor', description: 'Switch editor type' }
            ]
        };
    }

    loadCustomShortcuts() {
        try {
            const stored = localStorage.getItem('custom-shortcuts');
            if (stored) {
                this.customShortcuts = JSON.parse(stored);
            }
        } catch (error) {
            console.error('[KeyboardShortcuts] Failed to load custom shortcuts:', error);
        }
    }

    saveCustomShortcuts() {
        try {
            localStorage.setItem('custom-shortcuts', JSON.stringify(this.customShortcuts));
        } catch (error) {
            console.error('[KeyboardShortcuts] Failed to save custom shortcuts:', error);
        }
    }

    getAllShortcuts() {
        return this.shortcuts;
    }

    getShortcutsByCategory(category) {
        return this.shortcuts[category] || [];
    }

    renderShortcutsPanel() {
        const html = `
            <div class="shortcuts-panel">
                <div class="shortcuts-header">
                    <h2>Keyboard Shortcuts</h2>
                    <button class="close-btn" onclick="this.closest('.shortcuts-panel').remove()">×</button>
                </div>
                <div class="shortcuts-content">
                    ${Object.keys(this.shortcuts).map(category => `
                        <div class="shortcuts-category">
                            <h3>${category}</h3>
                            <div class="shortcuts-list">
                                ${this.shortcuts[category].map(shortcut => `
                                    <div class="shortcut-item">
                                        <div class="shortcut-command">${shortcut.command}</div>
                                        <div class="shortcut-key">${shortcut.key}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        return html;
    }
}

// Initialize when loaded
if (typeof window !== 'undefined') {
    window.keyboardShortcuts = new KeyboardShortcutsManager();
    console.log('[KeyboardShortcuts] ✅ Keyboard Shortcuts Manager ready');
}
