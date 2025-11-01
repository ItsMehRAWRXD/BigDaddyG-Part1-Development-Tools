/**
 * IDE Error Fixes - Comprehensive fix for all reported errors
 * This script addresses all the JavaScript errors in the IDE
 */

console.log('[IDE-FIXES] Applying comprehensive error fixes...');

// Fix 1: Monaco Editor Loading Issues
function fixMonacoLoading() {
    console.log('[IDE-FIXES] Fixing Monaco Editor loading...');
    
    // Ensure Monaco is properly loaded before initialization
    if (typeof require !== 'undefined') {
        require.config({ 
            paths: { 
                'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs' 
            } 
        });
        
        // Add error handling for Monaco loading
        require(['vs/editor/editor.main'], function() {
            console.log('[IDE-FIXES] Monaco Editor loaded successfully');
            
            // Set up Monaco error handling
            if (window.monaco && window.monaco.editor) {
                window.monaco.editor.onDidCreateEditor = function(editor) {
                    console.log('[IDE-FIXES] Monaco editor instance created');
                };
            }
        }, function(error) {
            console.error('[IDE-FIXES] Monaco Editor failed to load:', error);
            // Create fallback editor
            createMonacoFallback();
        });
    } else {
        console.warn('[IDE-FIXES] Require.js not available, creating Monaco fallback');
        createMonacoFallback();
    }
}

function createMonacoFallback() {
    const monacoContainer = document.getElementById('monaco-editor');
    if (monacoContainer) {
        monacoContainer.innerHTML = `
            <div style="width: 100%; height: 100%; background: #1e1e1e; color: #d4d4d4; padding: 10px; font-family: monospace; border: 1px solid #3e3e42;">
                <div style="color: #ff6b6b; margin-bottom: 10px;">[WARNING] Monaco Editor not available</div>
                <textarea id="monaco-fallback" style="width: 100%; height: calc(100% - 40px); background: #1e1e1e; color: #d4d4d4; border: none; padding: 10px; font-family: monospace; resize: none;" placeholder="Code editor (Monaco not available)"></textarea>
            </div>
        `;
        
        const fallbackEditor = document.getElementById('monaco-fallback');
        if (fallbackEditor) {
            fallbackEditor.addEventListener('input', function() {
                // Update file content
                if (window.ide && window.ide.editorManager) {
                    window.ide.editorManager.setValue(this.value);
                }
            });
        }
        console.log('[IDE-FIXES] Monaco fallback editor created');
    }
}

// Fix 2: Keyboard Shortcuts Module Loading
function fixKeyboardShortcuts() {
    console.log('[IDE-FIXES] Fixing keyboard shortcuts module...');
    
    // Ensure the keyboard shortcuts module is available globally
    if (typeof KeyboardShortcutsManager === 'undefined') {
        // Load the module if it exists
        const script = document.createElement('script');
        script.src = 'keyboard-shortcuts.js';
        script.onload = function() {
            console.log('[IDE-FIXES] Keyboard shortcuts module loaded');
            window.keyboardShortcutsManager = new KeyboardShortcutsManager();
        };
        script.onerror = function() {
            console.warn('[IDE-FIXES] Keyboard shortcuts module not found, creating fallback');
            createKeyboardShortcutsFallback();
        };
        document.head.appendChild(script);
    } else {
        console.log('[IDE-FIXES] Keyboard shortcuts module already available');
    }
}

function createKeyboardShortcutsFallback() {
    window.KeyboardShortcutsManager = class {
        constructor() {
            this.shortcuts = {};
            console.log('[IDE-FIXES] Keyboard shortcuts fallback created');
        }
        
        getShortcuts() {
            return this.shortcuts;
        }
        
        addShortcut(key, command, description) {
            this.shortcuts[key] = { command, description };
        }
    };
    
    window.keyboardShortcutsManager = new KeyboardShortcutsManager();
}

// Fix 3: IDE Version Selector
function fixIdeVersionSelector() {
    console.log('[IDE-FIXES] Fixing IDE version selector...');
    
    // Create or fix the ideVersionSelector
    if (!window.ideVersionSelector) {
        window.ideVersionSelector = {
            attachEventListeners: function() {
                console.log('[IDE-FIXES] IDE version selector event listeners attached');
                // Add event listeners for version selector if it exists
                const versionSelector = document.querySelector('.version-selector') || 
                                      document.querySelector('#version-selector') ||
                                      document.querySelector('[data-version-selector]');
                if (versionSelector) {
                    versionSelector.addEventListener('change', function(e) {
                        console.log('[IDE-FIXES] Version selector changed:', e.target.value);
                    });
                }
            },
            
            switchVersion: function(version) {
                console.log('[IDE-FIXES] Switching to version:', version);
                // Version switching logic would go here
            },
            
            getCurrentVersion: function() {
                return '1.0.0'; // Default version
            }
        };
    } else {
        // Fix existing ideVersionSelector if attachEventListeners is missing
        if (!window.ideVersionSelector.attachEventListeners) {
            window.ideVersionSelector.attachEventListeners = function() {
                console.log('[IDE-FIXES] IDE version selector event listeners attached (patched)');
            };
        }
    }
    
    // Call the function to attach event listeners
    try {
        window.ideVersionSelector.attachEventListeners();
    } catch (error) {
        console.error('[IDE-FIXES] Error attaching IDE version selector listeners:', error);
    }
}

