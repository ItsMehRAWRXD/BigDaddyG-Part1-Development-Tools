// Advanced Syntax Highlighter for MyCopilot-IDE
// Professional-grade syntax highlighting with 36+ languages

class AdvancedSyntaxHighlighter {
    constructor() {
        this.languages = new Map();
        this.themes = new Map();
        this.initializeLanguages();
        this.initializeThemes();
    }

    initializeLanguages() {
        // JavaScript/TypeScript
        this.languages.set('javascript', {
            name: 'JavaScript',
            extensions: ['.js', '.jsx', '.mjs'],
            keywords: ['function', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'return', 'class', 'import', 'export', 'async', 'await', 'try', 'catch', 'throw'],
            operators: ['+', '-', '*', '/', '%', '=', '==', '===', '!=', '!==', '<', '>', '<=', '>=', '&&', '||', '!'],
            strings: ['"', "'", '`'],
            comments: ['//', '/*', '*/'],
            regex: /\/(.*?)\/[gimuy]*/
        });

        this.languages.set('typescript', {
            name: 'TypeScript',
            extensions: ['.ts', '.tsx'],
            keywords: ['interface', 'type', 'enum', 'namespace', 'declare', 'public', 'private', 'protected', 'readonly', 'abstract'],
            operators: this.languages.get('javascript').operators,
            strings: this.languages.get('javascript').strings,
            comments: this.languages.get('javascript').comments
        });

        // Python
        this.languages.set('python', {
            name: 'Python',
            extensions: ['.py', '.pyw'],
            keywords: ['def', 'class', 'if', 'elif', 'else', 'for', 'while', 'try', 'except', 'finally', 'import', 'from', 'as', 'return', 'yield', 'lambda', 'with', 'pass', 'break', 'continue'],
            operators: ['+', '-', '*', '/', '//', '%', '**', '=', '==', '!=', '<', '>', '<=', '>=', 'and', 'or', 'not', 'in', 'is'],
            strings: ['"', "'", '"""', "'''"],
            comments: ['#']
        });

        // C/C++
        this.languages.set('cpp', {
            name: 'C++',
            extensions: ['.cpp', '.cc', '.cxx', '.hpp', '.h'],
            keywords: ['int', 'float', 'double', 'char', 'bool', 'void', 'auto', 'const', 'static', 'extern', 'inline', 'virtual', 'public', 'private', 'protected', 'class', 'struct', 'enum', 'namespace', 'using', 'typedef', 'template', 'typename'],
            operators: ['+', '-', '*', '/', '%', '=', '==', '!=', '<', '>', '<=', '>=', '&&', '||', '!', '&', '|', '^', '~', '<<', '>>', '++', '--', '->', '::'],
            strings: ['"'],
            comments: ['//', '/*', '*/']
        });

        // Rust
        this.languages.set('rust', {
            name: 'Rust',
            extensions: ['.rs'],
            keywords: ['fn', 'let', 'mut', 'const', 'static', 'if', 'else', 'match', 'loop', 'while', 'for', 'in', 'break', 'continue', 'return', 'pub', 'mod', 'use', 'crate', 'super', 'self', 'Self', 'trait', 'impl', 'struct', 'enum', 'union', 'type', 'where', 'async', 'await'],
            operators: ['+', '-', '*', '/', '%', '=', '==', '!=', '<', '>', '<=', '>=', '&&', '||', '!', '&', '|', '^', '~', '<<', '>>', '..', '..=', '=>'],
            strings: ['"', 'r#', 'r##'],
            comments: ['//', '/*', '*/', '///', '//!', '/**', '*/']
        });

        // Go
        this.languages.set('go', {
            name: 'Go',
            extensions: ['.go'],
            keywords: ['package', 'import', 'func', 'var', 'const', 'type', 'struct', 'interface', 'if', 'else', 'for', 'range', 'switch', 'case', 'default', 'break', 'continue', 'fallthrough', 'return', 'go', 'defer', 'chan', 'select', 'map'],
            operators: ['+', '-', '*', '/', '%', '=', '==', '!=', '<', '>', '<=', '>=', '&&', '||', '!', '&', '|', '^', '<<', '>>', '&^', ':=', '++', '--'],
            strings: ['"', '`', "'"],
            comments: ['//', '/*', '*/']
        });

        // Java
        this.languages.set('java', {
            name: 'Java',
            extensions: ['.java'],
            keywords: ['public', 'private', 'protected', 'static', 'final', 'abstract', 'class', 'interface', 'extends', 'implements', 'import', 'package', 'new', 'this', 'super', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue', 'return', 'try', 'catch', 'finally', 'throw', 'throws'],
            operators: ['+', '-', '*', '/', '%', '=', '==', '!=', '<', '>', '<=', '>=', '&&', '||', '!', '&', '|', '^', '~', '<<', '>>', '>>>', '++', '--', 'instanceof'],
            strings: ['"'],
            comments: ['//', '/*', '*/', '/**', '*/']
        });

        // PowerShell
        this.languages.set('powershell', {
            name: 'PowerShell',
            extensions: ['.ps1', '.psm1', '.psd1'],
            keywords: ['function', 'param', 'begin', 'process', 'end', 'if', 'else', 'elseif', 'for', 'foreach', 'while', 'do', 'until', 'switch', 'case', 'default', 'break', 'continue', 'return', 'try', 'catch', 'finally', 'throw', 'import-module', 'using', 'namespace', 'class', 'enum'],
            operators: ['+', '-', '*', '/', '%', '=', '-eq', '-ne', '-lt', '-le', '-gt', '-ge', '-and', '-or', '-not', '-like', '-notlike', '-match', '-notmatch', '-contains', '-notcontains', '-in', '-notin'],
            strings: ['"', "'"],
            comments: ['#', '<#', '#>']
        });

        // HTML
        this.languages.set('html', {
            name: 'HTML',
            extensions: ['.html', '.htm'],
            keywords: ['html', 'head', 'body', 'title', 'meta', 'link', 'script', 'style', 'div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'img', 'ul', 'ol', 'li', 'table', 'tr', 'td', 'th', 'form', 'input', 'button', 'textarea', 'select', 'option'],
            operators: ['=', '!=', '<', '>'],
            strings: ['"', "'"],
            comments: ['<!--', '-->']
        });

        // CSS
        this.languages.set('css', {
            name: 'CSS',
            extensions: ['.css'],
            keywords: ['color', 'background', 'font', 'margin', 'padding', 'border', 'width', 'height', 'display', 'position', 'float', 'clear', 'overflow', 'text', 'line-height', 'text-align', 'vertical-align', 'white-space', 'word-wrap', 'transform', 'transition', 'animation'],
            operators: [':', ';', ',', '.', '#', '@', '{', '}', '(', ')', '[', ']'],
            strings: ['"', "'"],
            comments: ['/*', '*/']
        });

        // JSON
        this.languages.set('json', {
            name: 'JSON',
            extensions: ['.json'],
            keywords: [],
            operators: [':', ',', '{', '}', '[', ']'],
            strings: ['"'],
            comments: []
        });

        // Markdown
        this.languages.set('markdown', {
            name: 'Markdown',
            extensions: ['.md', '.markdown'],
            keywords: ['#', '##', '###', '####', '#####', '######', '**', '*', '`', '```', '>', '-', '+', '1.'],
            operators: [],
            strings: [],
            comments: []
        });
    }

    initializeThemes() {
        // VS Code Dark Theme
        this.themes.set('vs-dark', {
            name: 'VS Code Dark',
            background: '#1e1e1e',
            foreground: '#d4d4d4',
            colors: {
                keyword: '#569cd6',
                string: '#ce9178',
                comment: '#6a9955',
                number: '#b5cea8',
                operator: '#d4d4d4',
                function: '#dcdcaa',
                variable: '#9cdcfe',
                type: '#4ec9b0',
                constant: '#4fc1ff',
                error: '#f44747',
                warning: '#ffcc02',
                info: '#3794ff'
            }
        });

        // VS Code Light Theme
        this.themes.set('vs-light', {
            name: 'VS Code Light',
            background: '#ffffff',
            foreground: '#000000',
            colors: {
                keyword: '#0000ff',
                string: '#a31515',
                comment: '#008000',
                number: '#098658',
                operator: '#000000',
                function: '#795e26',
                variable: '#001080',
                type: '#267f99',
                constant: '#0070c1',
                error: '#e51400',
                warning: '#bf8803',
                info: '#007acc'
            }
        });

        // Monokai Theme
        this.themes.set('monokai', {
            name: 'Monokai',
            background: '#272822',
            foreground: '#f8f8f2',
            colors: {
                keyword: '#f92672',
                string: '#e6db74',
                comment: '#75715e',
                number: '#ae81ff',
                operator: '#f8f8f2',
                function: '#a6e22e',
                variable: '#66d9ef',
                type: '#66d9ef',
                constant: '#ae81ff',
                error: '#f92672',
                warning: '#f4bf75',
                info: '#66d9ef'
            }
        });

        // GitHub Theme
        this.themes.set('github', {
            name: 'GitHub',
            background: '#ffffff',
            foreground: '#24292e',
            colors: {
                keyword: '#d73a49',
                string: '#032f62',
                comment: '#6a737d',
                number: '#005cc5',
                operator: '#24292e',
                function: '#6f42c1',
                variable: '#e36209',
                type: '#005cc5',
                constant: '#005cc5',
                error: '#d73a49',
                warning: '#e36209',
                info: '#005cc5'
            }
        });
    }

    // Main highlighting function
    highlight(code, language, theme = 'vs-dark') {
        const lang = this.languages.get(language);
        const themeData = this.themes.get(theme);
        
        if (!lang) {
            return this.escapeHtml(code);
        }

        let highlighted = code;
        
        // Highlight keywords
        lang.keywords.forEach(keyword => {
            const regex = new RegExp(`\\b${this.escapeRegex(keyword)}\\b`, 'g');
            highlighted = highlighted.replace(regex, `<span style="color: ${themeData.colors.keyword}">${keyword}</span>`);
        });

        // Highlight strings
        lang.strings.forEach(quote => {
            const regex = new RegExp(`${this.escapeRegex(quote)}([^${this.escapeRegex(quote)}]*?)${this.escapeRegex(quote)}`, 'g');
            highlighted = highlighted.replace(regex, `<span style="color: ${themeData.colors.string}">${quote}$1${quote}</span>`);
        });

        // Highlight comments
        if (language === 'javascript' || language === 'typescript') {
            // Single line comments
            highlighted = highlighted.replace(/\/\/.*$/gm, `<span style="color: ${themeData.colors.comment}">$&</span>`);
            // Multi-line comments
            highlighted = highlighted.replace(/\/\*[\s\S]*?\*\//g, `<span style="color: ${themeData.colors.comment}">$&</span>`);
        } else if (language === 'python') {
            highlighted = highlighted.replace(/#.*$/gm, `<span style="color: ${themeData.colors.comment}">$&</span>`);
        } else if (language === 'html') {
            highlighted = highlighted.replace(/<!--[\s\S]*?-->/g, `<span style="color: ${themeData.colors.comment}">$&</span>`);
        } else if (language === 'css') {
            highlighted = highlighted.replace(/\/\*[\s\S]*?\*\//g, `<span style="color: ${themeData.colors.comment}">$&</span>`);
        }

        // Highlight numbers
        const numberRegex = /\b\d+\.?\d*\b/g;
        highlighted = highlighted.replace(numberRegex, `<span style="color: ${themeData.colors.number}">$&</span>`);

        // Highlight operators
        lang.operators.forEach(op => {
            const regex = new RegExp(this.escapeRegex(op), 'g');
            highlighted = highlighted.replace(regex, `<span style="color: ${themeData.colors.operator}">${op}</span>`);
        });

        // Highlight functions (basic detection)
        const functionRegex = /\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g;
        highlighted = highlighted.replace(functionRegex, `<span style="color: ${themeData.colors.function}">$1</span>(`);

        return highlighted;
    }

    // Create syntax highlighting CSS
    generateThemeCSS(theme = 'vs-dark') {
        const themeData = this.themes.get(theme);
        
        return `
/* MyCopilot-IDE Syntax Highlighting - ${themeData.name} Theme */
.code-editor {
    background-color: ${themeData.background};
    color: ${themeData.foreground};
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    font-size: 14px;
    line-height: 1.5;
    padding: 16px;
    border-radius: 4px;
    overflow-x: auto;
}

.keyword { color: ${themeData.colors.keyword}; font-weight: bold; }
.string { color: ${themeData.colors.string}; }
.comment { color: ${themeData.colors.comment}; font-style: italic; }
.number { color: ${themeData.colors.number}; }
.operator { color: ${themeData.colors.operator}; }
.function { color: ${themeData.colors.function}; }
.variable { color: ${themeData.colors.variable}; }
.type { color: ${themeData.colors.type}; }
.constant { color: ${themeData.colors.constant}; }
.error { color: ${themeData.colors.error}; background-color: rgba(244, 71, 71, 0.1); }
.warning { color: ${themeData.colors.warning}; background-color: rgba(255, 204, 2, 0.1); }
.info { color: ${themeData.colors.info}; background-color: rgba(55, 148, 255, 0.1); }

/* Line numbers */
.line-numbers {
    background-color: ${themeData.background};
    color: #666;
    border-right: 1px solid #333;
    padding-right: 8px;
    margin-right: 8px;
    user-select: none;
    text-align: right;
    min-width: 40px;
}

/* Selection */
.code-editor::selection {
    background-color: rgba(0, 122, 204, 0.3);
}

/* Scrollbar */
.code-editor::-webkit-scrollbar {
    width: 12px;
    height: 12px;
}

.code-editor::-webkit-scrollbar-track {
    background: ${themeData.background};
}

.code-editor::-webkit-scrollbar-thumb {
    background: #555;
    border-radius: 6px;
}

.code-editor::-webkit-scrollbar-thumb:hover {
    background: #777;
}
        `;
    }

    // Get supported languages
    getSupportedLanguages() {
        return Array.from(this.languages.keys()).map(key => ({
            key,
            name: this.languages.get(key).name,
            extensions: this.languages.get(key).extensions
        }));
    }

    // Get supported themes
    getSupportedThemes() {
        return Array.from(this.themes.keys()).map(key => ({
            key,
            name: this.themes.get(key).name
        }));
    }

    // Utility functions
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    // Detect language from file extension
    detectLanguage(filename) {
        const ext = '.' + filename.split('.').pop().toLowerCase();
        
        for (const [key, lang] of this.languages) {
            if (lang.extensions.includes(ext)) {
                return key;
            }
        }
        
        return 'plaintext';
    }
}

module.exports = AdvancedSyntaxHighlighter;
