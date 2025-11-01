/**
 * Visual Debugger Panel
 * Breakpoints, step controls, variable watch, call stack
 */

class DebuggerPanel {
    constructor() {
        this.breakpoints = new Map(); // file -> Set of line numbers
        this.isDebugging = false;
        this.isPaused = false;
        this.currentLine = null;
        this.currentFile = null;
        this.watchedVariables = [];
        this.callStack = [];
        this.variables = {};
        this.sessionId = null; // Current debug session ID
        this.outputIndex = 0; // Track output position
        this.statusInterval = null; // Polling interval
    }

    createPanel() {
        return `
            <div class="debugger-panel" id="debuggerPanel">
                <div class="panel-header">
                    <span class="panel-title">Debug</span>
                    <button class="panel-close" id="debuggerPanelClose">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                            <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                        </svg>
                    </button>
                </div>
                
                <!-- Debug Controls -->
                <div class="debug-controls">
                    <button class="debug-control-btn" id="debugStartBtn" title="Start Debugging (F5)">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M4 3v10l8-5z"/>
                        </svg>
                        <span>Start</span>
                    </button>
                    <button class="debug-control-btn" id="debugStopBtn" title="Stop (Shift+F5)" disabled>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <rect x="4" y="4" width="8" height="8"/>
                        </svg>
                    </button>
                    <button class="debug-control-btn" id="debugRestartBtn" title="Restart (Ctrl+Shift+F5)" disabled>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M13.5 2l-1 1A6 6 0 1 0 14 8h-2a4 4 0 1 1-1.5-3.1L9 6h4.5V1.5z"/>
                        </svg>
                    </button>
                    <div class="debug-divider"></div>
                    <button class="debug-control-btn" id="debugContinueBtn" title="Continue (F5)" disabled>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M4 3v10l8-5z"/>
                        </svg>
                    </button>
                    <button class="debug-control-btn" id="debugStepOverBtn" title="Step Over (F10)" disabled>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 4L12 8l-4 4V9H4V7h4V4z"/>
                        </svg>
                    </button>
                    <button class="debug-control-btn" id="debugStepIntoBtn" title="Step Into (F11)" disabled>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 3l4 4H9v6H7V7H4z"/>
                        </svg>
                    </button>
                    <button class="debug-control-btn" id="debugStepOutBtn" title="Step Out (Shift+F11)" disabled>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 13L4 9h3V3h2v6h3z"/>
                        </svg>
                    </button>
                </div>
                
                <!-- Debug Tabs -->
                <div class="debug-tabs">
                    <div class="debug-tab active" data-tab="variables">Variables</div>
                    <div class="debug-tab" data-tab="watch">Watch</div>
                    <div class="debug-tab" data-tab="callstack">Call Stack</div>
                    <div class="debug-tab" data-tab="breakpoints">Breakpoints</div>
                </div>
                
                <!-- Variables Panel -->
                <div class="debug-content active" id="debugVariables">
                    <div class="debug-section-header">
                        <span>Local Variables</span>
                        <button class="debug-action-btn" id="refreshVariablesBtn" title="Refresh">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                                <path d="M12 1.5l-.8.8A5 5 0 1 0 12.5 7h-1.7a3.3 3.3 0 1 1-1.3-2.6L8.5 5.5h4V1.5z"/>
                            </svg>
                        </button>
                    </div>
                    <div class="debug-variables-list" id="debugVariablesList">
                        <div class="debug-empty">No variables in current scope</div>
                    </div>
                </div>
                
                <!-- Watch Panel -->
                <div class="debug-content" id="debugWatch">
                    <div class="debug-section-header">
                        <span>Watch Expressions</span>
                        <button class="debug-action-btn" id="addWatchBtn" title="Add Expression">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                                <path d="M7 3v4H3v2h4v4h2V9h4V7H9V3H7z"/>
                            </svg>
                        </button>
                    </div>
                    <div class="debug-watch-list" id="debugWatchList">
                        <div class="debug-empty">No watch expressions</div>
                    </div>
                </div>
                
                <!-- Call Stack Panel -->
                <div class="debug-content" id="debugCallStack">
                    <div class="debug-section-header">
                        <span>Call Stack</span>
                    </div>
                    <div class="debug-callstack-list" id="debugCallStackList">
                        <div class="debug-empty">Not debugging</div>
                    </div>
                </div>
                
                <!-- Breakpoints Panel -->
                <div class="debug-content" id="debugBreakpoints">
                    <div class="debug-section-header">
                        <span>Breakpoints</span>
                        <button class="debug-action-btn" id="clearBreakpointsBtn" title="Remove All">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                                <path d="M14 1.4L12.6 0 7 5.6 1.4 0 0 1.4 5.6 7 0 12.6 1.4 14 7 8.4l5.6 5.6 1.4-1.4L8.4 7z"/>
                            </svg>
                        </button>
                    </div>
                    <div class="debug-breakpoints-list" id="debugBreakpointsList">
                        <div class="debug-empty">No breakpoints</div>
                    </div>
                </div>
            </div>
        `;
    }

