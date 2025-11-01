// IntelliSense System for MyCopilot-IDE
// VS Code-level autocomplete, hover, and language features

class IntelliSenseSystem {
    constructor() {
        this.languageServices = new Map();
        this.completionProviders = new Map();
        this.hoverProviders = new Map();
        this.signatureProviders = new Map();
        this.definitionProviders = new Map();
        this.referenceProviders = new Map();
        this.documentSymbolProviders = new Map();
        this.workspaceSymbolProviders = new Map();
        this.diagnosticProviders = new Map();
        this.formatProviders = new Map();
        
        this.completionCache = new Map();
        this.symbolCache = new Map();
        this.diagnosticCache = new Map();
        
        this.isEnabled = true;
        this.autoCompleteDelay = 300;
        this.maxSuggestions = 50;
        this.triggerCharacters = new Set(['.', ' ', '(', '[', '{', '=', '+', '-', '*', '/', '&', '|', '<', '>', '!', '?', ':']);
        
        this.setupEventListeners();
        this.initializeLanguageServices();
    }

    setupEventListeners() {
        // Listen for editor events
        document.addEventListener('editor-content-changed', (event) => {
            this.handleContentChange(event.detail.editor);
        });

        document.addEventListener('editor-cursor-changed', (event) => {
            this.handleCursorChange(event.detail.editor);
        });

        document.addEventListener('editor-selection-changed', (event) => {
            this.handleSelectionChange(event.detail.editor);
        });

        // Listen for file open events
        document.addEventListener('file-opened', (event) => {
            this.initializeFileLanguageService(event.detail.file);
        });

        document.addEventListener('file-closed', (event) => {
            this.cleanupFileLanguageService(event.detail.file);
        });

        // Listen for workspace changes
        document.addEventListener('workspace-changed', (event) => {
            this.refreshWorkspaceSymbols(event.detail.workspacePath);
        });
    }

    initializeLanguageServices() {
        // JavaScript/TypeScript Language Service
        this.registerLanguageService('javascript', {
            completionProvider: this.createJavaScriptCompletionProvider(),
            hoverProvider: this.createJavaScriptHoverProvider(),
            signatureProvider: this.createJavaScriptSignatureProvider(),
            definitionProvider: this.createJavaScriptDefinitionProvider(),
            referenceProvider: this.createJavaScriptReferenceProvider(),
            documentSymbolProvider: this.createJavaScriptDocumentSymbolProvider(),
            diagnosticProvider: this.createJavaScriptDiagnosticProvider(),
            formatProvider: this.createJavaScriptFormatProvider()
        });

        // Python Language Service
        this.registerLanguageService('python', {
            completionProvider: this.createPythonCompletionProvider(),
            hoverProvider: this.createPythonHoverProvider(),
            signatureProvider: this.createPythonSignatureProvider(),
            definitionProvider: this.createPythonDefinitionProvider(),
            referenceProvider: this.createPythonReferenceProvider(),
            documentSymbolProvider: this.createPythonDocumentSymbolProvider(),
            diagnosticProvider: this.createPythonDiagnosticProvider(),
            formatProvider: this.createPythonFormatProvider()
        });

        // HTML Language Service
        this.registerLanguageService('html', {
            completionProvider: this.createHTMLCompletionProvider(),
            hoverProvider: this.createHTMLHoverProvider(),
            signatureProvider: null,
            definitionProvider: null,
            referenceProvider: null,
            documentSymbolProvider: this.createHTMLDocumentSymbolProvider(),
            diagnosticProvider: this.createHTMLDiagnosticProvider(),
            formatProvider: this.createHTMLFormatProvider()
        });

        // CSS Language Service
        this.registerLanguageService('css', {
            completionProvider: this.createCSSCompletionProvider(),
            hoverProvider: this.createCSSHoverProvider(),
            signatureProvider: null,
            definitionProvider: null,
            referenceProvider: null,
            documentSymbolProvider: this.createCSSDocumentSymbolProvider(),
            diagnosticProvider: this.createCSSDiagnosticProvider(),
            formatProvider: this.createCSSFormatProvider()
        });

        // JSON Language Service
        this.registerLanguageService('json', {
            completionProvider: this.createJSONCompletionProvider(),
            hoverProvider: this.createJSONHoverProvider(),
            signatureProvider: null,
            definitionProvider: null,
            referenceProvider: null,
            documentSymbolProvider: this.createJSONDocumentSymbolProvider(),
            diagnosticProvider: this.createJSONDiagnosticProvider(),
            formatProvider: this.createJSONFormatProvider()
        });
    }

    registerLanguageService(language, services) {
        this.languageServices.set(language, services);
        
        // Register individual providers
        if (services.completionProvider) {
            this.completionProviders.set(language, services.completionProvider);
        }
        if (services.hoverProvider) {
            this.hoverProviders.set(language, services.hoverProvider);
        }
        if (services.signatureProvider) {
            this.signatureProviders.set(language, services.signatureProvider);
        }
        if (services.definitionProvider) {
            this.definitionProviders.set(language, services.definitionProvider);
        }
        if (services.referenceProvider) {
            this.referenceProviders.set(language, services.referenceProvider);
        }
        if (services.documentSymbolProvider) {
            this.documentSymbolProviders.set(language, services.documentSymbolProvider);
        }
        if (services.workspaceSymbolProvider) {
            this.workspaceSymbolProviders.set(language, services.workspaceSymbolProvider);
        }
        if (services.diagnosticProvider) {
            this.diagnosticProviders.set(language, services.diagnosticProvider);
        }
        if (services.formatProvider) {
            this.formatProviders.set(language, services.formatProvider);
        }
    }

