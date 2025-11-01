/**
 * IDE Fix System - Based on trained model recommendations
 * Fixes editor conflicts, file selection, terminal, and text area issues
 */

class IDEFixSystem {
    constructor() {
        this.fixesApplied = [];
        this.initialized = false;
    }

    // Fix editor conflicts - Clean up DOM references
    fixEditorConflicts() {
        console.log('[IDE-FIX] Fixing editor conflicts...');
        
        try {
            // Clear existing editor instances
            if (window.currentQuillEditor) {
                window.currentQuillEditor = null;
                console.log('[IDE-FIX] Cleared Quill editor reference');
            }
            
            if (window.currentMonacoEditor) {
                try {
                    window.currentMonacoEditor.dispose();
                } catch (e) {
                    console.warn('[IDE-FIX] Error disposing Monaco editor:', e);
                }
                window.currentMonacoEditor = null;
                console.log('[IDE-FIX] Cleared Monaco editor reference');
            }
            
            // Clear editor container
            const container = document.getElementById('editor-container');
            if (container) {
                container.innerHTML = '';
                console.log('[IDE-FIX] Cleared editor container');
            }
            
            // Recreate simple editor
            this.createSimpleEditor(container);
            
            this.fixesApplied.push('editor-conflicts');
            return true;
        } catch (error) {
            console.error('[IDE-FIX] Error fixing editor conflicts:', error);
            return false;
        }
    }

    // Create a simple, reliable editor
    createSimpleEditor(container) {
        if (!container) {
            console.error('[IDE-FIX] No container provided for editor');
            return null;
        }

        const textarea = document.createElement('textarea');
        textarea.id = 'editor';
        textarea.className = 'editor';
        textarea.placeholder = 'Start typing your code...';
        textarea.style.cssText = `
            width: 100%;
            height: 100%;
            border: none;
            background: #1e1e1e;
            color: #d4d4d4;
            font-family: 'Consolas', 'Courier New', monospace;
            font-size: 14px;
            line-height: 1.5;
            padding: 20px;
            outline: none;
            resize: none;
            box-sizing: border-box;
        `;

        // Add event listeners
        textarea.addEventListener('input', this.handleEditorInput);
        textarea.addEventListener('keydown', this.handleEditorKeydown);
        textarea.addEventListener('selectionchange', this.updateStatusBar);

        container.appendChild(textarea);
        textarea.focus();
        
        console.log('[IDE-FIX] Simple editor created successfully');
        return textarea;
    }

    // Fix file edit selection view
    fixFileEditSelection() {
        console.log('[IDE-FIX] Fixing file edit selection...');
        
        try {
            const fileTree = document.getElementById('file-tree');
            if (fileTree) {
                // Remove existing event listeners
                const newFileTree = fileTree.cloneNode(true);
                fileTree.parentNode.replaceChild(newFileTree, fileTree);
                
                // Add new event listener
                newFileTree.addEventListener('click', (e) => {
                    const fileItem = e.target.closest('.file-item');
                    if (fileItem) {
                        // Remove active class from all items
                        newFileTree.querySelectorAll('.file-item').forEach(item => {
                            item.classList.remove('active');
                        });
                        
                        // Add active class to clicked item
                        fileItem.classList.add('active');
                        
                        // Show editor container and hide welcome screen
                        const editorContainer = document.getElementById('editor-container');
                        const welcomeScreen = document.getElementById('welcome-screen');
                        
                        if (editorContainer && welcomeScreen) {
                            welcomeScreen.style.display = 'none';
                            editorContainer.style.display = 'block';
                            
                            // Ensure editor is focused
                            const editor = document.getElementById('editor');
                            if (editor) {
                                editor.focus();
                            }
                        }
                        
                        console.log('[IDE-FIX] File selected:', fileItem.textContent.trim());
                    }
                });
                
                this.fixesApplied.push('file-selection');
                console.log('[IDE-FIX] File selection fixed');
                return true;
            } else {
                console.warn('[IDE-FIX] File tree not found');
                return false;
            }
        } catch (error) {
            console.error('[IDE-FIX] Error fixing file selection:', error);
            return false;
        }
    }

    // Fix terminal functionality
    fixTerminal() {
        console.log('[IDE-FIX] Fixing terminal functionality...');
        
        try {
            let terminalContainer = document.getElementById('terminal-container');
            
            if (!terminalContainer) {
                // Create terminal container
                terminalContainer = document.createElement('div');
                terminalContainer.id = 'terminal-container';
                terminalContainer.className = 'terminal';
                terminalContainer.style.cssText = `
                    background: #1e1e1e;
                    border-top: 1px solid #3e3e42;
                    padding: 10px;
                    display: none;
                `;
                
                terminalContainer.innerHTML = `
                    <div class="terminal-output" style="
                        background: #0c0c0c;
                        color: #00ff00;
                        font-family: 'Consolas', monospace;
                        font-size: 12px;
                        padding: 10px;
                        height: 200px;
                        overflow-y: auto;
                        border: 1px solid #333;
                        margin-bottom: 10px;
                    "></div>
                    <input class="terminal-input" placeholder="Enter command..." style="
                        width: 100%;
                        background: #2d2d30;
                        color: #d4d4d4;
                        border: 1px solid #3e3e42;
                        padding: 8px;
                        font-family: 'Consolas', monospace;
                        font-size: 12px;
                        outline: none;
                    ">
                `;
                
                // Add to main content
                const mainContent = document.querySelector('.main-content');
                if (mainContent) {
                    mainContent.appendChild(terminalContainer);
                }
            }
            
            // Add terminal event listeners
            const terminalInput = terminalContainer.querySelector('.terminal-input');
            const terminalOutput = terminalContainer.querySelector('.terminal-output');
            
            if (terminalInput && terminalOutput) {
                terminalInput.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        const command = e.target.value.trim();
                        if (command) {
                            this.executeCommand(command, terminalOutput);
                            e.target.value = '';
                        }
                    }
                });
                
