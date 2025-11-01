// Comprehensive button handler system for MyCopilot++ IDE
// This provides handlers for all buttons that might not have explicit handlers

class ButtonHandlerSystem {
    constructor() {
        this.handlers = new Map();
        this.initializeDefaultHandlers();
        this.bindAllButtons();
    }

    initializeDefaultHandlers() {
        // Default handlers for common buttons
        this.handlers.set('newTabBtn', () => this.handleNewTab());
        this.handlers.set('addAgentBtn', () => this.handleAddAgent());
        this.handlers.set('runBtn', () => this.handleRun());
        this.handlers.set('helpBtn', () => this.handleHelp());
        this.handlers.set('settingsBtn', () => this.handleSettings());
        this.handlers.set('terminalBtn', () => this.handleTerminal());
        this.handlers.set('compilerBtn', () => this.handleCompiler());
        this.handlers.set('marketplaceBtn', () => this.handleMarketplace());
        this.handlers.set('buildBtn', () => this.handleBuild());
        this.handlers.set('debugBtn', () => this.handleDebug());
        this.handlers.set('gitBtn', () => this.handleGit());
        this.handlers.set('aiBtn', () => this.handleAI());
        this.handlers.set('saveBtn', () => this.handleSave());
        this.handlers.set('openBtn', () => this.handleOpen());
        this.handlers.set('closeBtn', () => this.handleClose());
        
        // Add missing handlers that were causing issues
        this.handlers.set('splitDownBtn', () => this.handleSplitDown());
        this.handlers.set('splitRightBtn', () => this.handleSplitRight());
        this.handlers.set('splitUpBtn', () => this.handleSplitUp());
        this.handlers.set('splitLeftBtn', () => this.handleSplitLeft());
        this.handlers.set('fileBtn', () => this.handleFile());
        this.handlers.set('editBtn', () => this.handleEdit());
        this.handlers.set('viewBtn', () => this.handleView());
        this.handlers.set('goBtn', () => this.handleGo());
        this.handlers.set('runMenuBtn', () => this.handleRunMenu());
        this.handlers.set('terminalMenuBtn', () => this.handleTerminalMenu());
        this.handlers.set('helpMenuBtn', () => this.handleHelpMenu());
    }

    bindAllButtons() {
        // Bind handlers to all buttons on the page using event delegation
        document.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON') {
                const buttonId = e.target.id;
                const buttonClass = e.target.className;
                const buttonText = e.target.textContent.trim();
                
                console.log(`[ButtonHandler] Button clicked: ${buttonId || buttonText}`);
                
                // Try to find a handler by ID first
                if (buttonId && this.handlers.has(buttonId)) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log(`[ButtonHandler] ✅ Handling button: ${buttonId}`);
                    try {
                        this.handlers.get(buttonId)();
                    } catch (error) {
                        console.error(`[ButtonHandler] Error handling ${buttonId}:`, error);
                    }
                    return;
                }
                
                // Try to find a handler by class
                if (buttonClass) {
                    const classParts = buttonClass.split(' ');
                    for (const part of classParts) {
                        if (this.handlers.has(part)) {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log(`[ButtonHandler] ✅ Handling button by class: ${part}`);
                            try {
                                this.handlers.get(part)();
                            } catch (error) {
                                console.error(`[ButtonHandler] Error handling ${part}:`, error);
                            }
                            return;
                        }
                    }
                }
                
