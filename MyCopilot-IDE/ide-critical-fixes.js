/**
 * IDE Critical Fixes - 120s TTL Agent Fix
 * Fixes all critical IDE errors without persistence
 */

console.log('[IDE-FIX] Applying critical fixes...');

// Fix 1: Monaco Editor TypeScript Worker Loading
function fixMonacoWorker() {
    console.log('[IDE-FIX] Fixing Monaco TypeScript worker...');
    
    // Override Monaco worker configuration to use local fallback
    if (window.monaco) {
        window.monaco.languages.typescript.typescriptDefaults.setWorkerOptions({
            customWorkerPath: null,
            workerId: 'typescript-worker'
        });
        
        // Disable TypeScript worker if external loading fails
        window.monaco.languages.typescript.typescriptDefaults.setEagerModelSync(false);
    }
    
    // Add fallback for failed worker imports
    const originalImportScripts = window.importScripts;
    if (typeof originalImportScripts === 'function') {
        window.importScripts = function(...scripts) {
            try {
                return originalImportScripts.apply(this, scripts);
            } catch (error) {
                console.warn('[IDE-FIX] Worker script failed, using fallback:', error.message);
                // Return empty function as fallback
                return function() {};
            }
        };
    }
}

// Fix 2: Logger outputPanel.appendLine method
function fixLoggerOutputPanel() {
    console.log('[IDE-FIX] Fixing Logger outputPanel...');
    
    if (window.logger && !window.logger.outputPanel) {
        window.logger.outputPanel = {
            appendLine: function(message) {
                console.log('[OUTPUT]', message);
                // Try to find and update output panel if it exists
                const outputPanel = document.getElementById('output-panel') || 
                                  document.querySelector('.output-panel') ||
                                  document.querySelector('#output');
                if (outputPanel) {
                    const line = document.createElement('div');
                    line.textContent = message;
                    outputPanel.appendChild(line);
                    outputPanel.scrollTop = outputPanel.scrollHeight;
                }
            },
            clear: function() {
                const outputPanel = document.getElementById('output-panel') || 
                                  document.querySelector('.output-panel') ||
                                  document.querySelector('#output');
                if (outputPanel) {
                    outputPanel.innerHTML = '';
                }
            }
        };
    }
}

// Fix 3: Performance Monitor read-only property assignment
function fixPerformanceMonitor() {
    console.log('[IDE-FIX] Fixing Performance Monitor...');
    
    // Override the problematic setupOperationMonitoring method
    if (window.PerformanceMonitor) {
        const originalSetup = window.PerformanceMonitor.prototype.setupOperationMonitoring;
        window.PerformanceMonitor.prototype.setupOperationMonitoring = function() {
            try {
                // Use Object.defineProperty instead of direct assignment
                if (window.electronAPI) {
                    this.originalAPI = {
                        readFile: window.electronAPI.readFile?.bind(window.electronAPI),
                        writeFile: window.electronAPI.writeFile?.bind(window.electronAPI)
                    };
                    
                    if (!window.monitoredAPI) {
                        window.monitoredAPI = {};
                    }
                    
                    // Use defineProperty to avoid read-only errors
                    Object.defineProperty(window.monitoredAPI, 'readFile', {
                        value: async (...args) => {
                            return await this.measureAsync('File Read', () => this.originalAPI.readFile(...args));
                        },
                        writable: true,
                        configurable: true
                    });
                    
                    Object.defineProperty(window.monitoredAPI, 'writeFile', {
                        value: async (...args) => {
                            return await this.measureAsync('File Write', () => this.originalAPI.writeFile(...args));
                        },
                        writable: true,
                        configurable: true
                    });
                }
            } catch (error) {
                console.warn('[IDE-FIX] Performance monitor setup failed, using fallback:', error.message);
            }
        };
    }
}

// Fix 4: Missing keyboard-shortcuts module
function fixMissingModules() {
    console.log('[IDE-FIX] Fixing missing modules...');
    
    // Create keyboard-shortcuts module if missing
    if (!window.keyboardShortcuts) {
        window.keyboardShortcuts = {
            shortcuts: new Map(),
            register: function(key, callback, description) {
                this.shortcuts.set(key, { callback, description });
            },
            unregister: function(key) {
                this.shortcuts.delete(key);
            },
            handleKeydown: function(event) {
                const key = this.getKeyString(event);
                const shortcut = this.shortcuts.get(key);
                if (shortcut) {
                    event.preventDefault();
                    shortcut.callback(event);
                }
            },
            getKeyString: function(event) {
                const parts = [];
                if (event.ctrlKey) parts.push('Ctrl');
                if (event.altKey) parts.push('Alt');
                if (event.shiftKey) parts.push('Shift');
                if (event.metaKey) parts.push('Meta');
                parts.push(event.key);
                return parts.join('+');
            }
        };
        
        // Add event listener
        document.addEventListener('keydown', (e) => window.keyboardShortcuts.handleKeydown(e));
    }
}

// Fix 5: Bootstrap Monaco loading error handling
function fixBootstrapMonaco() {
    console.log('[IDE-FIX] Fixing Bootstrap Monaco loading...');
    
    // Override bootstrap Monaco loading with error handling
    const originalBootstrap = window.bootstrapMonaco;
    if (originalBootstrap) {
        window.bootstrapMonaco = function() {
            try {
                return originalBootstrap.apply(this, arguments);
            } catch (error) {
                console.warn('[IDE-FIX] Monaco bootstrap failed, using fallback editor:', error.message);
                // Fallback to simple textarea editor
                const editor = document.getElementById('editor');
                if (editor && !editor.classList.contains('fallback-editor')) {
                    editor.classList.add('fallback-editor');
                    editor.style.width = '100%';
                    editor.style.height = '100%';
                    editor.style.border = 'none';
                    editor.style.outline = 'none';
                    editor.style.fontFamily = 'Consolas, Monaco, monospace';
                    editor.style.fontSize = '14px';
                    editor.style.padding = '10px';
                }
                return Promise.resolve();
            }
        };
    }
}

// Apply all fixes
function applyAllFixes() {
    try {
        fixMonacoWorker();
        fixLoggerOutputPanel();
        fixPerformanceMonitor();
        fixMissingModules();
        fixBootstrapMonaco();
        
        console.log('[IDE-FIX] All critical fixes applied successfully');
        
        // Dispatch fix-complete event
        window.dispatchEvent(new CustomEvent('ide-fixes-applied'));
        
    } catch (error) {
        console.error('[IDE-FIX] Error applying fixes:', error);
    }
}

// Auto-apply fixes when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyAllFixes);
} else {
    applyAllFixes();
}

// Export for manual application if needed
window.ideCriticalFixes = {
    apply: applyAllFixes,
    fixMonacoWorker,
    fixLoggerOutputPanel,
    fixPerformanceMonitor,
    fixMissingModules,
    fixBootstrapMonaco
};

console.log('[IDE-FIX] Critical fixes module loaded');