                this.fixesApplied.push('terminal');
                console.log('[IDE-FIX] Terminal fixed');
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('[IDE-FIX] Error fixing terminal:', error);
            return false;
        }
    }

    // Execute terminal command
    executeCommand(command, output) {
        const outputDiv = output;
        const timestamp = new Date().toLocaleTimeString();
        
        // Add command to output
        outputDiv.innerHTML += `<div style="color: #007acc;">[${timestamp}] $ ${command}</div>`;
        
        // Simple command handling
        switch (command.toLowerCase()) {
            case 'help':
                outputDiv.innerHTML += `<div>Available commands: help, clear, status, version</div>`;
                break;
            case 'clear':
                outputDiv.innerHTML = '';
                break;
            case 'status':
                outputDiv.innerHTML += `<div>IDE Status: ${this.fixesApplied.join(', ')}</div>`;
                break;
            case 'version':
                outputDiv.innerHTML += `<div>MyCopilot-IDE v1.0.0 - Fixed Edition</div>`;
                break;
            default:
                outputDiv.innerHTML += `<div style="color: #ff6b6b;">Command not found: ${command}</div>`;
        }
        
        // Scroll to bottom
        outputDiv.scrollTop = outputDiv.scrollHeight;
    }

    // Fix text area null issue
    fixTextAreaNull() {
        console.log('[IDE-FIX] Fixing text area null issue...');
        
        try {
            // Ensure editor container exists
            let editorContainer = document.getElementById('editor-container');
            if (!editorContainer) {
                editorContainer = document.createElement('div');
                editorContainer.id = 'editor-container';
                editorContainer.className = 'editor-container';
                editorContainer.style.cssText = `
                    flex: 1;
                    position: relative;
                    display: none;
                `;
                
                const mainContent = document.querySelector('.main-content');
                if (mainContent) {
                    mainContent.appendChild(editorContainer);
                }
            }
            
            // Create textarea if it doesn't exist
            let textarea = document.getElementById('editor');
            if (!textarea) {
                textarea = this.createSimpleEditor(editorContainer);
            }
            
            this.fixesApplied.push('text-area');
            console.log('[IDE-FIX] Text area fixed');
            return textarea;
        } catch (error) {
            console.error('[IDE-FIX] Error fixing text area:', error);
            return null;
        }
    }

    // Event handlers
    handleEditorInput = (e) => {
        // Handle editor input
        console.log('[IDE-FIX] Editor input detected');
    }

    handleEditorKeydown = (e) => {
        // Handle special key combinations
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            console.log('[IDE-FIX] Save command triggered');
        }
    }

    updateStatusBar = () => {
        // Update status bar with cursor position
        const editor = document.getElementById('editor');
        if (editor) {
            const pos = editor.selectionStart;
            const line = editor.value.substring(0, pos).split('\n').length;
            const col = pos - editor.value.lastIndexOf('\n', pos - 1);
            
            // Update status bar if it exists
            const statusBar = document.querySelector('.status-bar');
            if (statusBar) {
                const statusLeft = statusBar.querySelector('.status-left');
                if (statusLeft) {
                    statusLeft.textContent = `Line ${line}, Column ${col}`;
                }
            }
        }
    }

    // Complete IDE fix system
    fixAllIssues() {
        console.log('[IDE-FIX] Starting comprehensive IDE repair...');
        
        const results = {
            editorConflicts: this.fixEditorConflicts(),
            fileSelection: this.fixFileEditSelection(),
            terminal: this.fixTerminal(),
            textArea: this.fixTextAreaNull()
        };
        
        // Apply editor settings if available
        if (window.editorSettings) {
            try {
                window.editorSettings.applySettings();
                results.editorSettings = true;
            } catch (e) {
                console.warn('[IDE-FIX] Could not apply editor settings:', e);
                results.editorSettings = false;
            }
        }
        
        this.initialized = true;
        
        console.log('[IDE-FIX] IDE repair complete');
        console.log('[IDE-FIX] Results:', results);
        console.log('[IDE-FIX] Fixes applied:', this.fixesApplied);
        
        return results;
    }

    // Toggle terminal visibility
    toggleTerminal() {
        const terminal = document.getElementById('terminal-container');
        if (terminal) {
            if (terminal.style.display === 'none') {
                terminal.style.display = 'block';
                const input = terminal.querySelector('.terminal-input');
                if (input) input.focus();
            } else {
                terminal.style.display = 'none';
            }
        }
    }

    // Get system status
    getStatus() {
        return {
            initialized: this.initialized,
            fixesApplied: this.fixesApplied,
            timestamp: new Date().toISOString()
        };
    }
}

// Initialize and expose globally
if (typeof window !== 'undefined') {
    window.IDEFixSystem = IDEFixSystem;
    
    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.ideFixSystem = new IDEFixSystem();
            window.ideFixSystem.fixAllIssues();
        });
    } else {
        window.ideFixSystem = new IDEFixSystem();
        window.ideFixSystem.fixAllIssues();
    }
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = IDEFixSystem;
}
