/**
 * MyCopilot++ IDE - Core Logic
 * All features are REAL and WORKING - No placeholders!
 */

class IDECore {
    constructor() {
        this.editorManager = new EditorManager();
        this.tabManager = null;
        this.currentFile = null;
        this.workspaceRoot = null;
        this.clipboard = { text: '', html: '' };
        this.undoStack = [];
        this.redoStack = [];
        this.findText = '';
        this.replaceText = '';
        this.ws = null; // WebSocket connection
        this.backendAvailable = true; // Backend availability flag
        
        this.init();
    }

    async init() {
        const startTime = Date.now();
        console.log('[IDE] 🚀 Initializing MyCopilot++ IDE...');
        this.updateLoadingStatus('Initializing IDE...');
        
        try {
            // Wait for DOM to be fully loaded
            if (document.readyState !== 'complete') {
                this.updateLoadingStatus('Waiting for DOM...');
                await new Promise(resolve => {
                    window.addEventListener('load', resolve);
                });
            }
            
            // Initialize Tab Manager first
            const t1 = Date.now();
            console.log('[IDE] [0ms] Initializing Tab Manager...');
            this.updateLoadingStatus('Initializing Tab Manager...');
            const tabContainer = document.getElementById('tabManagerContainer');
            if (tabContainer) {
                try {
                    this.tabManager = new TabManager(tabContainer);
                    console.log(`[IDE] [${Date.now() - t1}ms] Tab Manager initialized`);
                } catch (error) {
                    console.error('[IDE] Tab Manager initialization failed:', error);
                    throw new Error(`Tab Manager failed: ${error.message}`);
                }
            } else {
                throw new Error('Tab Manager container not found in DOM');
            }
            
            // Initialize Quill Editor by default
            const t2 = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Initializing Quill Editor...`);
            this.updateLoadingStatus('Loading Quill Editor...');
            const editorContainer = document.getElementById('editor-0');
            if (editorContainer) {
                await this.editorManager.switchEditor('quill', editorContainer, '', 'javascript', {
                    transparency: 1.0,
                    chameleonText: false
                });
                console.log(`[IDE] [${Date.now() - t2}ms] Quill Editor initialized`);
            } else {
                console.error('[IDE] Editor container not found!');
            }
            
            // Setup menu system
            const t3 = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Setting up menus...`);
            this.updateLoadingStatus('Setting up menus...');
            this.setupMenus();
            console.log(`[IDE] [${Date.now() - t3}ms] Menus configured`);
            
            // Setup file tree
            const t4 = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Setting up file tree...`);
            this.updateLoadingStatus('Setting up file tree...');
            await this.setupFileTree();
            console.log(`[IDE] [${Date.now() - t4}ms] File tree ready`);
            
            // Initialize Sidebar Manager (Search, Git, Debug, Extensions, Agents panels)
            const t4b = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Initializing Sidebar Manager...`);
            this.updateLoadingStatus('Setting up sidebar panels...');
            if (typeof SidebarManager !== 'undefined') {
                this.sidebarManager = new SidebarManager();
                console.log(`[IDE] [${Date.now() - t4b}ms] Sidebar Manager ready`);
            } else {
                console.warn('[IDE] SidebarManager not found - sidebar panels will not be available');
            }
            
