/**
 * Editor Conflict Fixer - Prevents Monaco/Quill DOM conflicts
 * This module ensures only one editor is active at a time and properly cleans up DOM
 */

class EditorConflictFixer {
    constructor() {
        this.activeEditor = null;
        this.editorInstances = new Map();
        this.domCleanupQueue = [];
        this.initializationLock = false;
        
        // Editor registry
        this.editorRegistry = {
            simple: {
                name: 'Simple Text Editor',
                available: true,
                priority: 1,
                create: this.createSimpleEditor.bind(this),
                destroy: this.destroySimpleEditor.bind(this)
            },
            quill: {
                name: 'Quill Rich Editor',
                available: false,
                priority: 2,
                create: this.createQuillEditor.bind(this),
                destroy: this.destroyQuillEditor.bind(this)
            },
            monaco: {
                name: 'Monaco Editor',
                available: false,
                priority: 3,
                create: this.createMonacoEditor.bind(this),
                destroy: this.destroyMonacoEditor.bind(this)
            }
        };
        
        this.initialize();
    }
    
    async initialize() {
        console.log('[EDITOR-CONFLICT-FIXER] Initializing editor conflict prevention system...');
        
        // Check editor availability
        await this.checkEditorAvailability();
        
        // Setup DOM cleanup monitoring
        this.setupDOMCleanupMonitoring();
        
        // Initialize with safe editor
        await this.initializeSafeEditor();
        
        console.log('[EDITOR-CONFLICT-FIXER] Initialization complete');
    }
    
    async checkEditorAvailability() {
        console.log('[EDITOR-CONFLICT-FIXER] Checking editor availability...');
        
        // Simple editor is always available
        this.editorRegistry.simple.available = true;
        
        // Check Quill availability
        try {
            if (typeof Quill !== 'undefined') {
                this.editorRegistry.quill.available = true;
                console.log('[EDITOR-CONFLICT-FIXER] Quill editor detected');
            }
        } catch (error) {
            console.warn('[EDITOR-CONFLICT-FIXER] Quill not available:', error.message);
        }
        
        // Check Monaco availability with timeout
        try {
            const monacoAvailable = await this.checkMonacoAvailability(2000);
            if (monacoAvailable) {
                this.editorRegistry.monaco.available = true;
                console.log('[EDITOR-CONFLICT-FIXER] Monaco editor detected');
            }
        } catch (error) {
            console.warn('[EDITOR-CONFLICT-FIXER] Monaco not available:', error.message);
        }
        
        console.log('[EDITOR-CONFLICT-FIXER] Editor availability:', 
            Object.entries(this.editorRegistry).map(([key, value]) => 
                `${key}: ${value.available ? 'available' : 'unavailable'}`
            ).join(', ')
        );
    }
    
    checkMonacoAvailability(timeout = 2000) {
        return new Promise((resolve) => {
            const timer = setTimeout(() => resolve(false), timeout);
            
            try {
                if (typeof monaco !== 'undefined' && monaco.editor) {
                    clearTimeout(timer);
                    resolve(true);
                } else {
                    // Wait for Monaco to load
                    const checkInterval = setInterval(() => {
                        if (typeof monaco !== 'undefined' && monaco.editor) {
                            clearInterval(checkInterval);
                            clearTimeout(timer);
                            resolve(true);
                        }
                    }, 50);
                    
                    // Clear interval on timeout
                    setTimeout(() => {
                        clearInterval(checkInterval);
                    }, timeout);
                }
            } catch (error) {
                clearTimeout(timer);
                resolve(false);
            }
        });
    }
    