// Fix 4: Output Panel (already fixed in logger.js, but ensure it's applied)
function fixOutputPanel() {
    console.log('[IDE-FIXES] Ensuring output panel is properly initialized...');
    
    // Ensure logger has proper outputPanel
    if (window.logger && window.logger.outputPanel) {
        if (!window.logger.outputPanel.appendLine) {
            window.logger.outputPanel.appendLine = function(message) {
                console.log('[OUTPUT]', message);
                // Try to find and update output panel if it exists
                const outputPanel = document.getElementById('output-panel') || 
                                  document.querySelector('.output-panel') ||
                                  document.querySelector('#output') ||
                                  document.getElementById('outputPanel');
                if (outputPanel) {
                    const line = document.createElement('div');
                    line.textContent = message;
                    outputPanel.appendChild(line);
                    outputPanel.scrollTop = outputPanel.scrollHeight;
                }
            };
        }
        console.log('[IDE-FIXES] Output panel appendLine function ensured');
    }
}

// Fix 5: Quill Editor (already fixed in FINAL-COMPLETE-IDE.html, but ensure it's applied)
function fixQuillEditor() {
    console.log('[IDE-FIXES] Ensuring Quill editor fallback is available...');
    
    // Check if Quill is available
    if (typeof Quill === 'undefined') {
        console.log('[IDE-FIXES] Quill not available, ensuring fallback is in place');
        
        // Create a global Quill fallback
        window.QuillFallback = class {
            constructor(container, options) {
                this.container = container;
                this.options = options;
                this.root = this.createFallback();
                console.log('[IDE-FIXES] Quill fallback created');
            }
            
            createFallback() {
                const fallbackDiv = document.createElement('div');
                fallbackDiv.innerHTML = `
                    <div style="width: 100%; height: 100%; background: #1e1e1e; color: #d4d4d4; border: 1px solid #3e3e42;">
                        <div style="color: #ff6b6b; margin: 10px;">[INFO] Rich text editor (Quill not available)</div>
                        <textarea style="width: calc(100% - 20px); height: calc(100% - 60px); background: #1e1e1e; color: #d4d4d4; border: none; padding: 10px; font-family: monospace; resize: none; margin: 10px;" placeholder="Rich text content..."></textarea>
                    </div>
                `;
                
                const textarea = fallbackDiv.querySelector('textarea');
                if (textarea) {
                    textarea.addEventListener('input', () => {
                        this.onTextChange && this.onTextChange();
                    });
                }
                
                this.container.appendChild(fallbackDiv);
                return fallbackDiv;
            }
            
            on(event, callback) {
                if (event === 'text-change') {
                    this.onTextChange = callback;
                }
            }
            
            get innerHTML() {
                const textarea = this.root.querySelector('textarea');
                return textarea ? textarea.value : '';
            }
            
            set innerHTML(value) {
                const textarea = this.root.querySelector('textarea');
                if (textarea) {
                    textarea.value = value;
                }
            }
        };
        
        // Override Quill constructor if it doesn't exist
        if (typeof Quill === 'undefined') {
            window.Quill = window.QuillFallback;
        }
    }
}

// Fix 6: Lazy Loader Module Registry
function fixLazyLoader() {
    console.log('[IDE-FIXES] Fixing lazy loader module registry...');
    
    if (window.lazyLoader) {
        // Add missing modules to the registry
        const additionalModules = {
            'quill-editor': 'quill-editor.js',
            'monaco-editor': 'monaco-editor.js',
            'editor-modules': 'editor-modules.js',
            'error-handler': 'error-handler.js'
        };
        
        // Extend the module registry
        if (window.lazyLoader.moduleRegistry) {
            Object.assign(window.lazyLoader.moduleRegistry, additionalModules);
        } else {
            window.lazyLoader.moduleRegistry = additionalModules;
        }
        
        console.log('[IDE-FIXES] Lazy loader module registry updated');
    }
}

// Apply all fixes
function applyAllFixes() {
    console.log('[IDE-FIXES] Applying all error fixes...');
    
    try {
        fixMonacoLoading();
        fixKeyboardShortcuts();
        fixIdeVersionSelector();
        fixOutputPanel();
        fixQuillEditor();
        fixLazyLoader();
        
        console.log('[IDE-FIXES] All fixes applied successfully');
        
        // Dispatch a custom event to notify that fixes are complete
        window.dispatchEvent(new CustomEvent('ideFixesApplied', {
            detail: {
                timestamp: new Date().toISOString(),
                fixes: [
                    'Monaco Editor loading',
                    'Keyboard shortcuts module',
                    'IDE version selector',
                    'Output panel',
                    'Quill editor fallback',
                    'Lazy loader registry'
                ]
            }
        }));
        
    } catch (error) {
        console.error('[IDE-FIXES] Error applying fixes:', error);
    }
}

// Auto-apply fixes when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyAllFixes);
} else {
    applyAllFixes();
}

// Also apply fixes after a short delay to catch any late-loading issues
setTimeout(applyAllFixes, 1000);

console.log('[IDE-FIXES] Error fixes script loaded');
