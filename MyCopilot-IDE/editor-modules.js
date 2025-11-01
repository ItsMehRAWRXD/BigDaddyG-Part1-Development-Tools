/**
 * Hot-Swappable Editor Module System
 * Supports: Monaco, Quill, CodeMirror, ACE, Textarea
 */

class EditorModule {
    constructor(name) {
        this.name = name;
        this.instance = null;
        this.container = null;
    }

    async initialize(container, content, options) {
        throw new Error('Must implement initialize()');
    }

    getValue() {
        throw new Error('Must implement getValue()');
    }

    setValue(content) {
        throw new Error('Must implement setValue()');
    }

    setLanguage(language) {
        throw new Error('Must implement setLanguage()');
    }

    dispose() {
        throw new Error('Must implement dispose()');
    }

    focus() {
        throw new Error('Must implement focus()');
    }

    onContentChange(callback) {
        throw new Error('Must implement onContentChange()');
    }
}

// ========================
// Enhanced Quill Editor (Glassquill-style with Syntax Highlighting)
// ========================
class QuillEditorModule extends EditorModule {
    constructor() {
        super('quill');
        this.changeCallback = null;
        this.transparency = 1.0;
        this.chameleonEnabled = false;
        this.chameleonInterval = null;
        this.currentLanguage = 'javascript';
    }

    async initialize(container, content = '', options = {}) {
        this.container = container;
        
        // Load Quill and syntax highlighting
        if (typeof Quill === 'undefined') {
            await this.loadQuill();
        }

        // Create Quill container with transparency support
        const editorDiv = document.createElement('div');
        editorDiv.style.height = '100%';
        editorDiv.style.width = '100%';
        editorDiv.style.backgroundColor = `rgba(30, 30, 30, ${options.transparency || 1.0})`;
        editorDiv.style.backdropFilter = options.transparency < 1.0 ? 'blur(10px)' : 'none';
        container.appendChild(editorDiv);

        // Initialize Quill with code-friendly settings (NO toolbar)
        this.instance = new Quill(editorDiv, {
            theme: 'snow',
            modules: {
                syntax: true,  // Enable syntax highlighting
                toolbar: false,  // NO toolbar for code editor feel
                keyboard: {
                    bindings: {
                        tab: {
                            key: 9,
                            handler: function(range) {
                                this.quill.insertText(range.index, '    '); // 4 spaces
                                this.quill.setSelection(range.index + 4);
                                return false;
                            }
                        }
                    }
                }
            },
            placeholder: options.placeholder || '// Start coding...',
            ...options.quillOptions
        });

        // Apply code editor styling
        const editor = editorDiv.querySelector('.ql-editor');
        if (editor) {
            editor.style.fontFamily = 'Consolas, "Courier New", Monaco, monospace';
            editor.style.fontSize = (options.fontSize || 14) + 'px';
            editor.style.lineHeight = '1.6';
            editor.style.padding = '16px';
            editor.style.color = '#ffffff';
            editor.style.backgroundColor = 'transparent';
            editor.style.minHeight = '100%';
            editor.style.height = '100%';
            editor.style.whiteSpace = 'pre';
            editor.style.overflowX = 'auto';
            editor.style.overflowY = 'auto';
            editor.style.border = 'none';
        }

        // Hide toolbar container completely
        const toolbar = editorDiv.querySelector('.ql-toolbar');
        if (toolbar) {
            toolbar.remove();
        }

        // Remove snow theme borders
        const qlContainer = editorDiv.querySelector('.ql-container');
        if (qlContainer) {
            qlContainer.style.border = 'none';
            qlContainer.style.fontSize = (options.fontSize || 14) + 'px';
        }

        // Set initial content
        if (content) {
            this.instance.setText(content);
        }

        // Setup change detection
        this.instance.on('text-change', () => {
            if (this.changeCallback) {
                this.changeCallback(this.getValue());
            }
        });

        // Apply effects
        if (options.chameleonText) {
            this.enableChameleonText();
        }

        if (options.transparency !== undefined) {
            this.setTransparency(options.transparency);
        }

        this.currentLanguage = options.language || 'javascript';

        console.log('[Quill] Enhanced code editor initialized');
        return this.instance;
    }

