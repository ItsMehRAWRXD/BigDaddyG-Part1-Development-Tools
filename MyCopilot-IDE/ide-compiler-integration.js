/**
 * IDE Compiler Integration for MyCopilot-IDE
 * Main integration file that connects all compiler components
 * Provides seamless offline compilation and execution
 */

const { UnifiedCompilerInterface } = require('./unified-compiler-interface.js');
const { CompilerPanelUI } = require('./compiler-panel-ui.js');
const { BuiltinCompilerSystem } = require('./builtin-compiler-system.js');
const { BuiltinRuntimeSystem } = require('./builtin-runtime-system.js');

class IDECompilerIntegration {
    constructor(mainIDE) {
        this.mainIDE = mainIDE;
        this.unifiedCompiler = new UnifiedCompilerInterface();
        this.compilerPanel = null;
        this.isInitialized = false;
        
        this.initialize();
    }

    async initialize() {
        console.log('[IDE COMPILER INTEGRATION] Initializing...');
        
        try {
            // Initialize compiler systems
            await this.initializeCompilerSystems();
            
            // Setup IDE integration
            this.setupIDEIntegration();
            
            // Create compiler panel
            this.createCompilerPanel();
            
            // Setup event handlers
            this.setupEventHandlers();
            
            this.isInitialized = true;
            console.log('[IDE COMPILER INTEGRATION] Initialization complete');
            
            // Notify IDE that compiler system is ready
            this.notifyIDE('compiler-system-ready', {
                supportedLanguages: this.unifiedCompiler.getSupportedLanguages(),
                totalLanguages: this.unifiedCompiler.getSupportedLanguages().length
            });
            
        } catch (error) {
            console.error('[IDE COMPILER INTEGRATION] Initialization failed:', error);
            this.notifyIDE('compiler-system-error', { error: error.message });
        }
    }

    async initializeCompilerSystems() {
        console.log('[COMPILER SYSTEMS] Initializing built-in compiler systems...');
        
        // Verify all systems are loaded
        const compilerSystem = this.unifiedCompiler.builtinCompilerSystem;
        const runtimeSystem = this.unifiedCompiler.builtinRuntimeSystem;
        
        const supportedLanguages = compilerSystem.getSupportedLanguages();
        console.log(`[COMPILER SYSTEMS] Loaded ${supportedLanguages.length} language compilers`);
        
        // Test basic functionality
        await this.testCompilerSystems();
        
        console.log('[COMPILER SYSTEMS] All systems initialized successfully');
    }

    async testCompilerSystems() {
        console.log('[COMPILER SYSTEMS] Testing compiler systems...');
        
        // Test JavaScript compilation
        try {
            const testCode = 'function test() { return "Hello, World!"; }';
            const testResult = await this.unifiedCompiler.evaluateCode(testCode, 'javascript');
            
            if (testResult.success) {
                console.log('[COMPILER SYSTEMS] JavaScript compiler test: PASSED');
            } else {
                console.warn('[COMPILER SYSTEMS] JavaScript compiler test: FAILED');
            }
        } catch (error) {
            console.warn('[COMPILER SYSTEMS] JavaScript compiler test error:', error.message);
        }

        // Test Python compilation
        try {
            const testCode = 'print("Hello, World!")';
            const testResult = await this.unifiedCompiler.evaluateCode(testCode, 'python');
            
            if (testResult.success) {
                console.log('[COMPILER SYSTEMS] Python compiler test: PASSED');
            } else {
                console.warn('[COMPILER SYSTEMS] Python compiler test: FAILED');
            }
        } catch (error) {
            console.warn('[COMPILER SYSTEMS] Python compiler test error:', error.message);
        }

        console.log('[COMPILER SYSTEMS] Compiler system tests completed');
    }

    setupIDEIntegration() {
        console.log('[IDE INTEGRATION] Setting up IDE integration...');
        
        // Register with main IDE
        if (this.mainIDE) {
            this.mainIDE.registerCompilerSystem(this);
        }

        // Setup file system integration
        this.setupFileSystemIntegration();
        
        // Setup command palette integration
        this.setupCommandPaletteIntegration();
        
        // Setup menu integration
        this.setupMenuIntegration();
        
        console.log('[IDE INTEGRATION] IDE integration setup complete');
    }

    setupFileSystemIntegration() {
        // Integrate with file system watcher
        if (this.mainIDE && this.mainIDE.fileSystem) {
            this.mainIDE.fileSystem.on('file-changed', (filePath) => {
                if (this.isCompilableFile(filePath)) {
                    this.handleFileChange(filePath);
                }
            });
        }
    }

