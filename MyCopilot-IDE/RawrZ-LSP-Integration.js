/**
 * RawrZ IDE Glass - LSP Integration & AI Completion System
 * 
 * This module provides enterprise-grade Language Server Protocol (LSP) integration
 * and advanced AI-powered code completion to compete with GitHub Copilot and Amazon Q.
 * 
 * Features:
 * - Multi-language LSP client
 * - Real-time IntelliSense and error detection
 * - AI-powered inline code completion
 * - Context-aware suggestions
 * - Constitutional compliance logging
 */

// ============================================================================
// LSP CLIENT INFRASTRUCTURE
// ============================================================================

class LSPClient {
    constructor(languageId, serverUrl) {
        this.languageId = languageId;
        this.serverUrl = serverUrl;
        this.ws = null;
        this.messageId = 0;
        this.pendingRequests = new Map();
        this.capabilities = null;
        this.isInitialized = false;
        this.documentVersion = new Map();
    }

    /**
     * Connect to LSP server via WebSocket
     */
    async connect() {
        return new Promise((resolve, reject) => {
            this.ws = new WebSocket(this.serverUrl);
            
            this.ws.onopen = async () => {
                console.log(`[LSP] Connected to ${this.languageId} server`);
                await this.initialize();
                resolve();
            };

            this.ws.onmessage = (event) => {
                this.handleMessage(JSON.parse(event.data));
            };

            this.ws.onerror = (error) => {
                console.error(`[LSP] Connection error:`, error);
                reject(error);
            };

            this.ws.onclose = () => {
                console.log(`[LSP] Connection closed`);
                this.isInitialized = false;
            };
        });
    }

    /**
     * Send LSP initialize request
     */
    async initialize() {
        const initParams = {
                processId: null,
            clientInfo: {
                name: 'RawrZ IDE Glass',
                version: '1.0.0'
            },
            rootUri: null,
                capabilities: {
                    textDocument: {
                    completion: {
                        completionItem: {
                            snippetSupport: true,
                            commitCharactersSupport: true,
                            documentationFormat: ['markdown', 'plaintext']
                        }
                    },
                    hover: {
                        contentFormat: ['markdown', 'plaintext']
                    },
                    signatureHelp: {
                        signatureInformation: {
                            documentationFormat: ['markdown', 'plaintext']
                        }
                    },
                    definition: { linkSupport: true },
                    references: {},
                    documentHighlight: {},
                    documentSymbol: {},
                    codeAction: {},
                    codeLens: {},
                    formatting: {},
                    rangeFormatting: {},
                    rename: { prepareSupport: true }
                }
            }
        };

        const response = await this.sendRequest('initialize', initParams);
        this.capabilities = response.capabilities;
        this.isInitialized = true;
        
        // Send initialized notification
        this.sendNotification('initialized', {});
        
        console.log(`[LSP] ${this.languageId} server initialized`, this.capabilities);
    }

    /**
     * Send LSP request and wait for response
     */
    sendRequest(method, params) {
        return new Promise((resolve, reject) => {
            const id = ++this.messageId;
            const message = {
                jsonrpc: '2.0',
                id,
                method,
                params
            };

            this.pendingRequests.set(id, { resolve, reject });
            this.ws.send(JSON.stringify(message));

            // Timeout after 30 seconds
            setTimeout(() => {
                if (this.pendingRequests.has(id)) {
                    this.pendingRequests.delete(id);
                    reject(new Error(`LSP request timeout: ${method}`));
                }
            }, 30000);
        });
    }

    /**
     * Send LSP notification (no response expected)
     */
    sendNotification(method, params) {
        const message = {
            jsonrpc: '2.0',
            method,
            params
        };
        this.ws.send(JSON.stringify(message));
    }

    /**
     * Handle incoming LSP messages
     */
    handleMessage(message) {
        if (message.id && this.pendingRequests.has(message.id)) {
            const { resolve, reject } = this.pendingRequests.get(message.id);
            this.pendingRequests.delete(message.id);

            if (message.error) {
                reject(new Error(message.error.message));
            } else {
                resolve(message.result);
            }
        } else if (message.method) {
            // Handle server-initiated requests/notifications
            this.handleServerRequest(message.method, message.params);
        }
    }

