// Debugger Backend System for MyCopilot-IDE
// VS Code-level debugging with breakpoints, variables, and call stack

const { ipcRenderer } = require('electron');
const path = require('path');

class DebuggerBackendSystem {
    constructor() {
        this.isDebugging = false;
        this.debuggerProcess = null;
        this.breakpoints = new Map();
        this.watchExpressions = [];
        this.callStack = [];
        this.variables = new Map();
        this.threads = [];
        this.currentThread = null;
        this.currentFrame = 0;
        this.debugConfigurations = [];
        this.activeConfiguration = null;
        
        this.setupEventListeners();
        this.initializeDebuggerUI();
    }

    setupEventListeners() {
        // Listen for debug commands
        document.addEventListener('debug-start', () => {
            this.startDebugging();
        });

        document.addEventListener('debug-stop', () => {
            this.stopDebugging();
        });

        document.addEventListener('debug-restart', () => {
            this.restartDebugging();
        });

        document.addEventListener('debug-step-over', () => {
            this.stepOver();
        });

        document.addEventListener('debug-step-into', () => {
            this.stepInto();
        });

        document.addEventListener('debug-step-out', () => {
            this.stepOut();
        });

        document.addEventListener('debug-continue', () => {
            this.continue();
        });

        document.addEventListener('debug-pause', () => {
            this.pause();
        });

        // Listen for breakpoint events
        document.addEventListener('toggle-breakpoint', (event) => {
            this.toggleBreakpoint(event.detail);
        });

        // Listen for debug panel toggle
        document.addEventListener('toggle-debug', () => {
            this.toggleDebugPanel();
        });

        // Listen for file open events to show breakpoints
        document.addEventListener('file-opened', (event) => {
            this.updateBreakpointsForFile(event.detail.file.path);
        });
    }

    initializeDebuggerUI() {
        // Create debug panel if it doesn't exist
        if (!document.getElementById('debug-panel')) {
            this.createDebugPanel();
        }
    }

    createDebugPanel() {
        const panel = document.createElement('div');
        panel.id = 'debug-panel';
        panel.className = 'debug-panel';
        panel.innerHTML = `
            <div class="debug-panel-header">
                <h3>Debug</h3>
                <button class="debug-panel-close">×</button>
            </div>
            <div class="debug-panel-content">
                <div class="debug-config-section">
                    <div class="section-header">
                        <h4>Configuration</h4>
                        <div class="config-actions">
                            <select id="debug-config-select" class="debug-config-select">
                                <option value="">Select configuration...</option>
                                <option value="node">Node.js</option>
                                <option value="python">Python</option>
                                <option value="chrome">Chrome</option>
                                <option value="firefox">Firefox</option>
                            </select>
                            <button id="debug-start-btn" class="debug-action-btn">▶️ Start</button>
                            <button id="debug-stop-btn" class="debug-action-btn" disabled>⏹️ Stop</button>
                        </div>
                    </div>
                </div>

                <div class="debug-controls-section" id="debug-controls-section" style="display: none;">
                    <div class="section-header">
                        <h4>Debug Controls</h4>
                        <div class="debug-actions">
                            <button id="debug-continue-btn" class="debug-action-btn">▶️ Continue</button>
                            <button id="debug-pause-btn" class="debug-action-btn">⏸️ Pause</button>
                            <button id="debug-step-over-btn" class="debug-action-btn">➡️ Step Over</button>
                            <button id="debug-step-into-btn" class="debug-action-btn">⬇️ Step Into</button>
                            <button id="debug-step-out-btn" class="debug-action-btn">⬆️ Step Out</button>
                            <button id="debug-restart-btn" class="debug-action-btn">🔄 Restart</button>
                        </div>
                    </div>
                </div>

                <div class="debug-variables-section" id="debug-variables-section" style="display: none;">
                    <div class="section-header">
                        <h4>Variables</h4>
                        <button id="debug-refresh-variables-btn" class="debug-action-btn">🔄 Refresh</button>
                    </div>
                    <div class="debug-variables-list" id="debug-variables-list"></div>
                </div>

                <div class="debug-watch-section" id="debug-watch-section" style="display: none;">
                    <div class="section-header">
                        <h4>Watch</h4>
                        <button id="debug-add-watch-btn" class="debug-action-btn">➕ Add</button>
                    </div>
                    <div class="debug-watch-list" id="debug-watch-list"></div>
                </div>

                <div class="debug-callstack-section" id="debug-callstack-section" style="display: none;">
                    <div class="section-header">
                        <h4>Call Stack</h4>
                        <button id="debug-refresh-callstack-btn" class="debug-action-btn">🔄 Refresh</button>
                    </div>
                    <div class="debug-callstack-list" id="debug-callstack-list"></div>
                </div>

                <div class="debug-breakpoints-section" id="debug-breakpoints-section" style="display: none;">
                    <div class="section-header">
                        <h4>Breakpoints</h4>
                        <button id="debug-remove-all-breakpoints-btn" class="debug-action-btn">🗑️ Remove All</button>
                    </div>
                    <div class="debug-breakpoints-list" id="debug-breakpoints-list"></div>
                </div>

                <div class="debug-console-section" id="debug-console-section" style="display: none;">
                    <div class="section-header">
                        <h4>Debug Console</h4>
                        <button id="debug-clear-console-btn" class="debug-action-btn">🗑️ Clear</button>
                    </div>
                    <div class="debug-console-content" id="debug-console-content"></div>
                    <div class="debug-console-input">
                        <input type="text" id="debug-console-input" placeholder="Enter expression to evaluate..." />
                        <button id="debug-evaluate-btn" class="debug-action-btn">Evaluate</button>
                    </div>
                </div>

                <div class="debug-threads-section" id="debug-threads-section" style="display: none;">
                    <div class="section-header">
                        <h4>Threads</h4>
                    </div>
                    <div class="debug-threads-list" id="debug-threads-list"></div>
                </div>
            </div>
        `;

        document.body.appendChild(panel);
        this.setupDebugPanelEvents(panel);
    }