    setupDOMCleanupMonitoring() {
        // Monitor for DOM conflicts
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    this.handleDOMChanges(mutation);
                }
            });
        });
        
        // Observe editor container
        const editorContainer = document.getElementById('editor-container');
        if (editorContainer) {
            observer.observe(editorContainer, {
                childList: true,
                subtree: true
            });
        }
        
        // Store observer for cleanup
        this.domObserver = observer;
    }
    
    handleDOMChanges(mutation) {
        // Check for multiple editors in the same container
        const editorContainer = document.getElementById('editor-container');
        if (editorContainer) {
            const editors = editorContainer.querySelectorAll('#editor, #quill-editor, #monaco-editor');
            if (editors.length > 1) {
                console.warn('[EDITOR-CONFLICT-FIXER] Multiple editors detected, cleaning up...');
                this.cleanupMultipleEditors(editors);
            }
        }
    }
    
    cleanupMultipleEditors(editors) {
        // Keep only the last editor, remove others
        for (let i = 0; i < editors.length - 1; i++) {
            const editor = editors[i];
            console.log('[EDITOR-CONFLICT-FIXER] Removing duplicate editor:', editor.id);
            editor.remove();
        }
    }
    
    async initializeSafeEditor() {
        if (this.initializationLock) {
            console.log('[EDITOR-CONFLICT-FIXER] Initialization already in progress, skipping...');
            return;
        }
        
        this.initializationLock = true;
        
        try {
            // Get preferred editor from settings
            const preferredEditor = localStorage.getItem('preferredEditor') || 'simple';
            
            // Try to load preferred editor with fallback
            await this.switchToEditor(preferredEditor);
            
        } catch (error) {
            console.error('[EDITOR-CONFLICT-FIXER] Failed to initialize editor:', error);
            // Ultimate fallback to simple editor
            await this.switchToEditor('simple');
        } finally {
            this.initializationLock = false;
        }
    }
    
    async switchToEditor(editorType) {
        console.log(`[EDITOR-CONFLICT-FIXER] Switching to ${editorType} editor...`);
        
        // Prevent concurrent switching
        if (this.initializationLock) {
            console.log('[EDITOR-CONFLICT-FIXER] Editor switch already in progress, queuing...');
            return new Promise((resolve) => {
                setTimeout(() => this.switchToEditor(editorType).then(resolve), 100);
            });
        }
        
        this.initializationLock = true;
        
        try {
            // Check if editor is available
            const editorConfig = this.editorRegistry[editorType];
            if (!editorConfig || !editorConfig.available) {
                console.warn(`[EDITOR-CONFLICT-FIXER] ${editorType} editor not available, using fallback`);
                return this.switchToFallbackEditor(editorType);
            }
            
            // Destroy current editor
            await this.destroyCurrentEditor();
            
            // Wait for DOM cleanup
            await this.waitForDOMCleanup();
            
            // Create new editor
            const editorInstance = await editorConfig.create();
            
            // Store active editor
            this.activeEditor = {
                type: editorType,
                instance: editorInstance,
                config: editorConfig
            };
            
            // Save preference
            localStorage.setItem('preferredEditor', editorType);
            
            console.log(`[EDITOR-CONFLICT-FIXER] Successfully switched to ${editorType} editor`);
            
            // Dispatch event
            window.dispatchEvent(new CustomEvent('editor-switched', {
                detail: { editorType, instance: editorInstance }
            }));
            
        } catch (error) {
            console.error(`[EDITOR-CONFLICT-FIXER] Failed to switch to ${editorType} editor:`, error);
            return this.switchToFallbackEditor(editorType);
        } finally {
            this.initializationLock = false;
        }
    }
    
    async switchToFallbackEditor(failedEditor) {
        console.log(`[EDITOR-CONFLICT-FIXER] Switching to fallback editor after ${failedEditor} failed...`);
        
        // Get available editors sorted by priority
        const availableEditors = Object.entries(this.editorRegistry)
            .filter(([key, config]) => config.available && key !== failedEditor)
            .sort((a, b) => a[1].priority - b[1].priority);
        
        // Try each available editor
        for (const [editorType, config] of availableEditors) {
            try {
                console.log(`[EDITOR-CONFLICT-FIXER] Trying fallback editor: ${editorType}`);
                return await this.switchToEditor(editorType);
            } catch (error) {
                console.warn(`[EDITOR-CONFLICT-FIXER] Fallback editor ${editorType} failed:`, error);
            }
        }
        
        // Ultimate fallback: force simple editor
        console.log('[EDITOR-CONFLICT-FIXER] Using simple editor as ultimate fallback');
        this.editorRegistry.simple.available = true;
        return this.switchToEditor('simple');
    }
    
    async destroyCurrentEditor() {
        if (!this.activeEditor) return;
        
        console.log(`[EDITOR-CONFLICT-FIXER] Destroying current editor: ${this.activeEditor.type}`);
        
        try {
            // Use editor-specific destroy method
            await this.activeEditor.config.destroy(this.activeEditor.instance);
            
            // Clear editor container
            const container = document.getElementById('editor-container');
            if (container) {
                container.innerHTML = '';
            }
            
            // Clear references
            this.activeEditor = null;
            
            console.log('[EDITOR-CONFLICT-FIXER] Current editor destroyed');
            
        } catch (error) {
            console.error('[EDITOR-CONFLICT-FIXER] Error destroying editor:', error);
            
            // Force cleanup
            const container = document.getElementById('editor-container');
            if (container) {
                container.innerHTML = '';
            }
            this.activeEditor = null;
        }
    }
    
    async waitForDOMCleanup() {
        return new Promise((resolve) => {
            const container = document.getElementById('editor-container');
            if (!container || container.children.length === 0) {
                resolve();
                return;
            }
            
            // Wait for DOM to clear
            const checkInterval = setInterval(() => {
                if (!container || container.children.length === 0) {
                    clearInterval(checkInterval);
                    resolve();
                }
            }, 10);
            
            // Timeout after 500ms
            setTimeout(() => {
                clearInterval(checkInterval);
                resolve();
            }, 500);
        });
    }
    
    // Editor creation methods
    async createSimpleEditor() {
        const container = document.getElementById('editor-container');
        if (!container) throw new Error('Editor container not found');
        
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
            font-family: 'Consolas', 'Courier New', monospace;
            font-size: 14px;
            line-height: 1.5;
            padding: 20px;
            outline: none;
            resize: none;
            box-sizing: border-box;
        `;
        
        container.appendChild(textarea);
        
        // Setup event listeners
        textarea.addEventListener('input', () => this.handleEditorChange());
        textarea.addEventListener('keydown', (e) => this.handleKeyDown(e));
        
        textarea.focus();
        
        return { element: textarea, type: 'simple' };
    }
    
    async createQuillEditor() {
        if (typeof Quill === 'undefined') {
            throw new Error('Quill library not available');
        }
        
        const container = document.getElementById('editor-container');
        if (!container) throw new Error('Editor container not found');
        
        const quillDiv = document.createElement('div');
        quillDiv.id = 'quill-editor';
        quillDiv.style.cssText = 'width: 100%; height: 100%; background: #1e1e1e;';
        
        container.appendChild(quillDiv);
        
        const quill = new Quill('#quill-editor', {
            theme: 'snow',
            modules: {
                toolbar: [
                    [{ 'header': [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'code'],
                    ['code-block'],
                    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                    ['clean']
                ]
            }
        });
        
        // Setup event listeners
        quill.on('text-change', () => this.handleEditorChange());
        
        return { instance: quill, type: 'quill' };
    }
    
    async createMonacoEditor() {
        if (typeof monaco === 'undefined') {
            throw new Error('Monaco library not available');
        }
        
        const container = document.getElementById('editor-container');
        if (!container) throw new Error('Editor container not found');
        
        const monacoDiv = document.createElement('div');
        monacoDiv.id = 'monaco-editor';
        monacoDiv.style.cssText = 'width: 100%; height: 100%;';
        
        container.appendChild(monacoDiv);
        
        // Create Monaco editor with error handling
        let editor;
        try {
            editor = monaco.editor.create(monacoDiv, {
                value: '',
                language: 'javascript',
                theme: 'vs-dark',
                automaticLayout: true,
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                wordWrap: 'on'
            });
        } catch (domError) {
            console.error('[EDITOR-CONFLICT-FIXER] Monaco DOM error:', domError);
            throw new Error(`Monaco DOM initialization failed: ${domError.message}`);
        }
        
        // Setup event listeners
        editor.onDidChangeModelContent(() => this.handleEditorChange());
        
        return { instance: editor, type: 'monaco' };
    }
    
    // Editor destruction methods
    async destroySimpleEditor(instance) {
        if (instance && instance.element) {
            instance.element.remove();
        }
    }
    
    async destroyQuillEditor(instance) {
        if (instance && instance.instance) {
            // Quill doesn't have a dispose method, just clear the container
            const container = document.getElementById('editor-container');
            if (container) {
                container.innerHTML = '';
            }
        }
    }
    
    async destroyMonacoEditor(instance) {
        if (instance && instance.instance) {
            try {
                instance.instance.dispose();
            } catch (error) {
                console.error('[EDITOR-CONFLICT-FIXER] Error disposing Monaco editor:', error);
            }
        }
    }
    
    // Event handlers
    handleEditorChange() {
        window.dispatchEvent(new CustomEvent('editor-content-changed', {
            detail: { 
                editorType: this.activeEditor?.type,
                content: this.getEditorContent()
            }
        }));
    }
    
    handleKeyDown(event) {
        if (event.ctrlKey || event.metaKey) {
            switch (event.key) {
                case 's':
                    event.preventDefault();
                    window.dispatchEvent(new Event('editor-save-requested'));
                    break;
            }
        }
    }
    
    // Utility methods
    getEditorContent() {
        if (!this.activeEditor) return '';
        
        switch (this.activeEditor.type) {
            case 'monaco':
                return this.activeEditor.instance?.instance?.getValue() || '';
            case 'quill':
                return this.activeEditor.instance?.instance?.getText() || '';
            case 'simple':
                return this.activeEditor.instance?.element?.value || '';
            default:
                return '';
        }
    }
    
    setEditorContent(content) {
        if (!this.activeEditor) return;
        
        switch (this.activeEditor.type) {
            case 'monaco':
                this.activeEditor.instance?.instance?.setValue(content);
                break;
            case 'quill':
                this.activeEditor.instance?.instance?.setText(content);
                break;
            case 'simple':
                if (this.activeEditor.instance?.element) {
                    this.activeEditor.instance.element.value = content;
                }
                break;
        }
    }
    
    getEditorInfo() {
        return {
            activeEditor: this.activeEditor?.type || null,
            availableEditors: Object.entries(this.editorRegistry)
                .filter(([key, config]) => config.available)
                .map(([key, config]) => ({ type: key, name: config.name })),
            isInitialized: !!this.activeEditor
        };
    }
    
    // Public API
    async switchEditor(editorType) {
        return this.switchToEditor(editorType);
    }
    
    getCurrentEditor() {
        return this.activeEditor;
    }
    
    isEditorAvailable(editorType) {
        return this.editorRegistry[editorType]?.available || false;
    }
    
    // Cleanup method
    destroy() {
        if (this.domObserver) {
            this.domObserver.disconnect();
        }
        
        this.destroyCurrentEditor();
        this.activeEditor = null;
        this.editorInstances.clear();
    }
}

// Initialize and export
if (typeof window !== 'undefined') {
    window.EditorConflictFixer = EditorConflictFixer;
    
    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.editorConflictFixer = new EditorConflictFixer();
        });
    } else {
        window.editorConflictFixer = new EditorConflictFixer();
    }
}