    // ==================== BREAKPOINT MANAGEMENT ====================

    async toggleBreakpoint(file, lineNumber) {
        if (!this.breakpoints.has(file)) {
            this.breakpoints.set(file, new Set());
        }
        
        const fileBreakpoints = this.breakpoints.get(file);
        
        if (fileBreakpoints.has(lineNumber)) {
            fileBreakpoints.delete(lineNumber);
            console.log('[Debugger] Removed breakpoint:', file, lineNumber);
            this.removeBreakpointMarker(lineNumber);
            
            // Remove from backend if debugging
            if (this.sessionId) {
                await this.sendBreakpointRemove(file, lineNumber);
            }
        } else {
            fileBreakpoints.add(lineNumber);
            console.log('[Debugger] Added breakpoint:', file, lineNumber);
            this.addBreakpointMarker(lineNumber);
            
            // Add to backend if debugging
            if (this.sessionId) {
                await this.sendBreakpointAdd(file, lineNumber);
            }
        }
        
        this.updateBreakpointsList();
    }
    
    async sendBreakpointAdd(file, line) {
        try {
            const response = await fetch('http://localhost:3003/api/debug/breakpoint/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.sessionId, file, line })
            });
            
            const data = await response.json();
            if (!data.success) {
                console.error('[Debugger] Failed to add breakpoint:', data.error);
            }
        } catch (error) {
            console.error('[Debugger] Error adding breakpoint:', error);
        }
    }
    
    async sendBreakpointRemove(file, line) {
        try {
            const response = await fetch('http://localhost:3003/api/debug/breakpoint/remove', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.sessionId, file, line })
            });
            
            const data = await response.json();
            if (!data.success) {
                console.error('[Debugger] Failed to remove breakpoint:', data.error);
            }
        } catch (error) {
            console.error('[Debugger] Error removing breakpoint:', error);
        }
    }

    addBreakpointMarker(lineNumber) {
        // Add visual marker in Monaco editor
        if (window.ide && window.ide.editorManager && window.ide.editorManager.currentEditor) {
            const editor = window.ide.editorManager.currentEditor.instance;
            if (editor && editor.deltaDecorations) {
                editor.deltaDecorations([], [{
                    range: new monaco.Range(lineNumber, 1, lineNumber, 1),
                    options: {
                        isWholeLine: true,
                        className: 'debug-breakpoint-line',
                        glyphMarginClassName: 'debug-breakpoint-glyph'
                    }
                }]);
            }
        }
    }

    removeBreakpointMarker(lineNumber) {
        // Remove visual marker in Monaco editor
        if (window.ide && window.ide.editorManager && window.ide.editorManager.currentEditor) {
            const editor = window.ide.editorManager.currentEditor.instance;
            if (editor && editor.deltaDecorations) {
                // Monaco requires removing decorations by ID
                // In production, we'd track decoration IDs
            }
        }
    }

    updateBreakpointsList() {
        const list = document.getElementById('debugBreakpointsList');
        
        let allBreakpoints = [];
        this.breakpoints.forEach((lines, file) => {
            lines.forEach(line => {
                allBreakpoints.push({ file, line });
            });
        });
        
        if (allBreakpoints.length === 0) {
            list.innerHTML = '<div class="debug-empty">No breakpoints</div>';
            return;
        }
        
        const html = allBreakpoints.map(bp => `
            <div class="debug-breakpoint-item">
                <input type="checkbox" checked onchange="debuggerPanel.toggleBreakpointEnabled('${bp.file}', ${bp.line})">
                <span class="debug-bp-location" onclick="debuggerPanel.goToBreakpoint('${bp.file}', ${bp.line})">
                    ${bp.file}:${bp.line}
                </span>
                <button class="debug-bp-remove" onclick="debuggerPanel.removeBreakpoint('${bp.file}', ${bp.line})" title="Remove">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                        <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                    </svg>
                </button>
            </div>
        `).join('');
        
        list.innerHTML = html;
    }

    removeBreakpoint(file, line) {
        this.toggleBreakpoint(file, line);
    }

    toggleBreakpointEnabled(file, line) {
        console.log('[Debugger] Toggle enabled:', file, line);
        // In production, this would enable/disable without removing
    }

    goToBreakpoint(file, line) {
        console.log('[Debugger] Go to breakpoint:', file, line);
        
        if (window.ide && window.ide.tabManager) {
            fetch(file)
                .then(res => res.text())
                .then(content => {
                    const fileName = file.split(/[/\\]/).pop();
                    const language = window.ide.detectLanguage(fileName);
                    window.ide.tabManager.openFile(file, content, language);
                    
                    setTimeout(() => {
                        if (window.ide.editorManager && window.ide.editorManager.currentEditor) {
                            const editor = window.ide.editorManager.currentEditor.instance;
                            if (editor && editor.revealLineInCenter) {
                                editor.revealLineInCenter(line);
                                editor.setPosition({ lineNumber: line, column: 1 });
                            }
                        }
                    }, 100);
                });
        }
    }

    clearAllBreakpoints() {
        if (!confirm('Remove all breakpoints?')) return;
        
        this.breakpoints.clear();
        this.updateBreakpointsList();
        console.log('[Debugger] All breakpoints cleared');
    }

    // ==================== DEBUG CONTROLS ====================

    async startDebugging() {
        console.log('[Debugger] Starting debug session...');
        
        // Get current file
        const activeTab = window.ide?.tabManager?.getActiveTab();
        if (!activeTab || !activeTab.path) {
            alert('No file open to debug');
            return;
        }
        
        this.currentFile = activeTab.path;
        
        // Determine debug type from language
        const debugType = this.getDebugType(activeTab.language);
        if (!debugType) {
            alert(`Debugging not supported for ${activeTab.language} files yet`);
            return;
        }
        
        try {
            const response = await fetch('http://localhost:3003/api/debug/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    file: this.currentFile,
                    type: debugType,
                    options: {}
                })
            });
            
            const data = await response.json();
            if (data.success) {
                this.sessionId = data.sessionId;
                this.isDebugging = true;
                this.isPaused = false;
                
                console.log('[Debugger] Debug session started:', this.sessionId);
                
                // Enable debug controls
                document.getElementById('debugStopBtn').disabled = false;
                document.getElementById('debugRestartBtn').disabled = false;
                document.getElementById('debugStartBtn').disabled = true;
                
                // Add existing breakpoints to session
                for (const [file, lines] of this.breakpoints.entries()) {
                    for (const line of lines) {
                        await this.sendBreakpointAdd(file, line);
                    }
                }
                
                // Start polling for status
                this.startStatusPolling();
                
            } else {
                throw new Error(data.error || 'Failed to start debug session');
            }
        } catch (error) {
            console.error('[Debugger] Error starting debug:', error);
            alert(`Failed to start debugger: ${error.message}\n\nMake sure debugger-backend.js is running on port 3003.`);
        }
    }
    
    getDebugType(language) {
        const typeMap = {
            'powershell': 'powershell',
            'javascript': 'node',
            'typescript': 'node',
            'python': 'python'
        };
        return typeMap[language.toLowerCase()];
    }
    
    startStatusPolling() {
        // Poll debug status every 500ms
        this.statusInterval = setInterval(async () => {
            if (!this.sessionId) {
                clearInterval(this.statusInterval);
                return;
            }
            
            await this.updateDebugStatus();
            await this.updateVariables();
            await this.updateCallStack();
        }, 500);
    }
    
    async updateDebugStatus() {
        try {
            const response = await fetch('http://localhost:3003/api/debug/status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.sessionId })
            });
            
            const data = await response.json();
            if (data.success) {
                const status = data.status;
                
                if (status.isPaused !== this.isPaused) {
                    this.isPaused = status.isPaused;
                    
                    if (this.isPaused) {
                        this.currentLine = status.currentLine;
                        this.highlightCurrentLine();
                        
                        // Enable step controls
                        document.getElementById('debugContinueBtn').disabled = false;
                        document.getElementById('debugStepOverBtn').disabled = false;
                        document.getElementById('debugStepIntoBtn').disabled = false;
                        document.getElementById('debugStepOutBtn').disabled = false;
                    } else {
                        // Disable step controls
                        document.getElementById('debugContinueBtn').disabled = true;
                        document.getElementById('debugStepOverBtn').disabled = true;
                        document.getElementById('debugStepIntoBtn').disabled = true;
                        document.getElementById('debugStepOutBtn').disabled = true;
                    }
                }
            }
        } catch (error) {
            console.error('[Debugger] Error updating status:', error);
        }
    }

    async stopDebugging() {
        console.log('[Debugger] Stopping debug session...');
        
        // Stop polling
        if (this.statusInterval) {
            clearInterval(this.statusInterval);
            this.statusInterval = null;
        }
        
        // Stop backend session
        if (this.sessionId) {
            try {
                await fetch('http://localhost:3003/api/debug/stop', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sessionId: this.sessionId })
                });
            } catch (error) {
                console.error('[Debugger] Error stopping session:', error);
            }
            
            this.sessionId = null;
        }
        
        this.isDebugging = false;
        this.isPaused = false;
        this.currentLine = null;
        this.currentFile = null;
        
        // Disable debug controls
        document.getElementById('debugStopBtn').disabled = true;
        document.getElementById('debugRestartBtn').disabled = true;
        document.getElementById('debugContinueBtn').disabled = true;
        document.getElementById('debugStepOverBtn').disabled = true;
        document.getElementById('debugStepIntoBtn').disabled = true;
        document.getElementById('debugStepOutBtn').disabled = true;
        document.getElementById('debugStartBtn').disabled = false;
        
        // Clear state
        this.callStack = [];
        this.variables = {};
        
        this.updateCallStack();
        this.updateVariables();
    }

    async restartDebugging() {
        console.log('[Debugger] Restarting debug session...');
        await this.stopDebugging();
        await this.startDebugging();
    }

    async continue() {
        console.log('[Debugger] Continue execution...');
        
        if (!this.sessionId) return;
        
        try {
            const response = await fetch('http://localhost:3003/api/debug/continue', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.sessionId })
            });
            
            const data = await response.json();
            if (data.success) {
                this.isPaused = false;
                
                // Disable step controls
                document.getElementById('debugContinueBtn').disabled = true;
                document.getElementById('debugStepOverBtn').disabled = true;
                document.getElementById('debugStepIntoBtn').disabled = true;
                document.getElementById('debugStepOutBtn').disabled = true;
            }
        } catch (error) {
            console.error('[Debugger] Error continuing:', error);
        }
    }

    async stepOver() {
        console.log('[Debugger] Step over...');
        
        if (!this.sessionId) return;
        
        try {
            const response = await fetch('http://localhost:3003/api/debug/step-over', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.sessionId })
            });
            
            const data = await response.json();
            if (data.success) {
                // State will update via polling
            }
        } catch (error) {
            console.error('[Debugger] Error stepping over:', error);
        }
    }

    async stepInto() {
        console.log('[Debugger] Step into...');
        
        if (!this.sessionId) return;
        
        try {
            const response = await fetch('http://localhost:3003/api/debug/step-into', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.sessionId })
            });
            
            const data = await response.json();
            if (data.success) {
                // State will update via polling
            }
        } catch (error) {
            console.error('[Debugger] Error stepping into:', error);
        }
    }

    async stepOut() {
        console.log('[Debugger] Step out...');
        
        if (!this.sessionId) return;
        
        try {
            const response = await fetch('http://localhost:3003/api/debug/step-out', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.sessionId })
            });
            
            const data = await response.json();
            if (data.success) {
                // State will update via polling
            }
        } catch (error) {
            console.error('[Debugger] Error stepping out:', error);
        }
    }

    hitBreakpoint(file, line) {
        console.log('[Debugger] Hit breakpoint:', file, line);
        
        this.isPaused = true;
        this.currentFile = file;
        this.currentLine = line;
        
        // Enable step controls
        document.getElementById('debugContinueBtn').disabled = false;
        document.getElementById('debugStepOverBtn').disabled = false;
        document.getElementById('debugStepIntoBtn').disabled = false;
        document.getElementById('debugStepOutBtn').disabled = false;
        
        // Highlight current line
        this.highlightCurrentLine();
        
        // Show notification
        this.showPausedNotification(`Paused at ${file}:${line}`);
    }

    highlightCurrentLine() {
        if (!this.currentLine) return;
        
        if (window.ide && window.ide.editorManager && window.ide.editorManager.currentEditor) {
            const editor = window.ide.editorManager.currentEditor.instance;
            if (editor && editor.deltaDecorations) {
                editor.deltaDecorations([], [{
                    range: new monaco.Range(this.currentLine, 1, this.currentLine, 1),
                    options: {
                        isWholeLine: true,
                        className: 'debug-current-line',
                        glyphMarginClassName: 'debug-current-line-glyph'
                    }
                }]);
                
                editor.revealLineInCenter(this.currentLine);
            }
        }
    }

    // ==================== VARIABLES & WATCH ====================

    async updateVariables() {
        const list = document.getElementById('debugVariablesList');
        
        if (!this.isDebugging) {
            list.innerHTML = '<div class="debug-empty">No variables in current scope</div>';
            return;
        }
        
        if (!this.sessionId) return;
        
        try {
            const response = await fetch('http://localhost:3003/api/debug/variables', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.sessionId })
            });
            
            const data = await response.json();
            if (data.success && data.variables) {
                this.variables = data.variables;
                
                if (Object.keys(this.variables).length === 0) {
                    list.innerHTML = '<div class="debug-empty">No variables in current scope</div>';
                    return;
                }
                
                const html = Object.entries(this.variables).map(([name, info]) => `
                    <div class="debug-variable-item">
                        <span class="debug-var-name">${name}</span>
                        <span class="debug-var-type">${info.type || 'unknown'}</span>
                        <span class="debug-var-value">${this.escapeHtml(JSON.stringify(info.value))}</span>
                    </div>
                `).join('');
                
                list.innerHTML = html;
            }
        } catch (error) {
            console.error('[Debugger] Error updating variables:', error);
        }
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    addWatchExpression() {
        const expr = prompt('Enter expression to watch:');
        if (!expr) return;
        
        this.watchedVariables.push({ expression: expr, value: 'undefined' });
        this.updateWatchList();
    }

    updateWatchList() {
        const list = document.getElementById('debugWatchList');
        
        if (this.watchedVariables.length === 0) {
            list.innerHTML = '<div class="debug-empty">No watch expressions</div>';
            return;
        }
        
        const html = this.watchedVariables.map((watch, index) => `
            <div class="debug-watch-item">
                <span class="debug-watch-expr">${watch.expression}</span>
                <span class="debug-watch-value">${watch.value}</span>
                <button class="debug-watch-remove" onclick="debuggerPanel.removeWatch(${index})" title="Remove">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                        <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                    </svg>
                </button>
            </div>
        `).join('');
        
        list.innerHTML = html;
    }

    removeWatch(index) {
        this.watchedVariables.splice(index, 1);
        this.updateWatchList();
    }

    // ==================== CALL STACK ====================

    async updateCallStack() {
        const list = document.getElementById('debugCallStackList');
        
        if (!this.isDebugging) {
            list.innerHTML = '<div class="debug-empty">Not debugging</div>';
            return;
        }
        
        if (!this.sessionId) return;
        
        try {
            const response = await fetch('http://localhost:3003/api/debug/callstack', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: this.sessionId })
            });
            
            const data = await response.json();
            if (data.success && data.callStack) {
                this.callStack = data.callStack;
                
                if (this.callStack.length === 0) {
                    list.innerHTML = '<div class="debug-empty">Not debugging</div>';
                    return;
                }
                
                const html = this.callStack.map((frame, index) => `
                    <div class="debug-stack-frame" onclick="debuggerPanel.selectStackFrame(${index})">
                        <span class="debug-frame-function">${this.escapeHtml(frame.function || 'anonymous')}</span>
                        <span class="debug-frame-location">${this.escapeHtml(frame.file)}:${frame.line}</span>
                    </div>
                `).join('');
                
                list.innerHTML = html;
            }
        } catch (error) {
            console.error('[Debugger] Error updating call stack:', error);
        }
    }

    selectStackFrame(index) {
        const frame = this.callStack[index];
        console.log('[Debugger] Selected stack frame:', frame);
        
        // Update variables for this frame
        // Navigate to file:line
        this.goToBreakpoint(frame.file, frame.line);
    }

    // ==================== UI MANAGEMENT ====================

    switchTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.debug-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.debug-content').forEach(content => content.classList.remove('active'));
        
        // Show selected tab
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`debug${tabName.charAt(0).toUpperCase() + tabName.slice(1)}`).classList.add('active');
    }

    showPausedNotification(message) {
        console.log('[Debugger] Paused:', message);
        // Could show toast notification
    }

    setupEventListeners() {
        // Debug controls
        document.getElementById('debugStartBtn')?.addEventListener('click', () => this.startDebugging());
        document.getElementById('debugStopBtn')?.addEventListener('click', () => this.stopDebugging());
        document.getElementById('debugRestartBtn')?.addEventListener('click', () => this.restartDebugging());
        document.getElementById('debugContinueBtn')?.addEventListener('click', () => this.continue());
        document.getElementById('debugStepOverBtn')?.addEventListener('click', () => this.stepOver());
        document.getElementById('debugStepIntoBtn')?.addEventListener('click', () => this.stepInto());
        document.getElementById('debugStepOutBtn')?.addEventListener('click', () => this.stepOut());
        
        // Tabs
        document.querySelectorAll('.debug-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchTab(tab.dataset.tab);
            });
        });
        
        // Actions
        document.getElementById('addWatchBtn')?.addEventListener('click', () => this.addWatchExpression());
        document.getElementById('clearBreakpointsBtn')?.addEventListener('click', () => this.clearAllBreakpoints());
        document.getElementById('refreshVariablesBtn')?.addEventListener('click', () => this.updateVariables());
        
        // Close panel
        document.getElementById('debuggerPanelClose')?.addEventListener('click', () => {
            document.getElementById('debuggerPanel')?.classList.remove('show');
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'F5' && !e.shiftKey && !e.ctrlKey) {
                e.preventDefault();
                if (this.isDebugging && this.isPaused) {
                    this.continue();
                } else if (!this.isDebugging) {
                    this.startDebugging();
                }
            } else if (e.key === 'F5' && e.shiftKey) {
                e.preventDefault();
                this.stopDebugging();
            } else if (e.key === 'F5' && e.ctrlKey && e.shiftKey) {
                e.preventDefault();
                this.restartDebugging();
            } else if (e.key === 'F10') {
                e.preventDefault();
                this.stepOver();
            } else if (e.key === 'F11' && !e.shiftKey) {
                e.preventDefault();
                this.stepInto();
            } else if (e.key === 'F11' && e.shiftKey) {
                e.preventDefault();
                this.stepOut();
            }
        });
    }
}

// Create global instance
window.debuggerPanel = new DebuggerPanel();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DebuggerPanel;
}