    async loadQuill() {
        if (window._quillLoading) {
            return window._quillLoading;
        }

        if (typeof Quill !== 'undefined') {
            return Promise.resolve();
        }

        window._quillLoading = new Promise((resolve, reject) => {
            // Load Quill CSS
            const cssLink = document.createElement('link');
            cssLink.rel = 'stylesheet';
            cssLink.href = 'https://cdn.quilljs.com/1.3.6/quill.snow.css';
            document.head.appendChild(cssLink);

            // Load Highlight.js CSS for syntax highlighting
            const highlightCSS = document.createElement('link');
            highlightCSS.rel = 'stylesheet';
            highlightCSS.href = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/vs2015.min.css';
            document.head.appendChild(highlightCSS);

            // Load Highlight.js
            const highlightScript = document.createElement('script');
            highlightScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js';
            highlightScript.onload = () => {
                // Load Quill JS after Highlight.js
                const script = document.createElement('script');
                script.src = 'https://cdn.quilljs.com/1.3.6/quill.min.js';
                script.onload = () => {
                    console.log('[Quill] Loaded with syntax highlighting support');
                    window._quillLoaded = true;
                    window._quillLoading = null;
                    resolve();
                };
                script.onerror = reject;
                document.head.appendChild(script);
            };
            highlightScript.onerror = reject;
            document.head.appendChild(highlightScript);
        });

        return window._quillLoading;
    }

    getValue() {
        return this.instance ? this.instance.getText() : '';
    }

    setValue(content) {
        if (this.instance) {
            this.instance.setText(content);
        }
    }

    setLanguage(language) {
        this.currentLanguage = language;
        console.log(`[Quill] Language set to: ${language}`);
    }

    setTransparency(value) {
        this.transparency = value;
        const editorDiv = this.container.querySelector('.ql-container');
        if (editorDiv && editorDiv.parentElement) {
            editorDiv.parentElement.style.backgroundColor = `rgba(30, 30, 30, ${value})`;
            editorDiv.parentElement.style.backdropFilter = value < 1.0 ? 'blur(10px)' : 'none';
        }
    }

    enableChameleonText() {
        this.chameleonEnabled = true;
        const editor = this.container.querySelector('.ql-editor');
        if (editor) {
            let hue = 0;
            this.chameleonInterval = setInterval(() => {
                hue = (hue + 2) % 360;
                const color = `hsl(${hue}, 85%, 75%)`;
                editor.style.color = color;
                editor.style.textShadow = `0 0 3px ${color}, 0 0 6px ${color}`;
            }, 50);
        }
    }

    disableChameleonText() {
        this.chameleonEnabled = false;
        if (this.chameleonInterval) {
            clearInterval(this.chameleonInterval);
            this.chameleonInterval = null;
        }
        const editor = this.container.querySelector('.ql-editor');
        if (editor) {
            editor.style.color = '#ffffff';
            editor.style.textShadow = 'none';
        }
    }

    dispose() {
        this.disableChameleonText();
        if (this.instance) {
            this.container.innerHTML = '';
            this.instance = null;
        }
    }

    focus() {
        if (this.instance) {
            this.instance.focus();
        }
    }

    onContentChange(callback) {
        this.changeCallback = callback;
    }
}

// ========================
// CodeMirror Editor Module
// ========================
class CodeMirrorEditorModule extends EditorModule {
    constructor() {
        super('codemirror');
        this.changeCallback = null;
    }