    /**
     * Handle server-initiated requests
     */
    handleServerRequest(method, params) {
        // Handle diagnostics (errors/warnings)
        if (method === 'textDocument/publishDiagnostics') {
            this.onDiagnostics(params);
        }
    }

    /**
     * Notify server of document open
     */
    didOpen(uri, languageId, text) {
        this.documentVersion.set(uri, 1);
        this.sendNotification('textDocument/didOpen', {
            textDocument: {
                uri,
                languageId,
                version: 1,
                text
            }
        });
    }

    /**
     * Notify server of document change
     */
    didChange(uri, text) {
        const version = (this.documentVersion.get(uri) || 0) + 1;
        this.documentVersion.set(uri, version);
        
        this.sendNotification('textDocument/didChange', {
            textDocument: {
                uri,
                version
            },
            contentChanges: [{ text }]
        });
    }

    /**
     * Request code completion
     */
    async completion(uri, position) {
        return this.sendRequest('textDocument/completion', {
            textDocument: { uri },
            position,
            context: {
                triggerKind: 1 // Invoked
            }
        });
    }

    /**
     * Request hover information
     */
    async hover(uri, position) {
        return this.sendRequest('textDocument/hover', {
            textDocument: { uri },
            position
        });
    }

    /**
     * Request go to definition
     */
    async definition(uri, position) {
        return this.sendRequest('textDocument/definition', {
            textDocument: { uri },
            position
        });
    }

    /**
     * Request find references
     */
    async references(uri, position) {
        return this.sendRequest('textDocument/references', {
            textDocument: { uri },
            position,
            context: {
                includeDeclaration: true
            }
        });
    }

    /**
     * Request document symbols
     */
    async documentSymbols(uri) {
        return this.sendRequest('textDocument/documentSymbol', {
            textDocument: { uri }
        });
    }

    /**
     * Request rename
     */
    async rename(uri, position, newName) {
        return this.sendRequest('textDocument/rename', {
            textDocument: { uri },
            position,
            newName
        });
    }

    /**
     * Diagnostics callback (override in implementation)
     */
    onDiagnostics(params) {
        console.log(`[LSP] Diagnostics for ${params.uri}:`, params.diagnostics);
    }

    /**
     * Disconnect from server
     */
    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }
}

// ============================================================================
// LSP MANAGER - Multi-Language Support
// ============================================================================

class LSPManager {
    constructor() {
        this.clients = new Map();
        this.serverConfig = this.getServerConfig();
    }

    /**
     * LSP server configuration for each language
     */
    getServerConfig() {
        return {
            'csharp': { url: 'ws://localhost:8001/lsp/csharp', name: 'OmniSharp' },
            'javascript': { url: 'ws://localhost:8001/lsp/typescript', name: 'TypeScript Language Server' },
            'typescript': { url: 'ws://localhost:8001/lsp/typescript', name: 'TypeScript Language Server' },
            'python': { url: 'ws://localhost:8001/lsp/python', name: 'Pyright' },
            'rust': { url: 'ws://localhost:8001/lsp/rust', name: 'rust-analyzer' },
            'go': { url: 'ws://localhost:8001/lsp/go', name: 'gopls' },
            'java': { url: 'ws://localhost:8001/lsp/java', name: 'Eclipse JDT.LS' },
            'c': { url: 'ws://localhost:8001/lsp/clangd', name: 'clangd' },
            'cpp': { url: 'ws://localhost:8001/lsp/clangd', name: 'clangd' },
            'php': { url: 'ws://localhost:8001/lsp/php', name: 'PHP Language Server' },
            'ruby': { url: 'ws://localhost:8001/lsp/ruby', name: 'Solargraph' }
        };
    }

    /**
     * Get or create LSP client for language
     */
    async getClient(languageId) {
        if (!this.clients.has(languageId)) {
            const config = this.serverConfig[languageId];
            if (!config) {
                console.warn(`[LSP] No server configured for ${languageId}`);
                return null;
            }

            const client = new LSPClient(languageId, config.url);
            try {
                await client.connect();
                this.clients.set(languageId, client);
                console.log(`[LSP] Started ${config.name} for ${languageId}`);
            } catch (error) {
                console.error(`[LSP] Failed to start ${config.name}:`, error);
                return null;
            }
        }

        return this.clients.get(languageId);
    }

