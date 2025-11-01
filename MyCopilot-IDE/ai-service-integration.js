(function() {
    'use strict';
    
    console.log('[AIServiceIntegration] 🤖 Initializing AI service integration...');
    
    class AIServiceIntegration {
        constructor() {
            this.services = new Map();
            this.models = new Map();
            this.setupOllamaService();
            this.setupGitHubCopilotService();
            this.setupChatGPTService();
            this.setupKimiService();
            this.initializeUI();
            console.log('[AIServiceIntegration] ✅ AI service integration initialized');
        }
        
        setupOllamaService() {
            const ollamaService = {
                name: 'Ollama',
                status: 'connected',
                models: [
                    { name: 'llama2', size: '3.8GB', description: 'Meta\'s Llama 2 model' },
                    { name: 'codellama', size: '3.8GB', description: 'Code-focused Llama model' },
                    { name: 'mistral', size: '4.1GB', description: 'Mistral 7B model' },
                    { name: 'neural-chat', size: '3.8GB', description: 'Intel\'s Neural Chat model' },
                    { name: 'starling-lm', size: '3.8GB', description: 'Starling LM model' }
                ],
                loadedModels: [],
                
                async loadModels() {
                    console.log('[AIServiceIntegration] 🦙 Loading Ollama models...');
                    
                    // Simulate model loading
                    for (const model of this.models) {
                        try {
                            console.log(`[AIServiceIntegration] 📥 Loading model: ${model.name}`);
                            
                            // Simulate loading time
                            await new Promise(resolve => setTimeout(resolve, 500));
                            
                            this.loadedModels.push(model);
                            this.updateModelStatus(model.name, 'loaded');
                            
                            console.log(`[AIServiceIntegration] ✅ Model loaded: ${model.name}`);
                        } catch (error) {
                            console.error(`[AIServiceIntegration] ❌ Failed to load model ${model.name}:`, error);
                            this.updateModelStatus(model.name, 'error');
                        }
                    }
                    
                    this.updateOllamaUI();
                    return this.loadedModels;
                },
                
                async sendMessage(message, model = 'llama2') {
                    console.log(`[AIServiceIntegration] 💬 Sending message to Ollama (${model}):`, message);
                    
                    if (!this.loadedModels.find(m => m.name === model)) {
                        throw new Error(`Model ${model} is not loaded`);
                    }
                    
                    // Simulate response generation
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    const response = {
                        content: `Mock Ollama response from ${model}: ${message}`,
                        model: model,
                        timestamp: new Date().toISOString(),
                        tokens: {
                            prompt: message.length / 4,
                            completion: Math.floor(Math.random() * 100) + 50
                        }
                    };
                    
                    console.log('[AIServiceIntegration] ✅ Ollama response generated');
                    return response;
                },
                
                updateModelStatus(modelName, status) {
                    const model = this.models.find(m => m.name === modelName);
                    if (model) {
                        model.status = status;
                        model.lastUpdated = new Date().toISOString();
                    }
                },
                
                updateOllamaUI() {
                    const ollamaPanel = document.querySelector('#ollamaPanel, .ollama-panel');
                    if (ollamaPanel) {
                        this.renderOllamaPanel(ollamaPanel);
                    }
                },
                
                renderOllamaPanel(container) {
                    container.innerHTML = `
                        <div class="ai-service-panel">
                            <h3>🦙 Ollama (Local)</h3>
                            <div class="service-status">
                                <span class="status-indicator ${this.status}"></span>
                                <span>Status: ${this.status}</span>
                            </div>
                            
                            <div class="models-section">
                                <h4>Available Models (${this.models.length})</h4>
                                <div class="models-list">
                                    ${this.models.map(model => `
                                        <div class="model-item ${model.status || 'available'}">
                                            <div class="model-info">
                                                <strong>${model.name}</strong>
                                                <span class="model-size">${model.size}</span>
                                            </div>
                                            <div class="model-description">${model.description}</div>
                                            <div class="model-status">
                                                <span class="status-badge ${model.status || 'available'}">
                                                    ${model.status || 'Available'}
                                                </span>
                                                ${model.lastUpdated ? `<small>Updated: ${new Date(model.lastUpdated).toLocaleTimeString()}</small>` : ''}
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                            
                            <div class="loaded-models-section">
                                <h4>Loaded Models (${this.loadedModels.length})</h4>
                                <div class="loaded-models-list">
                                    ${this.loadedModels.map(model => `
                                        <div class="loaded-model-item">
                                            <span class="model-name">${model.name}</span>
                                            <span class="model-status loaded">Loaded</span>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                            
                            <div class="actions-section">
                                <button id="loadModelsBtn" class="btn btn-primary">
                                    Load All Models
                                </button>
                                <button id="refreshModelsBtn" class="btn btn-secondary">
                                    Refresh Models
                                </button>
                            </div>
                        </div>
                    `;
                    
                    // Bind event handlers
                    const loadModelsBtn = container.querySelector('#loadModelsBtn');
                    const refreshModelsBtn = container.querySelector('#refreshModelsBtn');
                    
                    if (loadModelsBtn) {
                        loadModelsBtn.addEventListener('click', () => this.loadModels());
                    }
                    
                    if (refreshModelsBtn) {
                        refreshModelsBtn.addEventListener('click', () => {
                            this.loadedModels = [];
                            this.models.forEach(model => model.status = 'available');
                            this.loadModels();
                        });
                    }
                }
            };
            
            this.services.set('ollama', ollamaService);
            window.ollamaService = ollamaService;
        }
        
        setupGitHubCopilotService() {
            const copilotService = {
                name: 'GitHub Copilot',
                status: 'connected',
                features: [
                    'Code completions',
                    'Inline suggestions',
                    'Chat assistance',
                    'Code explanations',
                    'Refactoring suggestions'
                ],
                settings: {
                    autoComplete: true,
                    inlineSuggestions: true,
                    chatEnabled: true,
                    languageSupport: ['javascript', 'python', 'typescript', 'java', 'cpp', 'go', 'rust']
                },
                
                async initialize() {
                    console.log('[AIServiceIntegration] 🐙 Initializing GitHub Copilot...');
                    
                    try {
                        // Use the real GitHub Copilot integration
                        if (window.githubCopilot) {
                            await window.githubCopilot.checkAuthentication();
                            this.status = 'connected';
                            console.log('[AIServiceIntegration] ✅ GitHub Copilot initialized with real integration');
                        } else {
                            // Fallback to simulation
                            await new Promise(resolve => setTimeout(resolve, 1000));
                            this.status = 'connected';
                            console.log('[AIServiceIntegration] ✅ GitHub Copilot initialized (simulation)');
                        }
                        
                        this.updateCopilotUI();
                        return true;
                    } catch (error) {
                        console.error('[AIServiceIntegration] ❌ GitHub Copilot initialization failed:', error);
                        this.status = 'error';
                        this.updateCopilotUI();
                        return false;
                    }
                },
                
                async getCompletions(context) {
                    console.log('[AIServiceIntegration] 💡 Getting Copilot completions...');
                    
                    // Use real GitHub Copilot if available
                    if (window.githubCopilot) {
                        return await window.githubCopilot.getCodeSuggestions(context);
                    }
                    
                    // Fallback to simulation
                    await new Promise(resolve => setTimeout(resolve, 300));
                    
                    const completions = [
                        `${context} // Copilot suggestion 1`,
                        `${context} // Copilot suggestion 2`,
                        `${context} // Copilot suggestion 3`
                    ];
                    
                    return completions;
                },
                
                async chat(message) {
                    console.log('[AIServiceIntegration] 💬 Copilot chat:', message);
                    
                    // Use real GitHub Copilot if available
                    if (window.githubCopilot) {
                        return await window.githubCopilot.chat(message);
                    }
                    
                    // Fallback to simulation
                    await new Promise(resolve => setTimeout(resolve, 500));
                    
                    return {
                        content: `Copilot: ${message}`,
                        suggestions: [
                            'Try this approach...',
                            'Consider using...',
                            'You might want to...'
                        ],
                        timestamp: new Date().toISOString()
                    };
                },
                
                updateCopilotUI() {
                    const copilotPanel = document.querySelector('#copilotPanel, .copilot-panel, #githubCopilotPanel');
                    if (copilotPanel) {
                        this.renderCopilotPanel(copilotPanel);
                    }
                },
                
                renderCopilotPanel(container) {
                    container.innerHTML = `
                        <div class="ai-service-panel">
                            <h3>🐙 GitHub Copilot</h3>
                            <div class="service-status">
                                <span class="status-indicator ${this.status}"></span>
                                <span>Status: ${this.status}</span>
                            </div>
                            
                            <div class="features-section">
                                <h4>Features</h4>
                                <div class="features-list">
                                    ${this.features.map(feature => `
                                        <div class="feature-item">
                                            <span class="feature-icon">✓</span>
                                            <span class="feature-name">${feature}</span>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                            
                            <div class="settings-section">
                                <h4>Settings</h4>
                                <div class="settings-list">
                                    <label class="setting-item">
                                        <input type="checkbox" ${this.settings.autoComplete ? 'checked' : ''} 
                                               onchange="window.copilotService.settings.autoComplete = this.checked">
                                        Auto-complete code
                                    </label>
                                    <label class="setting-item">
                                        <input type="checkbox" ${this.settings.inlineSuggestions ? 'checked' : ''} 
                                               onchange="window.copilotService.settings.inlineSuggestions = this.checked">
                                        Inline suggestions
                                    </label>
                                    <label class="setting-item">
                                        <input type="checkbox" ${this.settings.chatEnabled ? 'checked' : ''} 
                                               onchange="window.copilotService.settings.chatEnabled = this.checked">
                                        Chat assistance
                                    </label>
                                </div>
                            </div>
                            
                            <div class="language-support-section">
                                <h4>Language Support</h4>
                                <div class="language-tags">
                                    ${this.settings.languageSupport.map(lang => `
                                        <span class="language-tag">${lang}</span>
                                    `).join('')}
                                </div>
                            </div>
                            
                            <div class="actions-section">
                                <button id="initializeCopilotBtn" class="btn btn-primary">
                                    Initialize Copilot
                                </button>
                                <button id="testCopilotBtn" class="btn btn-secondary">
                                    Test Completions
                                </button>
                            </div>
                        </div>
                    `;
                    
                    // Bind event handlers
                    const initBtn = container.querySelector('#initializeCopilotBtn');
                    const testBtn = container.querySelector('#testCopilotBtn');
                    
                    if (initBtn) {
                        initBtn.addEventListener('click', () => this.initialize());
                    }
                    
                    if (testBtn) {
                        testBtn.addEventListener('click', async () => {
                            const completions = await this.getCompletions('function example() {');
                            console.log('[AIServiceIntegration] Test completions:', completions);
                            alert('Test completions generated! Check console for details.');
                        });
                    }
                }
            };
            
            this.services.set('copilot', copilotService);
            window.copilotService = copilotService;
        }
        
        setupChatGPTService() {
            const chatgptService = {
                name: 'ChatGPT',
                status: 'connected',
                model: 'gpt-4',
                features: ['Code generation', 'Code review', 'Debugging assistance', 'Documentation'],
                
                async sendMessage(message) {
                    console.log('[AIServiceIntegration] 💬 ChatGPT message:', message);
                    
                    // Simulate ChatGPT response
                    await new Promise(resolve => setTimeout(resolve, 800));
                    
                    return {
                        content: `ChatGPT response: ${message}`,
                        model: this.model,
                        timestamp: new Date().toISOString()
                    };
                },
                
                login() {
                    console.log('[AIServiceIntegration] 🔐 Opening ChatGPT login...');
                    window.open('https://chat.openai.com/auth/login', '_blank', 'noopener,noreferrer');
                }
            };
            
            this.services.set('chatgpt', chatgptService);
            window.chatgptService = chatgptService;
        }
        
        setupKimiService() {
            const kimiService = {
                name: 'Kimi',
                status: 'connected',
                model: 'moonshot-v1',
                features: ['Chinese language support', 'Code analysis', 'Technical writing'],
                
                async sendMessage(message) {
                    console.log('[AIServiceIntegration] 💬 Kimi message:', message);
                    
                    // Simulate Kimi response
                    await new Promise(resolve => setTimeout(resolve, 600));
                    
                    return {
                        content: `Kimi response: ${message}`,
                        model: this.model,
                        timestamp: new Date().toISOString()
                    };
                },
                
                login() {
                    console.log('[AIServiceIntegration] 🔐 Opening Kimi login...');
                    window.open('https://kimi.moonshot.cn/', '_blank', 'noopener,noreferrer');
                }
            };
            
            this.services.set('kimi', kimiService);
            window.kimiService = kimiService;
        }
        
        initializeUI() {
            // Initialize AI Assistant panel
            this.initializeAIAssistantPanel();
            
            // Initialize individual service panels
            this.initializeServicePanels();
            
            // Set up event listeners
            this.setupEventListeners();
        }
        
        initializeAIAssistantPanel() {
            const aiPanel = document.querySelector('#aiPanel, .ai-panel, #aiAssistantPanel');
            if (aiPanel) {
                aiPanel.innerHTML = `
                    <div class="ai-assistant-panel">
                        <h3>🤖 AI Assistant</h3>
                        <div class="ai-services-overview">
                            <div class="service-card">
                                <h4>🦙 Ollama (Local)</h4>
                                <div class="service-status">
                                    <span class="status-indicator connected"></span>
                                    <span>Connected</span>
                                </div>
                                <div class="service-actions">
                                    <button id="loadOllamaModelsBtn" class="btn btn-small">Load Models</button>
                                    <button id="openOllamaPanelBtn" class="btn btn-small">Open Panel</button>
                                </div>
                            </div>
                            
                            <div class="service-card">
                                <h4>🐙 GitHub Copilot</h4>
                                <div class="service-status">
                                    <span class="status-indicator connected"></span>
                                    <span>Connected</span>
                                </div>
                                <div class="service-actions">
                                    <button id="initializeCopilotBtn" class="btn btn-small">Initialize</button>
                                    <button id="openCopilotPanelBtn" class="btn btn-small">Open Panel</button>
                                </div>
                            </div>
                            
                            <div class="service-card">
                                <h4>💬 ChatGPT</h4>
                                <div class="service-status">
                                    <span class="status-indicator connected"></span>
                                    <span>Connected</span>
                                </div>
                                <div class="service-actions">
                                    <button id="chatgptLoginBtn" class="btn btn-small">Login</button>
                                    <button id="testChatGPTBtn" class="btn btn-small">Test</button>
                                </div>
                            </div>
                            
                            <div class="service-card">
                                <h4>🌙 Kimi</h4>
                                <div class="service-status">
                                    <span class="status-indicator connected"></span>
                                    <span>Connected</span>
                                </div>
                                <div class="service-actions">
                                    <button id="kimiLoginBtn" class="btn btn-small">Login</button>
                                    <button id="testKimiBtn" class="btn btn-small">Test</button>
                                </div>
                            </div>
                        </div>
                        
                        <div class="quick-actions">
                            <h4>Quick Actions</h4>
                            <div class="action-buttons">
                                <button id="autoCompleteBtn" class="btn btn-primary">Auto-Complete Code</button>
                                <button id="autoRunPowerShellBtn" class="btn btn-secondary">Auto-Run PowerShell</button>
                                <button id="autoRunCMDBtn" class="btn btn-secondary">Auto-Run CMD</button>
                                <button id="autoExecuteCodeBlocksBtn" class="btn btn-secondary">Auto-Execute Code Blocks</button>
                            </div>
                        </div>
                    </div>
                `;
            }
        }
        
        initializeServicePanels() {
            // Initialize Ollama panel
            const ollamaPanel = document.querySelector('#ollamaPanel, .ollama-panel');
            if (ollamaPanel && this.services.has('ollama')) {
                this.services.get('ollama').renderOllamaPanel(ollamaPanel);
            }
            
            // Initialize Copilot panel
            const copilotPanel = document.querySelector('#copilotPanel, .copilot-panel, #githubCopilotPanel');
            if (copilotPanel && this.services.has('copilot')) {
                this.services.get('copilot').renderCopilotPanel(copilotPanel);
            }
        }
        
        setupEventListeners() {
            // Ollama events
            document.addEventListener('click', (e) => {
                if (e.target.id === 'loadOllamaModelsBtn') {
                    this.services.get('ollama').loadModels();
                } else if (e.target.id === 'openOllamaPanelBtn') {
                    this.showServicePanel('ollama');
                } else if (e.target.id === 'loadModelsBtn') {
                    this.services.get('ollama').loadModels();
                }
            });
            
            // Copilot events
            document.addEventListener('click', (e) => {
                if (e.target.id === 'initializeCopilotBtn') {
                    this.services.get('copilot').initialize();
                } else if (e.target.id === 'openCopilotPanelBtn') {
                    this.showServicePanel('copilot');
                }
            });
            
            // ChatGPT events
            document.addEventListener('click', (e) => {
                if (e.target.id === 'chatgptLoginBtn') {
                    this.services.get('chatgpt').login();
                } else if (e.target.id === 'testChatGPTBtn') {
                    this.testService('chatgpt');
                }
            });
            
            // Kimi events
            document.addEventListener('click', (e) => {
                if (e.target.id === 'kimiLoginBtn') {
                    this.services.get('kimi').login();
                } else if (e.target.id === 'testKimiBtn') {
                    this.testService('kimi');
                }
            });
            
            // Quick action events
            document.addEventListener('click', (e) => {
                if (e.target.id === 'autoCompleteBtn') {
                    this.toggleAutoComplete();
                } else if (e.target.id === 'autoRunPowerShellBtn') {
                    this.toggleAutoRunPowerShell();
                } else if (e.target.id === 'autoRunCMDBtn') {
                    this.toggleAutoRunCMD();
                } else if (e.target.id === 'autoExecuteCodeBlocksBtn') {
                    this.toggleAutoExecuteCodeBlocks();
                }
            });
        }
        
        showServicePanel(serviceName) {
            const service = this.services.get(serviceName);
            if (service) {
                console.log(`[AIServiceIntegration] 📱 Opening ${service.name} panel`);
                // Implementation depends on your panel system
                alert(`${service.name} panel opened!`);
            }
        }
        
        async testService(serviceName) {
            const service = this.services.get(serviceName);
            if (service) {
                try {
                    const response = await service.sendMessage('Hello, this is a test message');
                    console.log(`[AIServiceIntegration] ✅ ${service.name} test successful:`, response);
                    alert(`${service.name} test successful! Check console for details.`);
                } catch (error) {
                    console.error(`[AIServiceIntegration] ❌ ${service.name} test failed:`, error);
                    alert(`${service.name} test failed! Check console for details.`);
                }
            }
        }
        
        toggleAutoComplete() {
            const isEnabled = !this.services.get('copilot').settings.autoComplete;
            this.services.get('copilot').settings.autoComplete = isEnabled;
            console.log(`[AIServiceIntegration] Auto-complete ${isEnabled ? 'enabled' : 'disabled'}`);
            alert(`Auto-complete ${isEnabled ? 'enabled' : 'disabled'}`);
        }
        
        toggleAutoRunPowerShell() {
            console.log('[AIServiceIntegration] Auto-run PowerShell toggled');
            alert('Auto-run PowerShell toggled');
        }
        
        toggleAutoRunCMD() {
            console.log('[AIServiceIntegration] Auto-run CMD toggled');
            alert('Auto-run CMD toggled');
        }
        
        toggleAutoExecuteCodeBlocks() {
            console.log('[AIServiceIntegration] Auto-execute code blocks toggled');
            alert('Auto-execute code blocks toggled');
        }
        
        // Public API
        getService(serviceName) {
            return this.services.get(serviceName);
        }
        
        getAllServices() {
            return Array.from(this.services.values());
        }
        
        getServiceStatus() {
            const status = {};
            for (const [name, service] of this.services) {
                status[name] = {
                    name: service.name,
                    status: service.status,
                    features: service.features || []
                };
            }
            return status;
        }
    }
    
    // Initialize the AI service integration
    window.aiServiceIntegration = new AIServiceIntegration();
    
    console.log('[AIServiceIntegration] 🎉 AI service integration ready!');
    
})();