    // JavaScript Language Service Providers
    createJavaScriptCompletionProvider() {
        return {
            triggerCharacters: ['.', ' ', '(', '[', '{'],
            provideCompletionItems: async (document, position, context) => {
                const completions = [];
                const line = document.getLineAt(position.row);
                const beforeCursor = line.substring(0, position.column);
                
                // Global JavaScript objects
                const globalObjects = [
                    'Array', 'Object', 'String', 'Number', 'Boolean', 'Date', 'Math', 'JSON',
                    'console', 'window', 'document', 'navigator', 'location', 'history',
                    'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval',
                    'parseInt', 'parseFloat', 'isNaN', 'isFinite', 'encodeURI', 'decodeURI',
                    'encodeURIComponent', 'decodeURIComponent', 'eval', 'Function'
                ];

                // JavaScript keywords
                const keywords = [
                    'function', 'var', 'let', 'const', 'if', 'else', 'for', 'while', 'do', 'switch',
                    'case', 'default', 'break', 'continue', 'return', 'try', 'catch', 'finally',
                    'throw', 'new', 'this', 'typeof', 'instanceof', 'delete', 'void', 'in', 'of',
                    'async', 'await', 'class', 'extends', 'super', 'static', 'import', 'export',
                    'from', 'as', 'default', 'public', 'private', 'protected', 'interface', 'type',
                    'namespace', 'declare', 'module', 'require', 'exports', 'module.exports'
                ];

                // Array methods
                const arrayMethods = [
                    'push', 'pop', 'shift', 'unshift', 'slice', 'splice', 'concat', 'join',
                    'reverse', 'sort', 'filter', 'map', 'reduce', 'forEach', 'find', 'findIndex',
                    'some', 'every', 'includes', 'indexOf', 'lastIndexOf'
                ];

                // String methods
                const stringMethods = [
                    'charAt', 'charCodeAt', 'concat', 'indexOf', 'lastIndexOf', 'localeCompare',
                    'match', 'replace', 'search', 'slice', 'split', 'substring', 'substr',
                    'toLowerCase', 'toUpperCase', 'trim', 'trimStart', 'trimEnd', 'valueOf'
                ];

                // Check for array completion
                if (beforeCursor.includes('[') || beforeCursor.includes('.push') || beforeCursor.includes('.pop')) {
                    arrayMethods.forEach(method => {
                        completions.push({
                            label: method,
                            kind: 'method',
                            detail: 'Array method',
                            insertText: method + '()',
                            documentation: this.getArrayMethodDocumentation(method)
                        });
                    });
                }

                // Check for string completion
                if (beforeCursor.includes('"') || beforeCursor.includes("'") || beforeCursor.includes('.charAt')) {
                    stringMethods.forEach(method => {
                        completions.push({
                            label: method,
                            kind: 'method',
                            detail: 'String method',
                            insertText: method + '()',
                            documentation: this.getStringMethodDocumentation(method)
                        });
                    });
                }

                // Global objects completion
                globalObjects.forEach(obj => {
                    if (obj.toLowerCase().includes(beforeCursor.toLowerCase())) {
                        completions.push({
                            label: obj,
                            kind: 'class',
                            detail: 'Global object',
                            insertText: obj,
                            documentation: this.getGlobalObjectDocumentation(obj)
                        });
                    }
                });

                // Keywords completion
                keywords.forEach(keyword => {
                    if (keyword.toLowerCase().includes(beforeCursor.toLowerCase())) {
                        completions.push({
                            label: keyword,
                            kind: 'keyword',
                            detail: 'JavaScript keyword',
                            insertText: keyword,
                            documentation: this.getKeywordDocumentation(keyword)
                        });
                    }
                });

                return completions.slice(0, this.maxSuggestions);
            }
        };
    }

    createJavaScriptHoverProvider() {
        return {
            provideHover: async (document, position) => {
                const word = this.getWordAtPosition(document, position);
                if (!word) return null;

                // Check for global objects
                const globalObjectDoc = this.getGlobalObjectDocumentation(word);
                if (globalObjectDoc) {
                    return {
                        contents: globalObjectDoc,
                        range: this.getWordRangeAtPosition(document, position)
                    };
                }

                // Check for methods
                const methodDoc = this.getMethodDocumentation(word);
                if (methodDoc) {
                    return {
                        contents: methodDoc,
                        range: this.getWordRangeAtPosition(document, position)
                    };
                }

                return null;
            }
        };
    }