    setupCommandPaletteIntegration() {
        // Register compiler commands with command palette
        if (this.mainIDE && this.mainIDE.commandPalette) {
            const commands = [
                {
                    id: 'compiler.compile',
                    label: 'Compile Current File',
                    description: 'Compile the currently active file',
                    handler: () => this.compileCurrentFile()
                },
                {
                    id: 'compiler.run',
                    label: 'Run Current File',
                    description: 'Run the currently active file',
                    handler: () => this.runCurrentFile()
                },
                {
                    id: 'compiler.compile-run',
                    label: 'Compile and Run Current File',
                    description: 'Compile and run the currently active file',
                    handler: () => this.compileAndRunCurrentFile()
                },
                {
                    id: 'compiler.show-panel',
                    label: 'Show Compiler Panel',
                    description: 'Show the compiler panel',
                    handler: () => this.showCompilerPanel()
                },
                {
                    id: 'compiler.clear-cache',
                    label: 'Clear Compiler Cache',
                    description: 'Clear the compiler cache',
                    handler: () => this.clearCompilerCache()
                },
                {
                    id: 'compiler.show-statistics',
                    label: 'Show Compiler Statistics',
                    description: 'Show compiler usage statistics',
                    handler: () => this.showCompilerStatistics()
                }
            ];

            commands.forEach(command => {
                this.mainIDE.commandPalette.registerCommand(command);
            });
        }
    }

    setupMenuIntegration() {
        // Add compiler menu items
        if (this.mainIDE && this.mainIDE.menuBar) {
            const compilerMenu = {
                label: 'Compiler',
                items: [
                    {
                        label: 'Compile File',
                        accelerator: 'Ctrl+F7',
                        handler: () => this.compileCurrentFile()
                    },
                    {
                        label: 'Run File',
                        accelerator: 'Ctrl+F5',
                        handler: () => this.runCurrentFile()
                    },
                    {
                        label: 'Compile and Run',
                        accelerator: 'Ctrl+F9',
                        handler: () => this.compileAndRunCurrentFile()
                    },
                    { type: 'separator' },
                    {
                        label: 'Show Compiler Panel',
                        handler: () => this.showCompilerPanel()
                    },
                    {
                        label: 'Compiler Settings',
                        handler: () => this.showCompilerSettings()
                    },
                    { type: 'separator' },
                    {
                        label: 'Clear Cache',
                        handler: () => this.clearCompilerCache()
                    },
                    {
                        label: 'Show Statistics',
                        handler: () => this.showCompilerStatistics()
                    }
                ]
            };

            this.mainIDE.menuBar.addMenu(compilerMenu);
        }
    }

    createCompilerPanel() {
        console.log('[COMPILER PANEL] Creating compiler panel...');
        
        // Find or create compiler panel container
        let panelContainer = document.getElementById('compiler-panel-container');
        if (!panelContainer) {
            panelContainer = document.createElement('div');
            panelContainer.id = 'compiler-panel-container';
            panelContainer.className = 'panel-container';
            
            // Add to sidebar or main area
            const sidebar = document.getElementById('sidebar') || document.getElementById('main-content');
            if (sidebar) {
                sidebar.appendChild(panelContainer);
            }
        }

        // Create compiler panel UI
        this.compilerPanel = new CompilerPanelUI(panelContainer, this.unifiedCompiler);
        
        console.log('[COMPILER PANEL] Compiler panel created');
    }

    setupEventHandlers() {
        console.log('[EVENT HANDLERS] Setting up event handlers...');
        
        // Handle file selection changes
        document.addEventListener('file-selected', (event) => {
            if (this.compilerPanel && event.detail.filePath) {
                this.compilerPanel.setCurrentFile(event.detail.filePath);
            }
        });

        // Handle IDE notifications
        document.addEventListener('ide-notification', (event) => {
            this.handleIDENotification(event.detail);
        });

        console.log('[EVENT HANDLERS] Event handlers setup complete');
    }

    // === Public API Methods ===
    async compileCurrentFile() {
        if (!this.isInitialized) {
            throw new Error('Compiler system not initialized');
        }

        const currentFile = this.getCurrentFile();
        if (!currentFile) {
            this.notifyIDE('compiler-error', { message: 'No file selected for compilation' });
            return;
        }

        try {
            console.log(`[COMPILE] Compiling file: ${currentFile}`);
            const result = await this.unifiedCompiler.compileFile(currentFile);
            
            this.notifyIDE('compilation-complete', {
                file: currentFile,
                result: result
            });
            
            return result;
        } catch (error) {
            console.error('[COMPILE] Compilation error:', error);
            this.notifyIDE('compiler-error', { message: error.message });
            throw error;
        }
    }