    /**
     * Stop all LSP clients
     */
    shutdown() {
        for (const [languageId, client] of this.clients) {
            client.disconnect();
            console.log(`[LSP] Stopped ${languageId} server`);
        }
        this.clients.clear();
    }
}

// ============================================================================
// AI CODE COMPLETION ENGINE
// ============================================================================

class AICompletionEngine {
    constructor() {
        this.currentModel = 'codellama:7b';
        this.ollamaUrl = 'http://localhost:11434';
        this.completionCache = new Map();
        this.contextWindow = 2000; // tokens
    }

    /**
     * Generate inline code completion
     */
    async getCompletion(document, position, context = {}) {
        const cacheKey = this.getCacheKey(document, position);
        
        // Check cache first
        if (this.completionCache.has(cacheKey)) {
            return this.completionCache.get(cacheKey);
        }

        // Build prompt with context
        const prompt = this.buildPrompt(document, position, context);
        
        // Call Ollama API
        try {
            const completion = await this.callOllama(prompt);
            
            // Cache result
            this.completionCache.set(cacheKey, completion);
            
            // Log to Archivum Omega (constitutional requirement)
            this.logToArchivum({
                timestamp: new Date().toISOString(),
                type: 'ai_completion',
                model: this.currentModel,
                prompt: prompt.substring(0, 200),
                completion: completion.substring(0, 200),
                constitutional_compliance: true
            });
            
        return completion;
        } catch (error) {
            console.error('[AI] Completion failed:', error);
            return null;
        }
    }

    /**
     * Build completion prompt with context
     */
    buildPrompt(document, position, context) {
        const lines = document.split('\n');
        const currentLine = position.line;
        
        // Get surrounding context
        const before = lines.slice(Math.max(0, currentLine - 10), currentLine).join('\n');
        const current = lines[currentLine].substring(0, position.character);
        const after = lines.slice(currentLine + 1, Math.min(lines.length, currentLine + 5)).join('\n');
        
        // Include additional context
        const language = context.languageId || 'unknown';
        const filename = context.filename || 'untitled';
        
        return `Language: ${language}
File: ${filename}

Code before cursor:
${before}
${current}

Code after cursor:
${after}

Complete the code at the cursor position. Return only the completion, no explanations.
Completion:`;
    }