    createJavaScriptSignatureProvider() {
        return {
            triggerCharacters: ['(', ','],
            provideSignatureHelp: async (document, position) => {
                const line = document.getLineAt(position.row);
                const beforeCursor = line.substring(0, position.column);
                
                // Find function call
                const functionMatch = beforeCursor.match(/(\w+)\s*\(/);
                if (functionMatch) {
                    const functionName = functionMatch[1];
                    const signature = this.getFunctionSignature(functionName);
                    
                    if (signature) {
                        return {
                            signatures: [signature],
                            activeSignature: 0,
                            activeParameter: this.getActiveParameter(beforeCursor)
                        };
                    }
                }

                return null;
            }
        };
    }

    createJavaScriptDefinitionProvider() {
        return {
            provideDefinition: async (document, position) => {
                const word = this.getWordAtPosition(document, position);
                if (!word) return null;

                // Search for definition in current document
                const definition = this.findDefinitionInDocument(document, word);
                if (definition) {
                    return [definition];
                }

                // Search for definition in workspace
                const workspaceDefinition = await this.findDefinitionInWorkspace(word);
                if (workspaceDefinition) {
                    return [workspaceDefinition];
                }

                return null;
            }
        };
    }

    createJavaScriptReferenceProvider() {
        return {
            provideReferences: async (document, position) => {
                const word = this.getWordAtPosition(document, position);
                if (!word) return [];

                const references = [];
                
                // Find references in current document
                const docReferences = this.findReferencesInDocument(document, word);
                references.push(...docReferences);

                // Find references in workspace
                const workspaceReferences = await this.findReferencesInWorkspace(word);
                references.push(...workspaceReferences);

                return references;
            }
        };
    }

    createJavaScriptDocumentSymbolProvider() {
        return {
            provideDocumentSymbols: async (document) => {
                const symbols = [];
                const lines = document.getAllLines();
                
                lines.forEach((line, lineNumber) => {
                    // Function declarations
                    const functionMatch = line.match(/function\s+(\w+)\s*\(/);
                    if (functionMatch) {
                        symbols.push({
                            name: functionMatch[1],
                            kind: 'function',
                            location: {
                                uri: document.uri,
                                range: {
                                    start: { line: lineNumber, character: 0 },
                                    end: { line: lineNumber, character: line.length }
                                }
                            }
                        });
                    }

                    // Class declarations
                    const classMatch = line.match(/class\s+(\w+)/);
                    if (classMatch) {
                        symbols.push({
                            name: classMatch[1],
                            kind: 'class',
                            location: {
                                uri: document.uri,
                                range: {
                                    start: { line: lineNumber, character: 0 },
                                    end: { line: lineNumber, character: line.length }
                                }
                            }
                        });
                    }

                    // Variable declarations
                    const varMatch = line.match(/(?:var|let|const)\s+(\w+)/);
                    if (varMatch) {
                        symbols.push({
                            name: varMatch[1],
                            kind: 'variable',
                            location: {
                                uri: document.uri,
                                range: {
                                    start: { line: lineNumber, character: 0 },
                                    end: { line: lineNumber, character: line.length }
                                }
                            }
                        });
                    }
                });

                return symbols;
            }
        };
    }

    createJavaScriptDiagnosticProvider() {
        return {
            provideDiagnostics: async (document) => {
                const diagnostics = [];
                const lines = document.getAllLines();
                
                lines.forEach((line, lineNumber) => {
                    // Check for common syntax errors
                    if (line.includes('undefined') && line.includes('is not a function')) {
                        diagnostics.push({
                            severity: 'error',
                            message: 'Function not defined',
                            range: {
                                start: { line: lineNumber, character: 0 },
                                end: { line: lineNumber, character: line.length }
                            }
                        });
                    }

                    // Check for missing semicolons (optional warning)
                    if (line.trim() && !line.trim().endsWith(';') && !line.trim().endsWith('{') && !line.trim().endsWith('}')) {
                        diagnostics.push({
                            severity: 'warning',
                            message: 'Missing semicolon',
                            range: {
                                start: { line: lineNumber, character: line.length - 1 },
                                end: { line: lineNumber, character: line.length }
                            }
                        });
                    }
                });

                return diagnostics;
            }
        };
    }

    createJavaScriptFormatProvider() {
        return {
            provideDocumentFormattingEdits: async (document) => {
                const edits = [];
                const lines = document.getAllLines();
                
                lines.forEach((line, lineNumber) => {
                    // Basic formatting - add proper indentation
                    const trimmedLine = line.trim();
                    if (trimmedLine) {
                        const indentation = this.calculateIndentation(lines, lineNumber);
                        const formattedLine = ' '.repeat(indentation * 4) + trimmedLine;
                        
                        if (formattedLine !== line) {
                            edits.push({
                                range: {
                                    start: { line: lineNumber, character: 0 },
                                    end: { line: lineNumber, character: line.length }
                                },
                                newText: formattedLine
                            });
                        }
                    }
                });

                return edits;
            }
        };
    }

    // Python Language Service Providers (simplified)
    createPythonCompletionProvider() {
        return {
            triggerCharacters: ['.', ' ', '(', '[', '{'],
            provideCompletionItems: async (document, position, context) => {
                const completions = [];
                
                // Python built-ins
                const builtins = [
                    'print', 'len', 'str', 'int', 'float', 'bool', 'list', 'dict', 'tuple', 'set',
                    'range', 'enumerate', 'zip', 'map', 'filter', 'reduce', 'sorted', 'reversed',
                    'min', 'max', 'sum', 'abs', 'round', 'pow', 'divmod', 'bin', 'hex', 'oct',
                    'chr', 'ord', 'open', 'input', 'type', 'isinstance', 'issubclass', 'hasattr',
                    'getattr', 'setattr', 'delattr', 'dir', 'vars', 'locals', 'globals'
                ];

                builtins.forEach(builtin => {
                    completions.push({
                        label: builtin,
                        kind: 'function',
                        detail: 'Built-in function',
                        insertText: builtin + '()',
                        documentation: this.getPythonBuiltinDocumentation(builtin)
                    });
                });

                return completions.slice(0, this.maxSuggestions);
            }
        };
    }

    createPythonHoverProvider() {
        return {
            provideHover: async (document, position) => {
                const word = this.getWordAtPosition(document, position);
                if (!word) return null;

                const doc = this.getPythonBuiltinDocumentation(word);
                if (doc) {
                    return {
                        contents: doc,
                        range: this.getWordRangeAtPosition(document, position)
                    };
                }

                return null;
            }
        };
    }

    createPythonSignatureProvider() {
        return {
            triggerCharacters: ['(', ','],
            provideSignatureHelp: async (document, position) => {
                // Simplified signature help for Python
                return null;
            }
        };
    }

    createPythonDefinitionProvider() {
        return {
            provideDefinition: async (document, position) => {
                return null;
            }
        };
    }

    createPythonReferenceProvider() {
        return {
            provideReferences: async (document, position) => {
                return [];
            }
        };
    }

    createPythonDocumentSymbolProvider() {
        return {
            provideDocumentSymbols: async (document) => {
                const symbols = [];
                const lines = document.getAllLines();
                
                lines.forEach((line, lineNumber) => {
                    // Function definitions
                    const functionMatch = line.match(/def\s+(\w+)\s*\(/);
                    if (functionMatch) {
                        symbols.push({
                            name: functionMatch[1],
                            kind: 'function',
                            location: {
                                uri: document.uri,
                                range: {
                                    start: { line: lineNumber, character: 0 },
                                    end: { line: lineNumber, character: line.length }
                                }
                            }
                        });
                    }

                    // Class definitions
                    const classMatch = line.match(/class\s+(\w+)/);
                    if (classMatch) {
                        symbols.push({
                            name: classMatch[1],
                            kind: 'class',
                            location: {
                                uri: document.uri,
                                range: {
                                    start: { line: lineNumber, character: 0 },
                                    end: { line: lineNumber, character: line.length }
                                }
                            }
                        });
                    }
                });

                return symbols;
            }
        };
    }

    createPythonDiagnosticProvider() {
        return {
            provideDiagnostics: async (document) => {
                return [];
            }
        };
    }

    createPythonFormatProvider() {
        return {
            provideDocumentFormattingEdits: async (document) => {
                return [];
            }
        };
    }

    // HTML Language Service Providers (simplified)
    createHTMLCompletionProvider() {
        return {
            triggerCharacters: ['<', ' ', '='],
            provideCompletionItems: async (document, position, context) => {
                const completions = [];
                
                // HTML tags
                const htmlTags = [
                    'div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
                    'a', 'img', 'ul', 'ol', 'li', 'table', 'tr', 'td', 'th',
                    'form', 'input', 'button', 'textarea', 'select', 'option',
                    'head', 'body', 'title', 'meta', 'link', 'script', 'style'
                ];

                htmlTags.forEach(tag => {
                    completions.push({
                        label: tag,
                        kind: 'tag',
                        detail: 'HTML tag',
                        insertText: tag,
                        documentation: this.getHTMLTagDocumentation(tag)
                    });
                });

                return completions.slice(0, this.maxSuggestions);
            }
        };
    }

    createHTMLHoverProvider() {
        return {
            provideHover: async (document, position) => {
                return null;
            }
        };
    }

    createHTMLDocumentSymbolProvider() {
        return {
            provideDocumentSymbols: async (document) => {
                return [];
            }
        };
    }

    createHTMLDiagnosticProvider() {
        return {
            provideDiagnostics: async (document) => {
                return [];
            }
        };
    }

    createHTMLFormatProvider() {
        return {
            provideDocumentFormattingEdits: async (document) => {
                return [];
            }
        };
    }

    // CSS Language Service Providers (simplified)
    createCSSCompletionProvider() {
        return {
            triggerCharacters: [' ', ':', ';'],
            provideCompletionItems: async (document, position, context) => {
                const completions = [];
                
                // CSS properties
                const cssProperties = [
                    'color', 'background', 'background-color', 'background-image', 'background-size',
                    'width', 'height', 'margin', 'padding', 'border', 'border-radius',
                    'display', 'position', 'top', 'right', 'bottom', 'left',
                    'font-family', 'font-size', 'font-weight', 'text-align', 'text-decoration',
                    'flex', 'grid', 'align-items', 'justify-content', 'flex-direction'
                ];

                cssProperties.forEach(property => {
                    completions.push({
                        label: property,
                        kind: 'property',
                        detail: 'CSS property',
                        insertText: property,
                        documentation: this.getCSSPropertyDocumentation(property)
                    });
                });

                return completions.slice(0, this.maxSuggestions);
            }
        };
    }

    createCSSHoverProvider() {
        return {
            provideHover: async (document, position) => {
                return null;
            }
        };
    }

    createCSSDocumentSymbolProvider() {
        return {
            provideDocumentSymbols: async (document) => {
                return [];
            }
        };
    }

    createCSSDiagnosticProvider() {
        return {
            provideDiagnostics: async (document) => {
                return [];
            }
        };
    }

    createCSSFormatProvider() {
        return {
            provideDocumentFormattingEdits: async (document) => {
                return [];
            }
        };
    }

    // JSON Language Service Providers (simplified)
    createJSONCompletionProvider() {
        return {
            triggerCharacters: ['"', ',', ':'],
            provideCompletionItems: async (document, position, context) => {
                return [];
            }
        };
    }

    createJSONHoverProvider() {
        return {
            provideHover: async (document, position) => {
                return null;
            }
        };
    }

    createJSONDocumentSymbolProvider() {
        return {
            provideDocumentSymbols: async (document) => {
                return [];
            }
        };
    }

    createJSONDiagnosticProvider() {
        return {
            provideDiagnostics: async (document) => {
                const diagnostics = [];
                try {
                    JSON.parse(document.getText());
                } catch (error) {
                    diagnostics.push({
                        severity: 'error',
                        message: error.message,
                        range: {
                            start: { line: 0, character: 0 },
                            end: { line: 0, character: 0 }
                        }
                    });
                }
                return diagnostics;
            }
        };
    }

    createJSONFormatProvider() {
        return {
            provideDocumentFormattingEdits: async (document) => {
                try {
                    const parsed = JSON.parse(document.getText());
                    const formatted = JSON.stringify(parsed, null, 2);
                    
                    return [{
                        range: {
                            start: { line: 0, character: 0 },
                            end: { line: document.getLineCount() - 1, character: 0 }
                        },
                        newText: formatted
                    }];
                } catch (error) {
                    return [];
                }
            }
        };
    }

    // Event Handlers
    handleContentChange(editor) {
        if (!this.isEnabled) return;

        // Clear completion cache for this file
        this.completionCache.delete(editor.filePath);
        
        // Schedule diagnostic update
        this.scheduleDiagnosticUpdate(editor);
    }

    handleCursorChange(editor) {
        if (!this.isEnabled) return;

        // Schedule completion update
        this.scheduleCompletionUpdate(editor);
    }

    handleSelectionChange(editor) {
        if (!this.isEnabled) return;
        
        // Handle selection-based features
    }

    async initializeFileLanguageService(file) {
        const language = this.detectLanguage(file.path);
        const languageService = this.languageServices.get(language);
        
        if (languageService && languageService.diagnosticProvider) {
            // Initial diagnostic check
            this.scheduleDiagnosticUpdate({ filePath: file.path, content: file.content });
        }
    }

    cleanupFileLanguageService(file) {
        // Clean up caches
        this.completionCache.delete(file.path);
        this.symbolCache.delete(file.path);
        this.diagnosticCache.delete(file.path);
    }

    async refreshWorkspaceSymbols(workspacePath) {
        // Clear workspace symbol cache
        this.symbolCache.clear();
        
        // Rebuild workspace symbols
        // This would typically involve scanning all files in the workspace
    }

    // Utility Methods
    detectLanguage(filePath) {
        const ext = filePath.split('.').pop().toLowerCase();
        
        const languageMap = {
            'js': 'javascript',
            'jsx': 'javascript',
            'ts': 'typescript',
            'tsx': 'typescript',
            'html': 'html',
            'css': 'css',
            'scss': 'css',
            'less': 'css',
            'json': 'json',
            'py': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'c': 'cpp',
            'cs': 'csharp',
            'php': 'php',
            'rb': 'ruby',
            'go': 'go',
            'rs': 'rust'
        };

        return languageMap[ext] || 'plaintext';
    }

    getWordAtPosition(document, position) {
        const line = document.getLineAt(position.row);
        const beforeCursor = line.substring(0, position.column);
        const afterCursor = line.substring(position.column);
        
        const beforeMatch = beforeCursor.match(/(\w+)$/);
        const afterMatch = afterCursor.match(/^(\w+)/);
        
        if (beforeMatch || afterMatch) {
            return (beforeMatch ? beforeMatch[1] : '') + (afterMatch ? afterMatch[1] : '');
        }
        
        return null;
    }

    getWordRangeAtPosition(document, position) {
        const line = document.getLineAt(position.row);
        const beforeCursor = line.substring(0, position.column);
        const afterCursor = line.substring(position.column);
        
        const beforeMatch = beforeCursor.match(/(\w+)$/);
        const afterMatch = afterCursor.match(/^(\w+)/);
        
        if (beforeMatch || afterMatch) {
            const startColumn = position.column - (beforeMatch ? beforeMatch[1].length : 0);
            const endColumn = position.column + (afterMatch ? afterMatch[1].length : 0);
            
            return {
                start: { line: position.row, character: startColumn },
                end: { line: position.row, character: endColumn }
            };
        }
        
        return null;
    }

    calculateIndentation(lines, lineNumber) {
        let indentation = 0;
        
        for (let i = lineNumber - 1; i >= 0; i--) {
            const line = lines[i].trim();
            if (line) {
                if (line.endsWith('{') || line.endsWith('(') || line.endsWith('[')) {
                    indentation++;
                }
                break;
            }
        }
        
        return indentation;
    }

    getActiveParameter(text) {
        const openParens = (text.match(/\(/g) || []).length;
        const closeParens = (text.match(/\)/g) || []).length;
        const commas = (text.match(/,/g) || []).length;
        
        return Math.max(0, commas - (openParens - closeParens - 1));
    }

    // Documentation Methods
    getArrayMethodDocumentation(method) {
        const docs = {
            'push': 'Adds one or more elements to the end of an array and returns the new length.',
            'pop': 'Removes the last element from an array and returns that element.',
            'shift': 'Removes the first element from an array and returns that element.',
            'unshift': 'Adds one or more elements to the beginning of an array and returns the new length.',
            'slice': 'Returns a shallow copy of a portion of an array into a new array object.',
            'splice': 'Changes the contents of an array by removing or replacing existing elements.',
            'concat': 'Returns a new array that is the calling array joined with other array(s) and/or value(s).',
            'join': 'Joins all elements of an array into a string.',
            'reverse': 'Reverses an array in place.',
            'sort': 'Sorts the elements of an array in place and returns the array.',
            'filter': 'Creates a new array with all elements that pass the test implemented by the provided function.',
            'map': 'Creates a new array populated with the results of calling a provided function on every element.',
            'reduce': 'Executes a reducer function on each element of the array, resulting in a single output value.',
            'forEach': 'Executes a provided function once for each array element.',
            'find': 'Returns the value of the first element in the array that satisfies the provided testing function.',
            'findIndex': 'Returns the index of the first element in the array that satisfies the provided testing function.',
            'some': 'Tests whether at least one element in the array passes the test implemented by the provided function.',
            'every': 'Tests whether all elements in the array pass the test implemented by the provided function.',
            'includes': 'Determines whether an array includes a certain value among its entries.',
            'indexOf': 'Returns the first index at which a given element can be found in the array.',
            'lastIndexOf': 'Returns the last index at which a given element can be found in the array.'
        };
        
        return docs[method] || 'Array method';
    }

    getStringMethodDocumentation(method) {
        const docs = {
            'charAt': 'Returns the character at the specified index.',
            'charCodeAt': 'Returns the Unicode value of the character at the specified index.',
            'concat': 'Combines the text of two or more strings and returns a new string.',
            'indexOf': 'Returns the index within the calling String object of the first occurrence of the specified value.',
            'lastIndexOf': 'Returns the index within the calling String object of the last occurrence of the specified value.',
            'localeCompare': 'Returns a number indicating whether a reference string comes before or after or is the same as the given string.',
            'match': 'Retrieves the result of matching a string against a regular expression.',
            'replace': 'Returns a new string with some or all matches of a pattern replaced by a replacement.',
            'search': 'Executes a search for a match between a regular expression and this String object.',
            'slice': 'Extracts a section of a string and returns a new string.',
            'split': 'Splits a String object into an array of strings by separating the string into substrings.',
            'substring': 'Returns the part of the string between the start and end indexes.',
            'substr': 'Returns the characters in a string beginning at the specified location.',
            'toLowerCase': 'Returns the calling string value converted to lower case.',
            'toUpperCase': 'Returns the calling string value converted to upper case.',
            'trim': 'Removes whitespace from both ends of a string.',
            'trimStart': 'Removes whitespace from the beginning of a string.',
            'trimEnd': 'Removes whitespace from the end of a string.',
            'valueOf': 'Returns the primitive value of a String object.'
        };
        
        return docs[method] || 'String method';
    }

    getGlobalObjectDocumentation(obj) {
        const docs = {
            'Array': 'The Array object is used to store multiple values in a single variable.',
            'Object': 'The Object constructor creates an object wrapper.',
            'String': 'The String object is used to represent and manipulate a sequence of characters.',
            'Number': 'The Number object represents numerical values.',
            'Boolean': 'The Boolean object is an object wrapper for a boolean value.',
            'Date': 'The Date object represents a single moment in time.',
            'Math': 'The Math object provides mathematical constants and functions.',
            'JSON': 'The JSON object contains methods for parsing JavaScript Object Notation.',
            'console': 'The console object provides access to the browser\'s debugging console.',
            'window': 'The window object represents a window containing a DOM document.',
            'document': 'The document object represents the web page loaded in the window.',
            'navigator': 'The navigator object contains information about the browser.',
            'location': 'The location object contains information about the current URL.',
            'history': 'The history object provides access to the browser\'s session history.'
        };
        
        return docs[obj] || null;
    }

    getKeywordDocumentation(keyword) {
        const docs = {
            'function': 'Declares a function.',
            'var': 'Declares a variable, optionally initializing it to a value.',
            'let': 'Declares a block-scoped local variable, optionally initializing it to a value.',
            'const': 'Declares a block-scoped constant.',
            'if': 'Executes a statement if a specified condition is true.',
            'else': 'Executes a statement if a specified condition is false.',
            'for': 'Creates a loop that consists of three optional expressions.',
            'while': 'Creates a loop that executes a specified statement as long as the test condition evaluates to true.',
            'do': 'Creates a loop that executes a specified statement until the test condition evaluates to false.',
            'switch': 'Evaluates an expression, matching the expression\'s value to a case clause.',
            'case': 'Used within a switch statement to specify a match.',
            'default': 'Used within a switch statement to specify a default case.',
            'break': 'Terminates the current loop, switch, or label statement.',
            'continue': 'Terminates execution of the statements in the current iteration of the current loop.',
            'return': 'Terminates the execution of a function and specifies a value to be returned.',
            'try': 'Marks a block of statements to try and specifies a response should an exception be thrown.',
            'catch': 'Marks a block of statements to execute if an exception is thrown in the try block.',
            'finally': 'Marks a block of statements to execute after a try block and catch block.',
            'throw': 'Throws a user-defined exception.',
            'new': 'Creates an instance of a user-defined object type.',
            'this': 'Refers to the object it belongs to.',
            'typeof': 'Returns a string indicating the type of the unevaluated operand.',
            'instanceof': 'Tests whether an object has in its prototype chain the prototype property of a constructor.',
            'delete': 'Deletes an object\'s property.',
            'void': 'Evaluates the given expression and then returns undefined.',
            'in': 'Returns true if the specified property is in the specified object.',
            'of': 'Creates a loop iterating over iterable objects.',
            'async': 'Declares an async function.',
            'await': 'Pauses the execution of an async function and waits for a Promise.',
            'class': 'Declares a class.',
            'extends': 'Creates a class that is a child of another class.',
            'super': 'Calls the parent constructor.',
            'static': 'Defines a static method for a class.',
            'import': 'Imports bindings which are exported by another module.',
            'export': 'Exports bindings which can be imported by another module.'
        };
        
        return docs[keyword] || null;
    }

    getPythonBuiltinDocumentation(builtin) {
        const docs = {
            'print': 'Prints the specified message to the screen.',
            'len': 'Returns the number of items in an object.',
            'str': 'Returns a string version of the object.',
            'int': 'Returns an integer object constructed from a number or string.',
            'float': 'Returns a floating point number constructed from a number or string.',
            'bool': 'Returns a boolean value, i.e. one of True or False.',
            'list': 'Returns a new list object.',
            'dict': 'Returns a new dictionary object.',
            'tuple': 'Returns a new tuple object.',
            'set': 'Returns a new set object.',
            'range': 'Returns an immutable sequence of numbers.',
            'enumerate': 'Returns an enumerate object.',
            'zip': 'Returns an iterator of tuples.',
            'map': 'Returns an iterator that applies function to every item of iterable.',
            'filter': 'Constructs an iterator from elements of iterable for which function returns true.',
            'reduce': 'Apply a function of two arguments cumulatively to the items of a sequence.',
            'sorted': 'Return a new sorted list from the items in iterable.',
            'reversed': 'Return a reverse iterator.',
            'min': 'Return the smallest item in an iterable.',
            'max': 'Return the largest item in an iterable.',
            'sum': 'Return the sum of a \'start\' value plus an iterable of numbers.',
            'abs': 'Return the absolute value of a number.',
            'round': 'Return number rounded to ndigits precision after the decimal point.',
            'pow': 'Return base to the power exp.',
            'divmod': 'Return the pair (quotient, remainder) when using integer division.',
            'bin': 'Convert an integer number to a binary string.',
            'hex': 'Convert an integer number to a lowercase hexadecimal string.',
            'oct': 'Convert an integer number to an octal string.',
            'chr': 'Return the string representing a character whose Unicode code point is the integer.',
            'ord': 'Return the integer representing the Unicode code point of that character.',
            'open': 'Open file and return a corresponding file object.',
            'input': 'Read a string from standard input.',
            'type': 'Return the type of an object.',
            'isinstance': 'Return whether an object is an instance of a class.',
            'issubclass': 'Return whether class is a subclass of classinfo.'
        };
        
        return docs[builtin] || null;
    }

    getHTMLTagDocumentation(tag) {
        const docs = {
            'div': 'A generic container element.',
            'span': 'A generic inline container element.',
            'p': 'A paragraph element.',
            'h1': 'A heading element (level 1).',
            'h2': 'A heading element (level 2).',
            'h3': 'A heading element (level 3).',
            'h4': 'A heading element (level 4).',
            'h5': 'A heading element (level 5).',
            'h6': 'A heading element (level 6).',
            'a': 'A hyperlink element.',
            'img': 'An image element.',
            'ul': 'An unordered list element.',
            'ol': 'An ordered list element.',
            'li': 'A list item element.',
            'table': 'A table element.',
            'tr': 'A table row element.',
            'td': 'A table data cell element.',
            'th': 'A table header cell element.',
            'form': 'A form element.',
            'input': 'An input element.',
            'button': 'A button element.',
            'textarea': 'A textarea element.',
            'select': 'A select element.',
            'option': 'An option element.',
            'head': 'The document head element.',
            'body': 'The document body element.',
            'title': 'The document title element.',
            'meta': 'A metadata element.',
            'link': 'A link element.',
            'script': 'A script element.',
            'style': 'A style element.'
        };
        
        return docs[tag] || null;
    }

    getCSSPropertyDocumentation(property) {
        const docs = {
            'color': 'Sets the color of text.',
            'background': 'Sets all background properties in one declaration.',
            'background-color': 'Sets the background color of an element.',
            'background-image': 'Sets one or more background images for an element.',
            'background-size': 'Specifies the size of the background images.',
            'width': 'Sets the width of an element.',
            'height': 'Sets the height of an element.',
            'margin': 'Sets the margin on all four sides of an element.',
            'padding': 'Sets the padding on all four sides of an element.',
            'border': 'Sets the border on all four sides of an element.',
            'border-radius': 'Sets the border radius of an element.',
            'display': 'Specifies the type of box used for an element.',
            'position': 'Specifies the type of positioning method used for an element.',
            'top': 'Sets the top position of a positioned element.',
            'right': 'Sets the right position of a positioned element.',
            'bottom': 'Sets the bottom position of a positioned element.',
            'left': 'Sets the left position of a positioned element.',
            'font-family': 'Specifies the font family for text.',
            'font-size': 'Sets the size of the font.',
            'font-weight': 'Sets how thick or thin characters in text should be displayed.',
            'text-align': 'Specifies the horizontal alignment of text.',
            'text-decoration': 'Specifies the decoration added to text.',
            'flex': 'Sets the flexible length on flexible items.',
            'grid': 'Sets the grid layout for an element.',
            'align-items': 'Aligns flex items along the cross axis.',
            'justify-content': 'Aligns flex items along the main axis.',
            'flex-direction': 'Specifies the direction of the flexible items.'
        };
        
        return docs[property] || null;
    }

    getFunctionSignature(functionName) {
        const signatures = {
            'console.log': {
                label: 'console.log(message, ...args)',
                parameters: [
                    { label: 'message', documentation: 'The message to log.' },
                    { label: '...args', documentation: 'Additional arguments to log.' }
                ]
            },
            'setTimeout': {
                label: 'setTimeout(callback, delay, ...args)',
                parameters: [
                    { label: 'callback', documentation: 'The function to execute.' },
                    { label: 'delay', documentation: 'The delay in milliseconds.' },
                    { label: '...args', documentation: 'Additional arguments to pass to the callback.' }
                ]
            },
            'setInterval': {
                label: 'setInterval(callback, delay, ...args)',
                parameters: [
                    { label: 'callback', documentation: 'The function to execute.' },
                    { label: 'delay', documentation: 'The delay in milliseconds.' },
                    { label: '...args', documentation: 'Additional arguments to pass to the callback.' }
                ]
            },
            'parseInt': {
                label: 'parseInt(string, radix)',
                parameters: [
                    { label: 'string', documentation: 'The string to parse.' },
                    { label: 'radix', documentation: 'The radix to use for parsing.' }
                ]
            },
            'parseFloat': {
                label: 'parseFloat(string)',
                parameters: [
                    { label: 'string', documentation: 'The string to parse.' }
                ]
            }
        };
        
        return signatures[functionName] || null;
    }

    getMethodDocumentation(method) {
        return this.getArrayMethodDocumentation(method) || 
               this.getStringMethodDocumentation(method) || 
               null;
    }

    findDefinitionInDocument(document, word) {
        // Simple implementation - find function/class declarations
        const lines = document.getAllLines();
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            
            // Function declaration
            const functionMatch = line.match(new RegExp(`function\\s+${word}\\s*\\(`));
            if (functionMatch) {
                return {
                    uri: document.uri,
                    range: {
                        start: { line: i, character: 0 },
                        end: { line: i, character: line.length }
                    }
                };
            }
            
            // Class declaration
            const classMatch = line.match(new RegExp(`class\\s+${word}`));
            if (classMatch) {
                return {
                    uri: document.uri,
                    range: {
                        start: { line: i, character: 0 },
                        end: { line: i, character: line.length }
                    }
                };
            }
        }
        
        return null;
    }

    async findDefinitionInWorkspace(word) {
        // This would typically search through all files in the workspace
        // For now, return null
        return null;
    }

    findReferencesInDocument(document, word) {
        const references = [];
        const lines = document.getAllLines();
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const regex = new RegExp(`\\b${word}\\b`, 'g');
            let match;
            
            while ((match = regex.exec(line)) !== null) {
                references.push({
                    uri: document.uri,
                    range: {
                        start: { line: i, character: match.index },
                        end: { line: i, character: match.index + word.length }
                    }
                });
            }
        }
        
        return references;
    }

    async findReferencesInWorkspace(word) {
        // This would typically search through all files in the workspace
        // For now, return empty array
        return [];
    }

    scheduleCompletionUpdate(editor) {
        // Debounced completion update
        clearTimeout(this.completionTimer);
        this.completionTimer = setTimeout(() => {
            this.updateCompletions(editor);
        }, this.autoCompleteDelay);
    }

    scheduleDiagnosticUpdate(editor) {
        // Debounced diagnostic update
        clearTimeout(this.diagnosticTimer);
        this.diagnosticTimer = setTimeout(() => {
            this.updateDiagnostics(editor);
        }, 500);
    }

    async updateCompletions(editor) {
        const language = this.detectLanguage(editor.filePath);
        const completionProvider = this.completionProviders.get(language);
        
        if (!completionProvider) return;

        try {
            const document = {
                uri: editor.filePath,
                getText: () => editor.content,
                getLineAt: (row) => editor.content.split('\n')[row] || '',
                getAllLines: () => editor.content.split('\n'),
                getLineCount: () => editor.content.split('\n').length
            };

            const position = editor.cursorPosition;
            const context = { triggerKind: 'automatic' };

            const completions = await completionProvider.provideCompletionItems(document, position, context);
            
            if (completions && completions.length > 0) {
                this.showCompletions(completions, position);
            }
        } catch (error) {
            console.error('Completion update failed:', error);
        }
    }

    async updateDiagnostics(editor) {
        const language = this.detectLanguage(editor.filePath);
        const diagnosticProvider = this.diagnosticProviders.get(language);
        
        if (!diagnosticProvider) return;

        try {
            const document = {
                uri: editor.filePath,
                getText: () => editor.content,
                getLineAt: (row) => editor.content.split('\n')[row] || '',
                getAllLines: () => editor.content.split('\n'),
                getLineCount: () => editor.content.split('\n').length
            };

            const diagnostics = await diagnosticProvider.provideDiagnostics(document);
            
            if (diagnostics && diagnostics.length > 0) {
                this.showDiagnostics(diagnostics, editor.filePath);
            }
        } catch (error) {
            console.error('Diagnostic update failed:', error);
        }
    }

    showCompletions(completions, position) {
        // This would typically show a completion popup
        // For now, just log the completions
        console.log('Completions:', completions);
    }

    showDiagnostics(diagnostics, filePath) {
        // This would typically show diagnostics in the editor
        // For now, just log the diagnostics
        console.log('Diagnostics for', filePath, ':', diagnostics);
    }

    // Public API
    setEnabled(enabled) {
        this.isEnabled = enabled;
    }

    getEnabled() {
        return this.isEnabled;
    }

    setAutoCompleteDelay(delay) {
        this.autoCompleteDelay = delay;
    }

    setMaxSuggestions(max) {
        this.maxSuggestions = max;
    }

    getLanguageServices() {
        return Array.from(this.languageServices.keys());
    }

    getCompletionProviders() {
        return Array.from(this.completionProviders.keys());
    }

    getHoverProviders() {
        return Array.from(this.hoverProviders.keys());
    }

    getDiagnosticProviders() {
        return Array.from(this.diagnosticProviders.keys());
    }
}

// Global IntelliSense system instance
window.intelliSenseSystem = new IntelliSenseSystem();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = IntelliSenseSystem;
}
