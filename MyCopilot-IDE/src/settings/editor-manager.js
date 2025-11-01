/**
 * Enhanced Editor Manager with Error Handling and Auto-Fallback
 */

class EditorManager {
    constructor() {
        this.currentEditor = null;
        this.editorType = 'simple';
        this.availableEditors = {
            simple: { available: true, loaded: true },
            quill: { available: false, loaded: false },
            monaco: { available: false, loaded: false }
        };
        this.fallbackChain = ['monaco', 'quill', 'simple'];
        this.initializeEditor();
    }

    async initializeEditor() {
        console.log('[EDITOR-MANAGER] Initializing editor system...');
        
        // Check editor availability
        await this.checkEditorAvailability();
        
        // Load preferred editor with fallback
        const preferredEditor = localStorage.getItem('preferredEditor') || 'simple';
        await this.loadEditor(preferredEditor);
    }

    async checkEditorAvailability() {
        console.log('[EDITOR-MANAGER] Checking editor availability...');
        
        // Simple editor is always available
        this.availableEditors.simple = { available: true, loaded: true };
        
        // Check Quill availability
        try {
            if (typeof Quill !== 'undefined') {
                this.availableEditors.quill = { available: true, loaded: true };
                console.log('[EDITOR-MANAGER] Quill editor available');
            }
        } catch (error) {
            console.warn('[EDITOR-MANAGER] Quill not available:', error.message);
        }
        
        // Check Monaco availability (with timeout)
        try {
            const monacoAvailable = await this.checkMonacoWithTimeout(3000);
            if (monacoAvailable) {
                this.availableEditors.monaco = { available: true, loaded: true };
                console.log('[EDITOR-MANAGER] Monaco editor available');
            }
        } catch (error) {
            console.warn('[EDITOR-MANAGER] Monaco not available:', error.message);
        }
        
        console.log('[EDITOR-MANAGER] Editor availability:', this.availableEditors);
    }

    checkMonacoWithTimeout(timeout) {
        return new Promise((resolve) => {
            const timer = setTimeout(() => resolve(false), timeout);
            
            try {
                if (typeof monaco !== 'undefined' && monaco.editor) {
                    clearTimeout(timer);
                    resolve(true);
                } else {
                    // Try to wait for Monaco to load
                    const checkInterval = setInterval(() => {
                        if (typeof monaco !== 'undefined' && monaco.editor) {
                            clearInterval(checkInterval);
                            clearTimeout(timer);
                            resolve(true);
                        }
                    }, 100);
                }
            } catch (error) {
                clearTimeout(timer);
                resolve(false);
            }
        });
    }

    async loadEditor(editorType) {
        console.log(`[EDITOR-MANAGER] Attempting to load ${editorType} editor...`);
        
        // Check if editor is available
        if (!this.availableEditors[editorType]?.available) {
            console.warn(`[EDITOR-MANAGER] ${editorType} editor not available, trying fallback...`);
            return this.loadFallbackEditor(editorType);
        }
        
        try {
            // Destroy current editor if exists
            if (this.currentEditor) {
                this.destroyCurrentEditor();
            }
            
            // Load the requested editor
            switch (editorType) {
                case 'monaco':
                    await this.loadMonacoEditor();
                    break;
                case 'quill':
                    await this.loadQuillEditor();
                    break;
                case 'simple':
                default:
                    await this.loadSimpleEditor();
                    break;
            }
            
            this.editorType = editorType;
            localStorage.setItem('preferredEditor', editorType);
            console.log(`[EDITOR-MANAGER] Successfully loaded ${editorType} editor`);
            
        } catch (error) {
            console.error(`[EDITOR-MANAGER] Failed to load ${editorType} editor:`, error);
            return this.loadFallbackEditor(editorType);
        }
    }

    async loadFallbackEditor(failedEditor) {
        console.log(`[EDITOR-MANAGER] Loading fallback editor after ${failedEditor} failed...`);
        
        // Find next available editor in fallback chain
        const currentIndex = this.fallbackChain.indexOf(failedEditor);
        const remainingEditors = this.fallbackChain.slice(currentIndex + 1);
        
        for (const editor of remainingEditors) {
            if (this.availableEditors[editor]?.available) {
                console.log(`[EDITOR-MANAGER] Falling back to ${editor} editor`);
                return this.loadEditor(editor);
            }
        }
        
        // Ultimate fallback: simple editor
        console.log('[EDITOR-MANAGER] Using simple editor as ultimate fallback');
        return this.loadSimpleEditor();
    }