    /**
     * Call Ollama API for code generation
     */
    async callOllama(prompt) {
        const response = await fetch(`${this.ollamaUrl}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: this.currentModel,
                prompt: prompt,
                stream: false,
                options: {
                    temperature: 0.2,
                    top_p: 0.9,
                    num_predict: 100,
                    stop: ['\n\n', '```']
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama API error: ${response.status}`);
        }
        
        const data = await response.json();
        return data.response.trim();
    }

    /**
     * Generate cache key for completion
     */
    getCacheKey(document, position) {
        const contextHash = document.substring(
            Math.max(0, position.character - 200),
            position.character
        );
        return `${position.line}:${position.character}:${contextHash}`;
    }

    /**
     * Log AI activity to Archivum Omega
     */
    logToArchivum(entry) {
        const archivumKey = `rawrz_archivum_ai_${Date.now()}`;
        localStorage.setItem(archivumKey, JSON.stringify(entry));
    }

    /**
     * Clear completion cache
     */
    clearCache() {
        this.completionCache.clear();
    }
}

// ============================================================================
// INTELLISENSE UI INTEGRATION
// ============================================================================

class IntelliSenseUI {
    constructor(editor, lspManager, aiEngine) {
        this.editor = editor;
        this.lspManager = lspManager;
        this.aiEngine = aiEngine;
        this.completionWidget = null;
        this.hoverWidget = null;
        this.currentLanguage = null;
        this.currentUri = null;
    }

    /**
     * Initialize IntelliSense for editor
     */
    initialize(languageId, uri) {
        this.currentLanguage = languageId;
        this.currentUri = uri;
        
        // Create completion widget
        this.createCompletionWidget();
        
        // Create hover widget
        this.createHoverWidget();
        
        // Attach event listeners
        this.attachListeners();
        
        // Notify LSP of open document
        this.lspManager.getClient(languageId).then(client => {
            if (client) {
                client.didOpen(uri, languageId, this.editor.value);
            }
        });
    }

    /**
     * Create autocomplete dropdown widget
     */
    createCompletionWidget() {
        this.completionWidget = document.createElement('div');
        this.completionWidget.id = 'intellisense-completion';
        this.completionWidget.style.cssText = `
            position: absolute;
            display: none;
            background: rgba(30, 30, 30, 0.95);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 8px;
            padding: 8px;
            max-height: 300px;
            overflow-y: auto;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            z-index: 10000;
            min-width: 300px;
        `;
        document.body.appendChild(this.completionWidget);
    }

    /**
     * Create hover tooltip widget
     */
    createHoverWidget() {
        this.hoverWidget = document.createElement('div');
        this.hoverWidget.id = 'intellisense-hover';
        this.hoverWidget.style.cssText = `
            position: absolute;
            display: none;
            background: rgba(30, 30, 30, 0.95);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 8px;
            padding: 12px;
            max-width: 500px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            z-index: 10000;
            color: white;
            font-family: 'Segoe UI', sans-serif;
            font-size: 13px;
            line-height: 1.6;
        `;
        document.body.appendChild(this.hoverWidget);
    }

    /**
     * Attach event listeners to editor
     */
    attachListeners() {
        // Trigger completion on typing
        this.editor.addEventListener('input', async (e) => {
            await this.handleInput(e);
        });

        // Trigger hover on mouse move
        this.editor.addEventListener('mousemove', async (e) => {
            await this.handleMouseMove(e);
        });

        // Handle document changes for LSP
        this.editor.addEventListener('input', async () => {
            const client = await this.lspManager.getClient(this.currentLanguage);
            if (client) {
                client.didChange(this.currentUri, this.editor.value);
            }
        });
    }

    /**
     * Handle input event for completion
     */
    async handleInput(event) {
        const position = this.getCursorPosition();
        const char = event.data;
        
        // Trigger on dot, space after keywords, or manually
        const shouldTrigger = char === '.' || char === ' ' || event.inputType === 'insertText';
        
        if (shouldTrigger) {
            await this.showCompletions(position);
        }
    }

    /**
     * Show completion suggestions
     */
    async showCompletions(position) {
        const client = await this.lspManager.getClient(this.currentLanguage);
        if (!client) return;

        try {
            // Get LSP completions
            const lspCompletions = await client.completion(this.currentUri, position);
            
            // Get AI completions
            const aiCompletion = await this.aiEngine.getCompletion(
                this.editor.value,
                position,
                {
                    languageId: this.currentLanguage,
                    filename: this.currentUri
                }
            );
            
            // Merge and display
            this.displayCompletions(lspCompletions, aiCompletion, position);
        } catch (error) {
            console.error('[IntelliSense] Completion error:', error);
        }
    }

    /**
     * Display completion dropdown
     */
    displayCompletions(lspCompletions, aiCompletion, position) {
        const items = [];
        
        // Add LSP completions
        if (lspCompletions && lspCompletions.items) {
            items.push(...lspCompletions.items.slice(0, 10));
        }
        
        // Add AI completion as first suggestion
        if (aiCompletion) {
            items.unshift({
                label: aiCompletion,
                kind: 1,
                detail: 'AI Suggestion',
                documentation: 'Generated by constitutional AI'
            });
        }
        
        if (items.length === 0) {
            this.completionWidget.style.display = 'none';
            return;
        }
        
        // Render items
        this.completionWidget.innerHTML = items.map((item, index) => `
            <div class="completion-item" data-index="${index}" style="
                padding: 8px 12px;
                cursor: pointer;
                border-radius: 4px;
                display: flex;
                align-items: center;
                gap: 10px;
                transition: background 0.2s;
            " onmouseover="this.style.background='rgba(102,126,234,0.3)'"
               onmouseout="this.style.background='transparent'"
               onclick="intelliSenseUI.insertCompletion('${item.label}')">
                <span style="font-size: 16px;">${this.getCompletionIcon(item.kind)}</span>
                <div style="flex: 1;">
                    <div style="font-weight: 500;">${item.label}</div>
                    ${item.detail ? `<div style="font-size: 11px; color: #aaa;">${item.detail}</div>` : ''}
                </div>
            </div>
        `).join('');
        
        // Position widget
        const coords = this.getCaretCoordinates();
        this.completionWidget.style.left = `${coords.x}px`;
        this.completionWidget.style.top = `${coords.y + 20}px`;
        this.completionWidget.style.display = 'block';
    }

    /**
     * Get icon for completion kind
     */
    getCompletionIcon(kind) {
        const icons = {
            1: '📝', // Text
            2: '🔧', // Method
            3: '⚙️', // Function
            4: '🎯', // Constructor
            5: '📦', // Field
            6: '🔢', // Variable
            7: '📚', // Class
            8: '🔷', // Interface
            9: '📄', // Module
            10: '⚡', // Property
        };
        return icons[kind] || '📌';
    }

    /**
     * Insert completion into editor
     */
    insertCompletion(text) {
        const start = this.editor.selectionStart;
        const end = this.editor.selectionEnd;
        const value = this.editor.value;
        
        // Find word boundary to replace
        let wordStart = start;
        while (wordStart > 0 && /\w/.test(value[wordStart - 1])) {
            wordStart--;
        }
        
        this.editor.value = value.substring(0, wordStart) + text + value.substring(end);
        this.editor.selectionStart = this.editor.selectionEnd = wordStart + text.length;
        
        this.completionWidget.style.display = 'none';
        this.editor.focus();
    }

    /**
     * Handle mouse move for hover
     */
    async handleMouseMove(event) {
        const position = this.getPositionFromMouse(event);
        if (!position) return;

        const client = await this.lspManager.getClient(this.currentLanguage);
        if (!client) return;

        try {
            const hoverInfo = await client.hover(this.currentUri, position);
            if (hoverInfo && hoverInfo.contents) {
                this.displayHover(hoverInfo, event);
            }
        } catch (error) {
            // Hover failed, hide widget
            this.hoverWidget.style.display = 'none';
        }
    }

    /**
     * Display hover tooltip
     */
    displayHover(hoverInfo, event) {
        let content = '';
        
        if (typeof hoverInfo.contents === 'string') {
            content = hoverInfo.contents;
        } else if (hoverInfo.contents.value) {
            content = hoverInfo.contents.value;
        }
        
        this.hoverWidget.innerHTML = content;
        this.hoverWidget.style.left = `${event.pageX + 10}px`;
        this.hoverWidget.style.top = `${event.pageY + 10}px`;
        this.hoverWidget.style.display = 'block';
        
        // Hide after 5 seconds
        setTimeout(() => {
            this.hoverWidget.style.display = 'none';
        }, 5000);
    }

    /**
     * Get cursor position in document
     */
    getCursorPosition() {
        const text = this.editor.value.substring(0, this.editor.selectionStart);
        const lines = text.split('\n');
        return {
            line: lines.length - 1,
            character: lines[lines.length - 1].length
        };
    }

    /**
     * Get caret coordinates for positioning widgets
     */
    getCaretCoordinates() {
        const rect = this.editor.getBoundingClientRect();
        return {
            x: rect.left + window.scrollX,
            y: rect.top + window.scrollY
        };
    }

    /**
     * Get document position from mouse event
     */
    getPositionFromMouse(event) {
        // Simplified - would need full implementation
        return this.getCursorPosition();
    }
}

// ============================================================================
// GLOBAL INITIALIZATION
// ============================================================================

// Global instances
let lspManager;
let aiCompletionEngine;
let intelliSenseUI;

/**
 * Initialize LSP and AI completion for RawrZ IDE
 */
function initializeIntelligence(editor, languageId, uri) {
    if (!lspManager) {
        lspManager = new LSPManager();
    }
    
    if (!aiCompletionEngine) {
        aiCompletionEngine = new AICompletionEngine();
    }
    
    intelliSenseUI = new IntelliSenseUI(editor, lspManager, aiCompletionEngine);
    intelliSenseUI.initialize(languageId, uri);
    
    console.log('[RawrZ] Intelligence systems initialized');
}

// Export for use in RawrZ IDE Glass
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        LSPClient,
        LSPManager,
        AICompletionEngine,
        IntelliSenseUI,
        initializeIntelligence
    };
}
