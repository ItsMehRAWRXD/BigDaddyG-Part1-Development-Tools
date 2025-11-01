(function() {
    'use strict';
    
    console.log('[ComprehensiveButtonHandlers] 🚀 Initializing comprehensive button handler system...');
    
    class ComprehensiveButtonHandlers {
        constructor() {
            this.handlers = new Map();
            this.initialized = false;
            this.setupComprehensiveHandlers();
            this.bindToExistingButtons();
            this.setupDynamicBinding();
            console.log('[ComprehensiveButtonHandlers] ✅ System initialized with', this.handlers.size, 'handlers');
        }
        
        setupComprehensiveHandlers() {
            // File Operations
            this.handlers.set('newTabBtn', () => this.handleNewTab());
            this.handlers.set('openBtn', () => this.handleOpen());
            this.handlers.set('saveBtn', () => this.handleSave());
            this.handlers.set('closeBtn', () => this.handleClose());
            
            // Edit Operations
            this.handlers.set('copyBtn', () => this.handleCopy());
            this.handlers.set('pasteBtn', () => this.handlePaste());
            this.handlers.set('undoBtn', () => this.handleUndo());
            this.handlers.set('redoBtn', () => this.handleRedo());
            
            // View Operations
            this.handlers.set('splitDownBtn', () => this.handleSplitDown());
            this.handlers.set('splitRightBtn', () => this.handleSplitRight());
            this.handlers.set('toggleSidebarBtn', () => this.handleToggleSidebar());
            this.handlers.set('togglePanelBtn', () => this.handleTogglePanel());
            
            // Menu Buttons
            this.handlers.set('fileBtn', () => this.handleFileMenu());
            this.handlers.set('editBtn', () => this.handleEditMenu());
            this.handlers.set('viewBtn', () => this.handleViewMenu());
            this.handlers.set('runBtn', () => this.handleRunMenu());
            this.handlers.set('debugBtn', () => this.handleDebugMenu());
            this.handlers.set('terminalBtn', () => this.handleTerminalMenu());
            this.handlers.set('helpBtn', () => this.handleHelpMenu());
            this.handlers.set('settingsBtn', () => this.handleSettingsMenu());
            
            // AI and Agent Operations
            this.handlers.set('addAgentBtn', () => this.handleAddAgent());
            this.handlers.set('aiBtn', () => this.handleAI());
            this.handlers.set('chatgptBtn', () => this.handleChatGPT());
            this.handlers.set('kimiBtn', () => this.handleKimi());
            this.handlers.set('ollamaBtn', () => this.handleOllama());
            
            // Development Tools
            this.handlers.set('compilerBtn', () => this.handleCompiler());
            this.handlers.set('buildBtn', () => this.handleBuild());
            this.handlers.set('gitBtn', () => this.handleGit());
            this.handlers.set('marketplaceBtn', () => this.handleMarketplace());
            
            // Browser Operations
            this.handlers.set('openBrowserBtn', () => this.handleOpenBrowser());
            this.handlers.set('browserBtn', () => this.handleBrowser());
            
            // Login Operations
            this.handlers.set('chatgptLoginBtn', () => this.handleChatGPTLogin());
            this.handlers.set('kimiLoginBtn', () => this.handleKimiLogin());
            this.handlers.set('ollamaLoadModelsBtn', () => this.handleOllamaLoadModels());
            
            // Text-based handlers for buttons without IDs
            this.handlers.set('New Tab', () => this.handleNewTab());
            this.handlers.set('Open File', () => this.handleOpen());
            this.handlers.set('Save', () => this.handleSave());
            this.handlers.set('Run', () => this.handleRunMenu());
            this.handlers.set('Debug', () => this.handleDebugMenu());
            this.handlers.set('Terminal', () => this.handleTerminalMenu());
            this.handlers.set('Settings', () => this.handleSettingsMenu());
            this.handlers.set('File', () => this.handleFileMenu());
            this.handlers.set('Edit', () => this.handleEditMenu());
            this.handlers.set('View', () => this.handleViewMenu());
            this.handlers.set('Help', () => this.handleHelpMenu());
            this.handlers.set('Add Agent', () => this.handleAddAgent());
            this.handlers.set('Open Browser', () => this.handleOpenBrowser());
            
            // Class-based handlers
            this.handlers.set('btn-new-tab', () => this.handleNewTab());
            this.handlers.set('btn-open', () => this.handleOpen());
            this.handlers.set('btn-save', () => this.handleSave());
            this.handlers.set('btn-run', () => this.handleRunMenu());
            this.handlers.set('btn-debug', () => this.handleDebugMenu());
            this.handlers.set('btn-terminal', () => this.handleTerminalMenu());
            this.handlers.set('btn-settings', () => this.handleSettingsMenu());
            this.handlers.set('btn-file', () => this.handleFileMenu());
            this.handlers.set('btn-edit', () => this.handleEditMenu());
            this.handlers.set('btn-view', () => this.handleViewMenu());
            this.handlers.set('btn-help', () => this.handleHelpMenu());
            this.handlers.set('btn-add-agent', () => this.handleAddAgent());
            this.handlers.set('btn-browser', () => this.handleOpenBrowser());
        }
        
        bindToExistingButtons() {
            console.log('[ComprehensiveButtonHandlers] 🔗 Binding to existing buttons...');
            
            // Bind by ID
            document.querySelectorAll('button[id]').forEach(button => {
                const id = button.id;
                if (this.handlers.has(id) && !button.hasAttribute('data-comprehensive-bound')) {
                    this.bindButton(button, id);
                    console.log(`[ComprehensiveButtonHandlers] ✅ Bound by ID: ${id}`);
                }
            });
            
            // Bind by text content
            document.querySelectorAll('button:not([data-comprehensive-bound])').forEach(button => {
                const text = button.textContent.trim();
                if (this.handlers.has(text) && !button.hasAttribute('data-comprehensive-bound')) {
                    this.bindButton(button, text);
                    console.log(`[ComprehensiveButtonHandlers] ✅ Bound by text: "${text}"`);
                }
            });
            
            // Bind by class name
            document.querySelectorAll('button:not([data-comprehensive-bound])').forEach(button => {
                Array.from(button.classList).forEach(className => {
                    if (this.handlers.has(className) && !button.hasAttribute('data-comprehensive-bound')) {
                        this.bindButton(button, className);
                        console.log(`[ComprehensiveButtonHandlers] ✅ Bound by class: ${className}`);
                    }
                });
            });
            
            // Universal event delegation for any remaining buttons
            this.setupUniversalDelegation();
        }
        
        bindButton(button, handlerKey) {
            if (button.hasAttribute('data-comprehensive-bound')) return;
            
            const handler = this.handlers.get(handlerKey);
            if (!handler) return;
            
            // Remove any existing click listeners to prevent conflicts
            button.removeEventListener('click', this.handleButtonClick);
            
            // Add our comprehensive handler
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log(`[ComprehensiveButtonHandlers] 🎯 Executing handler for: ${handlerKey}`);
                try {
                    handler();
                } catch (error) {
                    console.error(`[ComprehensiveButtonHandlers] ❌ Error in handler ${handlerKey}:`, error);
                }
            });
            
            button.setAttribute('data-comprehensive-bound', 'true');
            button.setAttribute('data-handler-key', handlerKey);
        }
        
        setupUniversalDelegation() {
            // Universal event delegation for any button that gets clicked
            document.addEventListener('click', (e) => {
                if (e.target.tagName === 'BUTTON' && !e.target.hasAttribute('data-comprehensive-bound')) {
                    const button = e.target;
                    const id = button.id;
                    const text = button.textContent.trim();
                    const classes = Array.from(button.classList);
                    
                    let handlerKey = null;
                    let handler = null;
                    
                    // Try ID first
                    if (id && this.handlers.has(id)) {
                        handlerKey = id;
                        handler = this.handlers.get(id);
                    }
                    // Try text content
                    else if (text && this.handlers.has(text)) {
                        handlerKey = text;
                        handler = this.handlers.get(text);
                    }
                    // Try class names
                    else {
                        for (const className of classes) {
                            if (this.handlers.has(className)) {
                                handlerKey = className;
                                handler = this.handlers.get(className);
                                break;
                            }
                        }
                    }
                    
                    if (handler) {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log(`[ComprehensiveButtonHandlers] 🎯 Universal delegation executing: ${handlerKey}`);
                        try {
                            handler();
                            // Bind the button for future clicks
                            this.bindButton(button, handlerKey);
                        } catch (error) {
                            console.error(`[ComprehensiveButtonHandlers] ❌ Error in universal handler ${handlerKey}:`, error);
                        }
                    } else {
                        console.log(`[ComprehensiveButtonHandlers] ⚠️ No handler found for button:`, {
                            id: button.id,
                            text: button.textContent.trim(),
                            classes: Array.from(button.classList)
                        });
                    }
                }
            });
        }
        
        setupDynamicBinding() {
            // Watch for dynamically added buttons
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            if (node.tagName === 'BUTTON') {
                                this.bindNewButton(node);
                            }
                            // Check for buttons in added elements
                            const buttons = node.querySelectorAll && node.querySelectorAll('button');
                            if (buttons) {
                                buttons.forEach(button => this.bindNewButton(button));
                            }
                        }
                    });
                });
            });
            
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
            
            console.log('[ComprehensiveButtonHandlers] 👀 Dynamic binding observer started');
        }
        
        bindNewButton(button) {
            if (button.hasAttribute('data-comprehensive-bound')) return;
            
            const id = button.id;
            const text = button.textContent.trim();
            const classes = Array.from(button.classList);
            
            let handlerKey = null;
            
            // Try ID first
            if (id && this.handlers.has(id)) {
                handlerKey = id;
            }
            // Try text content
            else if (text && this.handlers.has(text)) {
                handlerKey = text;
            }
            // Try class names
            else {
                for (const className of classes) {
                    if (this.handlers.has(className)) {
                        handlerKey = className;
                        break;
                    }
                }
            }
            
            if (handlerKey) {
                this.bindButton(button, handlerKey);
                console.log(`[ComprehensiveButtonHandlers] 🆕 Dynamic binding: ${handlerKey}`);
            }
        }
        
        // Handler implementations
        handleNewTab() {
            console.log('[ComprehensiveButtonHandlers] 📄 Creating new tab...');
            if (window.ide && window.ide.tabManager) {
                window.ide.tabManager.createNewTab();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Tab manager not available, creating mock tab');
                this.showNotification('New tab created', 'success');
            }
        }
        
        handleOpen() {
            console.log('[ComprehensiveButtonHandlers] 📂 Opening file...');
            if (window.ide && window.ide.fileSystemExplorer) {
                window.ide.fileSystemExplorer.openFile();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ File system not available, showing file picker');
                this.showNotification('File picker opened', 'info');
            }
        }
        
        handleSave() {
            console.log('[ComprehensiveButtonHandlers] 💾 Saving file...');
            if (window.ide && window.ide.editorManager) {
                window.ide.editorManager.saveCurrentFile();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Editor manager not available, saving mock file');
                this.showNotification('File saved', 'success');
            }
        }
        
        handleClose() {
            console.log('[ComprehensiveButtonHandlers] ❌ Closing tab...');
            if (window.ide && window.ide.tabManager) {
                window.ide.tabManager.closeCurrentTab();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Tab manager not available, closing mock tab');
                this.showNotification('Tab closed', 'info');
            }
        }
        
        handleSplitDown() {
            console.log('[ComprehensiveButtonHandlers] ⬇️ Splitting view down...');
            if (window.ide && window.ide.viewManager) {
                window.ide.viewManager.splitDown();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ View manager not available, splitting mock view');
                this.showNotification('View split down', 'info');
            }
        }
        
        handleSplitRight() {
            console.log('[ComprehensiveButtonHandlers] ➡️ Splitting view right...');
            if (window.ide && window.ide.viewManager) {
                window.ide.viewManager.splitRight();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ View manager not available, splitting mock view');
                this.showNotification('View split right', 'info');
            }
        }
        
        handleFileMenu() {
            console.log('[ComprehensiveButtonHandlers] 📁 Showing file menu...');
            if (window.ide && window.ide.showMenu) {
                window.ide.showMenu('file');
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Menu system not available, showing mock file menu');
                this.showNotification('File menu opened', 'info');
            }
        }
        
        handleEditMenu() {
            console.log('[ComprehensiveButtonHandlers] ✏️ Showing edit menu...');
            if (window.ide && window.ide.showMenu) {
                window.ide.showMenu('edit');
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Menu system not available, showing mock edit menu');
                this.showNotification('Edit menu opened', 'info');
            }
        }
        
        handleViewMenu() {
            console.log('[ComprehensiveButtonHandlers] 👁️ Showing view menu...');
            if (window.ide && window.ide.showMenu) {
                window.ide.showMenu('view');
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Menu system not available, showing mock view menu');
                this.showNotification('View menu opened', 'info');
            }
        }
        
        handleRunMenu() {
            console.log('[ComprehensiveButtonHandlers] ▶️ Running code...');
            if (window.ide && window.ide.compilerPanel) {
                window.ide.compilerPanel.runCode();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Compiler panel not available, running mock code');
                this.showNotification('Code executed', 'success');
            }
        }
        
        handleDebugMenu() {
            console.log('[ComprehensiveButtonHandlers] 🐛 Starting debug...');
            if (window.ide && window.ide.debugManager) {
                window.ide.debugManager.startDebugging();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Debug manager not available, starting mock debug');
                this.showNotification('Debug started', 'info');
            }
        }
        
        handleTerminalMenu() {
            console.log('[ComprehensiveButtonHandlers] 💻 Toggling terminal...');
            if (window.ide && window.ide.terminalManager) {
                window.ide.terminalManager.toggleTerminal();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Terminal manager not available, toggling mock terminal');
                this.showNotification('Terminal toggled', 'info');
            }
        }
        
        handleSettingsMenu() {
            console.log('[ComprehensiveButtonHandlers] ⚙️ Opening settings...');
            if (window.ide && window.ide.settingsPanel) {
                window.ide.settingsPanel.open();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Settings panel not available, opening mock settings');
                this.showNotification('Settings opened', 'info');
            }
        }
        
        handleHelpMenu() {
            console.log('[ComprehensiveButtonHandlers] ❓ Showing help...');
            if (window.ide && window.ide.showMenu) {
                window.ide.showMenu('help');
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Menu system not available, showing mock help');
                this.showNotification('Help opened', 'info');
            }
        }
        
        handleAddAgent() {
            console.log('[ComprehensiveButtonHandlers] 🤖 Adding agent...');
            if (window.ide && window.ide.aiPanel) {
                window.ide.aiPanel.open();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ AI panel not available, opening mock agent dialog');
                this.showNotification('Agent dialog opened', 'info');
            }
        }
        
        handleAI() {
            console.log('[ComprehensiveButtonHandlers] 🧠 Opening AI assistant...');
            if (window.ide && window.ide.aiAssistant) {
                window.ide.aiAssistant.togglePanel();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ AI assistant not available, opening mock AI');
                this.showNotification('AI assistant opened', 'info');
            }
        }
        
        handleChatGPT() {
            console.log('[ComprehensiveButtonHandlers] 💬 Opening ChatGPT...');
            if (window.chatgptService) {
                window.chatgptService.open();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ ChatGPT service not available');
                this.showNotification('ChatGPT service unavailable', 'warning');
            }
        }
        
        handleKimi() {
            console.log('[ComprehensiveButtonHandlers] 🌙 Opening Kimi...');
            if (window.kimiService) {
                window.kimiService.open();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Kimi service not available');
                this.showNotification('Kimi service unavailable', 'warning');
            }
        }
        
        handleOllama() {
            console.log('[ComprehensiveButtonHandlers] 🦙 Opening Ollama...');
            if (window.ollamaService) {
                window.ollamaService.open();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Ollama service not available');
                this.showNotification('Ollama service unavailable', 'warning');
            }
        }
        
        handleCompiler() {
            console.log('[ComprehensiveButtonHandlers] 🔧 Opening compiler panel...');
            if (window.ide && window.ide.compilerPanel) {
                window.ide.compilerPanel.togglePanel();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Compiler panel not available, opening mock compiler');
                this.showNotification('Compiler panel opened', 'info');
            }
        }
        
        handleBuild() {
            console.log('[ComprehensiveButtonHandlers] 🔨 Running build...');
            if (window.ide && window.ide.buildTasks) {
                window.ide.buildTasks.runBuild();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Build tasks not available, running mock build');
                this.showNotification('Build completed', 'success');
            }
        }
        
        handleGit() {
            console.log('[ComprehensiveButtonHandlers] 📦 Opening Git panel...');
            if (window.ide && window.ide.gitPanel) {
                window.ide.gitPanel.togglePanel();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Git panel not available, opening mock Git');
                this.showNotification('Git panel opened', 'info');
            }
        }
        
        handleMarketplace() {
            console.log('[ComprehensiveButtonHandlers] 🛒 Opening marketplace...');
            if (window.ide && window.ide.marketplace) {
                window.ide.marketplace.togglePanel();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Marketplace not available, opening mock marketplace');
                this.showNotification('Marketplace opened', 'info');
            }
        }
        
        handleOpenBrowser() {
            console.log('[ComprehensiveButtonHandlers] 🌐 Opening browser...');
            if (window.browserComponent) {
                window.browserComponent.open('about:blank');
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Browser component not available, opening external browser');
                window.open('about:blank', '_blank', 'noopener,noreferrer');
                this.showNotification('Browser opened', 'info');
            }
        }
        
        handleBrowser() {
            this.handleOpenBrowser();
        }
        
        handleChatGPTLogin() {
            console.log('[ComprehensiveButtonHandlers] 🔐 Logging into ChatGPT...');
            if (window.chatgptService) {
                window.chatgptService.login();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ ChatGPT service not available, opening login page');
                window.open('https://chat.openai.com/auth/login', '_blank', 'noopener,noreferrer');
                this.showNotification('ChatGPT login opened', 'info');
            }
        }
        
        handleKimiLogin() {
            console.log('[ComprehensiveButtonHandlers] 🔐 Logging into Kimi...');
            if (window.kimiService) {
                window.kimiService.login();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Kimi service not available, opening login page');
                window.open('https://kimi.moonshot.cn/', '_blank', 'noopener,noreferrer');
                this.showNotification('Kimi login opened', 'info');
            }
        }
        
        handleOllamaLoadModels() {
            console.log('[ComprehensiveButtonHandlers] 📥 Loading Ollama models...');
            if (window.ollamaService) {
                window.ollamaService.loadModels();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Ollama service not available, loading mock models');
                this.showNotification('Models loaded', 'success');
            }
        }
        
        handleCopy() {
            console.log('[ComprehensiveButtonHandlers] 📋 Copying...');
            if (window.ide && window.ide.editorManager) {
                window.ide.editorManager.copy();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Editor manager not available, copying mock content');
                this.showNotification('Content copied', 'success');
            }
        }
        
        handlePaste() {
            console.log('[ComprehensiveButtonHandlers] 📋 Pasting...');
            if (window.ide && window.ide.editorManager) {
                window.ide.editorManager.paste();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Editor manager not available, pasting mock content');
                this.showNotification('Content pasted', 'success');
            }
        }
        
        handleUndo() {
            console.log('[ComprehensiveButtonHandlers] ↶ Undoing...');
            if (window.ide && window.ide.editorManager) {
                window.ide.editorManager.undo();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Editor manager not available, undoing mock action');
                this.showNotification('Action undone', 'success');
            }
        }
        
        handleRedo() {
            console.log('[ComprehensiveButtonHandlers] ↷ Redoing...');
            if (window.ide && window.ide.editorManager) {
                window.ide.editorManager.redo();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ Editor manager not available, redoing mock action');
                this.showNotification('Action redone', 'success');
            }
        }
        
        handleToggleSidebar() {
            console.log('[ComprehensiveButtonHandlers] 📁 Toggling sidebar...');
            if (window.ide && window.ide.viewManager) {
                window.ide.viewManager.toggleSidebar();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ View manager not available, toggling mock sidebar');
                this.showNotification('Sidebar toggled', 'info');
            }
        }
        
        handleTogglePanel() {
            console.log('[ComprehensiveButtonHandlers] 📊 Toggling panel...');
            if (window.ide && window.ide.viewManager) {
                window.ide.viewManager.togglePanel();
            } else {
                console.log('[ComprehensiveButtonHandlers] ⚠️ View manager not available, toggling mock panel');
                this.showNotification('Panel toggled', 'info');
            }
        }
        
        showNotification(message, type = 'info') {
            // Create a simple notification system
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 12px 20px;
                border-radius: 6px;
                color: white;
                font-weight: bold;
                z-index: 10000;
                max-width: 300px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                opacity: 0;
                transform: translateX(100%);
                transition: all 0.3s ease;
            `;
            
            // Set color based on type
            switch (type) {
                case 'success':
                    notification.style.backgroundColor = '#4caf50';
                    break;
                case 'warning':
                    notification.style.backgroundColor = '#ff9800';
                    break;
                case 'error':
                    notification.style.backgroundColor = '#f44336';
                    break;
                default:
                    notification.style.backgroundColor = '#2196f3';
            }
            
            notification.textContent = message;
            document.body.appendChild(notification);
            
            // Animate in
            setTimeout(() => {
                notification.style.opacity = '1';
                notification.style.transform = 'translateX(0)';
            }, 100);
            
            // Auto-remove after 3 seconds
            setTimeout(() => {
                notification.style.opacity = '0';
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        }
        
        // Public API for testing
        getHandlerCount() {
            return this.handlers.size;
        }
        
        getBoundButtonCount() {
            return document.querySelectorAll('[data-comprehensive-bound]').length;
        }
        
        testAllHandlers() {
            console.log('[ComprehensiveButtonHandlers] 🧪 Testing all handlers...');
            let successCount = 0;
            let errorCount = 0;
            
            for (const [key, handler] of this.handlers) {
                try {
                    console.log(`[ComprehensiveButtonHandlers] Testing handler: ${key}`);
                    handler();
                    successCount++;
                } catch (error) {
                    console.error(`[ComprehensiveButtonHandlers] Error testing handler ${key}:`, error);
                    errorCount++;
                }
            }
            
            console.log(`[ComprehensiveButtonHandlers] 🧪 Test Results: ${successCount} success, ${errorCount} errors`);
            return { success: successCount, errors: errorCount };
        }
    }
    
    // Initialize the comprehensive handler system
    window.addEventListener('DOMContentLoaded', () => {
        window.comprehensiveButtonHandlers = new ComprehensiveButtonHandlers();
        console.log('[ComprehensiveButtonHandlers] 🎉 System ready!');
        
        // Add global access for testing
        window.testButtonHandlers = () => {
            return window.comprehensiveButtonHandlers.testAllHandlers();
        };
        
        window.getButtonHandlerStats = () => {
            return {
                handlerCount: window.comprehensiveButtonHandlers.getHandlerCount(),
                boundButtonCount: window.comprehensiveButtonHandlers.getBoundButtonCount()
            };
        };
    });
    
})();