    async loadSimpleEditor() {
        const container = document.getElementById('editor-container');
        if (!container) throw new Error('Editor container not found');
        
        container.innerHTML = '';
        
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
        `;
        
        container.appendChild(textarea);
        this.currentEditor = { type: 'simple', element: textarea };
        
        // Setup event listeners
        textarea.addEventListener('input', () => this.handleEditorChange());
        textarea.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    async loadQuillEditor() {
        if (typeof Quill === 'undefined') {
            throw new Error('Quill library not loaded');
        }
        
        const container = document.getElementById('editor-container');
        if (!container) throw new Error('Editor container not found');
        
        container.innerHTML = '';
        
        const quillDiv = document.createElement('div');
        quillDiv.id = 'quill-editor';
        quillDiv.style.height = '100%';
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
        
        this.currentEditor = { type: 'quill', instance: quill };
        
        quill.on('text-change', () => this.handleEditorChange());
    }

    async loadMonacoEditor() {
        if (typeof monaco === 'undefined') {
            throw new Error('Monaco library not loaded');
        }
        
        const container = document.getElementById('editor-container');
        if (!container) throw new Error('Editor container not found');
        
        container.innerHTML = '';
        
        const monacoDiv = document.createElement('div');
        monacoDiv.id = 'monaco-editor';
        monacoDiv.style.cssText = 'width: 100%; height: 100%;';
        container.appendChild(monacoDiv);
        
        // Wrap Monaco creation in try-catch for DOM errors
        try {
            const editor = monaco.editor.create(monacoDiv, {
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
            
            this.currentEditor = { type: 'monaco', instance: editor };
            
            editor.onDidChangeModelContent(() => this.handleEditorChange());
            
        } catch (domError) {
            console.error('[EDITOR-MANAGER] Monaco DOM error:', domError);
            throw new Error(`Monaco DOM initialization failed: ${domError.message}`);
        }
    }

    destroyCurrentEditor() {
        if (!this.currentEditor) return;
        
        try {
            if (this.currentEditor.type === 'monaco' && this.currentEditor.instance) {
                this.currentEditor.instance.dispose();
            } else if (this.currentEditor.type === 'quill' && this.currentEditor.instance) {
                // Quill doesn't have a dispose method, just clear the container
                const container = document.getElementById('editor-container');
                if (container) container.innerHTML = '';
            } else if (this.currentEditor.element) {
                this.currentEditor.element.remove();
            }
        } catch (error) {
            console.error('[EDITOR-MANAGER] Error destroying editor:', error);
        }
        
        this.currentEditor = null;
    }

    getValue() {
        if (!this.currentEditor) return '';
        
        switch (this.currentEditor.type) {
            case 'monaco':
                return this.currentEditor.instance?.getValue() || '';
            case 'quill':
                return this.currentEditor.instance?.getText() || '';
            case 'simple':
                return this.currentEditor.element?.value || '';
            default:
                return '';
        }
    }

    setValue(value) {
        if (!this.currentEditor) return;
        
        switch (this.currentEditor.type) {
            case 'monaco':
                this.currentEditor.instance?.setValue(value);
                break;
            case 'quill':
                this.currentEditor.instance?.setText(value);
                break;
            case 'simple':
                if (this.currentEditor.element) {
                    this.currentEditor.element.value = value;
                }
                break;
        }
    }

    handleEditorChange() {
        // Notify listeners of content change
        window.dispatchEvent(new CustomEvent('editor-content-changed', {
            detail: { content: this.getValue() }
        }));
    }

    handleKeyDown(event) {
        // Handle keyboard shortcuts
        if (event.ctrlKey || event.metaKey) {
            switch (event.key) {
                case 's':
                    event.preventDefault();
                    window.dispatchEvent(new Event('editor-save-requested'));
                    break;
            }
        }
    }

    getEditorInfo() {
        return {
            type: this.editorType,
            available: this.availableEditors,
            current: this.currentEditor ? this.currentEditor.type : null
        };
    }
}

// Initialize and export
if (typeof window !== 'undefined') {
    window.EditorManager = EditorManager;
    
    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.editorManager = new EditorManager();
        });
    } else {
        window.editorManager = new EditorManager();
    }
}