                // Try to find a handler by text content
                if (buttonText && this.handlers.has(buttonText.toLowerCase())) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log(`[ButtonHandler] ✅ Handling button by text: ${buttonText}`);
                    try {
                        this.handlers.get(buttonText.toLowerCase())();
                    } catch (error) {
                        console.error(`[ButtonHandler] Error handling ${buttonText}:`, error);
                    }
                    return;
                }
                
                // If no specific handler found, use generic handler
                console.log(`[ButtonHandler] ⚠️ No specific handler found for: ${buttonId || buttonText}`);
                this.handleGenericButton(e.target);
            }
        });
        
        // Also bind directly to existing buttons
        this.bindExistingButtons();
    }

    bindExistingButtons() {
        // Bind handlers directly to existing buttons
        const buttons = document.querySelectorAll('button');
        console.log(`[ButtonHandler] Found ${buttons.length} buttons to bind`);
        
        buttons.forEach(button => {
            const buttonId = button.id;
            if (buttonId && this.handlers.has(buttonId)) {
                // Remove any existing listeners to avoid duplicates
                button.removeEventListener('click', this.handleButtonClick);
                // Add our handler
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log(`[ButtonHandler] ✅ Direct handler for: ${buttonId}`);
                    try {
                        this.handlers.get(buttonId)();
                    } catch (error) {
                        console.error(`[ButtonHandler] Error in direct handler for ${buttonId}:`, error);
                    }
                });
                console.log(`[ButtonHandler] Bound direct handler to: ${buttonId}`);
            }
        });
    }

    // Specific button handlers
    handleNewTab() {
        console.log('[ButtonHandler] Opening new tab');
        // Create a new editor tab
        if (window.tabManager && window.tabManager.createTab) {
            window.tabManager.createTab();
        } else {
            // Fallback: create a simple new tab
            const tab = document.createElement('div');
            tab.className = 'editor-tab';
            tab.textContent = 'New Tab';
            tab.style.cssText = 'padding: 8px; margin: 2px; background: #2d2d30; border: 1px solid #3e3e42; cursor: pointer;';
            document.querySelector('.tab-container')?.appendChild(tab);
        }
    }

    handleAddAgent() {
        console.log('[ButtonHandler] Adding AI agent');
        // Open AI agent panel or create new agent
        if (window.aiPanel && window.aiPanel.show) {
            window.aiPanel.show();
        } else {
            alert('AI Agent feature - Coming soon!');
        }
    }

    handleRun() {
        console.log('[ButtonHandler] Running code');
        // Execute current code
        if (window.editor && window.editor.getValue) {
            const code = window.editor.getValue();
            console.log('Code to run:', code);
            alert('Code execution - Feature in development!');
        } else {
            alert('No code to run');
        }
    }

    handleHelp() {
        console.log('[ButtonHandler] Opening help');
        // Open help documentation
        window.open('https://github.com/MyCopilot/IDE', '_blank');
    }

    handleSettings() {
        console.log('[ButtonHandler] Opening settings');
        // Open settings panel
        if (window.settingsPanel && window.settingsPanel.show) {
            window.settingsPanel.show();
        } else {
            alert('Settings panel - Feature in development!');
        }
    }

    handleTerminal() {
        console.log('[ButtonHandler] Opening terminal');
        // Open terminal panel
        if (window.terminalManager && window.terminalManager.show) {
            window.terminalManager.show();
        } else {
            alert('Terminal - Feature in development!');
        }
    }

    handleCompiler() {
        console.log('[ButtonHandler] Opening compiler');
        // Open compiler panel
        if (window.compilerPanel && window.compilerPanel.show) {
            window.compilerPanel.show();
        } else {
            alert('Compiler panel - Feature in development!');
        }
    }

    handleMarketplace() {
        console.log('[ButtonHandler] Opening marketplace');
        // Open marketplace
        if (window.marketplace && window.marketplace.show) {
            window.marketplace.show();
        } else {
            alert('Marketplace - Feature in development!');
        }
    }

    handleBuild() {
        console.log('[ButtonHandler] Building project');
        // Build current project
        if (window.buildTasks && window.buildTasks.runBuild) {
            window.buildTasks.runBuild();
        } else {
            alert('Build system - Feature in development!');
        }
    }

    handleDebug() {
        console.log('[ButtonHandler] Starting debug');
        // Start debugging
        alert('Debug mode - Feature in development!');
    }

    handleGit() {
        console.log('[ButtonHandler] Opening Git');
        // Open Git panel
        alert('Git integration - Feature in development!');
    }

    handleAI() {
        console.log('[ButtonHandler] Opening AI assistant');
        // Open AI assistant
        if (window.aiAssistant && window.aiAssistant.show) {
            window.aiAssistant.show();
        } else {
            alert('AI Assistant - Feature in development!');
        }
    }

    handleSave() {
        console.log('[ButtonHandler] Saving file');
        // Save current file
        if (window.editor && window.editor.getValue) {
            const content = window.editor.getValue();
            localStorage.setItem('currentFile', content);
            alert('File saved to browser storage!');
        } else {
            alert('No content to save');
        }
    }

    handleOpen() {
        console.log('[ButtonHandler] Opening file');
        // Open file dialog
        alert('File open - Feature in development!');
    }

    handleClose() {
        console.log('[ButtonHandler] Closing tab');
        // Close current tab
        const activeTab = document.querySelector('.editor-tab.active');
        if (activeTab) {
            activeTab.remove();
        }
    }

    // New handler methods for missing buttons
    handleSplitDown() {
        console.log('[ButtonHandler] Splitting editor down');
        // Split editor vertically
        this.createSplitView('vertical');
    }

    handleSplitRight() {
        console.log('[ButtonHandler] Splitting editor right');
        // Split editor horizontally
        this.createSplitView('horizontal');
    }

    handleSplitUp() {
        console.log('[ButtonHandler] Splitting editor up');
        // Split editor vertically (up)
        this.createSplitView('vertical-up');
    }

    handleSplitLeft() {
        console.log('[ButtonHandler] Splitting editor left');
        // Split editor horizontally (left)
        this.createSplitView('horizontal-left');
    }

    handleFile() {
        console.log('[ButtonHandler] Opening file menu');
        // Open file menu
        this.showMenu('file');
    }

    handleEdit() {
        console.log('[ButtonHandler] Opening edit menu');
        // Open edit menu
        this.showMenu('edit');
    }

    handleView() {
        console.log('[ButtonHandler] Opening view menu');
        // Open view menu
        this.showMenu('view');
    }

    handleGo() {
        console.log('[ButtonHandler] Opening go menu');
        // Open go menu
        this.showMenu('go');
    }

    handleRunMenu() {
        console.log('[ButtonHandler] Opening run menu');
        // Open run menu
        this.showMenu('run');
    }

    handleTerminalMenu() {
        console.log('[ButtonHandler] Opening terminal menu');
        // Open terminal menu
        this.showMenu('terminal');
    }

    handleHelpMenu() {
        console.log('[ButtonHandler] Opening help menu');
        // Open help menu
        this.showMenu('help');
    }

    // Helper methods
    createSplitView(direction) {
        console.log(`[ButtonHandler] Creating split view: ${direction}`);
        // Create a visual split in the editor
        const editor = document.querySelector('.monaco-editor') || document.querySelector('#editor');
        if (editor) {
            const splitIndicator = document.createElement('div');
            splitIndicator.className = 'split-indicator';
            splitIndicator.style.cssText = `
                position: absolute;
                background: #007acc;
                z-index: 1000;
                ${direction.includes('vertical') ? 'width: 2px; height: 100%;' : 'height: 2px; width: 100%;'}
                ${direction.includes('up') ? 'top: 0;' : direction.includes('down') ? 'bottom: 0;' : 'top: 50%;'}
                ${direction.includes('left') ? 'left: 0;' : direction.includes('right') ? 'right: 0;' : 'left: 50%;'}
            `;
            editor.appendChild(splitIndicator);
            
            setTimeout(() => {
                splitIndicator.remove();
            }, 2000);
        }
    }

    showMenu(menuType) {
        console.log(`[ButtonHandler] Showing ${menuType} menu`);
        // Create a simple dropdown menu
        const menu = document.createElement('div');
        menu.className = `menu-dropdown ${menuType}-menu`;
        menu.style.cssText = `
            position: fixed;
            top: 40px;
            left: 20px;
            background: #2d2d30;
            border: 1px solid #3e3e42;
            border-radius: 4px;
            padding: 8px;
            z-index: 1000;
            min-width: 200px;
        `;
        
        const menuItems = this.getMenuItems(menuType);
        menuItems.forEach(item => {
            const menuItem = document.createElement('div');
            menuItem.textContent = item.text;
            menuItem.style.cssText = 'padding: 4px 8px; cursor: pointer; border-radius: 2px;';
            menuItem.addEventListener('mouseenter', () => {
                menuItem.style.background = '#3e3e42';
            });
            menuItem.addEventListener('mouseleave', () => {
                menuItem.style.background = 'transparent';
            });
            menuItem.addEventListener('click', () => {
                console.log(`[ButtonHandler] Menu item clicked: ${item.text}`);
                menu.remove();
            });
            menu.appendChild(menuItem);
        });
        
        document.body.appendChild(menu);
        
        // Remove menu when clicking outside
        setTimeout(() => {
            document.addEventListener('click', () => {
                menu.remove();
            }, { once: true });
        }, 100);
    }

    getMenuItems(menuType) {
        const menuItems = {
            file: [
                { text: 'New File', action: 'new' },
                { text: 'Open File', action: 'open' },
                { text: 'Save', action: 'save' },
                { text: 'Save As', action: 'saveAs' },
                { text: 'Close', action: 'close' }
            ],
            edit: [
                { text: 'Undo', action: 'undo' },
                { text: 'Redo', action: 'redo' },
                { text: 'Cut', action: 'cut' },
                { text: 'Copy', action: 'copy' },
                { text: 'Paste', action: 'paste' },
                { text: 'Find', action: 'find' },
                { text: 'Replace', action: 'replace' }
            ],
            view: [
                { text: 'Toggle Sidebar', action: 'toggleSidebar' },
                { text: 'Toggle Terminal', action: 'toggleTerminal' },
                { text: 'Toggle Output', action: 'toggleOutput' },
                { text: 'Zoom In', action: 'zoomIn' },
                { text: 'Zoom Out', action: 'zoomOut' }
            ],
            go: [
                { text: 'Go to Line', action: 'gotoLine' },
                { text: 'Go to Symbol', action: 'gotoSymbol' },
                { text: 'Go to Definition', action: 'gotoDefinition' },
                { text: 'Go to References', action: 'gotoReferences' }
            ],
            run: [
                { text: 'Run Code', action: 'run' },
                { text: 'Debug', action: 'debug' },
                { text: 'Build', action: 'build' },
                { text: 'Test', action: 'test' }
            ],
            terminal: [
                { text: 'New Terminal', action: 'newTerminal' },
                { text: 'Split Terminal', action: 'splitTerminal' },
                { text: 'Clear Terminal', action: 'clearTerminal' }
            ],
            help: [
                { text: 'Documentation', action: 'docs' },
                { text: 'Keyboard Shortcuts', action: 'shortcuts' },
                { text: 'About', action: 'about' }
            ]
        };
        
        return menuItems[menuType] || [{ text: 'No items available', action: 'none' }];
    }

    handleGenericButton(button) {
        console.log(`[ButtonHandler] Generic handler for: ${button.id || button.textContent}`);
        // Provide basic feedback for unhandled buttons
        const originalText = button.textContent;
        button.textContent = 'Clicked!';
        button.style.background = '#007acc';
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 1000);
    }

    // Method to add custom handlers
    addHandler(buttonId, handler) {
        this.handlers.set(buttonId, handler);
    }

    // Method to bind a single button
    bindButton(button) {
        const buttonId = button.id;
        if (buttonId && this.handlers.has(buttonId)) {
            // Remove any existing listeners to avoid duplicates
            button.removeEventListener('click', this.handleButtonClick);
            // Add our handler
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log(`[ButtonHandler] ✅ Bound handler for: ${buttonId}`);
                try {
                    this.handlers.get(buttonId)();
                } catch (error) {
                    console.error(`[ButtonHandler] Error in bound handler for ${buttonId}:`, error);
                }
            });
            console.log(`[ButtonHandler] ✅ Bound handler to: ${buttonId}`);
        }
    }

    // Method to remove handlers
    removeHandler(buttonId) {
        this.handlers.delete(buttonId);
    }
}

// Initialize the button handler system
function initializeButtonHandlers() {
    if (!window.buttonHandlerSystem) {
        window.buttonHandlerSystem = new ButtonHandlerSystem();
        console.log('[ButtonHandler] ✅ Button handler system initialized');
        
        // Rebind buttons after a short delay to catch any dynamically added buttons
        setTimeout(() => {
            window.buttonHandlerSystem.bindExistingButtons();
        }, 1000);
        
        // Set up a mutation observer to catch dynamically added buttons
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) { // Element node
                        if (node.tagName === 'BUTTON') {
                            window.buttonHandlerSystem.bindButton(node);
                        }
                        // Check for buttons in added nodes
                        const buttons = node.querySelectorAll && node.querySelectorAll('button');
                        if (buttons) {
                            buttons.forEach(button => window.buttonHandlerSystem.bindButton(button));
                        }
                    }
                });
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        console.log('[ButtonHandler] ✅ Mutation observer set up for dynamic buttons');
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeButtonHandlers);
} else {
    // DOM is already loaded
    initializeButtonHandlers();
}

// Also initialize after a delay to catch any late-loading buttons
setTimeout(initializeButtonHandlers, 2000);