    setupDebugPanelEvents(panel) {
        // Close button
        panel.querySelector('.debug-panel-close').onclick = () => {
            this.closeDebugPanel();
        };

        // Debug actions
        panel.querySelector('#debug-start-btn').onclick = () => {
            this.startDebugging();
        };

        panel.querySelector('#debug-stop-btn').onclick = () => {
            this.stopDebugging();
        };

        panel.querySelector('#debug-continue-btn').onclick = () => {
            this.continue();
        };

        panel.querySelector('#debug-pause-btn').onclick = () => {
            this.pause();
        };

        panel.querySelector('#debug-step-over-btn').onclick = () => {
            this.stepOver();
        };

        panel.querySelector('#debug-step-into-btn').onclick = () => {
            this.stepInto();
        };

        panel.querySelector('#debug-step-out-btn').onclick = () => {
            this.stepOut();
        };

        panel.querySelector('#debug-restart-btn').onclick = () => {
            this.restartDebugging();
        };

        panel.querySelector('#debug-refresh-variables-btn').onclick = () => {
            this.refreshVariables();
        };

        panel.querySelector('#debug-add-watch-btn').onclick = () => {
            this.addWatchExpression();
        };

        panel.querySelector('#debug-refresh-callstack-btn').onclick = () => {
            this.refreshCallStack();
        };

        panel.querySelector('#debug-remove-all-breakpoints-btn').onclick = () => {
            this.removeAllBreakpoints();
        };

        panel.querySelector('#debug-clear-console-btn').onclick = () => {
            this.clearDebugConsole();
        };

        panel.querySelector('#debug-evaluate-btn').onclick = () => {
            this.evaluateExpression();
        };

        // Configuration select
        panel.querySelector('#debug-config-select').onchange = (event) => {
            this.selectDebugConfiguration(event.target.value);
        };

        // Console input
        const consoleInput = panel.querySelector('#debug-console-input');
        consoleInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                this.evaluateExpression();
            }
        });
    }

    async startDebugging() {
        try {
            const config = this.activeConfiguration || 'node';
            
            // Initialize debugger process
            this.debuggerProcess = await ipcRenderer.invoke('debugger-start', {
                type: config,
                workspacePath: await this.getCurrentWorkspace(),
                breakpoints: Array.from(this.breakpoints.values())
            });

            this.isDebugging = true;
            this.updateDebugInterface();
            this.showNotification('Debugging started');
            
            // Set up debugger event listeners
            this.setupDebuggerEventListeners();
            
        } catch (error) {
            console.error('Failed to start debugging:', error);
            this.showError('Failed to start debugging: ' + error.message);
        }
    }

    async stopDebugging() {
        try {
            if (this.debuggerProcess) {
                await ipcRenderer.invoke('debugger-stop', this.debuggerProcess.id);
                this.debuggerProcess = null;
            }

            this.isDebugging = false;
            this.updateDebugInterface();
            this.showNotification('Debugging stopped');
            
        } catch (error) {
            console.error('Failed to stop debugging:', error);
            this.showError('Failed to stop debugging: ' + error.message);
        }
    }

    async restartDebugging() {
        await this.stopDebugging();
        await this.startDebugging();
    }

    async stepOver() {
        try {
            await ipcRenderer.invoke('debugger-step-over', this.debuggerProcess.id);
            await this.refreshDebugState();
        } catch (error) {
            console.error('Failed to step over:', error);
            this.showError('Failed to step over: ' + error.message);
        }
    }

    async stepInto() {
        try {
            await ipcRenderer.invoke('debugger-step-into', this.debuggerProcess.id);
            await this.refreshDebugState();
        } catch (error) {
            console.error('Failed to step into:', error);
            this.showError('Failed to step into: ' + error.message);
        }
    }

    async stepOut() {
        try {
            await ipcRenderer.invoke('debugger-step-out', this.debuggerProcess.id);
            await this.refreshDebugState();
        } catch (error) {
            console.error('Failed to step out:', error);
            this.showError('Failed to step out: ' + error.message);
        }
    }

    async continue() {
        try {
            await ipcRenderer.invoke('debugger-continue', this.debuggerProcess.id);
            await this.refreshDebugState();
        } catch (error) {
            console.error('Failed to continue:', error);
            this.showError('Failed to continue: ' + error.message);
        }
    }

    async pause() {
        try {
            await ipcRenderer.invoke('debugger-pause', this.debuggerProcess.id);
            await this.refreshDebugState();
        } catch (error) {
            console.error('Failed to pause:', error);
            this.showError('Failed to pause: ' + error.message);
        }
    }

    setupDebuggerEventListeners() {
        // Listen for debugger events from main process
        ipcRenderer.on('debugger-breakpoint-hit', (event, data) => {
            this.handleBreakpointHit(data);
        });

        ipcRenderer.on('debugger-exception', (event, data) => {
            this.handleException(data);
        });

        ipcRenderer.on('debugger-stopped', (event, data) => {
            this.handleDebuggerStopped(data);
        });

        ipcRenderer.on('debugger-output', (event, data) => {
            this.handleDebuggerOutput(data);
        });
    }

    handleBreakpointHit(data) {
        this.currentFrame = data.frameId || 0;
        this.updateDebugInterface();
        this.highlightCurrentLine(data.file, data.line);
        this.showNotification(`Breakpoint hit in ${path.basename(data.file)}:${data.line}`);
    }

    handleException(data) {
        this.showError(`Exception: ${data.message}`);
        this.logToDebugConsole(`Exception: ${data.message}`, 'error');
    }

    handleDebuggerStopped(data) {
        this.isDebugging = false;
        this.updateDebugInterface();
        this.showNotification('Debugger stopped');
    }

    handleDebuggerOutput(data) {
        this.logToDebugConsole(data.output, data.type || 'info');
    }

    async toggleBreakpoint(filePath, line) {
        const breakpointKey = `${filePath}:${line}`;
        
        if (this.breakpoints.has(breakpointKey)) {
            // Remove breakpoint
            await this.removeBreakpoint(filePath, line);
        } else {
            // Add breakpoint
            await this.addBreakpoint(filePath, line);
        }
    }

    async addBreakpoint(filePath, line, condition = null) {
        const breakpointKey = `${filePath}:${line}`;
        
        try {
            const breakpoint = {
                id: breakpointKey,
                file: filePath,
                line: line,
                condition: condition,
                enabled: true,
                hitCount: 0
            };

            this.breakpoints.set(breakpointKey, breakpoint);

            if (this.isDebugging) {
                await ipcRenderer.invoke('debugger-set-breakpoint', {
                    processId: this.debuggerProcess.id,
                    breakpoint: breakpoint
                });
            }

            this.updateBreakpointsForFile(filePath);
            this.renderBreakpoints();
            
        } catch (error) {
            console.error('Failed to add breakpoint:', error);
            this.showError('Failed to add breakpoint: ' + error.message);
        }
    }

    async removeBreakpoint(filePath, line) {
        const breakpointKey = `${filePath}:${line}`;
        
        try {
            this.breakpoints.delete(breakpointKey);

            if (this.isDebugging) {
                await ipcRenderer.invoke('debugger-remove-breakpoint', {
                    processId: this.debuggerProcess.id,
                    file: filePath,
                    line: line
                });
            }

            this.updateBreakpointsForFile(filePath);
            this.renderBreakpoints();
            
        } catch (error) {
            console.error('Failed to remove breakpoint:', error);
            this.showError('Failed to remove breakpoint: ' + error.message);
        }
    }

    async removeAllBreakpoints() {
        try {
            const breakpoints = Array.from(this.breakpoints.values());
            
            for (const breakpoint of breakpoints) {
                await this.removeBreakpoint(breakpoint.file, breakpoint.line);
            }
            
            this.showNotification('All breakpoints removed');
        } catch (error) {
            console.error('Failed to remove all breakpoints:', error);
            this.showError('Failed to remove all breakpoints: ' + error.message);
        }
    }

    updateBreakpointsForFile(filePath) {
        // Update breakpoint indicators in editor
        const event = new CustomEvent('update-breakpoints', {
            detail: {
                filePath: filePath,
                breakpoints: Array.from(this.breakpoints.values())
                    .filter(bp => bp.file === filePath)
            }
        });
        document.dispatchEvent(event);
    }

    async refreshDebugState() {
        if (!this.isDebugging || !this.debuggerProcess) return;

        try {
            const state = await ipcRenderer.invoke('debugger-get-state', this.debuggerProcess.id);
            
            this.callStack = state.callStack || [];
            this.variables = new Map(Object.entries(state.variables || {}));
            this.threads = state.threads || [];
            
            this.renderCallStack();
            this.renderVariables();
            this.renderThreads();
            
        } catch (error) {
            console.error('Failed to refresh debug state:', error);
        }
    }

    async refreshVariables() {
        await this.refreshDebugState();
    }

    async refreshCallStack() {
        await this.refreshDebugState();
    }

    addWatchExpression() {
        const expression = prompt('Enter expression to watch:');
        if (expression) {
            this.watchExpressions.push({
                expression: expression,
                value: null,
                id: Date.now()
            });
            this.renderWatchExpressions();
            this.evaluateWatchExpressions();
        }
    }

    async evaluateWatchExpressions() {
        if (!this.isDebugging || !this.debuggerProcess) return;

        for (const watch of this.watchExpressions) {
            try {
                const value = await ipcRenderer.invoke('debugger-evaluate', {
                    processId: this.debuggerProcess.id,
                    expression: watch.expression,
                    frameId: this.currentFrame
                });
                watch.value = value;
            } catch (error) {
                watch.value = `Error: ${error.message}`;
            }
        }

        this.renderWatchExpressions();
    }

    async evaluateExpression() {
        const input = document.getElementById('debug-console-input');
        const expression = input.value.trim();
        
        if (!expression || !this.isDebugging || !this.debuggerProcess) return;

        try {
            const result = await ipcRenderer.invoke('debugger-evaluate', {
                processId: this.debuggerProcess.id,
                expression: expression,
                frameId: this.currentFrame
            });
            
            this.logToDebugConsole(`> ${expression}`, 'input');
            this.logToDebugConsole(`${result}`, 'output');
            
        } catch (error) {
            this.logToDebugConsole(`Error: ${error.message}`, 'error');
        }

        input.value = '';
    }

    logToDebugConsole(message, type = 'info') {
        const consoleContent = document.getElementById('debug-console-content');
        if (!consoleContent) return;

        const logEntry = document.createElement('div');
        logEntry.className = `debug-console-entry ${type}`;
        
        const timestamp = new Date().toLocaleTimeString();
        logEntry.innerHTML = `
            <span class="console-timestamp">[${timestamp}]</span>
            <span class="console-message">${message}</span>
        `;

        consoleContent.appendChild(logEntry);
        consoleContent.scrollTop = consoleContent.scrollHeight;
    }

    clearDebugConsole() {
        const consoleContent = document.getElementById('debug-console-content');
        if (consoleContent) {
            consoleContent.innerHTML = '';
        }
    }

    highlightCurrentLine(filePath, line) {
        const event = new CustomEvent('highlight-debug-line', {
            detail: {
                filePath: filePath,
                line: line
            }
        });
        document.dispatchEvent(event);
    }

    renderBreakpoints() {
        const breakpointsList = document.getElementById('debug-breakpoints-list');
        if (!breakpointsList) return;

        breakpointsList.innerHTML = '';

        this.breakpoints.forEach(breakpoint => {
            const item = document.createElement('div');
            item.className = 'debug-breakpoint-item';
            
            item.innerHTML = `
                <div class="breakpoint-info">
                    <span class="breakpoint-file">${path.basename(breakpoint.file)}</span>
                    <span class="breakpoint-line">Line ${breakpoint.line}</span>
                    ${breakpoint.condition ? `<span class="breakpoint-condition">Condition: ${breakpoint.condition}</span>` : ''}
                </div>
                <div class="breakpoint-actions">
                    <button class="breakpoint-action" onclick="debugBackend.editBreakpoint('${breakpoint.id}')">Edit</button>
                    <button class="breakpoint-action" onclick="debugBackend.removeBreakpoint('${breakpoint.file}', ${breakpoint.line})">Remove</button>
                </div>
            `;

            breakpointsList.appendChild(item);
        });
    }

    renderVariables() {
        const variablesList = document.getElementById('debug-variables-list');
        if (!variablesList) return;

        variablesList.innerHTML = '';

        this.variables.forEach((value, name) => {
            const item = document.createElement('div');
            item.className = 'debug-variable-item';
            
            const displayValue = this.formatVariableValue(value);
            
            item.innerHTML = `
                <div class="variable-info">
                    <span class="variable-name">${name}</span>
                    <span class="variable-value">${displayValue}</span>
                </div>
                <div class="variable-actions">
                    <button class="variable-action" onclick="debugBackend.addToWatch('${name}')">Watch</button>
                </div>
            `;

            variablesList.appendChild(item);
        });
    }

    renderWatchExpressions() {
        const watchList = document.getElementById('debug-watch-list');
        if (!watchList) return;

        watchList.innerHTML = '';

        this.watchExpressions.forEach(watch => {
            const item = document.createElement('div');
            item.className = 'debug-watch-item';
            
            const displayValue = this.formatVariableValue(watch.value);
            
            item.innerHTML = `
                <div class="watch-info">
                    <span class="watch-expression">${watch.expression}</span>
                    <span class="watch-value">${displayValue}</span>
                </div>
                <div class="watch-actions">
                    <button class="watch-action" onclick="debugBackend.removeWatch(${watch.id})">Remove</button>
                </div>
            `;

            watchList.appendChild(item);
        });
    }

    renderCallStack() {
        const callStackList = document.getElementById('debug-callstack-list');
        if (!callStackList) return;

        callStackList.innerHTML = '';

        this.callStack.forEach((frame, index) => {
            const item = document.createElement('div');
            item.className = `debug-callstack-item ${index === this.currentFrame ? 'active' : ''}`;
            
            item.innerHTML = `
                <div class="frame-info">
                    <span class="frame-function">${frame.function || 'anonymous'}</span>
                    <span class="frame-file">${frame.file ? path.basename(frame.file) : 'unknown'}</span>
                    <span class="frame-line">Line ${frame.line}</span>
                </div>
                <div class="frame-actions">
                    <button class="frame-action" onclick="debugBackend.selectFrame(${index})">Select</button>
                </div>
            `;

            callStackList.appendChild(item);
        });
    }

    renderThreads() {
        const threadsList = document.getElementById('debug-threads-list');
        if (!threadsList) return;

        threadsList.innerHTML = '';

        this.threads.forEach(thread => {
            const item = document.createElement('div');
            item.className = `debug-thread-item ${thread.id === this.currentThread ? 'active' : ''}`;
            
            item.innerHTML = `
                <div class="thread-info">
                    <span class="thread-id">Thread ${thread.id}</span>
                    <span class="thread-name">${thread.name || 'Main'}</span>
                    <span class="thread-status">${thread.status || 'running'}</span>
                </div>
                <div class="thread-actions">
                    <button class="thread-action" onclick="debugBackend.selectThread(${thread.id})">Select</button>
                </div>
            `;

            threadsList.appendChild(item);
        });
    }

    formatVariableValue(value) {
        if (value === null) return 'null';
        if (value === undefined) return 'undefined';
        if (typeof value === 'string') return `"${value}"`;
        if (typeof value === 'object') {
            try {
                return JSON.stringify(value, null, 2);
            } catch (error) {
                return '[Object]';
            }
        }
        return String(value);
    }

    selectDebugConfiguration(configType) {
        this.activeConfiguration = configType;
    }

    selectFrame(frameIndex) {
        this.currentFrame = frameIndex;
        this.renderCallStack();
        this.refreshVariables();
    }

    selectThread(threadId) {
        this.currentThread = threadId;
        this.renderThreads();
    }

    addToWatch(variableName) {
        this.watchExpressions.push({
            expression: variableName,
            value: null,
            id: Date.now()
        });
        this.renderWatchExpressions();
        this.evaluateWatchExpressions();
    }

    removeWatch(watchId) {
        this.watchExpressions = this.watchExpressions.filter(watch => watch.id !== watchId);
        this.renderWatchExpressions();
    }

    editBreakpoint(breakpointId) {
        const breakpoint = Array.from(this.breakpoints.values()).find(bp => bp.id === breakpointId);
        if (!breakpoint) return;

        const condition = prompt('Enter breakpoint condition (optional):', breakpoint.condition || '');
        if (condition !== null) {
            breakpoint.condition = condition;
            this.renderBreakpoints();
        }
    }

    updateDebugInterface() {
        const startBtn = document.getElementById('debug-start-btn');
        const stopBtn = document.getElementById('debug-stop-btn');
        const controlsSection = document.getElementById('debug-controls-section');
        const variablesSection = document.getElementById('debug-variables-section');
        const watchSection = document.getElementById('debug-watch-section');
        const callStackSection = document.getElementById('debug-callstack-section');
        const breakpointsSection = document.getElementById('debug-breakpoints-section');
        const consoleSection = document.getElementById('debug-console-section');
        const threadsSection = document.getElementById('debug-threads-section');

        if (this.isDebugging) {
            if (startBtn) startBtn.disabled = true;
            if (stopBtn) stopBtn.disabled = false;
            if (controlsSection) controlsSection.style.display = 'block';
            if (variablesSection) variablesSection.style.display = 'block';
            if (watchSection) watchSection.style.display = 'block';
            if (callStackSection) callStackSection.style.display = 'block';
            if (breakpointsSection) breakpointsSection.style.display = 'block';
            if (consoleSection) consoleSection.style.display = 'block';
            if (threadsSection) threadsSection.style.display = 'block';
        } else {
            if (startBtn) startBtn.disabled = false;
            if (stopBtn) stopBtn.disabled = true;
            if (controlsSection) controlsSection.style.display = 'none';
            if (variablesSection) variablesSection.style.display = 'none';
            if (watchSection) watchSection.style.display = 'none';
            if (callStackSection) callStackSection.style.display = 'none';
            if (breakpointsSection) breakpointsSection.style.display = 'block';
            if (consoleSection) consoleSection.style.display = 'none';
            if (threadsSection) threadsSection.style.display = 'none';
        }

        // Always show breakpoints section
        if (breakpointsSection) {
            breakpointsSection.style.display = 'block';
            this.renderBreakpoints();
        }
    }

    toggleDebugPanel() {
        const panel = document.getElementById('debug-panel');
        if (!panel) return;

        const isVisible = panel.style.display !== 'none';
        panel.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            this.updateDebugInterface();
        }
    }

    closeDebugPanel() {
        const panel = document.getElementById('debug-panel');
        if (panel) {
            panel.style.display = 'none';
        }
    }

    async getCurrentWorkspace() {
        try {
            return await ipcRenderer.invoke('get-current-workspace');
        } catch (error) {
            console.error('Failed to get current workspace:', error);
            return null;
        }
    }

    // Public API
    getBreakpoints() {
        return Array.from(this.breakpoints.values());
    }

    getWatchExpressions() {
        return this.watchExpressions;
    }

    getCallStack() {
        return this.callStack;
    }

    getVariables() {
        return Array.from(this.variables.entries());
    }

    getThreads() {
        return this.threads;
    }

    isDebuggingActive() {
        return this.isDebugging;
    }

    getCurrentFrame() {
        return this.currentFrame;
    }

    getCurrentThread() {
        return this.currentThread;
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'debug-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    showError(message) {
        const notification = document.createElement('div');
        notification.className = 'debug-error-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// Global debugger backend system instance
window.debugBackend = new DebuggerBackendSystem();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DebuggerBackendSystem;
}
