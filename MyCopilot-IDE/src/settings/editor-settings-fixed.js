/**
 * Editor Settings System - FIXED
 * Prevents Monaco/Quill conflicts with proper DOM management
 */

class EditorSettingsFixed {
    constructor() {
        this.currentEditor = null;
        this.currentEditorType = 'simple';
        this.editorInstance = null;
        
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
        
        this.availableEditors = {
            simple: true,
            quill: false,
            monaco: false
        };
        
        this.loadSettings();
        console.log('[EDITOR-SETTINGS-FIXED] Initialized with simple editor only');
    }
    
    loadSettings() {
        try {
            const saved = localStorage.getItem('editorSettings');
            if (saved) {
                const loaded = JSON.parse(saved);
                this.settings = { ...this.settings, ...loaded };
                // Force simple editor
                this.settings.editorType = 'simple';
            }
        } catch (error) {
            console.warn('[EDITOR-SETTINGS-FIXED] Failed to load settings:', error);
        }
    }
    
    saveSettings() {
        try {
            localStorage.setItem('editorSettings', JSON.stringify(this.settings));
        } catch (error) {
            console.error('[EDITOR-SETTINGS-FIXED] Failed to save settings:', error);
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
    
    destroyCurrentEditor() {
        console.log('[EDITOR-SETTINGS-FIXED] Destroying current editor:', this.currentEditorType);
        
        // Destroy Monaco editor
        if (this.editorInstance && typeof this.editorInstance.dispose === 'function') {
            try {
                this.editorInstance.dispose();
                console.log('[EDITOR-SETTINGS-FIXED] Monaco editor disposed');
            } catch (error) {
                console.error('[EDITOR-SETTINGS-FIXED] Error disposing Monaco:', error);
            }
        }
        
        // Destroy Quill editor
        if (window.currentQuillEditor) {
            try {
                delete window.currentQuillEditor;
                console.log('[EDITOR-SETTINGS-FIXED] Quill editor reference removed');
            } catch (error) {
                console.error('[EDITOR-SETTINGS-FIXED] Error removing Quill:', error);
            }
        }
        
        // Clear editor container completely
        const container = document.getElementById('editor-container');
        if (container) {
            container.innerHTML = '';
            console.log('[EDITOR-SETTINGS-FIXED] Editor container cleared');
        }
        
        this.editorInstance = null;
        this.currentEditor = null;
    }
    
    switchEditor(type) {
        console.log('[EDITOR-SETTINGS-FIXED] Switching to editor:', type);
        
        // Force simple editor only
        if (type !== 'simple') {
            console.warn('[EDITOR-SETTINGS-FIXED] Only simple editor supported, forcing simple');
            type = 'simple';
        }
        
        // Destroy current editor first
        this.destroyCurrentEditor();
        
        // Wait for DOM to clear
        setTimeout(() => {
            const container = document.getElementById('editor-container');
            if (!container) {
                console.error('[EDITOR-SETTINGS-FIXED] Editor container not found');
                return;
            }
            
            // Create new editor
            this.createSimpleEditor(container);
            this.currentEditorType = type;
            this.settings.editorType = type;
            this.saveSettings();
            
            console.log('[EDITOR-SETTINGS-FIXED] Editor switched successfully');
        }, 100);
    }
    
    createSimpleEditor(container) {
        console.log('[EDITOR-SETTINGS-FIXED] Creating simple editor');
        
        const textarea = document.createElement('textarea');
        textarea.id = 'editor';
        textarea.className = 'editor';
        textarea.placeholder = 'Start typing your code...';
        textarea.style.cssText = `
            width: 100%;
            height: 100%;
            border: none;
            background: #1e1e1e;
            color: #d4d4d4;
            font-family: ${this.settings.fontFamily};
            font-size: ${this.settings.fontSize}px;
            line-height: 1.5;
            padding: 20px;
            outline: none;
            resize: none;
            tab-size: ${this.settings.tabSize};
            white-space: ${this.settings.wordWrap ? 'pre-wrap' : 'pre'};
        `;
        
        container.appendChild(textarea);
        this.currentEditor = textarea;
        
        // Setup event listeners
        if (typeof handleEditorInput === 'function') {
            textarea.addEventListener('input', handleEditorInput);
        }
        if (typeof handleEditorKeydown === 'function') {
            textarea.addEventListener('keydown', handleEditorKeydown);
        }
        if (typeof updateStatusBar === 'function') {
            textarea.addEventListener('input', updateStatusBar);
            textarea.addEventListener('click', updateStatusBar);
            textarea.addEventListener('keyup', updateStatusBar);
        }
        
        textarea.focus();
        console.log('[EDITOR-SETTINGS-FIXED] Simple editor created successfully');
    }
    
    applySettings() {
        if (!this.currentEditor) return;
        
        this.currentEditor.style.fontSize = `${this.settings.fontSize}px`;
        this.currentEditor.style.fontFamily = this.settings.fontFamily;
        this.currentEditor.style.tabSize = this.settings.tabSize;
        this.currentEditor.style.whiteSpace = this.settings.wordWrap ? 'pre-wrap' : 'pre';
    }
    
    getEditorContent() {
        if (this.currentEditor && this.currentEditor.value !== undefined) {
            return this.currentEditor.value;
        }
        return '';
    }
    
    setEditorContent(content) {
        if (this.currentEditor && this.currentEditor.value !== undefined) {
            this.currentEditor.value = content;
        }
    }
}

// Initialize on DOM ready
if (typeof window !== 'undefined') {
    window.EditorSettingsFixed = EditorSettingsFixed;
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.editorSettings = new EditorSettingsFixed();
        });
    } else {
        window.editorSettings = new EditorSettingsFixed();
    }
}
