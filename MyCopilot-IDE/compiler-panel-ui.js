/**
 * Compiler Panel UI for MyCopilot-IDE
 * Professional VS Code-level compiler interface
 * Integrates with built-in compilers and unified interface
 */

class CompilerPanelUI {
    constructor(container, unifiedCompilerInterface) {
        this.container = container;
        this.unifiedCompiler = unifiedCompilerInterface;
        this.currentFile = null;
        this.compilationResults = [];
        this.isCompiling = false;
        this.autoCompile = false;
        this.compilerSettings = {
            optimize: false,
            warnings: true,
            debugInfo: false,
            cache: true
        };
        
        this.initializeUI();
        this.setupEventListeners();
        this.loadCompilerData();
    }

    initializeUI() {
        this.container.innerHTML = `
            <div class="compiler-panel">
                <!-- Header -->
                <div class="compiler-header">
                    <h3>Built-in Compiler System</h3>
                    <div class="compiler-controls">
                        <button id="compile-btn" class="btn btn-primary" disabled>
                            <i class="icon-compile"></i> Compile
                        </button>
                        <button id="run-btn" class="btn btn-success" disabled>
                            <i class="icon-play"></i> Run
                        </button>
                        <button id="compile-run-btn" class="btn btn-info" disabled>
                            <i class="icon-compile-run"></i> Compile & Run
                        </button>
                        <button id="settings-btn" class="btn btn-secondary">
                            <i class="icon-settings"></i> Settings
                        </button>
                    </div>
                </div>

                <!-- Status Bar -->
                <div class="compiler-status-bar">
                    <div class="status-item">
                        <span class="status-label">Language:</span>
                        <span id="current-language" class="status-value">None</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">Compiler:</span>
                        <span id="compiler-status" class="status-value">Built-in</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">Status:</span>
                        <span id="compilation-status" class="status-value">Ready</span>
                    </div>
                    <div class="status-item">
                        <label class="auto-compile-toggle">
                            <input type="checkbox" id="auto-compile"> Auto-compile
                        </label>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="compiler-tabs">
                    <button class="tab-btn active" data-tab="compilation">Compilation</button>
                    <button class="tab-btn" data-tab="output">Output</button>
                    <button class="tab-btn" data-tab="languages">Languages</button>
                    <button class="tab-btn" data-tab="history">History</button>
                    <button class="tab-btn" data-tab="settings">Settings</button>
                </div>

                <!-- Tab Content -->
                <div class="compiler-content">
                    <!-- Compilation Tab -->
                    <div id="compilation-tab" class="tab-content active">
                        <div class="compilation-options">
                            <h4>Compilation Options</h4>
                            <div class="options-grid">
                                <label class="option-item">
                                    <input type="checkbox" id="optimize-code" checked>
                                    <span>Optimize Code</span>
                                </label>
                                <label class="option-item">
                                    <input type="checkbox" id="show-warnings" checked>
                                    <span>Show Warnings</span>
                                </label>
                                <label class="option-item">
                                    <input type="checkbox" id="debug-info">
                                    <span>Debug Information</span>
                                </label>
                                <label class="option-item">
                                    <input type="checkbox" id="use-cache" checked>
                                    <span>Use Cache</span>
                                </label>
                            </div>
                        </div>
                        
                        <div class="compilation-results">
                            <h4>Results</h4>
                            <div id="compilation-output" class="output-container">
                                <div class="no-results">
                                    <i class="icon-info"></i>
                                    <p>No compilation results yet. Select a file and click Compile.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Output Tab -->
                    <div id="output-tab" class="tab-content">
                        <div class="output-controls">
                            <button id="clear-output" class="btn btn-sm">Clear Output</button>
                            <button id="save-output" class="btn btn-sm">Save Output</button>
                            <div class="output-format">
                                <label>Format:</label>
                                <select id="output-format">
                                    <option value="text">Plain Text</option>
                                    <option value="html">HTML</option>
                                    <option value="json">JSON</option>
                                </select>
                            </div>
                        </div>
                        <div id="execution-output" class="output-container">
                            <div class="no-output">
                                <i class="icon-play"></i>
                                <p>No execution output yet. Run a program to see results.</p>
                            </div>
                        </div>
                    </div>

                    <!-- Languages Tab -->
                    <div id="languages-tab" class="tab-content">
                        <div class="languages-header">
                            <h4>Supported Languages</h4>
                            <div class="languages-stats">
                                <span id="total-languages">36+</span> languages supported
                            </div>
                        </div>
                        <div id="languages-list" class="languages-grid">
                            <!-- Languages will be populated dynamically -->
                        </div>
                    </div>

                    <!-- History Tab -->
                    <div id="history-tab" class="tab-content">
                        <div class="history-controls">
                            <button id="clear-history" class="btn btn-sm">Clear History</button>
                            <button id="export-history" class="btn btn-sm">Export History</button>
                            <div class="history-filter">
                                <label>Filter:</label>
                                <select id="history-filter">
                                    <option value="all">All Actions</option>
                                    <option value="compile">Compilation</option>
                                    <option value="run">Execution</option>
                                    <option value="evaluate">Evaluation</option>
                                </select>
                            </div>
                        </div>
                        <div id="execution-history" class="history-container">
                            <!-- History will be populated dynamically -->
                        </div>
                    </div>

                    <!-- Settings Tab -->
                    <div id="settings-tab" class="tab-content">
                        <div class="settings-sections">
                            <div class="settings-section">
                                <h4>Compiler Settings</h4>
                                <div class="setting-item">
                                    <label>Default Optimization Level:</label>
                                    <select id="default-optimization">
                                        <option value="0">None</option>
                                        <option value="1">Basic</option>
                                        <option value="2">Advanced</option>
                                        <option value="3">Maximum</option>
                                    </select>
                                </div>
                                <div class="setting-item">
                                    <label>Cache Size (MB):</label>
                                    <input type="number" id="cache-size" value="100" min="10" max="1000">
                                </div>
                                <div class="setting-item">
                                    <label>Timeout (seconds):</label>
                                    <input type="number" id="compilation-timeout" value="30" min="5" max="300">
                                </div>
                            </div>
                            
                            <div class="settings-section">
                                <h4>Language-Specific Settings</h4>
                                <div id="language-settings">
                                    <!-- Language-specific settings will be populated dynamically -->
                                </div>
                            </div>
                            
                            <div class="settings-section">
                                <h4>Advanced</h4>
                                <div class="setting-item">
                                    <label>
                                        <input type="checkbox" id="enable-profiling">
                                        Enable Profiling
                                    </label>
                                </div>
                                <div class="setting-item">
                                    <label>
                                        <input type="checkbox" id="verbose-logging">
                                        Verbose Logging
                                    </label>
                                </div>
                                <div class="setting-item">
                                    <button id="reset-settings" class="btn btn-warning">Reset to Defaults</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Progress Bar -->
                <div id="compiler-progress" class="progress-bar" style="display: none;">
                    <div class="progress-fill"></div>
                    <span class="progress-text">Compiling...</span>
                </div>
            </div>
        `;

        this.applyStyles();
    }

    applyStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .compiler-panel {
                display: flex;
                flex-direction: column;
                height: 100%;
                background: var(--panel-background, #252526);
                color: var(--panel-foreground, #cccccc);
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }

            .compiler-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 12px 16px;
                border-bottom: 1px solid var(--panel-border, #3e3e42);
                background: var(--header-background, #2d2d30);
            }

            .compiler-header h3 {
                margin: 0;
                font-size: 14px;
                font-weight: 600;
                color: var(--header-foreground, #ffffff);
            }

            .compiler-controls {
                display: flex;
                gap: 8px;
            }

            .btn {
                padding: 6px 12px;
                border: none;
                border-radius: 3px;
                font-size: 12px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 4px;
                transition: all 0.2s ease;
            }

            .btn:disabled {
                opacity: 0.5;
                cursor: not-allowed;
            }

            .btn-primary {
                background: var(--button-primary-background, #0e639c);
                color: var(--button-primary-foreground, #ffffff);
            }

            .btn-primary:hover:not(:disabled) {
                background: var(--button-primary-hover, #1177bb);
            }

            .btn-success {
                background: var(--button-success-background, #0dbc79);
                color: var(--button-success-foreground, #ffffff);
            }

            .btn-success:hover:not(:disabled) {
                background: var(--button-success-hover, #0ea866);
            }

            .btn-info {
                background: var(--button-info-background, #3794ff);
                color: var(--button-info-foreground, #ffffff);
            }

            .btn-info:hover:not(:disabled) {
                background: var(--button-info-hover, #4ba3ff);
            }

            .btn-secondary {
                background: var(--button-secondary-background, #3c3c3c);
                color: var(--button-secondary-foreground, #cccccc);
            }

            .btn-secondary:hover:not(:disabled) {
                background: var(--button-secondary-hover, #464647);
            }

            .btn-sm {
                padding: 4px 8px;
                font-size: 11px;
            }

            .btn-warning {
                background: var(--button-warning-background, #cca700);
                color: var(--button-warning-foreground, #ffffff);
            }

            .compiler-status-bar {
                display: flex;
                align-items: center;
                padding: 8px 16px;
                background: var(--status-bar-background, #007acc);
                color: var(--status-bar-foreground, #ffffff);
                font-size: 11px;
                gap: 16px;
            }

            .status-item {
                display: flex;
                align-items: center;
                gap: 4px;
            }

            .status-label {
                font-weight: 600;
            }

            .status-value {
                color: var(--status-value-color, #ffffff);
            }

            .auto-compile-toggle {
                display: flex;
                align-items: center;
                gap: 4px;
                cursor: pointer;
            }

            .compiler-tabs {
                display: flex;
                border-bottom: 1px solid var(--panel-border, #3e3e42);
                background: var(--tabs-background, #252526);
            }

            .tab-btn {
                padding: 8px 16px;
                border: none;
                background: transparent;
                color: var(--tab-foreground, #cccccc);
                cursor: pointer;
                font-size: 12px;
                border-bottom: 2px solid transparent;
                transition: all 0.2s ease;
            }

            .tab-btn:hover {
                background: var(--tab-hover-background, #2a2d2e);
            }

            .tab-btn.active {
                color: var(--tab-active-foreground, #ffffff);
                border-bottom-color: var(--tab-active-border, #007acc);
                background: var(--tab-active-background, #1e1e1e);
            }

            .compiler-content {
                flex: 1;
                overflow: hidden;
            }

            .tab-content {
                display: none;
                height: 100%;
                overflow-y: auto;
                padding: 16px;
            }

            .tab-content.active {
                display: block;
            }

            .compilation-options h4,
            .compilation-results h4,
            .languages-header h4,
            .settings-section h4 {
                margin: 0 0 12px 0;
                font-size: 13px;
                font-weight: 600;
                color: var(--section-header-color, #ffffff);
            }

            .options-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 8px;
                margin-bottom: 16px;
            }

            .option-item {
                display: flex;
                align-items: center;
                gap: 6px;
                cursor: pointer;
                font-size: 12px;
            }

            .output-container {
                background: var(--output-background, #1e1e1e);
                border: 1px solid var(--output-border, #3e3e42);
                border-radius: 3px;
                padding: 12px;
                font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
                font-size: 11px;
                line-height: 1.4;
                min-height: 200px;
                max-height: 400px;
                overflow-y: auto;
            }

            .no-results,
            .no-output {
                text-align: center;
                color: var(--muted-foreground, #666666);
                padding: 40px 20px;
            }

            .no-results i,
            .no-output i {
                font-size: 24px;
                margin-bottom: 8px;
                display: block;
            }

            .output-controls,
            .history-controls {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 12px;
                gap: 8px;
            }

            .output-format,
            .history-filter {
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 11px;
            }

            .output-format select,
            .history-filter select {
                background: var(--select-background, #3c3c3c);
                color: var(--select-foreground, #cccccc);
                border: 1px solid var(--select-border, #3e3e42);
                border-radius: 3px;
                padding: 2px 6px;
                font-size: 11px;
            }

            .languages-stats {
                font-size: 11px;
                color: var(--muted-foreground, #666666);
            }

            .languages-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                gap: 12px;
            }

            .language-item {
                background: var(--language-item-background, #2d2d30);
                border: 1px solid var(--language-item-border, #3e3e42);
                border-radius: 3px;
                padding: 12px;
                cursor: pointer;
                transition: all 0.2s ease;
            }

            .language-item:hover {
                background: var(--language-item-hover, #3c3c3c);
                border-color: var(--language-item-hover-border, #007acc);
            }

            .language-name {
                font-weight: 600;
                font-size: 12px;
                margin-bottom: 4px;
                color: var(--language-name-color, #ffffff);
            }

            .language-info {
                font-size: 10px;
                color: var(--language-info-color, #999999);
                margin-bottom: 6px;
            }

            .language-status {
                display: flex;
                align-items: center;
                gap: 4px;
                font-size: 10px;
            }

            .status-indicator {
                width: 6px;
                height: 6px;
                border-radius: 50%;
                background: var(--status-success, #0dbc79);
            }

            .status-indicator.error {
                background: var(--status-error, #f44747);
            }

            .status-indicator.warning {
                background: var(--status-warning, #cca700);
            }

            .history-container {
                max-height: 300px;
                overflow-y: auto;
            }

            .history-item {
                background: var(--history-item-background, #2d2d30);
                border: 1px solid var(--history-item-border, #3e3e42);
                border-radius: 3px;
                padding: 8px 12px;
                margin-bottom: 6px;
                font-size: 11px;
            }

            .history-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 4px;
            }

            .history-action {
                font-weight: 600;
                color: var(--history-action-color, #007acc);
            }

            .history-time {
                color: var(--history-time-color, #999999);
                font-size: 10px;
            }

            .history-file {
                color: var(--history-file-color, #cccccc);
                margin-bottom: 2px;
            }

            .history-result {
                font-size: 10px;
            }

            .history-success {
                color: var(--history-success-color, #0dbc79);
            }

            .history-error {
                color: var(--history-error-color, #f44747);
            }

            .settings-sections {
                display: flex;
                flex-direction: column;
                gap: 24px;
            }

            .settings-section {
                background: var(--settings-section-background, #2d2d30);
                border: 1px solid var(--settings-section-border, #3e3e42);
                border-radius: 3px;
                padding: 16px;
            }

            .setting-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 12px;
                font-size: 12px;
            }

            .setting-item label {
                display: flex;
                align-items: center;
                gap: 6px;
                cursor: pointer;
            }

            .setting-item input,
            .setting-item select {
                background: var(--input-background, #3c3c3c);
                color: var(--input-foreground, #cccccc);
                border: 1px solid var(--input-border, #3e3e42);
                border-radius: 3px;
                padding: 4px 8px;
                font-size: 11px;
            }

            .progress-bar {
                position: relative;
                height: 4px;
                background: var(--progress-background, #3e3e42);
                overflow: hidden;
            }

            .progress-fill {
                height: 100%;
                background: var(--progress-fill, #007acc);
                width: 0%;
                transition: width 0.3s ease;
                animation: progress-pulse 2s infinite;
            }

            .progress-text {
                position: absolute;
                top: -20px;
                left: 0;
                font-size: 10px;
                color: var(--progress-text, #cccccc);
            }

            @keyframes progress-pulse {
                0% { opacity: 1; }
                50% { opacity: 0.5; }
                100% { opacity: 1; }
            }

            .compilation-success {
                color: var(--success-color, #0dbc79);
            }

            .compilation-error {
                color: var(--error-color, #f44747);
            }

            .compilation-warning {
                color: var(--warning-color, #cca700);
            }

            .compilation-info {
                color: var(--info-color, #3794ff);
            }
        `;
        document.head.appendChild(style);
    }

    setupEventListeners() {
        // Tab switching
        this.container.addEventListener('click', (e) => {
            if (e.target.classList.contains('tab-btn')) {
                this.switchTab(e.target.dataset.tab);
            }
        });

        // Compiler buttons
        document.getElementById('compile-btn').addEventListener('click', () => {
            this.compileCurrentFile();
        });

        document.getElementById('run-btn').addEventListener('click', () => {
            this.runCurrentFile();
        });

        document.getElementById('compile-run-btn').addEventListener('click', () => {
            this.compileAndRunCurrentFile();
        });

        // Auto-compile toggle
        document.getElementById('auto-compile').addEventListener('change', (e) => {
            this.autoCompile = e.target.checked;
            this.updateAutoCompileStatus();
        });

        // Settings
        document.getElementById('reset-settings').addEventListener('click', () => {
            this.resetSettings();
        });

        // Clear buttons
        document.getElementById('clear-output').addEventListener('click', () => {
            this.clearOutput();
        });

        document.getElementById('clear-history').addEventListener('click', () => {
            this.clearHistory();
        });

        // File change detection for auto-compile
        this.setupFileChangeDetection();
    }

    switchTab(tabName) {
        // Update tab buttons
        this.container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        this.container.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        this.container.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        this.container.querySelector(`#${tabName}-tab`).classList.add('active');

        // Load tab-specific data
        switch (tabName) {
            case 'languages':
                this.loadLanguagesData();
                break;
            case 'history':
                this.loadHistoryData();
                break;
            case 'settings':
                this.loadSettingsData();
                break;
        }
    }

    setCurrentFile(filePath) {
        this.currentFile = filePath;
        this.updateFileStatus();
        this.updateCompilerButtons();
        
        if (this.autoCompile && this.isCompilableFile(filePath)) {
            this.compileCurrentFile();
        }
    }

    updateFileStatus() {
        const language = this.unifiedCompiler.detectLanguage(this.currentFile);
        const compilerStatus = language ? 'Built-in' : 'Not supported';
        
        document.getElementById('current-language').textContent = language || 'None';
        document.getElementById('compiler-status').textContent = compilerStatus;
        document.getElementById('compilation-status').textContent = this.isCompiling ? 'Compiling...' : 'Ready';
    }

    updateCompilerButtons() {
        const hasFile = !!this.currentFile;
        const isSupported = hasFile && this.unifiedCompiler.detectLanguage(this.currentFile);
        
        document.getElementById('compile-btn').disabled = !isSupported || this.isCompiling;
        document.getElementById('run-btn').disabled = !isSupported || this.isCompiling;
        document.getElementById('compile-run-btn').disabled = !isSupported || this.isCompiling;
    }

    async compileCurrentFile() {
        if (!this.currentFile || this.isCompiling) return;

        this.isCompiling = true;
        this.updateCompilerButtons();
        this.showProgress();
        
        try {
            const options = this.getCompilationOptions();
            const result = await this.unifiedCompiler.compileFile(this.currentFile, options);
            
            this.displayCompilationResult(result);
            this.compilationResults.push(result);
            
        } catch (error) {
            this.displayError('Compilation failed', error.message);
        } finally {
            this.isCompiling = false;
            this.updateCompilerButtons();
            this.hideProgress();
        }
    }

    async runCurrentFile() {
        if (!this.currentFile || this.isCompiling) return;

        this.isCompiling = true;
        this.updateCompilerButtons();
        this.showProgress();
        
        try {
            const options = this.getExecutionOptions();
            const result = await this.unifiedCompiler.runFile(this.currentFile, options);
            
            this.displayExecutionResult(result);
            
        } catch (error) {
            this.displayError('Execution failed', error.message);
        } finally {
            this.isCompiling = false;
            this.updateCompilerButtons();
            this.hideProgress();
        }
    }

    async compileAndRunCurrentFile() {
        if (!this.currentFile || this.isCompiling) return;

        this.isCompiling = true;
        this.updateCompilerButtons();
        this.showProgress();
        
        try {
            const result = await this.unifiedCompiler.compileAndRun(this.currentFile, this.getCompilationOptions());
            
            this.displayCompilationResult(result.compileResult);
            this.displayExecutionResult(result.runResult);
            
        } catch (error) {
            this.displayError('Compile and run failed', error.message);
        } finally {
            this.isCompiling = false;
            this.updateCompilerButtons();
            this.hideProgress();
        }
    }

    getCompilationOptions() {
        return {
            optimize: document.getElementById('optimize-code').checked,
            warnings: document.getElementById('show-warnings').checked,
            debugInfo: document.getElementById('debug-info').checked,
            cache: document.getElementById('use-cache').checked
        };
    }

    getExecutionOptions() {
        return {
            timeout: parseInt(document.getElementById('compilation-timeout').value) * 1000
        };
    }

    displayCompilationResult(result) {
        const outputContainer = document.getElementById('compilation-output');
        
        if (result.success) {
            outputContainer.innerHTML = `
                <div class="compilation-success">
                    <i class="icon-check"></i>
                    <strong>Compilation Successful</strong>
                </div>
                <div class="compilation-info">
                    <p>File: ${result.filePath}</p>
                    <p>Language: ${result.language}</p>
                    <p>Execution Time: ${result.executionTime}ms</p>
                    <p>Output Path: ${result.outputPath || 'N/A'}</p>
                </div>
                ${result.warnings && result.warnings.length > 0 ? `
                    <div class="compilation-warning">
                        <strong>Warnings:</strong>
                        <ul>
                            ${result.warnings.map(w => `<li>${w}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            `;
        } else {
            outputContainer.innerHTML = `
                <div class="compilation-error">
                    <i class="icon-error"></i>
                    <strong>Compilation Failed</strong>
                </div>
                <div class="compilation-error">
                    <p>Error: ${result.error}</p>
                </div>
            `;
        }
    }

    displayExecutionResult(result) {
        const outputContainer = document.getElementById('execution-output');
        
        if (result.success) {
            outputContainer.innerHTML = `
                <div class="compilation-success">
                    <i class="icon-check"></i>
                    <strong>Execution Successful</strong>
                </div>
                <div class="compilation-info">
                    <p>Execution Time: ${result.executionTime}ms</p>
                    <p>Memory Usage: ${result.memoryUsage ? JSON.stringify(result.memoryUsage) : 'N/A'}</p>
                </div>
                <div class="output-section">
                    <strong>Output:</strong>
                    <pre>${result.output ? result.output.join('\n') : 'No output'}</pre>
                </div>
                ${result.result ? `
                    <div class="output-section">
                        <strong>Result:</strong>
                        <pre>${typeof result.result === 'object' ? JSON.stringify(result.result, null, 2) : result.result}</pre>
                    </div>
                ` : ''}
            `;
        } else {
            outputContainer.innerHTML = `
                <div class="compilation-error">
                    <i class="icon-error"></i>
                    <strong>Execution Failed</strong>
                </div>
                <div class="compilation-error">
                    <p>Error: ${result.error}</p>
                    ${result.stackTrace ? `
                        <details>
                            <summary>Stack Trace</summary>
                            <pre>${result.stackTrace}</pre>
                        </details>
                    ` : ''}
                </div>
            `;
        }
    }

    displayError(title, message) {
        const outputContainer = document.getElementById('compilation-output');
        outputContainer.innerHTML = `
            <div class="compilation-error">
                <i class="icon-error"></i>
                <strong>${title}</strong>
            </div>
            <div class="compilation-error">
                <p>${message}</p>
            </div>
        `;
    }

    showProgress() {
        const progressBar = document.getElementById('compiler-progress');
        progressBar.style.display = 'block';
    }

    hideProgress() {
        const progressBar = document.getElementById('compiler-progress');
        progressBar.style.display = 'none';
    }

    loadCompilerData() {
        this.loadLanguagesData();
        this.loadHistoryData();
        this.loadSettingsData();
    }

    loadLanguagesData() {
        const languagesContainer = document.getElementById('languages-list');
        const languages = this.unifiedCompiler.getSupportedLanguages();
        
        languagesContainer.innerHTML = languages.map(lang => {
            const info = this.unifiedCompiler.getLanguageInfo(lang);
            return `
                <div class="language-item" data-language="${lang}">
                    <div class="language-name">${lang.toUpperCase()}</div>
                    <div class="language-info">
                        ${info.compiler.name}<br>
                        Version: ${info.compiler.version}
                    </div>
                    <div class="language-status">
                        <span class="status-indicator ${info.status.successRate === 100 ? '' : 'warning'}"></span>
                        <span>${info.status.successRate.toFixed(1)}% success rate</span>
                    </div>
                </div>
            `;
        }).join('');

        document.getElementById('total-languages').textContent = languages.length;
    }

    loadHistoryData() {
        const historyContainer = document.getElementById('execution-history');
        const history = this.unifiedCompiler.getExecutionHistory(20);
        
        if (history.length === 0) {
            historyContainer.innerHTML = `
                <div class="no-results">
                    <i class="icon-history"></i>
                    <p>No execution history yet.</p>
                </div>
            `;
            return;
        }

        historyContainer.innerHTML = history.map(entry => `
            <div class="history-item">
                <div class="history-header">
                    <span class="history-action">${entry.action.toUpperCase()}</span>
                    <span class="history-time">${new Date(entry.timestamp).toLocaleTimeString()}</span>
                </div>
                <div class="history-file">${entry.filePath}</div>
                <div class="history-result ${entry.success ? 'history-success' : 'history-error'}">
                    ${entry.success ? 'Success' : 'Failed'} (${entry.executionTime}ms)
                </div>
                ${entry.error ? `<div class="history-error">${entry.error}</div>` : ''}
            </div>
        `).join('');
    }

    loadSettingsData() {
        // Load current settings
        document.getElementById('default-optimization').value = this.compilerSettings.optimize ? 1 : 0;
        document.getElementById('cache-size').value = 100;
        document.getElementById('compilation-timeout').value = 30;
    }

    setupFileChangeDetection() {
        // This would integrate with the file system watcher
        // For now, we'll use a simple approach
        setInterval(() => {
            if (this.autoCompile && this.currentFile) {
                // Check if file has been modified
                // In a real implementation, this would use file system events
            }
        }, 1000);
    }

    updateAutoCompileStatus() {
        const status = document.getElementById('compilation-status');
        if (this.autoCompile) {
            status.textContent = 'Auto-compile enabled';
        } else {
            status.textContent = 'Ready';
        }
    }

    isCompilableFile(filePath) {
        return !!this.unifiedCompiler.detectLanguage(filePath);
    }

    clearOutput() {
        document.getElementById('execution-output').innerHTML = `
            <div class="no-output">
                <i class="icon-play"></i>
                <p>No execution output yet. Run a program to see results.</p>
            </div>
        `;
    }

    clearHistory() {
        this.unifiedCompiler.clearHistory();
        this.loadHistoryData();
    }

    resetSettings() {
        this.compilerSettings = {
            optimize: false,
            warnings: true,
            debugInfo: false,
            cache: true
        };
        this.loadSettingsData();
    }
}

// Export for use in the main IDE
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CompilerPanelUI;
}

// Make available globally for the IDE
if (typeof window !== 'undefined') {
    window.CompilerPanelUI = CompilerPanelUI;
}

console.log('[COMPILER PANEL UI] Loaded successfully');