    async runCurrentFile() {
        if (!this.isInitialized) {
            throw new Error('Compiler system not initialized');
        }

        const currentFile = this.getCurrentFile();
        if (!currentFile) {
            this.notifyIDE('compiler-error', { message: 'No file selected for execution' });
            return;
        }

        try {
            console.log(`[RUN] Running file: ${currentFile}`);
            const result = await this.unifiedCompiler.runFile(currentFile);
            
            this.notifyIDE('execution-complete', {
                file: currentFile,
                result: result
            });
            
            return result;
        } catch (error) {
            console.error('[RUN] Execution error:', error);
            this.notifyIDE('compiler-error', { message: error.message });
            throw error;
        }
    }

    async compileAndRunCurrentFile() {
        if (!this.isInitialized) {
            throw new Error('Compiler system not initialized');
        }

        const currentFile = this.getCurrentFile();
        if (!currentFile) {
            this.notifyIDE('compiler-error', { message: 'No file selected for compilation and execution' });
            return;
        }

        try {
            console.log(`[COMPILE&RUN] Compiling and running file: ${currentFile}`);
            const result = await this.unifiedCompiler.compileAndRun(currentFile);
            
            this.notifyIDE('compile-run-complete', {
                file: currentFile,
                result: result
            });
            
            return result;
        } catch (error) {
            console.error('[COMPILE&RUN] Error:', error);
            this.notifyIDE('compiler-error', { message: error.message });
            throw error;
        }
    }

    async compileProject(projectPath) {
        if (!this.isInitialized) {
            throw new Error('Compiler system not initialized');
        }

        try {
            console.log(`[PROJECT] Compiling project: ${projectPath}`);
            const result = await this.unifiedCompiler.compileProject(projectPath);
            
            this.notifyIDE('project-compilation-complete', {
                project: projectPath,
                result: result
            });
            
            return result;
        } catch (error) {
            console.error('[PROJECT] Project compilation error:', error);
            this.notifyIDE('compiler-error', { message: error.message });
            throw error;
        }
    }

    async evaluateCode(code, language, context = {}) {
        if (!this.isInitialized) {
            throw new Error('Compiler system not initialized');
        }

        try {
            console.log(`[EVALUATE] Evaluating ${language} code`);
            const result = await this.unifiedCompiler.evaluateCode(code, language, context);
            
            this.notifyIDE('code-evaluation-complete', {
                language: language,
                result: result
            });
            
            return result;
        } catch (error) {
            console.error('[EVALUATE] Code evaluation error:', error);
            this.notifyIDE('compiler-error', { message: error.message });
            throw error;
        }
    }

    showCompilerPanel() {
        if (this.compilerPanel) {
            // Show the compiler panel
            const panelContainer = document.getElementById('compiler-panel-container');
            if (panelContainer) {
                panelContainer.style.display = 'block';
                panelContainer.classList.add('active');
            }
            
            // Switch to compiler tab in the panel
            this.compilerPanel.switchTab('compilation');
        }
    }

    hideCompilerPanel() {
        const panelContainer = document.getElementById('compiler-panel-container');
        if (panelContainer) {
            panelContainer.style.display = 'none';
            panelContainer.classList.remove('active');
        }
    }

    showCompilerSettings() {
        if (this.compilerPanel) {
            this.showCompilerPanel();
            this.compilerPanel.switchTab('settings');
        }
    }

    showCompilerStatistics() {
        const stats = this.unifiedCompiler.getCompilerStatistics();
        
        // Create and show statistics dialog
        const dialog = this.createStatisticsDialog(stats);
        document.body.appendChild(dialog);
    }

