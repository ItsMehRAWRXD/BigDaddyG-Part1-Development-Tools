/**
 * Editor Settings System
 * Manages editor selection and configuration
 */

class EditorSettings {
    constructor() {
        this.settings = {
            editorType: 'simple', // FORCE SIMPLE EDITOR ONLY
            theme: 'dark',
            fontSize: 14,
            fontFamily: 'Consolas, Courier New, monospace',
            tabSize: 4,
            wordWrap: true,
            lineNumbers: true,
            autoComplete: true,
            syntaxHighlighting: true
        };
        
        // Check for editor availability and set defaults
        this.checkEditorAvailability();
        
        this.loadSettings();
        this.initializeSettingsUI();
    }
    
    checkEditorAvailability() {
        // Check which editors are available
        this.availableEditors = {
            simple: true, // Always available
            quill: typeof Quill !== 'undefined', // Check if Quill is loaded
            monaco: typeof monaco !== 'undefined' // Check if Monaco is loaded
        };
        
        console.log('[EDITOR-SETTINGS] Editor availability:', this.availableEditors);
    }
    
    loadSettings() {
        try {
            const saved = localStorage.getItem('editorSettings');
            if (saved) {
                const loadedSettings = JSON.parse(saved);
                // Only load editor type if it's available
                if (this.availableEditors[loadedSettings.editorType]) {
                    this.settings = { ...this.settings, ...loadedSettings };
                } else {
                    console.warn(`[EDITOR-SETTINGS] Saved editor type '${loadedSettings.editorType}' not available, using simple editor`);
                    this.settings = { ...this.settings, ...loadedSettings, editorType: 'simple' };
                }
            }
        } catch (error) {
            console.warn('[EDITOR-SETTINGS] Failed to load settings:', error);
        }
    }
    
    saveSettings() {
        try {
            localStorage.setItem('editorSettings', JSON.stringify(this.settings));
            console.log('[EDITOR-SETTINGS] Settings saved');
        } catch (error) {
            console.error('[EDITOR-SETTINGS] Failed to save settings:', error);
        }
    }
    
    getSetting(key) {
        return this.settings[key];
    }
    
    setSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        this.applySettings();
    }
    
    initializeSettingsUI() {
        // Add settings panel to sidebar
        this.addSettingsPanel();
    }
    
    addSettingsPanel() {
        const sidebar = document.querySelector('.sidebar');
        if (!sidebar) return;
        
        const settingsSection = document.createElement('div');
        settingsSection.className = 'sidebar-section';
        settingsSection.innerHTML = `
            <div class="sidebar-title">Editor Settings</div>
            <div class="settings-panel">
                <div class="setting-group">
                    <label>Editor Type:</label>
                    <select id="editor-type-select" onchange="editorSettings.setEditorType(this.value)">
                        <option value="simple">Simple Text Editor (Always Available)</option>
                        <option value="quill" ${!this.availableEditors.quill ? 'disabled' : ''}>Quill Rich Editor ${!this.availableEditors.quill ? '(Not Available)' : ''}</option>
                        <option value="monaco" ${!this.availableEditors.monaco ? 'disabled' : ''}>Monaco Editor ${!this.availableEditors.monaco ? '(Not Available)' : ''}</option>
                    </select>
                </div>
                
                <div class="setting-group">
                    <label>Theme:</label>
                    <select id="editor-theme-select" onchange="editorSettings.setSetting('theme', this.value)">
                        <option value="dark">Dark</option>
                        <option value="light">Light</option>
                        <option value="high-contrast">High Contrast</option>
                    </select>
                </div>
                
                <div class="setting-group">
                    <label>Font Size:</label>
                    <input type="range" id="font-size-slider" min="10" max="24" value="${this.settings.fontSize}" 
                           onchange="editorSettings.setSetting('fontSize', parseInt(this.value))">
                    <span id="font-size-value">${this.settings.fontSize}px</span>
                </div>
                
                <div class="setting-group">
                    <label>Tab Size:</label>
                    <input type="range" id="tab-size-slider" min="2" max="8" value="${this.settings.tabSize}" 
                           onchange="editorSettings.setSetting('tabSize', parseInt(this.value))">
                    <span id="tab-size-value">${this.settings.tabSize}</span>
                </div>
                
                <div class="setting-group">
                    <label>
                        <input type="checkbox" id="word-wrap-checkbox" ${this.settings.wordWrap ? 'checked' : ''} 
                               onchange="editorSettings.setSetting('wordWrap', this.checked)">
                        Word Wrap
                    </label>
                </div>
                
                <div class="setting-group">
                    <label>
                        <input type="checkbox" id="line-numbers-checkbox" ${this.settings.lineNumbers ? 'checked' : ''} 
                               onchange="editorSettings.setSetting('lineNumbers', this.checked)">
                        Line Numbers
                    </label>
                </div>
                
                <div class="setting-group">
                    <label>
                        <input type="checkbox" id="auto-complete-checkbox" ${this.settings.autoComplete ? 'checked' : ''} 
                               onchange="editorSettings.setSetting('autoComplete', this.checked)">
                        Auto Complete
                    </label>
                </div>
                
                <div class="setting-group">
                    <label>
                        <input type="checkbox" id="syntax-highlighting-checkbox" ${this.settings.syntaxHighlighting ? 'checked' : ''} 
                               onchange="editorSettings.setSetting('syntaxHighlighting', this.checked)">
                        Syntax Highlighting
                    </label>
                </div>
                
                <div class="setting-actions">
                    <button onclick="editorSettings.resetToDefaults()">Reset to Defaults</button>
                    <button onclick="editorSettings.exportSettings()">Export Settings</button>
                    <button onclick="editorSettings.importSettings()">Import Settings</button>
                </div>
            </div>
        `;
        
        // Add styles for settings panel
        const style = document.createElement('style');
        style.textContent = `
            .settings-panel {
                padding: 10px;
                background: #252526;
                border-radius: 4px;
                margin: 10px;
            }
            
            .setting-group {
                margin-bottom: 15px;
                display: flex;
                flex-direction: column;
                gap: 5px;
            }
            
            .setting-group label {
                font-size: 12px;
                color: #cccccc;
                font-weight: bold;
            }
            
            .setting-group select,
            .setting-group input[type="range"] {
                background: #3c3c3c;
                border: 1px solid #5a5a5a;
                color: #d4d4d4;
                padding: 4px 8px;
                border-radius: 3px;
                font-size: 12px;
            }
            
            .setting-group input[type="checkbox"] {
                margin-right: 8px;
            }
            
            .setting-actions {
                margin-top: 20px;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            
            .setting-actions button {
                background: #007acc;
                border: none;
                color: white;
                padding: 6px 12px;
                border-radius: 3px;
                font-size: 11px;
                cursor: pointer;
            }
            
            .setting-actions button:hover {
                background: #005a9e;
            }
        `;
        
        document.head.appendChild(style);
        sidebar.appendChild(settingsSection);
        
        // Set initial values
        this.updateSettingsUI();
    }
    
    updateSettingsUI() {
        // Update UI elements with current settings
        const editorTypeSelect = document.getElementById('editor-type-select');
        if (editorTypeSelect) {
            editorTypeSelect.value = this.settings.editorType;
        }
        
        const themeSelect = document.getElementById('editor-theme-select');
        if (themeSelect) {
            themeSelect.value = this.settings.theme;
        }
        
        const fontSizeSlider = document.getElementById('font-size-slider');
        const fontSizeValue = document.getElementById('font-size-value');
        if (fontSizeSlider && fontSizeValue) {
            fontSizeSlider.value = this.settings.fontSize;
            fontSizeValue.textContent = `${this.settings.fontSize}px`;
        }
        
        const tabSizeSlider = document.getElementById('tab-size-slider');
        const tabSizeValue = document.getElementById('tab-size-value');
        if (tabSizeSlider && tabSizeValue) {
            tabSizeSlider.value = this.settings.tabSize;
            tabSizeValue.textContent = this.settings.tabSize;
        }
        
        const wordWrapCheckbox = document.getElementById('word-wrap-checkbox');
        if (wordWrapCheckbox) {
            wordWrapCheckbox.checked = this.settings.wordWrap;
        }
        
        const lineNumbersCheckbox = document.getElementById('line-numbers-checkbox');
        if (lineNumbersCheckbox) {
            lineNumbersCheckbox.checked = this.settings.lineNumbers;
        }
        
        const autoCompleteCheckbox = document.getElementById('auto-complete-checkbox');
        if (autoCompleteCheckbox) {
            autoCompleteCheckbox.checked = this.settings.autoComplete;
        }
        
        const syntaxHighlightingCheckbox = document.getElementById('syntax-highlighting-checkbox');
        if (syntaxHighlightingCheckbox) {
            syntaxHighlightingCheckbox.checked = this.settings.syntaxHighlighting;
        }
    }
    
    setEditorType(type) {
        // Check if the requested editor type is available
        if (!this.availableEditors[type]) {
            console.warn(`[EDITOR-SETTINGS] Editor type '${type}' not available, falling back to simple editor`);
            type = 'simple';
        }
        
        this.setSetting('editorType', type);
        this.switchEditor(type);
    }
    
    switchEditor(type) {
        const editorContainer = document.getElementById('editor-container');
        if (!editorContainer) return;
        
        // Clear existing editor and any global references
        editorContainer.innerHTML = '';
        
        // Clean up any existing editor instances
        if (window.currentQuillEditor) {
            try {
                window.currentQuillEditor = null;
            } catch (e) {
                console.warn('[EDITOR-SETTINGS] Error cleaning up Quill editor:', e);
            }
        }
        
        if (window.currentMonacoEditor) {
            try {
                window.currentMonacoEditor.dispose();
                window.currentMonacoEditor = null;
            } catch (e) {
                console.warn('[EDITOR-SETTINGS] Error cleaning up Monaco editor:', e);
            }
        }
        
        // Create the appropriate editor
        switch (type) {
            case 'quill':
                if (this.availableEditors.quill) {
                    this.createQuillEditor(editorContainer);
                } else {
                    console.warn('[EDITOR-SETTINGS] Quill not available, falling back to simple editor');
                    this.createSimpleEditor(editorContainer);
                }
                break;
            case 'monaco':
                if (this.availableEditors.monaco) {
                    this.createMonacoEditor(editorContainer);
                } else {
                    console.warn('[EDITOR-SETTINGS] Monaco not available, falling back to simple editor');
                    this.createSimpleEditor(editorContainer);
                }
                break;
            default:
                this.createSimpleEditor(editorContainer);
                break;
        }
        
        console.log(`[EDITOR-SETTINGS] Switched to ${type} editor`);
    }
    
    createSimpleEditor(container) {
        const textarea = document.createElement('textarea');
        textarea.id = 'editor';
        textarea.className = 'editor';
        textarea.placeholder = 'Start typing your code...';
        
        // Apply current settings
        this.applyEditorStyles(textarea);
        
        // Setup event listeners
        textarea.addEventListener('input', handleEditorInput);
        textarea.addEventListener('keydown', handleEditorKeydown);
        textarea.addEventListener('selectionchange', updateStatusBar);
        
        container.appendChild(textarea);
        
        // Focus the editor
        textarea.focus();
    }
    
    createQuillEditor(container) {
        // Create Quill editor container
        const quillContainer = document.createElement('div');
        quillContainer.id = 'quill-editor';
        quillContainer.style.height = '100%';
        quillContainer.style.background = '#1e1e1e';
        quillContainer.style.color = '#d4d4d4';
        
        container.appendChild(quillContainer);
        
        // Try to load Quill with error handling
        try {
            if (typeof Quill !== 'undefined') {
                const quill = new Quill('#quill-editor', {
                    theme: 'snow',
                    modules: {
                        toolbar: [
                            [{ 'header': [1, 2, 3, false] }],
                            ['bold', 'italic', 'underline'],
                            ['code-block', 'blockquote'],
                            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                            ['link', 'image'],
                            ['clean']
                        ]
                    }
                });
                
                // Store reference
                window.currentQuillEditor = quill;
                
                // Setup event listeners
                quill.on('text-change', handleEditorInput);
                quill.on('selection-change', updateStatusBar);
                
                console.log('[EDITOR-SETTINGS] Quill editor created successfully');
            } else {
                throw new Error('Quill not available');
            }
        } catch (error) {
            console.error('[EDITOR-SETTINGS] Quill editor failed to load:', error);
            
            // Fallback to simple editor
            quillContainer.innerHTML = `
                <div style="padding: 20px; text-align: center; color: #d4d4d4;">
                    <h3>Quill Editor Unavailable</h3>
                    <p>Quill editor failed to load: ${error.message}</p>
                    <p>Switching to Simple Editor...</p>
                    <button onclick="editorSettings.setEditorType('simple')" 
                            style="background: #007acc; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">
                        Switch to Simple Editor
                    </button>
                </div>
            `;
            
            // Auto-switch to simple editor after 2 seconds
            setTimeout(() => {
                this.setEditorType('simple');
            }, 2000);
        }
    }
    
    createMonacoEditor(container) {
        // Create Monaco editor container
        const monacoContainer = document.createElement('div');
        monacoContainer.id = 'monaco-editor';
        monacoContainer.style.height = '100%';
        
        container.appendChild(monacoContainer);
        
        // Try to load Monaco with error handling
        try {
            if (typeof monaco !== 'undefined') {
                const editor = monaco.editor.create(monacoContainer, {
                    value: '',
                    language: 'javascript',
                    theme: 'vs-dark',
                    fontSize: this.settings.fontSize,
                    fontFamily: this.settings.fontFamily,
                    tabSize: this.settings.tabSize,
                    wordWrap: this.settings.wordWrap ? 'on' : 'off',
                    lineNumbers: this.settings.lineNumbers ? 'on' : 'off',
                    automaticLayout: true,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false
                });
                
                // Store reference
                window.currentMonacoEditor = editor;
                
                // Setup event listeners
                editor.onDidChangeModelContent(handleEditorInput);
                editor.onDidChangeCursorSelection(updateStatusBar);
                
                console.log('[EDITOR-SETTINGS] Monaco editor created successfully');
            } else {
                throw new Error('Monaco not available');
            }
        } catch (error) {
            console.error('[EDITOR-SETTINGS] Monaco editor failed to load:', error);
            
            // Fallback to simple editor
            monacoContainer.innerHTML = `
                <div style="padding: 20px; text-align: center; color: #d4d4d4;">
                    <h3>Monaco Editor Unavailable</h3>
                    <p>Monaco editor failed to load: ${error.message}</p>
                    <p>Switching to Simple Editor...</p>
                    <button onclick="editorSettings.setEditorType('simple')" 
                            style="background: #007acc; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">
                        Switch to Simple Editor
                    </button>
                </div>
            `;
            
            // Auto-switch to simple editor after 2 seconds
            setTimeout(() => {
                this.setEditorType('simple');
            }, 2000);
        }
    }
    
    applyEditorStyles(element) {
        element.style.fontSize = `${this.settings.fontSize}px`;
        element.style.fontFamily = this.settings.fontFamily;
        element.style.tabSize = this.settings.tabSize;
        element.style.wordWrap = this.settings.wordWrap ? 'break-word' : 'normal';
        element.style.whiteSpace = this.settings.wordWrap ? 'pre-wrap' : 'pre';
    }
    
    applySettings() {
        // Apply settings to current editor
        const editor = document.getElementById('editor');
        if (editor) {
            this.applyEditorStyles(editor);
        }
        
        // Apply to Monaco editor if active
        if (window.currentMonacoEditor) {
            window.currentMonacoEditor.updateOptions({
                fontSize: this.settings.fontSize,
                fontFamily: this.settings.fontFamily,
                tabSize: this.settings.tabSize,
                wordWrap: this.settings.wordWrap ? 'on' : 'off',
                lineNumbers: this.settings.lineNumbers ? 'on' : 'off'
            });
        }
        
        // Apply theme
        this.applyTheme();
    }
    
    applyTheme() {
        const root = document.documentElement;
        switch (this.settings.theme) {
            case 'light':
                root.style.setProperty('--bg-primary', '#ffffff');
                root.style.setProperty('--bg-secondary', '#f5f5f5');
                root.style.setProperty('--text-primary', '#000000');
                root.style.setProperty('--text-secondary', '#666666');
                break;
            case 'high-contrast':
                root.style.setProperty('--bg-primary', '#000000');
                root.style.setProperty('--bg-secondary', '#1a1a1a');
                root.style.setProperty('--text-primary', '#ffffff');
                root.style.setProperty('--text-secondary', '#ffff00');
                break;
            default: // dark
                root.style.setProperty('--bg-primary', '#1e1e1e');
                root.style.setProperty('--bg-secondary', '#252526');
                root.style.setProperty('--text-primary', '#d4d4d4');
                root.style.setProperty('--text-secondary', '#cccccc');
        }
    }
    
    resetToDefaults() {
        this.settings = {
            editorType: 'simple',
            theme: 'dark',
            fontSize: 14,
            fontFamily: 'Consolas, Courier New, monospace',
            tabSize: 4,
            wordWrap: true,
            lineNumbers: true,
            autoComplete: true,
            syntaxHighlighting: true
        };
        
        this.saveSettings();
        this.updateSettingsUI();
        this.applySettings();
        this.switchEditor(this.settings.editorType);
        
        console.log('[EDITOR-SETTINGS] Reset to defaults');
    }
    
    exportSettings() {
        const dataStr = JSON.stringify(this.settings, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'editor-settings.json';
        link.click();
        
        URL.revokeObjectURL(url);
    }
    
    importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (event) => {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const imported = JSON.parse(e.target.result);
                        this.settings = { ...this.settings, ...imported };
                        this.saveSettings();
                        this.updateSettingsUI();
                        this.applySettings();
                        this.switchEditor(this.settings.editorType);
                        console.log('[EDITOR-SETTINGS] Settings imported');
                    } catch (error) {
                        console.error('[EDITOR-SETTINGS] Failed to import settings:', error);
                        alert('Failed to import settings. Please check the file format.');
                    }
                };
                reader.readAsText(file);
            }
        };
        
        input.click();
    }
}

// Initialize editor settings when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.editorSettings = new EditorSettings();
});

// Export for global use
if (typeof window !== 'undefined') {
    window.EditorSettings = EditorSettings;
}