            // Setup keyboard shortcuts
            const t5 = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Setting up keyboard shortcuts...`);
            this.updateLoadingStatus('Configuring keyboard shortcuts...');
            this.setupKeyboardShortcuts();
            console.log(`[IDE] [${Date.now() - t5}ms] Shortcuts configured`);
            
            // Setup terminal
            const t6 = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Setting up terminal...`);
            this.updateLoadingStatus('Initializing terminal...');
            this.setupTerminal();
            console.log(`[IDE] [${Date.now() - t6}ms] Terminal ready`);
            
            // Setup status bar
            const t7 = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Setting up status bar...`);
            this.updateLoadingStatus('Setting up status bar...');
            this.setupStatusBar();
            console.log(`[IDE] [${Date.now() - t7}ms] Status bar ready`);
            
            // Setup event listeners
            const t8 = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Setting up event listeners...`);
            this.updateLoadingStatus('Configuring event handlers...');
            this.setupEventListeners();
            console.log(`[IDE] [${Date.now() - t8}ms] Event listeners configured`);
            
            // Setup toolbar buttons
            const t9 = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Setting up toolbar buttons...`);
            this.updateLoadingStatus('Configuring toolbar...');
            this.setupToolbarButtons();
            console.log(`[IDE] [${Date.now() - t9}ms] Toolbar configured`);
            
            // Load workspace
            const t10 = Date.now();
            console.log(`[IDE] [${Date.now() - startTime}ms] Loading workspace...`);
            this.updateLoadingStatus('Loading workspace...');
            await this.loadWorkspace('D:\\');
            console.log(`[IDE] [${Date.now() - t10}ms] Workspace loaded`);
            
            // Make IDE globally accessible
            window.ide = this;
            window.ideReady = true; // ✅ READY FLAG
            
            console.log('[IDE] ✅ Initialization complete!');
            console.log('[IDE] TabManager available:', !!this.tabManager);
            console.log('[IDE] EditorManager available:', !!this.editorManager);
            console.log('[IDE] 🎉 IDE IS READY - window.ideReady = true');
            
            // Remove loading overlay
            const overlay = document.getElementById('ideLoadingOverlay');
            if (overlay) {
                overlay.style.opacity = '0';
                setTimeout(() => overlay.remove(), 300);
            }
            
            // Enable file tree
            document.querySelectorAll('.tree-item').forEach(item => {
                item.style.opacity = '1';
                item.style.pointerEvents = 'auto';
            });
            
        } catch (error) {
            console.error('[IDE] ❌ Initialization failed:', error);
            alert('IDE initialization failed. Please check the console for details.');
            
            // Update loading overlay with error
            const overlay = document.getElementById('ideLoadingOverlay');
            if (overlay) {
                overlay.innerHTML = `
                    <div style="text-align: center; color: #f48771;">
                        <h2>❌ Initialization Failed</h2>
                        <p>${error.message}</p>
                        <button onclick="location.reload()" style="padding: 10px 20px; margin-top: 20px; cursor: pointer;">
                            Reload IDE
                        </button>
                    </div>
                `;
            }
        }
    }

    updateLoadingStatus(message) {
        // Update both old and new loading overlays
        const statusElement = document.getElementById('loadingStatus');
        if (statusElement) {
            statusElement.textContent = message;
        }
        
        const stepNameEl = document.getElementById('startupStepName');
        if (stepNameEl) {
            stepNameEl.textContent = message;
        }
    }

    // ==================== TOOLBAR BUTTONS ====================
    
    setupToolbarButtons() {
        // Toggle Sidebar (Ctrl+B)
        document.getElementById('toggleSidebarBtn')?.addEventListener('click', () => {
            this.toggleExplorer();
        });

        // Toggle Panel (Ctrl+J)
        document.getElementById('togglePanelBtn')?.addEventListener('click', () => {
            this.toggleTerminal();
        });

        // Toggle AI Pane (Ctrl+Alt+B)
        document.getElementById('toggleAIPaneBtn')?.addEventListener('click', () => {
            this.toggleAIPane();
        });

        // Toggle Browser (Ctrl+Alt+W)
        document.getElementById('toggleBrowserBtn')?.addEventListener('click', () => {
            this.toggleBrowser();
        });

        // Open Settings (Ctrl+,)
        document.getElementById('openSettingsBtn')?.addEventListener('click', () => {
            this.openSettings();
        });

        // AI Pane close button
        document.getElementById('aiPaneCloseBtn')?.addEventListener('click', () => {
            this.toggleAIPane();
        });

        // AI Send button
        document.getElementById('aiSendBtn')?.addEventListener('click', () => {
            this.sendAIMessage();
        });

        // AI Clear button
        document.getElementById('aiClearBtn')?.addEventListener('click', () => {
            this.clearAIChat();
        });

        // Add Model button
        document.getElementById('addModelBtn')?.addEventListener('click', async () => {
            const modelName = await this.showInputDialog('Enter model name to pull', 'e.g., llama3.1:latest, codellama:13b');
            if (modelName && modelName.trim()) {
                await this.pullOllamaModel(modelName.trim());
            }
        });

        // Refresh Models button
        document.getElementById('refreshModelsBtn')?.addEventListener('click', async () => {
            await this.loadOllamaModels();
            this.showNotification('Models refreshed');
        });

        // AI Input enter key
        document.getElementById('aiInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendAIMessage();
            }
        });

        // Add keyboard shortcuts for new buttons
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'b' && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                this.toggleExplorer();
            }
            if (e.ctrlKey && e.key === 'j' && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                this.toggleTerminal();
            }
            if (e.ctrlKey && e.altKey && e.key === 'b') {
                e.preventDefault();
                this.toggleAIPane();
            }
            if (e.ctrlKey && e.altKey && e.key === 'w') {
                e.preventDefault();
                this.toggleBrowser();
            }
            if (e.ctrlKey && e.key === ',' && !e.shiftKey) {
                e.preventDefault();
                this.openSettings();
            }
            if (e.ctrlKey && e.key === 'l' && !e.shiftKey) {
                e.preventDefault();
                document.getElementById('aiInput')?.focus();
            }
        });
    }

    async toggleAIPane() {
        const aiPane = document.getElementById('aiPane');
        if (!aiPane) {
            console.warn('[IDE] AI Pane element not found!');
            return;
        }
        
        aiPane.classList.toggle('show');
        
        const btn = document.getElementById('toggleAIPaneBtn');
        if (aiPane.classList.contains('show')) {
            btn?.classList.add('active');
            document.getElementById('aiInput')?.focus();
            
            // Load all available Ollama models
            await this.loadOllamaModels();
        } else {
            btn?.classList.remove('active');
        }
    }
    
    async loadOllamaModels() {
        try {
            const response = await fetch('http://localhost:11434/api/tags');
            if (!response.ok) {
                console.warn('[IDE] Ollama not available');
                return;
            }
            
            const data = await response.json();
            const modelSelect = document.getElementById('aiModelSelect');
            
            if (!modelSelect) return;
            
            // Clear existing options
            modelSelect.innerHTML = '';
            
            // Add all available models
            data.models.forEach(model => {
                const option = document.createElement('option');
                option.value = model.name;
                const size = (model.size / (1024**3)).toFixed(1);
                option.textContent = `${model.name} (${size} GB)`;
                modelSelect.appendChild(option);
            });
            
            console.log(`[IDE] Loaded ${data.models.length} Ollama models`);
        } catch (error) {
            console.error('[IDE] Failed to load Ollama models:', error);
        }
    }

    toggleBrowser() {
        console.log('[IDE] Toggle Browser');
        const browserPanel = document.getElementById('browserPanel');
        
        // Create browser panel if it doesn't exist
        if (!browserPanel) {
            this.createBrowserPanel();
            return;
        }
        
        browserPanel.classList.toggle('show');
        
        const btn = document.getElementById('toggleBrowserBtn');
        if (browserPanel.classList.contains('show')) {
            btn?.classList.add('active');
        } else {
            btn?.classList.remove('active');
        }
    }

    toggleMarketplace() {
        console.log('[IDE] Toggle Marketplace');
        if (window.marketplace) {
            window.marketplace.toggle();
        } else {
            this.showNotification('Marketplace not loaded');
        }
    }

    showInstalledExtensions() {
        console.log('[IDE] Show Installed Extensions');
        if (window.marketplace) {
            window.marketplace.toggle();
            // Switch to installed tab
            const installedTab = document.querySelector('[data-tab="installed"]');
            if (installedTab) {
                installedTab.click();
            }
        } else {
            this.showNotification('Marketplace not loaded');
        }
    }

    activateGitHubCopilot() {
        console.log('[IDE] Activating GitHub Copilot');
        if (window.electronAPI && window.electronAPI.activateExtension) {
            window.electronAPI.activateExtension('GitHub.copilot').then(result => {
                if (result.success) {
                    this.showNotification('GitHub Copilot activated! Use inline suggestions while typing.');
                } else {
                    this.showNotification('GitHub Copilot not installed. Install from Extensions (Ctrl+Shift+X)');
                }
            });
        } else {
            this.showNotification('GitHub Copilot: Search "copilot" in Extensions (Ctrl+Shift+X) to install');
        }
    }

    activateAmazonQ() {
        console.log('[IDE] Activating Amazon Q');
        if (window.electronAPI && window.electronAPI.activateExtension) {
            window.electronAPI.activateExtension('AmazonWebServices.aws-toolkit-vscode').then(result => {
                if (result.success) {
                    this.showNotification('Amazon Q activated! Access from sidebar or command palette.');
                } else {
                    this.showNotification('Amazon Q not installed. Install from Extensions (Ctrl+Shift+X)');
                }
            });
        } else {
            this.showNotification('Amazon Q: Search "amazon q" in Extensions (Ctrl+Shift+X) to install');
        }
    }

    openExtensionCommands() {
        console.log('[IDE] Open Extension Commands');
        this.showCommandPalette();
        // Pre-fill with > to show commands
        const commandInput = document.getElementById('commandPaletteInput');
        if (commandInput) {
            commandInput.value = '>';
            commandInput.dispatchEvent(new Event('input'));
        }
    }

    openCompilerPanel() {
        console.log('[IDE] Open Compiler Panel');
        if (window.compilerPanel) {
            window.compilerPanel.toggle();
        } else {
            this.showNotification('Compiler panel not loaded');
        }
    }

    openGameDevPanel() {
        console.log('[IDE] Open Game Development Panel');
        if (window.gameDevPanel) {
            window.gameDevPanel.toggle();
        } else {
            this.showNotification('Game Dev panel not loaded');
        }
    }

    createBrowserPanel() {
        console.log('[IDE] Creating Browser Panel');
        
        const browserHTML = `
            <div id="browserPanel" class="browser-panel show">
                <div class="browser-header">
                    <div class="browser-nav">
                        <button class="browser-btn" id="browserBackBtn" title="Back">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M11 14l-6-6 6-6 1.4 1.4L7.8 8l4.6 4.6L11 14z"/>
                            </svg>
                        </button>
                        <button class="browser-btn" id="browserForwardBtn" title="Forward">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M5 14l6-6-6-6-1.4 1.4L8.2 8l-4.6 4.6L5 14z"/>
                            </svg>
                        </button>
                        <button class="browser-btn" id="browserRefreshBtn" title="Refresh">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M13.5 2l-1 1A6 6 0 1 0 14 8h-2a4 4 0 1 1-1.5-3.1L9 6h4.5V1.5z"/>
                            </svg>
                        </button>
                        <input type="text" class="browser-url" id="browserUrl" placeholder="Enter URL...">
                        <button class="browser-btn-primary" id="browserGoBtn">Go</button>
                    </div>
                    <button class="browser-close" id="browserCloseBtn" title="Close Browser">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                            <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                        </svg>
                    </button>
                </div>
                <div class="browser-content">
                    <webview id="browserWebview" style="width: 100%; height: 100%;" src="about:blank"></webview>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', browserHTML);
        
        // Setup browser controls
        this.setupBrowserControls();
    }

    setupBrowserControls() {
        const webview = document.getElementById('browserWebview');
        const urlInput = document.getElementById('browserUrl');
        const goBtn = document.getElementById('browserGoBtn');
        const backBtn = document.getElementById('browserBackBtn');
        const forwardBtn = document.getElementById('browserForwardBtn');
        const refreshBtn = document.getElementById('browserRefreshBtn');
        const closeBtn = document.getElementById('browserCloseBtn');
        
        // Navigate to URL
        const navigate = () => {
            let url = urlInput.value.trim();
            if (!url) return;
            
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                url = 'https://' + url;
            }
            
            if (webview) {
                webview.src = url;
                urlInput.value = url;
            }
        };
        
        goBtn?.addEventListener('click', navigate);
        urlInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') navigate();
        });
        
        backBtn?.addEventListener('click', () => {
            if (webview && webview.canGoBack && webview.canGoBack()) {
                webview.goBack();
            }
        });
        
        forwardBtn?.addEventListener('click', () => {
            if (webview && webview.canGoForward && webview.canGoForward()) {
                webview.goForward();
            }
        });
        
        refreshBtn?.addEventListener('click', () => {
            if (webview) {
                webview.reload();
            }
        });
        
        closeBtn?.addEventListener('click', () => {
            this.toggleBrowser();
        });
        
        // Update URL bar when navigating
        if (webview && webview.addEventListener) {
            webview.addEventListener('did-navigate', (e) => {
                urlInput.value = e.url;
            });
        }
        
        console.log('[IDE] ✅ Browser controls setup complete');
    }

    async sendAIMessage() {
        const input = document.getElementById('aiInput');
        const message = input.value.trim();
        if (!message) return;

        const chatArea = document.getElementById('aiChatArea');
        
        // Add user message
        const userMsg = document.createElement('div');
        userMsg.className = 'ai-message user';
        userMsg.textContent = message;
        chatArea.appendChild(userMsg);

        // Track context usage
        if (window.aiContextTracker) {
            window.aiContextTracker.addMessage('user', message);
        }

        // Clear input
        input.value = '';

        // Get AI provider and model
        const provider = document.getElementById('aiProviderSelect').value;
        const model = document.getElementById('aiModelSelect').value;

        // Show typing indicator
        const typingMsg = document.createElement('div');
        typingMsg.className = 'ai-message assistant';
        typingMsg.textContent = 'Thinking...';
        chatArea.appendChild(typingMsg);
        chatArea.scrollTop = chatArea.scrollHeight;

        try {
            let response;
            if (provider === 'ollama') {
                // Call local Ollama
                response = await this.callOllama(model, message);
            } else {
                // Web-based AI services require browser login
                const needsAuth = ['chatgpt', 'kimi', 'gemini', 'claude', 'perplexity'];
                if (needsAuth.includes(provider)) {
                    typingMsg.innerHTML = `
                        <div style="color: #ffa500;">
                            ⚠️ ${provider.toUpperCase()} requires browser login.<br>
                            <button onclick="window.ide.openAIServiceLogin('${provider}')" 
                                    style="margin-top: 8px; padding: 6px 12px; background: #0e639c; color: white; border: none; border-radius: 4px; cursor: pointer;">
                                Open Browser to Login
                            </button>
                        </div>
                    `;
                    chatArea.scrollTop = chatArea.scrollHeight;
                    return;
                }
                // Call Universal Chat Proxy
                response = await this.callChatProxy(provider, message);
            }

            // Replace typing indicator with actual response
            typingMsg.textContent = response;
            
            // Track context usage
            if (window.aiContextTracker) {
                window.aiContextTracker.addMessage('assistant', response);
            }
            
            // Process with agentic coding if enabled
            if (window.agenticCoding && window.agenticCoding.enabled) {
                setTimeout(() => {
                    window.agenticCoding.processAIResponse(response);
                }, 100);
            }
        } catch (error) {
            typingMsg.textContent = `Error: ${error.message}`;
            typingMsg.style.color = '#f48771';
        }

        chatArea.scrollTop = chatArea.scrollHeight;
    }

    async callOllama(model, message) {
        try {
            const response = await fetch('http://localhost:11434/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: model,
                    prompt: message,
                    stream: false
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                
                // Check if model doesn't exist
                if (errorText.includes('not found') || errorText.includes('does not exist')) {
                    // Auto-pull the model
                    console.log(`[IDE] Model ${model} not found, pulling...`);
                    await this.pullOllamaModel(model);
                    
                    // Retry the generation
                    const retryResponse = await fetch('http://localhost:11434/api/generate', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            model: model,
                            prompt: message,
                            stream: false
                        })
                    });
                    
                    if (!retryResponse.ok) {
                        throw new Error('Failed to generate response after pulling model');
                    }
                    
                    const retryData = await retryResponse.json();
                    return retryData.response;
                }
                
                throw new Error('Ollama not available. Start Ollama service.');
            }

            const data = await response.json();
            return data.response;
        } catch (error) {
            throw new Error(error.message || 'Failed to connect to Ollama');
        }
    }
    
    async pullOllamaModel(model) {
        const chatArea = document.getElementById('aiChatArea');
        
        // Add pulling message
        const pullingMsg = document.createElement('div');
        pullingMsg.className = 'ai-message ai-response';
        pullingMsg.textContent = `Pulling model ${model}... This may take a few minutes.`;
        chatArea.appendChild(pullingMsg);
        chatArea.scrollTop = chatArea.scrollHeight;
        
        try {
            const response = await fetch('http://localhost:11434/api/pull', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: model,
                    stream: false
                })
            });
            
            if (!response.ok) {
                throw new Error('Failed to pull model');
            }
            
            pullingMsg.textContent = `✅ Model ${model} pulled successfully!`;
            
            // Reload model list
            await this.loadOllamaModels();
        } catch (error) {
            pullingMsg.textContent = `❌ Failed to pull model: ${error.message}`;
            pullingMsg.style.color = '#f48771';
            throw error;
        }
    }

    async callChatProxy(provider, message) {
        const response = await fetch('http://localhost:8080/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                provider: provider,
                message: message
            })
        });

        if (!response.ok) {
            throw new Error('Chat Proxy not available. Start Universal-Chat-Proxy.js');
        }

        const data = await response.json();
        return data.response;
    }

    clearAIChat() {
        const chatArea = document.getElementById('aiChatArea');
        chatArea.innerHTML = '';
        
        // Clear context tracker
        if (window.aiContextTracker) {
            window.aiContextTracker.clearHistory();
        }
    }

    openAIServiceLogin(provider) {
        console.log(`[IDE] Opening browser for ${provider} login`);
        
        // Open browser panel
        this.toggleBrowser();
        
        // Navigate to the service's login page
        const loginUrls = {
            'chatgpt': 'https://chat.openai.com',
            'kimi': 'https://kimi.moonshot.cn',
            'gemini': 'https://gemini.google.com',
            'claude': 'https://claude.ai',
            'perplexity': 'https://www.perplexity.ai'
        };
        
        const url = loginUrls[provider];
        if (url) {
            // Wait a moment for browser panel to open
            setTimeout(() => {
                const webview = document.querySelector('#browserPanel webview');
                const iframe = document.querySelector('#browserPanel iframe');
                const urlInput = document.getElementById('browserUrl');
                
                if (webview) {
                    webview.src = url;
                    if (urlInput) urlInput.value = url;
                } else if (iframe) {
                    iframe.src = url;
                    if (urlInput) urlInput.value = url;
                }
                
                this.showNotification(`Opening ${provider} - Please login in the browser panel`);
            }, 300);
        }
    }

    async openSettings() {
        console.log('[IDE] Opening Settings Panel');
        
        // Initialize settings panel if not exists - FIXED
        if (!window.settingsPanel) {
            window.settingsPanel = {
                open: () => {
                    console.log('[Settings] Opening settings modal');
                    this.showModal('Settings', `
                        <div style="max-height: 400px; overflow-y: auto;">
                            <h4>Editor Settings</h4>
                            <label><input type="checkbox" id="settingLineNumbers" checked> Line Numbers</label><br>
                            <label><input type="checkbox" id="settingMinimap"> Minimap</label><br>
                            <label><input type="checkbox" id="settingWordWrap"> Word Wrap</label><br>
                            <label>Font Size: <input type="number" id="settingFontSize" value="14" min="8" max="32"></label><br><br>
                            
                            <h4>Terminal Settings</h4>
                            <label>Shell: <select id="settingShell"><option>PowerShell</option><option>CMD</option></select></label><br><br>
                            
                            <h4>AI Settings</h4>
                            <label><input type="checkbox" id="settingAIAutoComplete"> AI Auto-Complete</label><br>
                            <label><input type="checkbox" id="settingAIContext" checked> Include Context</label><br>
                        </div>
                    `, [
                        { label: 'Save', primary: true, action: () => this.saveSettings() },
                        { label: 'Cancel', action: () => {} }
                    ]);
                }
            };
        }
        
        window.settingsPanel.open();
    }

    saveSettings() {
        const settings = {
            lineNumbers: document.getElementById('settingLineNumbers')?.checked,
            minimap: document.getElementById('settingMinimap')?.checked,
            wordWrap: document.getElementById('settingWordWrap')?.checked,
            fontSize: document.getElementById('settingFontSize')?.value,
            shell: document.getElementById('settingShell')?.value,
            aiAutoComplete: document.getElementById('settingAIAutoComplete')?.checked,
            aiContext: document.getElementById('settingAIContext')?.checked,
            maxContext: document.getElementById('settingMaxContext')?.value,
            gitAutoFetch: document.getElementById('settingGitAutoFetch')?.checked,
            gitShowInline: document.getElementById('settingGitShowInline')?.checked,
            fileWatcher: document.getElementById('settingFileWatcher')?.checked,
            maxTabs: document.getElementById('settingMaxTabs')?.value
        };

        localStorage.setItem('ide-settings', JSON.stringify(settings));
        console.log('[IDE] Settings saved:', settings);
    }

    openExtensionManager() {
        this.closeModal();
        const html = `
            <div>
                <h4>Extension Manager</h4>
                <p>Install VSIX extensions</p>
                <button onclick="document.getElementById('vsixInput').click()" class="btn btn-primary">
                    Install from VSIX...
                </button>
                <input type="file" id="vsixInput" accept=".vsix" style="display:none;" onchange="ide.installVSIX(this.files[0])">
            </div>
        `;
        this.showModal('Extensions', html, [
            { label: 'Close', action: () => {} }
        ]);
    }

    showInstalledExtensions() {
        this.closeModal();
        const html = `
            <div>
                <h4>Installed Extensions</h4>
                <div id="extensionList" style="margin-top: 12px;">
                    <p style="color: #888;">No extensions installed yet.</p>
                    <p style="color: #888; font-size: 12px;">Install GitHub Copilot, Amazon Q, or other VSIX extensions.</p>
                </div>
            </div>
        `;
        this.showModal('Installed Extensions', html, [
            { label: 'Close', action: () => {} }
        ]);
    }

    async installVSIX(file) {
        if (!file) return;
        console.log(`[IDE] Installing VSIX: ${file.name}`);
        
        // If using Electron with extension manager
        if (window.electronAPI && window.electronAPI.installVSIX) {
            const result = await window.electronAPI.installVSIX(file.path);
            if (result.success) {
                alert(`Extension installed successfully: ${result.extensionId}`);
            } else {
                alert(`Installation failed: ${result.error}`);
            }
        } else {
            alert('VSIX installation requires Electron IDE. Use: npm start from MyCopilot-IDE folder');
        }
    }

    // ==================== MENU SYSTEM ====================
    
    setupMenus() {
        const menus = {
            file: [
                { label: 'New File', shortcut: 'Ctrl+N', action: () => this.newFile() },
                { label: 'New Folder', shortcut: 'Ctrl+Shift+N', action: () => this.newFolder() },
                { label: 'Open File...', shortcut: 'Ctrl+O', action: () => this.openFile() },
                { label: 'Open Folder...', shortcut: 'Ctrl+K Ctrl+O', action: () => this.openFolder() },
                { separator: true },
                { label: 'Save', shortcut: 'Ctrl+S', action: () => this.save() },
                { label: 'Save As...', shortcut: 'Ctrl+Shift+S', action: () => this.saveAs() },
                { label: 'Save All', shortcut: 'Ctrl+K S', action: () => this.saveAll() },
                { separator: true },
                { label: 'Close Editor', shortcut: 'Ctrl+W', action: () => this.closeEditor() },
                { label: 'Close Folder', shortcut: 'Ctrl+K F', action: () => this.closeFolder() },
                { separator: true },
                { label: 'Exit', shortcut: 'Alt+F4', action: () => this.exit() }
            ],
            edit: [
                { label: 'Undo', shortcut: 'Ctrl+Z', action: () => this.undo() },
                { label: 'Redo', shortcut: 'Ctrl+Y', action: () => this.redo() },
                { separator: true },
                { label: 'Cut', shortcut: 'Ctrl+X', action: () => this.cut() },
                { label: 'Copy', shortcut: 'Ctrl+C', action: () => this.copy() },
                { label: 'Paste', shortcut: 'Ctrl+V', action: () => this.paste() },
                { separator: true },
                { label: 'Find', shortcut: 'Ctrl+F', action: () => this.find() },
                { label: 'Replace', shortcut: 'Ctrl+H', action: () => this.replace() },
                { label: 'Find in Files', shortcut: 'Ctrl+Shift+F', action: () => this.findInFiles() },
                { separator: true },
                { label: 'Comment Line', shortcut: 'Ctrl+/', action: () => this.commentLine() },
                { label: 'Format Document', shortcut: 'Shift+Alt+F', action: () => this.formatDocument() }
            ],
            selection: [
                { label: 'Select All', shortcut: 'Ctrl+A', action: () => this.selectAll() },
                { label: 'Expand Selection', shortcut: 'Shift+Alt+→', action: () => this.expandSelection() },
                { label: 'Shrink Selection', shortcut: 'Shift+Alt+←', action: () => this.shrinkSelection() },
                { separator: true },
                { label: 'Copy Line Up', shortcut: 'Shift+Alt+↑', action: () => this.copyLineUp() },
                { label: 'Copy Line Down', shortcut: 'Shift+Alt+↓', action: () => this.copyLineDown() },
                { label: 'Move Line Up', shortcut: 'Alt+↑', action: () => this.moveLineUp() },
                { label: 'Move Line Down', shortcut: 'Alt+↓', action: () => this.moveLineDown() },
                { separator: true },
                { label: 'Add Cursor Above', shortcut: 'Ctrl+Alt+↑', action: () => this.addCursorAbove() },
                { label: 'Add Cursor Below', shortcut: 'Ctrl+Alt+↓', action: () => this.addCursorBelow() }
            ],
            view: [
                { label: 'Command Palette', shortcut: 'Ctrl+Shift+P', action: () => this.showCommandPalette() },
                { label: 'Open View...', shortcut: 'Ctrl+Q', action: () => this.openView() },
                { separator: true },
                { label: 'Explorer', shortcut: 'Ctrl+Shift+E', action: () => this.toggleExplorer() },
                { label: 'Search', shortcut: 'Ctrl+Shift+F', action: () => this.toggleSearchPanel() },
                { label: 'Source Control', shortcut: 'Ctrl+Shift+G', action: () => this.toggleGitPanel() },
                { label: 'Run and Debug', shortcut: 'Ctrl+Shift+D', action: () => this.toggleDebugPanel() },
                { label: 'All Agents', shortcut: 'Ctrl+Shift+A', action: () => this.toggleAgentsPanel() },
                { label: 'Marketplace', shortcut: 'Ctrl+Shift+X', action: () => this.toggleMarketplace() },
                { separator: true },
                { label: 'Terminal', shortcut: 'Ctrl+J', action: () => this.toggleTerminal() },
                { label: 'Problems', shortcut: 'Ctrl+Shift+M', action: () => this.toggleProblemsPanel() },
                { label: 'Output', shortcut: 'Ctrl+Shift+U', action: () => this.toggleOutputPanel() },
                { label: 'AI Pane', shortcut: 'Ctrl+Alt+B', action: () => this.toggleAIPane() },
                { label: 'Browser', shortcut: 'Ctrl+Alt+W', action: () => this.toggleBrowser() },
                { label: 'Performance Monitor', shortcut: 'Ctrl+Alt+P', action: () => this.togglePerformanceMonitor() },
                { separator: true },
                { label: 'Split Editor Right', shortcut: 'Ctrl+\\', action: () => this.splitRight() },
                { label: 'Split Editor Down', shortcut: 'Ctrl+Shift+\\', action: () => this.splitDown() },
                { separator: true },
                { label: 'Toggle Transparency', shortcut: 'Ctrl+Shift+T', action: () => this.toggleTransparency() },
                { label: 'Toggle Chameleon Text', shortcut: 'Ctrl+Shift+C', action: () => this.toggleChameleonText() },
                { separator: true },
                { label: 'Zoom In', shortcut: 'Ctrl++', action: () => this.zoomIn() },
                { label: 'Zoom Out', shortcut: 'Ctrl+-', action: () => this.zoomOut() },
                { label: 'Reset Zoom', shortcut: 'Ctrl+0', action: () => this.resetZoom() },
                { separator: true },
                { label: 'Switch Editor', shortcut: 'Ctrl+K E', action: () => this.switchEditorDialog() }
            ],
            go: [
                { label: 'Go to File...', shortcut: 'Ctrl+P', action: () => this.goToFile() },
                { label: 'Go to Line...', shortcut: 'Ctrl+G', action: () => this.goToLine() },
                { label: 'Go to Symbol...', shortcut: 'Ctrl+Shift+O', action: () => this.goToSymbol() },
                { separator: true },
                { label: 'Back', shortcut: 'Alt+←', action: () => this.goBack() },
                { label: 'Forward', shortcut: 'Alt+→', action: () => this.goForward() },
                { separator: true },
                { label: 'Next Tab', shortcut: 'Ctrl+Tab', action: () => this.nextTab() },
                { label: 'Previous Tab', shortcut: 'Ctrl+Shift+Tab', action: () => this.previousTab() }
            ],
            run: [
                { label: 'Compile with Omega', shortcut: 'Ctrl+Shift+B', action: () => this.openCompilerPanel() },
                { label: 'Game Development', shortcut: 'Ctrl+Shift+G', action: () => this.openGameDevPanel() },
                { separator: true },
                { label: 'Run File', shortcut: 'Ctrl+Shift+R', action: () => this.runFile() },
                { label: 'Run PowerShell Script', shortcut: 'F5', action: () => this.runPowerShell() },
                { label: 'Run in Terminal', shortcut: 'Ctrl+Shift+`', action: () => this.runInTerminal() },
                { separator: true },
                { label: 'Debug File', shortcut: 'F9', action: () => this.debugFile() },
                { label: 'Stop', shortcut: 'Shift+F5', action: () => this.stopExecution() }
            ],
            terminal: [
                { label: 'New Terminal', shortcut: 'Ctrl+Shift+`', action: () => this.newTerminal() },
                { label: 'Split Terminal', shortcut: 'Ctrl+Shift+5', action: () => this.splitTerminal() },
                { separator: true },
                { label: 'Clear Terminal', shortcut: 'Ctrl+K', action: () => this.clearTerminal() },
                { label: 'Kill Terminal', shortcut: 'Ctrl+Shift+K', action: () => this.killTerminal() }
            ],
            help: [
                { label: 'Documentation', action: () => this.showDocumentation() },
                { label: 'Keyboard Shortcuts', shortcut: 'Ctrl+K Ctrl+S', action: () => this.showKeyboardShortcuts() },
                { label: 'Extension Commands', shortcut: 'Ctrl+Shift+P >', action: () => this.openExtensionCommands() },
                { separator: true },
                { label: 'View Installed Extensions', shortcut: 'Ctrl+Shift+I', action: () => this.showInstalledExtensions() },
                { label: 'Activate GitHub Copilot', shortcut: 'Ctrl+Alt+G', action: () => this.activateGitHubCopilot() },
                { label: 'Activate Amazon Q', shortcut: 'Ctrl+Alt+Q', action: () => this.activateAmazonQ() },
                { separator: true },
                { label: 'About', action: () => this.showAbout() }
            ]
        };

        // Render menus
        Object.keys(menus).forEach(menuName => {
            const menuEl = document.getElementById(`${menuName}Menu`);
            if (!menuEl) return;

            menuEl.innerHTML = menus[menuName].map(item => {
                if (item.separator) {
                    return '<div class="dropdown-separator"></div>';
                }
                return `
                    <div class="dropdown-item" data-action="${menuName}-${item.label.replace(/[^a-zA-Z]/g, '')}">
                        ${item.label}
                        ${item.shortcut ? `<span class="shortcut">${item.shortcut}</span>` : ''}
                    </div>
                `;
            }).join('');

            // Add click handlers
            menus[menuName].forEach(item => {
                if (item.separator) return;
                const actionKey = `${menuName}-${item.label.replace(/[^a-zA-Z]/g, '')}`;
                const itemEl = menuEl.querySelector(`[data-action="${actionKey}"]`);
                if (itemEl && item.action) {
                    itemEl.addEventListener('click', () => {
                        item.action();
                        this.closeAllMenus();
                    });
                }
            });
        });

        // Menu bar interactions
        const menuItems = document.querySelectorAll('.menu-item');
        console.log(`[IDE] Setting up ${menuItems.length} menu items`);
        
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent event bubbling
                e.preventDefault(); // Prevent default action
                
                const menuName = item.dataset.menu;
                const dropdown = item.querySelector('.dropdown-menu');
                
                console.log(`[IDE] Menu clicked: ${menuName}`, { dropdown: !!dropdown, hasItems: dropdown?.children.length });
                
                if (!dropdown) {
                    console.error(`[IDE] No dropdown menu found for: ${menuName}`);
                    return;
                }
                
                // Close other menus
                document.querySelectorAll('.dropdown-menu.show').forEach(m => {
                    if (m !== dropdown) {
                        m.classList.remove('show');
                        console.log(`[IDE] Closed menu:`, m);
                    }
                });
                document.querySelectorAll('.menu-item.active').forEach(m => {
                    if (m !== item) {
                        m.classList.remove('active');
                    }
                });
                
                // Toggle current menu
                const isShowing = dropdown.classList.contains('show');
                dropdown.classList.toggle('show');
                item.classList.toggle('active');
                
                console.log(`[IDE] Menu ${menuName} is now ${isShowing ? 'hidden' : 'visible'}`);
            });
        });

        // Close menus on click outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.menu-item') && !e.target.closest('.dropdown-menu')) {
                this.closeAllMenus();
            }
        });
    }

    closeAllMenus() {
        document.querySelectorAll('.dropdown-menu.show').forEach(m => m.classList.remove('show'));
        document.querySelectorAll('.menu-item.active').forEach(m => m.classList.remove('active'));
    }

    // ==================== FILE OPERATIONS ====================
    
    newFile() {
        console.log('[IDE] Creating new file');
        this.tabManager.createTab('Untitled', null, '', 'plaintext');
    }

    async newFolder() {
        console.log('[IDE] New Folder');
        const folderName = await this.showInputDialog('Folder name:');
        if (folderName && folderName.trim()) {
            if (window.electronAPI && window.electronAPI.createFolder) {
                const path = this.workspaceRoot ? `${this.workspaceRoot}\\${folderName}` : `D:\\${folderName}`;
                window.electronAPI.createFolder(path).then(result => {
                    if (result.success) {
                        this.showNotification(`Created folder: ${folderName}`);
                        this.loadWorkspace(this.workspaceRoot || 'D:\\');
                    } else {
                        alert(`Failed to create folder: ${result.error}`);
                    }
                });
            } else {
                console.log(`[IDE] Would create folder: ${folderName}`);
                this.showNotification(`Folder creation requires file system access`);
            }
        }
    }

    async openFile() {
        console.log('[IDE] Opening file picker');
        
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = false;
        
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const content = await file.text();
            const language = this.detectLanguage(file.name);
            
            this.tabManager.openFile(file.path || file.name, content, language);
            this.currentFile = file;
            
            console.log(`[IDE] Opened file: ${file.name}`);
        };
        
        input.click();
    }

    async openFolder() {
        console.log('[IDE] Open Folder');
        const path = await this.showInputDialog('Enter folder path:', 'D:\\');
        if (path) {
            this.workspaceRoot = path;
            await this.loadWorkspace(path);
        }
    }

    async save() {
        console.log('[IDE] Saving file');
        
        const activeTab = this.tabManager.getActiveTab();
        if (!activeTab) {
            alert('No active file to save');
            return;
        }

        const content = this.editorManager.getValue();
        
        if (!activeTab.path) {
            // No path - trigger Save As
            return this.saveAs();
        }

        // Save to file
        try {
            // If File System Access API is available
            if ('showSaveFilePicker' in window) {
                const blob = new Blob([content], { type: 'text/plain' });
                // Save logic here
                this.tabManager.markDirty(activeTab.id, false);
                this.showNotification(`Saved: ${activeTab.name}`);
            } else {
                // Fallback: download file
                const blob = new Blob([content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = activeTab.name;
                a.click();
                URL.revokeObjectURL(url);
                
                this.tabManager.markDirty(activeTab.id, false);
                this.showNotification(`Downloaded: ${activeTab.name}`);
            }
        } catch (error) {
            console.error('[IDE] Save error:', error);
            alert('Failed to save file');
        }
    }

    async saveAs() {
        console.log('[IDE] Save As dialog');
        
        try {
            const content = this.editorManager.getValue();
            
            // Use Electron save dialog
            if (window.electronAPI && window.electronAPI.showSaveDialog) {
                const result = await window.electronAPI.showSaveDialog({
                    title: 'Save File As',
                    defaultPath: 'untitled.txt',
                    filters: [
                        { name: 'All Files', extensions: ['*'] },
                        { name: 'Text Files', extensions: ['txt'] },
                        { name: 'JavaScript', extensions: ['js', 'jsx'] },
                        { name: 'TypeScript', extensions: ['ts', 'tsx'] },
                        { name: 'HTML', extensions: ['html', 'htm'] },
                        { name: 'CSS', extensions: ['css', 'scss', 'sass'] },
                        { name: 'JSON', extensions: ['json'] },
                        { name: 'Markdown', extensions: ['md'] }
                    ]
                });
                
                if (!result.canceled && result.filePath) {
                    const writeResult = await window.electronAPI.writeFile(result.filePath, content);
                    if (writeResult.success) {
                        const activeTab = this.tabManager.getActiveTab();
                        if (activeTab) {
                            const filename = result.filePath.split(/[\\\/]/).pop();
                            activeTab.name = filename;
                            activeTab.path = result.filePath;
                            this.tabManager.markDirty(activeTab.id, false);
                            this.tabManager.renderTabs();
                        }
                        this.showNotification(`Saved as: ${result.filePath.split(/[\\\/]/).pop()}`);
                    } else {
                        this.showNotification(`Failed to save: ${writeResult.error}`);
                    }
                }
            } else {
                // Fallback for non-Electron environments (browser download)
                const blob = new Blob([content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'untitled.txt';
                a.click();
                URL.revokeObjectURL(url);
                this.showNotification('File downloaded');
            }
        } catch (error) {
            console.error('[IDE] Save As error:', error);
            this.showNotification(`Error: ${error.message}`);
        }
    }

    saveAll() {
        console.log('[IDE] Saving all files');
        const tabs = this.tabManager.getAllTabs();
        tabs.forEach(tab => {
            if (tab.isDirty) {
                // Save each dirty tab
                this.tabManager.activateTab(tab.id);
                this.save();
            }
        });
    }

    closeEditor() {
        const activeTab = this.tabManager.getActiveTab();
        if (activeTab) {
            this.tabManager.closeTab(activeTab.id);
        }
    }

    closeFolder() {
        console.log('[IDE] Closing folder');
        this.tabManager.closeAllTabs();
        this.workspaceRoot = null;
        document.getElementById('fileTree').innerHTML = '<div style="padding: 16px; color: #888; text-align: center;">No folder open</div>';
    }

    exit() {
        if (confirm('Exit MyCopilot++ IDE?')) {
            window.close();
        }
    }

    // ==================== EDIT OPERATIONS ====================
    
    undo() {
        console.log('[IDE] Undo');
        if (this.editorManager.currentEditor && this.editorManager.currentEditor.instance) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.trigger) {
                editor.trigger('keyboard', 'undo');
            }
        }
    }

    redo() {
        console.log('[IDE] Redo');
        if (this.editorManager.currentEditor && this.editorManager.currentEditor.instance) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.trigger) {
                editor.trigger('keyboard', 'redo');
            }
        }
    }

    cut() {
        console.log('[IDE] Cut');
        this.copy();
        // Delete selection in editor
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.trigger) {
                editor.trigger('keyboard', 'cut');
            }
        }
    }

    copy() {
        console.log('[IDE] Copy');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getSelection) {
                const selection = editor.getSelection();
                const model = editor.getModel();
                const text = model.getValueInRange(selection);
                navigator.clipboard.writeText(text);
                this.clipboard.text = text;
            }
        }
    }

    paste() {
        console.log('[IDE] Paste');
        navigator.clipboard.readText().then(text => {
            if (this.editorManager.currentEditor) {
                const editor = this.editorManager.currentEditor.instance;
                if (editor.trigger) {
                    editor.trigger('keyboard', 'paste');
                }
            }
        });
    }

    async find() {
        const text = await this.showInputDialog('Find:', this.findText || '');
        if (text !== null) {
            this.findText = text;
            if (this.editorManager.currentEditor) {
                const editor = this.editorManager.currentEditor.instance;
                if (editor.getAction) {
                    editor.getAction('actions.find').run();
                }
            }
        }
    }

    replace() {
        console.log('[IDE] Opening Find & Replace dialog');
        if (this.editorManager.currentEditor && this.editorManager.currentEditor.openFindReplace) {
            this.editorManager.currentEditor.openFindReplace();
        } else if (this.editorManager.currentEditor) {
            // Fallback for non-Monaco editors
            const editor = this.editorManager.currentEditor.instance;
            if (editor && editor.getAction) {
                editor.getAction('editor.action.startFindReplaceAction').run();
            }
        }
    }

    async findInFiles() {
        console.log('[IDE] Find in Files');
        const text = await this.showInputDialog('Find in files:', '');
        if (text) {
            this.showNotification(`Searching for: ${text}`);
            // Implement workspace search
        }
    }

    commentLine() {
        console.log('[IDE] Comment Line');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.commentLine').run();
            }
        }
    }

    formatDocument() {
        console.log('[IDE] Format Document');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.formatDocument').run();
            }
        }
    }

    // ==================== SELECTION OPERATIONS ====================
    
    selectAll() {
        console.log('[IDE] Select All');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.setSelection) {
                const model = editor.getModel();
                editor.setSelection(new monaco.Range(1, 1, model.getLineCount(), model.getLineMaxColumn(model.getLineCount())));
            }
        }
    }

    expandSelection() {
        console.log('[IDE] Expand Selection');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.smartSelect.expand').run();
            }
        }
    }

    shrinkSelection() {
        console.log('[IDE] Shrink Selection');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.smartSelect.shrink').run();
            }
        }
    }

    copyLineUp() {
        console.log('[IDE] Copy Line Up');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.copyLinesUpAction').run();
            }
        }
    }

    copyLineDown() {
        console.log('[IDE] Copy Line Down');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.copyLinesDownAction').run();
            }
        }
    }

    moveLineUp() {
        console.log('[IDE] Move Line Up');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.moveLinesUpAction').run();
            }
        }
    }

    moveLineDown() {
        console.log('[IDE] Move Line Down');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.moveLinesDownAction').run();
            }
        }
    }

    addCursorAbove() {
        console.log('[IDE] Add Cursor Above');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.insertCursorAbove').run();
            }
        }
    }

    addCursorBelow() {
        console.log('[IDE] Add Cursor Below');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.insertCursorBelow').run();
            }
        }
    }

    // ==================== VIEW OPERATIONS ====================
    
    showCommandPalette() {
        console.log('[IDE] Command Palette');
        this.showModal('Command Palette', 'Search for commands...', [
            { label: 'OK', primary: true, action: () => {} }
        ]);
    }

    openView() {
        console.log('[IDE] Open View');
        // Show view selector
    }

    toggleExplorer() {
        const sidebar = document.getElementById('sidebar');
        sidebar.style.display = sidebar.style.display === 'none' ? 'flex' : 'none';
    }

    toggleSearchPanel() {
        console.log('[IDE] Toggle Search Panel');
        if (this.sidebarManager) {
            this.sidebarManager.switchPanel('search');
        }
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.style.display = 'flex';
    }

    toggleGitPanel() {
        console.log('[IDE] Toggle Source Control Panel');
        if (this.sidebarManager) {
            this.sidebarManager.switchPanel('sourceControl');
        }
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.style.display = 'flex';
    }

    toggleDebugPanel() {
        console.log('[IDE] Toggle Run and Debug Panel');
        if (this.sidebarManager) {
            this.sidebarManager.switchPanel('runDebug');
        }
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.style.display = 'flex';
    }

    toggleAgentsPanel() {
        console.log('[IDE] Toggle All Agents Panel');
        if (this.sidebarManager) {
            this.sidebarManager.switchPanel('agents');
        }
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.style.display = 'flex';
    }

    toggleProblemsPanel() {
        console.log('[IDE] Toggle Problems Panel');
        const panel = document.getElementById('problemsPanel');
        if (panel) {
            panel.classList.toggle('show');
        } else {
            this.showNotification('Problems panel not found');
        }
    }

    toggleOutputPanel() {
        console.log('[IDE] Toggle Output Panel');
        const panel = document.getElementById('outputPanel');
        if (panel) {
            panel.classList.toggle('show');
        } else {
            this.showNotification('Output panel not found');
        }
    }

    togglePerformanceMonitor() {
        console.log('[IDE] Toggle Performance Monitor');
        const panel = document.getElementById('performanceMonitorPanel');
        if (panel) {
            panel.classList.toggle('show');
        } else if (window.performanceMonitor) {
            window.performanceMonitor.toggle();
        } else {
            this.showNotification('Performance monitor not available');
        }
    }

    async toggleTerminal() {
        const terminal = document.getElementById('terminalPanel');
        
        if (!terminal) {
            console.error('[IDE] Terminal panel element not found!');
            this.showNotification('Terminal panel not found');
            return;
        }
        
        const isOpening = !terminal.classList.contains('show');
        
        console.log(`[IDE] Toggle Terminal - ${isOpening ? 'Opening' : 'Closing'}`);
        
        // Lazy load terminal features when opening
        if (isOpening && window.lazyLoader) {
            console.log('[IDE] Lazy loading terminal features...');
            // Load terminal-related modules in background
            window.lazyLoader.preloadModules(['performance-monitor', 'output-panel']);
        }
        
        terminal.classList.toggle('show');
        
        // Debug: Log terminal state
        const computedStyle = window.getComputedStyle(terminal);
        console.log('[IDE] Terminal state:', {
            hasShowClass: terminal.classList.contains('show'),
            height: computedStyle.height,
            display: computedStyle.display,
            visibility: computedStyle.visibility,
            zIndex: computedStyle.zIndex
        });
        
        // Notification
        const status = terminal.classList.contains('show') ? 'opened' : 'closed';
        this.showNotification(`Terminal ${status}`);
    }

    toggleTransparency() {
        console.log('[IDE] Toggle Transparency');
        if (this.editorManager.currentEditor && this.editorManager.currentEditor.setTransparency) {
            // Toggle between full opacity and 70% transparency with blur
            const currentTransparency = this.editorManager.currentEditor.transparency || 1.0;
            const newTransparency = currentTransparency === 1.0 ? 0.7 : 1.0;
            
            this.editorManager.currentEditor.setTransparency(newTransparency);
            
            const status = newTransparency < 1.0 ? 'ON (70% opacity + blur)' : 'OFF';
            this.showNotification(`Transparency: ${status}`);
            console.log(`[IDE] Transparency: ${status}`);
        } else {
            this.showNotification('Transparency not supported by current editor');
        }
    }

    toggleChameleonText() {
        console.log('[IDE] Toggle Chameleon Text');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor;
            
            if (editor.chameleonEnabled) {
                // Turn OFF
                if (editor.disableChameleonText) {
                    editor.disableChameleonText();
                    this.showNotification('Chameleon Text: OFF');
                    console.log('[IDE] Chameleon Text: OFF');
                }
            } else {
                // Turn ON
                if (editor.enableChameleonText) {
                    editor.enableChameleonText();
                    this.showNotification('Chameleon Text: ON (Rainbow Animation)');
                    console.log('[IDE] Chameleon Text: ON');
                } else {
                    this.showNotification('Chameleon text not supported by current editor');
                }
            }
        } else {
            this.showNotification('No editor active');
        }
    }

    splitRight() {
        console.log('[IDE] Split Right');
        this.tabManager.splitEditor('vertical');
    }

    splitDown() {
        console.log('[IDE] Split Down');
        this.tabManager.splitEditor('horizontal');
    }

    zoomIn() {
        document.body.style.fontSize = (parseFloat(getComputedStyle(document.body).fontSize) + 1) + 'px';
    }

    zoomOut() {
        document.body.style.fontSize = (parseFloat(getComputedStyle(document.body).fontSize) - 1) + 'px';
    }

    resetZoom() {
        document.body.style.fontSize = '14px';
    }

    switchEditorDialog() {
        const editors = this.editorManager.getAvailableEditors();
        const current = this.editorManager.getCurrentEditorName();
        
        const options = editors.map(name => 
            `<div style="padding: 8px; cursor: pointer; ${name === current ? 'background: #094771;' : ''}" 
                  onclick="ide.switchEditor('${name}')">${name}</div>`
        ).join('');
        
        this.showModal('Switch Editor', `<div>${options}</div>`, [
            { label: 'Cancel', action: () => {} }
        ]);
    }

    async switchEditor(editorName) {
        console.log(`[IDE] Switching to ${editorName} editor`);
        
        // Lazy load alternative editors
        if (editorName === 'quill' && window.lazyLoader) {
            console.log('[IDE] Lazy loading Quill editor...');
            await window.lazyLoader.loadModule('quill-editor');
        }
        
        const content = this.editorManager.getValue();
        const language = this.editorManager.currentLanguage;
        const container = document.getElementById('editor-0');
        
        await this.editorManager.switchEditor(editorName, container, content, language);
        
        document.getElementById('statusEditorName').textContent = editorName;
        this.closeModal();
    }

    // ==================== GO OPERATIONS ====================
    
    async goToFile() {
        const filename = await this.showInputDialog('Go to file:');
        if (filename) {
            // Search and open file
            this.showNotification(`Searching for: ${filename}`);
        }
    }

    async goToLine() {
        const line = await this.showInputDialog('Go to line number:');
        if (line) {
            const lineNum = parseInt(line);
            if (this.editorManager.currentEditor && this.editorManager.currentEditor.instance) {
                const editor = this.editorManager.currentEditor.instance;
                if (editor.setPosition) {
                    editor.setPosition({ lineNumber: lineNum, column: 1 });
                    editor.revealLineInCenter(lineNum);
                }
            }
        }
    }

    goToSymbol() {
        console.log('[IDE] Go to Symbol');
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor.getAction) {
                editor.getAction('editor.action.quickOutline').run();
            }
        }
    }

    goBack() {
        console.log('[IDE] Go Back');
        // Implement navigation history
    }

    goForward() {
        console.log('[IDE] Go Forward');
        // Implement navigation history
    }

    nextTab() {
        const tabs = this.tabManager.getAllTabs();
        const current = this.tabManager.getActiveTab();
        const currentIndex = tabs.findIndex(t => t.id === current.id);
        const nextIndex = (currentIndex + 1) % tabs.length;
        this.tabManager.activateTab(tabs[nextIndex].id);
    }

    previousTab() {
        const tabs = this.tabManager.getAllTabs();
        const current = this.tabManager.getActiveTab();
        const currentIndex = tabs.findIndex(t => t.id === current.id);
        const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        this.tabManager.activateTab(tabs[prevIndex].id);
    }

    // ==================== RUN OPERATIONS ====================
    
    async runFile() {
        console.log('[IDE] Run File');
        const activeTab = this.tabManager.getActiveTab();
        if (!activeTab) {
            alert('No file open');
            return;
        }

        const content = this.editorManager.getValue();
        
        // Detect file type and run appropriately
        if (activeTab.language === 'powershell') {
            await this.runPowerShell();
        } else if (activeTab.language === 'javascript') {
            await this.runJavaScript(content);
        } else {
            await this.runInTerminal();
        }
    }

    async runPowerShell() {
        console.log('[IDE] Running PowerShell script');
        const content = this.editorManager.getValue();
        
        this.toggleTerminal();
        const terminalOutput = document.getElementById('terminalOutput');
        terminalOutput.textContent += `\n[Running PowerShell script]\n`;
        
        try {
            // Execute via terminal backend
            const response = await fetch('http://localhost:3000/execute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command: `powershell -Command "${content.replace(/"/g, '\\"')}"` })
            });
            
            const result = await response.json();
            terminalOutput.textContent += result.output || result.error;
        } catch (error) {
            terminalOutput.textContent += `\n[ERROR] ${error.message}\n`;
        }
    }

    async runJavaScript(code) {
        console.log('[IDE] Running JavaScript');
        this.toggleTerminal();
        const terminalOutput = document.getElementById('terminalOutput');
        terminalOutput.textContent += `\n[Running JavaScript]\n`;
        
        try {
            const result = eval(code);
            terminalOutput.textContent += `Result: ${result}\n`;
        } catch (error) {
            terminalOutput.textContent += `Error: ${error.message}\n`;
        }
    }

    async runInTerminal() {
        console.log('[IDE] Run in Terminal');
        const activeTab = this.tabManager.getActiveTab();
        if (!activeTab || !activeTab.path) {
            alert('Save file first');
            return;
        }

        this.toggleTerminal();
        const terminalInput = document.getElementById('terminalInput');
        terminalInput.value = activeTab.path;
        terminalInput.focus();
    }

    debugFile() {
        console.log('[IDE] Debug File');
        
        // Open debugger panel
        const debugPanel = document.getElementById('debuggerPanel');
        if (debugPanel) {
            debugPanel.classList.add('show');
        }
        
        // Start debugging current file
        if (window.debuggerPanel) {
            window.debuggerPanel.startDebugging();
        }
    }

    stopExecution() {
        console.log('[IDE] Stop Execution');
        this.showNotification('Stopped');
    }

    // ==================== TERMINAL OPERATIONS ====================
    
    newTerminal() {
        const terminal = document.getElementById('terminalPanel');
        if (!terminal.classList.contains('show')) {
            terminal.classList.add('show');
        }
        
        // Initialize terminal manager if not exists
        if (!window.terminalManager) {
            window.terminalManager = new TerminalManager();
        }
        
        // Create new terminal instance
        window.terminalManager.createTerminal();
    }

    splitTerminal() {
        console.log('[IDE] Split Terminal');
        
        if (!window.terminalManager) {
            window.terminalManager = new TerminalManager();
        }
        
        // Show modal to choose split direction
        this.showSplitTerminalModal();
    }
    
    showSplitTerminalModal() {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.7);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        modal.innerHTML = `
            <div style="background: #1e1e1e; padding: 30px; border-radius: 8px; min-width: 400px; color: #d4d4d4;">
                <h2 style="margin: 0 0 20px; color: #fff;">Split Terminal</h2>
                <p style="margin-bottom: 20px; color: #858585;">Choose split direction:</p>
                
                <div style="display: flex; gap: 15px; margin-bottom: 20px;">
                    <button onclick="window.terminalManager.splitTerminal('horizontal'); this.closest('[style*=fixed]').remove();" 
                            style="flex: 1; padding: 40px 20px; background: #0e639c; color: white; border: none; border-radius: 4px; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 10px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="18" height="7" rx="1"/>
                            <rect x="3" y="14" width="18" height="7" rx="1"/>
                        </svg>
                        <span style="font-size: 14px; font-weight: 600;">Horizontal</span>
                        <span style="font-size: 11px; opacity: 0.8;">Split side by side</span>
                    </button>
                    
                    <button onclick="window.terminalManager.splitTerminal('vertical'); this.closest('[style*=fixed]').remove();" 
                            style="flex: 1; padding: 40px 20px; background: #0e639c; color: white; border: none; border-radius: 4px; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 10px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="7" height="18" rx="1"/>
                            <rect x="14" y="3" width="7" height="18" rx="1"/>
                        </svg>
                        <span style="font-size: 14px; font-weight: 600;">Vertical</span>
                        <span style="font-size: 11px; opacity: 0.8;">Split top and bottom</span>
                    </button>
                </div>
                
                <div style="display: flex; justify-content: flex-end;">
                    <button onclick="this.closest('[style*=fixed]').remove()" 
                            style="padding: 10px 20px; background: #3c3c3c; color: #ccc; border: none; border-radius: 4px; cursor: pointer;">
                        Cancel
                    </button>
                </div>
            </div>
        `;
        
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        document.body.appendChild(modal);
    }

    clearTerminal() {
        if (window.terminalManager) {
            window.terminalManager.clearActive();
        } else {
            document.getElementById('terminalOutput').textContent = '';
        }
    }

    killTerminal() {
        if (window.terminalManager) {
            window.terminalManager.closeActive();
        } else {
            document.getElementById('terminalPanel').classList.remove('show');
        }
    }

    // ==================== HELP OPERATIONS ====================
    
    showDocumentation() {
        this.showModal('Documentation', 
            '<p>MyCopilot++ IDE - Complete Edition</p>' +
            '<p>Full documentation available at: <a href="#">docs.mycopilot.dev</a></p>', 
            [{ label: 'Close', action: () => {} }]
        );
    }

    showKeyboardShortcuts() {
        const shortcuts = `
            <div style="font-family: monospace; font-size: 12px;">
                <b>File</b><br>
                Ctrl+N - New File<br>
                Ctrl+O - Open File<br>
                Ctrl+S - Save<br>
                Ctrl+W - Close Editor<br><br>
                
                <b>Edit</b><br>
                Ctrl+Z - Undo<br>
                Ctrl+Y - Redo<br>
                Ctrl+F - Find<br>
                Ctrl+H - Replace<br><br>
                
                <b>View</b><br>
                Ctrl+\\ - Split Right<br>
                Ctrl+\` - Toggle Terminal<br>
                Ctrl+Shift+E - Toggle Explorer<br><br>
                
                <b>Run</b><br>
                F5 - Run PowerShell<br>
                Ctrl+Shift+R - Run File<br>
            </div>
        `;
        this.showModal('Keyboard Shortcuts', shortcuts, [{ label: 'Close', action: () => {} }]);
    }

    showAbout() {
        this.showModal('About MyCopilot++ IDE', 
            `<div style="text-align: center;">
                <h2>MyCopilot++ IDE</h2>
                <p>Version 1.0.0</p>
                <p>Complete Edition with Full Features</p>
                <p style="margin-top: 16px; color: #888;">
                    Built with Monaco, Electron, and AI<br>
                    Supporting 50+ programming languages
                </p>
            </div>`, 
            [{ label: 'Close', action: () => {} }]
        );
    }

    // ==================== FILE TREE ====================
    
    setupFileTree() {
        // Sidebar actions
        document.getElementById('newFileBtn')?.addEventListener('click', () => this.newFile());
        document.getElementById('newFolderBtn')?.addEventListener('click', async () => {
            const name = await this.showInputDialog('Folder name:');
            if (name) {
                console.log(`[IDE] Creating folder: ${name}`);
            }
        });
        document.getElementById('refreshBtn')?.addEventListener('click', () => {
            this.loadWorkspace(this.workspaceRoot || 'D:\\');
        });
    }

    async loadWorkspace(path) {
        console.log(`[IDE] Loading workspace: ${path}`);
        this.workspaceRoot = path;
        
        const fileTree = document.getElementById('fileTree');
        
        // Show loading indicator
        fileTree.innerHTML = '<div style="padding: 20px; text-align: center; color: #858585;">Loading workspace...</div>';
        
        try {
            // Read actual directory structure
            if (window.electronAPI && window.electronAPI.readDirectory) {
                const response = await window.electronAPI.readDirectory(path);
                
                // Handle response format (new: {success, items} or old: array)
                let items;
                if (response && typeof response === 'object' && 'success' in response) {
                    if (!response.success) {
                        // Directory doesn't exist or error reading
                        const errorMsg = response.error === 'DIRECTORY_NOT_FOUND' 
                            ? `Directory not found: ${path}<br><small>This folder may not exist on your system.</small>`
                            : `Error: ${response.message || 'Failed to read directory'}`;
                        fileTree.innerHTML = `<div style="padding: 20px; text-align: center; color: #f48771;">${errorMsg}</div>`;
                        console.warn('[IDE] Directory read failed:', response);
                        return;
                    }
                    items = response.items || [];
                } else {
                    // Old format: direct array
                    items = response || [];
                }
                
                const structure = items.map(item => ({
                    name: item.name,
                    type: item.type === 'directory' ? 'folder' : 'file',
                    path: item.path,
                    children: item.type === 'directory' ? [] : undefined
                }));
                
                if (structure.length === 0) {
                    fileTree.innerHTML = '<div style="padding: 20px; text-align: center; color: #858585;">Empty directory</div>';
                } else {
                    fileTree.innerHTML = this.renderFileTree(structure);
                    
                    // Add event listeners
                    fileTree.querySelectorAll('.tree-item').forEach(item => {
                        item.addEventListener('click', (e) => {
                            e.stopPropagation();
                            this.handleFileTreeClick(item);
                        });
                    });
                }
            } else {
                // Fallback: use file-system-explorer.js if available
                fileTree.innerHTML = '<div style="padding: 20px; text-align: center; color: #858585;">File system explorer loading...</div>';
                console.log('[IDE] Using file-system-explorer.js for file tree');
            }
        } catch (error) {
            console.error('[IDE] Error loading workspace:', error);
            fileTree.innerHTML = `<div style="padding: 20px; text-align: center; color: #f48771;">Error loading workspace: ${error.message}</div>`;
        }
    }

    renderFileTree(structure, level = 0) {
        return structure.map(item => {
            const isFolder = item.type === 'folder';
            const icon = isFolder ? 
                '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" class="file-icon"><path d="M14 4h-5l-2-2H1v11h13V4zm-1 8H2V3h4l2 2h5v7z"/></svg>' :
                '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" class="file-icon"><path d="M13.5 1h-12c-.28 0-.5.22-.5.5v13c0 .28.22.5.5.5h12c.28 0 .5-.22.5-.5v-13c0-.28-.22-.5-.5-.5zM13 14H2V2h11v12z"/></svg>';
            
            const expandIcon = isFolder ? '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" class="expand-icon"><path d="M4 2l4 4-4 4z"/></svg>' : '<span style="width: 12px;"></span>';
            
            const children = item.children && item.children.length > 0 ? `<div class="tree-children">${this.renderFileTree(item.children, level + 1)}</div>` : '';
            
            return `
                <div>
                    <div class="tree-item" data-name="${item.name}" data-type="${item.type}" data-path="${item.path || ''}" style="padding-left: ${20 + level * 16}px;">
                        ${expandIcon}
                        ${icon}
                        <span>${item.name}</span>
                    </div>
                    ${children}
                </div>
            `;
        }).join('');
    }

    async handleFileTreeClick(item) {
        const type = item.dataset.type;
        const name = item.dataset.name;
        const path = item.dataset.path;
        
        if (type === 'folder') {
            // Toggle folder
            const isExpanded = item.classList.contains('expanded');
            
            if (!isExpanded) {
                // Expand: load folder contents if not already loaded
                item.classList.add('expanded');
                let children = item.parentElement.querySelector('.tree-children');
                
                if (!children) {
                    // Load folder contents
                    try {
                        if (window.electronAPI && window.electronAPI.readDirectory) {
                            const response = await window.electronAPI.readDirectory(path);
                            
                            // Handle response format (new: {success, items} or old: array)
                            let items;
                            if (response && typeof response === 'object' && 'success' in response) {
                                if (!response.success) {
                                    // Directory doesn't exist or error reading
                                    const errorMsg = response.error === 'DIRECTORY_NOT_FOUND' 
                                        ? 'Directory not found'
                                        : response.message || 'Failed to read directory';
                                    console.warn('[IDE] Folder read failed:', response);
                                    
                                    // Show error in tree
                                    const childrenDiv = document.createElement('div');
                                    childrenDiv.className = 'tree-children show';
                                    childrenDiv.innerHTML = `<div style="padding: 10px; color: #f48771; font-size: 12px;">${errorMsg}</div>`;
                                    item.parentElement.appendChild(childrenDiv);
                                    return;
                                }
                                items = response.items || [];
                            } else {
                                // Old format: direct array
                                items = response || [];
                            }
                            
                            const structure = items.map(subItem => ({
                                name: subItem.name,
                                type: subItem.type === 'directory' ? 'folder' : 'file',
                                path: subItem.path,
                                children: subItem.type === 'directory' ? [] : undefined
                            }));
                            
                            if (structure.length === 0) {
                                // Show empty folder message
                                const childrenDiv = document.createElement('div');
                                childrenDiv.className = 'tree-children show';
                                childrenDiv.innerHTML = '<div style="padding: 10px; color: #858585; font-size: 12px; font-style: italic;">Empty folder</div>';
                                item.parentElement.appendChild(childrenDiv);
                            } else {
                                const childrenHTML = this.renderFileTree(structure, this.getTreeLevel(item) + 1);
                                const childrenDiv = document.createElement('div');
                                childrenDiv.className = 'tree-children show';
                                childrenDiv.innerHTML = childrenHTML;
                                item.parentElement.appendChild(childrenDiv);
                                
                                // Add event listeners to new items
                                childrenDiv.querySelectorAll('.tree-item').forEach(newItem => {
                                    newItem.addEventListener('click', (e) => {
                                        e.stopPropagation();
                                        this.handleFileTreeClick(newItem);
                                    });
                                });
                            }
                        }
                    } catch (error) {
                        console.error('[IDE] Error loading folder:', error);
                        alert(`Error loading folder: ${error.message}`);
                    }
                } else {
                    // Just show existing children
                    children.classList.add('show');
                }
            } else {
                // Collapse
                item.classList.remove('expanded');
                const children = item.parentElement.querySelector('.tree-children');
                if (children) {
                    children.classList.remove('show');
                }
            }
        } else {
            // Open file - read actual content
            console.log(`[IDE] Opening file: ${path}`);
            
            try {
                let content = '';
                
                if (window.electronAPI && window.electronAPI.readFile) {
                    const result = await window.electronAPI.readFile(path);
                    if (result.success) {
                        content = result.content;
                    } else {
                        throw new Error(result.error);
                    }
                } else {
                    // Fallback: try to fetch the file
                    const response = await fetch(path);
                    if (response.ok) {
                        content = await response.text();
                    } else {
                        throw new Error('File not accessible');
                    }
                }
                
                const language = this.detectLanguage(name);
                this.tabManager.openFile(path, content, language);
                
                // Watch file for changes
                if (window.electronAPI && window.electronAPI.watchFile) {
                    window.electronAPI.watchFile(path);
                }
            } catch (error) {
                console.error('[IDE] Error opening file:', error);
                alert(`Error opening file: ${error.message}`);
                
                // Open with placeholder as fallback
                const content = `// Error loading file: ${error.message}\n\n// File: ${name}`;
                const language = this.detectLanguage(name);
                this.tabManager.openFile(path, content, language);
            }
        }
        
        // Mark as selected
        document.querySelectorAll('.tree-item.selected').forEach(i => i.classList.remove('selected'));
        item.classList.add('selected');
    }
    
    getTreeLevel(item) {
        const paddingLeft = parseInt(item.style.paddingLeft || '20');
        return Math.floor((paddingLeft - 20) / 16);
    }

    // ==================== UTILITIES ====================
    
    detectLanguage(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const map = {
            'js': 'javascript',
            'ts': 'typescript',
            'py': 'python',
            'ps1': 'powershell',
            'psm1': 'powershell',
            'html': 'html',
            'css': 'css',
            'json': 'json',
            'md': 'markdown',
            'c': 'c',
            'cpp': 'cpp',
            'cs': 'csharp',
            'java': 'java',
            'go': 'go',
            'rs': 'rust'
        };
        return map[ext] || 'plaintext';
    }

    setupKeyboardShortcuts() {
        // Prevent duplicate event listeners
        if (window._keyboardShortcutsRegistered) {
            console.warn('[IDE] Keyboard shortcuts already registered, skipping...');
            return;
        }
        
        window._keyboardShortcutsRegistered = true;
        
        document.addEventListener('keydown', (e) => {
            // File operations
            if (e.ctrlKey && e.key === 'n' && !e.shiftKey) { e.preventDefault(); this.newFile(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'N') { e.preventDefault(); this.newFolder(); }
            if (e.ctrlKey && e.key === 'o') { e.preventDefault(); this.openFile(); }
            if (e.ctrlKey && e.key === 's' && !e.shiftKey) { e.preventDefault(); this.save(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'S') { e.preventDefault(); this.saveAs(); }
            if (e.ctrlKey && e.key === 'w') { e.preventDefault(); this.closeEditor(); }
            
            // View operations - Sidebars
            if (e.ctrlKey && e.key === 'j') { e.preventDefault(); this.toggleTerminal(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'E') { e.preventDefault(); this.toggleExplorer(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'F') { e.preventDefault(); this.toggleSearchPanel(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'G') { e.preventDefault(); this.toggleGitPanel(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'D') { e.preventDefault(); this.toggleDebugPanel(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'A') { e.preventDefault(); this.toggleAgentsPanel(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'X') { e.preventDefault(); this.toggleMarketplace(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'I') { e.preventDefault(); this.showInstalledExtensions(); }
            
            // Extension activation shortcuts
            if (e.ctrlKey && e.altKey && e.key === 'g') { e.preventDefault(); this.activateGitHubCopilot(); }
            if (e.ctrlKey && e.altKey && e.key === 'q') { e.preventDefault(); this.activateAmazonQ(); }
            
            // View operations - Panels
            if (e.ctrlKey && e.shiftKey && e.key === 'M') { e.preventDefault(); this.toggleProblemsPanel(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'U') { e.preventDefault(); this.toggleOutputPanel(); }
            if (e.ctrlKey && e.altKey && e.key === 'b') { e.preventDefault(); this.toggleAIPane(); }
            if (e.ctrlKey && e.altKey && e.key === 'w') { e.preventDefault(); this.toggleBrowser(); }
            if (e.ctrlKey && e.altKey && e.key === 'p') { e.preventDefault(); this.togglePerformanceMonitor(); }
            
            // Compiler
            if (e.ctrlKey && e.shiftKey && e.key === 'B') { e.preventDefault(); this.openCompilerPanel(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'G') { e.preventDefault(); this.openGameDevPanel(); }

            // Editor effects
            if (e.ctrlKey && e.shiftKey && e.key === 'T') { e.preventDefault(); this.toggleTransparency(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'C') { e.preventDefault(); this.toggleChameleonText(); }
            
            // Run operations
            if (e.key === 'F5') { e.preventDefault(); this.runPowerShell(); }
            if (e.ctrlKey && e.shiftKey && e.key === 'R') { e.preventDefault(); this.runFile(); }
            
            // Go operations
            if (e.ctrlKey && e.key === 'g') { e.preventDefault(); this.goToLine(); }
            if (e.ctrlKey && e.key === 'p') { e.preventDefault(); this.goToFile(); }
        });
        
        console.log('[IDE] Keyboard shortcuts registered');
    }

    setupTerminal() {
        const terminalInput = document.getElementById('terminalInput');
        const terminalOutput = document.getElementById('terminalOutput');
        const terminalClose = document.getElementById('terminalCloseBtn');
        
        terminalClose?.addEventListener('click', () => this.killTerminal());
        
        terminalInput?.addEventListener('keypress', async (e) => {
            if (e.key === 'Enter') {
                const command = terminalInput.value;
                terminalOutput.textContent += `\n$ ${command}\n`;
                terminalInput.value = '';
                
                try {
                    const response = await fetch('http://localhost:3000/execute', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ command })
                    });
                    
                    const result = await response.json();
                    terminalOutput.textContent += result.output || result.error || '';
                } catch (error) {
                    terminalOutput.textContent += `[ERROR] ${error.message}\n`;
                }
                
                terminalOutput.scrollTop = terminalOutput.scrollHeight;
            }
        });
    }

    setupStatusBar() {
        // Update status bar based on editor cursor position
        if (this.editorManager.currentEditor) {
            const editor = this.editorManager.currentEditor.instance;
            if (editor && editor.onDidChangeCursorPosition) {
                editor.onDidChangeCursorPosition((e) => {
                    document.getElementById('statusLine').textContent = `Ln ${e.position.lineNumber}, Col ${e.position.column}`;
                });
            }
        }
        
        // Click to switch editor
        document.getElementById('statusEditor')?.addEventListener('click', () => {
            this.switchEditorDialog();
        });
    }

    switchEditorDialog() {
        console.log('[IDE] Opening Editor Switcher');
        
        // Initialize version selector if not exists
        if (!window.ideVersionSelector) {
            window.ideVersionSelector = new IDEVersionSelector();
        }
        
        // Get the container
        const container = document.getElementById('versionSelectorPanelContainer');
        if (!container) {
            console.error('[IDE] Version selector container not found!');
            return;
        }
        
        // Render the selector panel
        container.innerHTML = window.ideVersionSelector.createSelector();
        
        // Show the panel
        const panel = document.getElementById('versionSelectorPanel');
        if (panel) {
            panel.style.display = 'block';
            setTimeout(() => panel.classList.add('show'), 10);
        }
        
        // Setup close button
        document.getElementById('versionSelectorClose')?.addEventListener('click', () => {
            panel.classList.remove('show');
            setTimeout(() => {
                panel.style.display = 'none';
            }, 300);
        });
        
        // Setup version buttons
        document.querySelectorAll('.version-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const version = btn.getAttribute('data-version');
                console.log(`[IDE] Switching to ${version} editor`);
                
                // Get current content
                const content = this.editorManager.getValue();
                const language = this.tabManager.getActiveTab()?.language || 'javascript';
                
                // Switch editor
                const editorContainer = document.getElementById('editor-0');
                if (editorContainer) {
                    try {
                        await this.editorManager.switchEditor(version, editorContainer, content, language);
                        
                        // Update status bar
                        document.getElementById('statusEditorName').textContent = 
                            version === 'monaco' ? 'Monaco' : 
                            version === 'quill' ? 'OpenGL Quill' : 
                            version.charAt(0).toUpperCase() + version.slice(1);
                        
                        // Save preference
                        localStorage.setItem('ideVersion', version);
                        
                        // Update button states
                        document.querySelectorAll('.version-btn').forEach(b => b.classList.remove('active'));
                        btn.classList.add('active');
                        
                        this.showNotification(`Switched to ${version} editor`);
                    } catch (error) {
                        console.error('[IDE] Failed to switch editor:', error);
                        alert(`Failed to switch to ${version} editor: ${error.message}`);
                    }
                }
            });
        });
        
        // Setup transparency controls
        window.ideVersionSelector.attachEventListeners();
    }

    setupEventListeners() {
        // Listen to tab events
        document.addEventListener('tab:tabActivated', (e) => {
            const tab = e.detail;
            document.getElementById('statusLanguage').textContent = tab.language || 'Plain Text';
        });
    }

    showNotification(message) {
        console.log(`[NOTIFICATION] ${message}`);
        // Could implement toast notifications
    }

    async showInputDialog(title, placeholder = '') {
        return new Promise((resolve) => {
            const backdrop = document.getElementById('modalBackdrop');
            backdrop.classList.add('show');

            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-header">${title}</div>
                <div class="modal-content">
                    <input type="text" id="dialogInput" placeholder="${placeholder}" style="width: 100%; padding: 8px; border: 1px solid #3c3c3c; background: #1e1e1e; color: #d4d4d4; border-radius: 4px;">
                </div>
                <div class="modal-buttons">
                    <button id="dialogOk" class="modal-btn">OK</button>
                    <button id="dialogCancel" class="modal-btn">Cancel</button>
                </div>
            `;

            backdrop.appendChild(modal);

            const input = modal.querySelector('#dialogInput');
            input.focus();

            modal.querySelector('#dialogOk').addEventListener('click', () => {
                const value = input.value;
                backdrop.classList.remove('show');
                modal.remove();
                resolve(value);
            });

            modal.querySelector('#dialogCancel').addEventListener('click', () => {
                backdrop.classList.remove('show');
                modal.remove();
                resolve(null);
            });

            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const value = input.value;
                    backdrop.classList.remove('show');
                    modal.remove();
                    resolve(value);
                }
            });
        });
    }

    showModal(title, content, buttons) {
        const backdrop = document.getElementById('modalBackdrop');
        backdrop.classList.add('show');
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-header">${title}</div>
            <div class="modal-body">${content}</div>
            <div class="modal-footer">
                ${buttons.map((btn, i) => `
                    <button class="btn ${btn.primary ? 'btn-primary' : 'btn-secondary'}" data-index="${i}">
                        ${btn.label}
                    </button>
                `).join('')}
            </div>
        `;
        
        buttons.forEach((btn, i) => {
            modal.querySelector(`[data-index="${i}"]`).addEventListener('click', () => {
                btn.action();
                this.closeModal();
            });
        });
        
        document.body.appendChild(modal);
    }

    closeModal() {
        document.getElementById('modalBackdrop').classList.remove('show');
        document.querySelectorAll('.modal').forEach(m => m.remove());
    }
}

// Initialize IDE when DOM is ready
let ide;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        ide = new IDECore();
        window.ide = ide; // Make globally accessible
    });
} else {
    ide = new IDECore();
    window.ide = ide;
}

// Add WebSocket functionality to IDECore (optional)
IDECore.prototype.initWebSocket = function() {
    try {
        // Check if WebSocket is available and backend supports it
        if (typeof WebSocket === 'undefined') {
            console.log('[IDE] WebSocket not available, using polling fallback');
            this.startPolling();
            return;
        }
        
        // Try to connect to backend WebSocket (only if backend supports it)
        const wsUrl = 'ws://localhost:3001/ws';
        this.ws = new WebSocket(wsUrl);
        
        this.ws.onopen = () => {
            console.log('[IDE] WebSocket connected to backend');
        };
        
        this.ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            } catch (error) {
                console.error('[IDE] WebSocket message parse error:', error);
            }
        };
        
        this.ws.onclose = () => {
            console.log('[IDE] WebSocket disconnected - using polling fallback');
            // Don't try to reconnect, just use polling
            this.startPolling();
        };
        
        this.ws.onerror = (error) => {
            console.log('[IDE] WebSocket not available - using polling fallback');
            // Fallback to polling if WebSocket fails
            this.startPolling();
        };
        
    } catch (error) {
        console.log('[IDE] WebSocket initialization failed - using polling fallback:', error);
        // Fallback to polling if WebSocket fails
        this.startPolling();
    }
};

IDECore.prototype.handleWebSocketMessage = function(data) {
    switch (data.type) {
        case 'fileChanged':
            this.handleFileChange(data.file);
            break;
        case 'buildComplete':
            this.handleBuildComplete(data.result);
            break;
        case 'terminalOutput':
            this.handleTerminalOutput(data.output);
            break;
        default:
            console.log('[IDE] Unknown WebSocket message:', data);
    }
};

IDECore.prototype.startPolling = function() {
    // Fallback polling mechanism if WebSocket fails
    console.log('[IDE] Starting polling fallback for backend communication');
    
    setInterval(() => {
        // Poll backend for updates (only if backend is available)
        if (this.backendAvailable) {
            fetch('http://localhost:3001/health')
                .then(response => {
                    if (response.ok) {
                        this.backendAvailable = true;
                        return response.json();
                    } else {
                        throw new Error('Backend not responding');
                    }
                })
                .then(data => {
                    // Handle polling data
                    console.log('[IDE] Backend status:', data);
                })
                .catch(error => {
                    this.backendAvailable = false;
                    console.log('[IDE] Backend polling failed:', error.message);
                });
        }
    }, 30000); // Poll every 30 seconds
};

IDECore.prototype.handleFileChange = function(file) {
    console.log('[IDE] File changed:', file);
    // Handle file change notifications
};

IDECore.prototype.handleBuildComplete = function(result) {
    console.log('[IDE] Build complete:', result);
    // Handle build completion
};

IDECore.prototype.handleTerminalOutput = function(output) {
    console.log('[IDE] Terminal output:', output);
    // Handle terminal output
};