    async initialize(container, content = '', options = {}) {
        this.container = container;
        
        // Load CodeMirror if not already loaded
        if (typeof CodeMirror === 'undefined') {
            await this.loadCodeMirror();
        }

        // Create editor
        this.instance = CodeMirror(container, {
            value: content,
            mode: options.language || 'javascript',
            theme: options.theme || 'monokai',
            lineNumbers: true,
            lineWrapping: options.wordWrap !== false,
            autoCloseBrackets: true,
            matchBrackets: true,
            indentUnit: 4,
            tabSize: 4,
            extraKeys: {
                'Ctrl-Space': 'autocomplete',
                'Ctrl-/': 'toggleComment'
            },
            ...options.codeMirrorOptions
        });

        // Setup change detection
        this.instance.on('change', () => {
            if (this.changeCallback) {
                this.changeCallback(this.getValue());
            }
        });

        console.log('[CodeMirror] Editor initialized');
        return this.instance;
    }

    async loadCodeMirror() {
        return new Promise((resolve, reject) => {
            // Load CSS
            const cssLink = document.createElement('link');
            cssLink.rel = 'stylesheet';
            cssLink.href = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/codemirror.min.css';
            document.head.appendChild(cssLink);

            const themeLink = document.createElement('link');
            themeLink.rel = 'stylesheet';
            themeLink.href = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/theme/monokai.min.css';
            document.head.appendChild(themeLink);

            // Load JS
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/codemirror.min.js';
            script.onload = () => {
                // Load JavaScript mode
                const modeScript = document.createElement('script');
                modeScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/javascript/javascript.min.js';
                modeScript.onload = () => {
                    console.log('[CodeMirror] Loaded successfully');
                    resolve();
                };
                document.head.appendChild(modeScript);
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    getValue() {
        return this.instance ? this.instance.getValue() : '';
    }

    setValue(content) {
        if (this.instance) {
            this.instance.setValue(content);
        }
    }

    setLanguage(language) {
        if (this.instance) {
            this.instance.setOption('mode', language);
        }
    }

    dispose() {
        if (this.instance) {
            this.instance.toTextArea();
            this.instance = null;
        }
    }

    focus() {
        if (this.instance) {
            this.instance.focus();
        }
    }

    onContentChange(callback) {
        this.changeCallback = callback;
    }
}

// ========================
// ACE Editor Module
// ========================
class AceEditorModule extends EditorModule {
    constructor() {
        super('ace');
        this.changeCallback = null;
    }

    async initialize(container, content = '', options = {}) {
        this.container = container;
        
        // Load ACE if not already loaded
        if (typeof ace === 'undefined') {
            await this.loadAce();
        }

        // Create editor div
        const editorDiv = document.createElement('div');
        editorDiv.style.height = '100%';
        editorDiv.style.width = '100%';
        container.appendChild(editorDiv);

        // Create editor
        this.instance = ace.edit(editorDiv);
        this.instance.setTheme(options.theme || 'ace/theme/monokai');
        this.instance.session.setMode(options.language || 'ace/mode/javascript');
        this.instance.setValue(content, -1);
        this.instance.setOptions({
            fontSize: options.fontSize || '14px',
            enableBasicAutocompletion: true,
            enableLiveAutocompletion: true,
            enableSnippets: true,
            showPrintMargin: false,
            highlightActiveLine: true,
            ...options.aceOptions
        });

        // Setup change detection
        this.instance.on('change', () => {
            if (this.changeCallback) {
                this.changeCallback(this.getValue());
            }
        });

        console.log('[ACE] Editor initialized');
        return this.instance;
    }

    async loadAce() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/ace/1.32.0/ace.min.js';
            script.onload = () => {
                console.log('[ACE] Loaded successfully');
                resolve();
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    getValue() {
        return this.instance ? this.instance.getValue() : '';
    }

    setValue(content) {
        if (this.instance) {
            this.instance.setValue(content, -1);
        }
    }

    setLanguage(language) {
        if (this.instance) {
            this.instance.session.setMode(`ace/mode/${language}`);
        }
    }

    dispose() {
        if (this.instance) {
            this.instance.destroy();
            this.instance = null;
        }
    }

    focus() {
        if (this.instance) {
            this.instance.focus();
        }
    }

    onContentChange(callback) {
        this.changeCallback = callback;
    }
}

// ========================
// Simple Textarea Module (Fallback)
// ========================
class TextareaEditorModule extends EditorModule {
    constructor() {
        super('textarea');
        this.changeCallback = null;
    }

    async initialize(container, content = '', options = {}) {
        this.container = container;
        
        // Create textarea
        this.instance = document.createElement('textarea');
        this.instance.value = content;
        this.instance.style.width = '100%';
        this.instance.style.height = '100%';
        this.instance.style.border = 'none';
        this.instance.style.outline = 'none';
        this.instance.style.resize = 'none';
        this.instance.style.fontFamily = options.fontFamily || 'Consolas, Monaco, monospace';
        this.instance.style.fontSize = (options.fontSize || 14) + 'px';
        this.instance.style.padding = '10px';
        this.instance.style.background = options.background || '#1e1e1e';
        this.instance.style.color = options.color || '#d4d4d4';
        
        container.appendChild(this.instance);

        // Setup change detection
        this.instance.addEventListener('input', () => {
            if (this.changeCallback) {
                this.changeCallback(this.getValue());
            }
        });

        console.log('[Textarea] Editor initialized');
        return this.instance;
    }

    getValue() {
        return this.instance ? this.instance.value : '';
    }

    setValue(content) {
        if (this.instance) {
            this.instance.value = content;
        }
    }

    setLanguage(language) {
        console.log(`[Textarea] Language set to: ${language} (no syntax highlighting)`);
    }

    dispose() {
        if (this.instance && this.container) {
            this.container.removeChild(this.instance);
            this.instance = null;
        }
    }

    focus() {
        if (this.instance) {
            this.instance.focus();
        }
    }

    onContentChange(callback) {
        this.changeCallback = callback;
    }
}

// ========================
// Editor Manager - Quill-Only Controller
// ========================
class EditorManager {
    constructor() {
        this.editors = {
            quill: new QuillEditorModule(),
            textarea: new TextareaEditorModule()  // Fallback only
        };
        this.currentEditor = null;
        this.currentEditorName = 'quill';  // Default to Quill
        this.container = null;
        this.currentContent = '';
        this.currentLanguage = 'javascript';
        this.currentOptions = {};
    }

    async switchEditor(editorName, container, content, language, options = {}) {
        console.log(`[EditorManager] Switching to: ${editorName}`);

        // Dispose current editor
        if (this.currentEditor) {
            this.currentContent = this.currentEditor.getValue();
            this.currentEditor.dispose();
        }

        // Clear container
        if (container) {
            container.innerHTML = '';
            this.container = container;
        }

        // Initialize new editor
        const editor = this.editors[editorName];
        if (!editor) {
            throw new Error(`Editor not found: ${editorName}`);
        }

        await editor.initialize(
            this.container,
            content || this.currentContent,
            { language: language || this.currentLanguage, ...options }
        );

        this.currentEditor = editor;
        this.currentEditorName = editorName;
        this.currentLanguage = language || this.currentLanguage;
        this.currentOptions = options;

        console.log(`[EditorManager] Switched to: ${editorName}`);
        return editor;
    }

    getCurrentEditor() {
        return this.currentEditor;
    }

    getCurrentEditorName() {
        return this.currentEditorName;
    }

    getAvailableEditors() {
        return Object.keys(this.editors);
    }

    getValue() {
        return this.currentEditor ? this.currentEditor.getValue() : '';
    }

    setValue(content) {
        if (this.currentEditor) {
            this.currentEditor.setValue(content);
        }
    }

    setLanguage(language) {
        this.currentLanguage = language;
        if (this.currentEditor) {
            this.currentEditor.setLanguage(language);
        }
    }

    onContentChange(callback) {
        if (this.currentEditor) {
            this.currentEditor.onContentChange(callback);
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        EditorManager,
        QuillEditorModule,
        TextareaEditorModule
    };
}