    createStatisticsDialog(stats) {
        const dialog = document.createElement('div');
        dialog.className = 'modal-dialog';
        dialog.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Compiler Statistics</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="stats-grid">
                        <div class="stat-item">
                            <label>Total Languages:</label>
                            <span>${stats.totalLanguages}</span>
                        </div>
                        <div class="stat-item">
                            <label>Total Compilations:</label>
                            <span>${stats.totalCompilations}</span>
                        </div>
                        <div class="stat-item">
                            <label>Total Errors:</label>
                            <span>${stats.totalErrors}</span>
                        </div>
                        <div class="stat-item">
                            <label>Success Rate:</label>
                            <span>${stats.averageSuccessRate.toFixed(1)}%</span>
                        </div>
                    </div>
                    <div class="language-stats">
                        <h4>Language Statistics</h4>
                        <div class="language-stats-list">
                            ${Object.entries(stats.languageStats).map(([lang, stat]) => `
                                <div class="language-stat-item">
                                    <span class="language-name">${lang}</span>
                                    <span class="language-count">${stat.compilationCount}</span>
                                    <span class="language-success">${stat.successRate.toFixed(1)}%</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary modal-close">Close</button>
                </div>
            </div>
        `;

        // Add event listeners
        dialog.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                document.body.removeChild(dialog);
            });
        });

        return dialog;
    }

    clearCompilerCache() {
        this.unifiedCompiler.clearCache();
        this.notifyIDE('compiler-cache-cleared', {});
    }

    // === Utility Methods ===
    getCurrentFile() {
        // Get current file from IDE
        if (this.mainIDE && this.mainIDE.getCurrentFile) {
            return this.mainIDE.getCurrentFile();
        }
        
        // Fallback: check if there's a global current file
        if (window.currentFile) {
            return window.currentFile;
        }
        
        return null;
    }

    isCompilableFile(filePath) {
        return this.unifiedCompiler.detectLanguage(filePath) !== null;
    }

    handleFileChange(filePath) {
        console.log(`[FILE CHANGE] File changed: ${filePath}`);
        
        if (this.isCompilableFile(filePath) && this.compilerPanel) {
            // Update compiler panel if file is compilable
            this.compilerPanel.setCurrentFile(filePath);
        }
    }

    handleIDENotification(notification) {
        console.log('[IDE NOTIFICATION]', notification);
        
        switch (notification.type) {
            case 'file-opened':
                if (this.compilerPanel && notification.filePath) {
                    this.compilerPanel.setCurrentFile(notification.filePath);
                }
                break;
                
            case 'file-saved':
                // Auto-compile if enabled
                if (this.compilerPanel && this.compilerPanel.autoCompile) {
                    if (notification.filePath && this.isCompilableFile(notification.filePath)) {
                        setTimeout(() => {
                            this.compileCurrentFile().catch(console.error);
                        }, 500);
                    }
                }
                break;
        }
    }

    notifyIDE(eventType, data) {
        const event = new CustomEvent('compiler-event', {
            detail: {
                type: eventType,
                data: data,
                timestamp: Date.now()
            }
        });
        
        document.dispatchEvent(event);
        
        // Also notify main IDE if available
        if (this.mainIDE && this.mainIDE.notify) {
            this.mainIDE.notify(eventType, data);
        }
    }

    // === Public API for External Use ===
    getSupportedLanguages() {
        return this.unifiedCompiler.getSupportedLanguages();
    }

    getLanguageInfo(language) {
        return this.unifiedCompiler.getLanguageInfo(language);
    }

    getCompilerStatistics() {
        return this.unifiedCompiler.getCompilerStatistics();
    }

    getExecutionHistory(limit = 50) {
        return this.unifiedCompiler.getExecutionHistory(limit);
    }

    isReady() {
        return this.isInitialized;
    }

    // === Debug and Development Methods ===
    async testAllCompilers() {
        console.log('[TEST] Testing all compilers...');
        
        const languages = this.getSupportedLanguages();
        const results = {};
        
        for (const language of languages) {
            try {
                const testCode = this.getTestCode(language);
                const result = await this.unifiedCompiler.evaluateCode(testCode, language);
                results[language] = result.success ? 'PASS' : 'FAIL';
            } catch (error) {
                results[language] = 'ERROR';
            }
        }
        
        console.log('[TEST] Compiler test results:', results);
        return results;
    }

    getTestCode(language) {
        const testCodes = {
            javascript: 'function test() { return "Hello, World!"; }',
            python: 'print("Hello, World!")',
            java: 'System.out.println("Hello, World!");',
            c: 'printf("Hello, World!");',
            cpp: 'std::cout << "Hello, World!" << std::endl;',
            rust: 'println!("Hello, World!");',
            go: 'fmt.Println("Hello, World!")'
        };
        
        return testCodes[language] || '// Test code';
    }
}

// Export for use in the main IDE
if (typeof module !== 'undefined' && module.exports) {
    module.exports = IDECompilerIntegration;
}

// Make available globally for the IDE
if (typeof window !== 'undefined') {
    window.IDECompilerIntegration = IDECompilerIntegration;
}

console.log('[IDE COMPILER INTEGRATION] Module loaded successfully');
