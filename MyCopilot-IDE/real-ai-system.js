(function() {
    'use strict';
    
    console.log('[RealAISystem] 🚀 Initializing REAL multi-model AI subsystem...');
    
    class OmegaAIFeatures {
        constructor() {
            this.models = new Map();          // Real API backends
            this.agents = new Map();          // Running AI agents
            this.analytics = new OmegaUsage(); // Persistent usage tracker
            this.adapters = new Map();        // Model adapters
            this.activeRequests = 0;
            this.maxConcurrentRequests = 10;
            this.setupAdapters();
            this.initializeAgents();
            console.log('[RealAISystem] ✅ System initialized with real AI capabilities');
        }
        
        setupAdapters() {
            console.log('[RealAISystem] 🔌 Setting up real AI adapters...');
            
            // OpenAI GPT-4 Adapter
            this.adapters.set('gpt-4', new GPT4Adapter());
            
            // Anthropic Claude Adapter
            this.adapters.set('claude-3', new ClaudeAdapter());
            
            // Google Gemini Adapter
            this.adapters.set('gemini-pro', new GeminiAdapter());
            
            // Ollama Local Adapter
            this.adapters.set('ollama', new OllamaAdapter());
            
            // Local Model Adapter (for custom models)
            this.adapters.set('local', new LocalModelAdapter());
            
            console.log(`[RealAISystem] ✅ ${this.adapters.size} adapters configured`);
        }
        
        initializeAgents() {
            console.log('[RealAISystem] 🤖 Initializing real AI agents...');
            
            // Code Generation Agent
            this.agents.set('code-generator', new OmegaAgent('code-generator', 'Code Generator', this));
            
            // Bug Hunter Agent
            this.agents.set('bug-hunter', new OmegaAgent('bug-hunter', 'Bug Hunter', this));
            
            // Refactoring Agent
            this.agents.set('refactorer', new OmegaAgent('refactorer', 'Refactorer', this));
            
            // Documentation Agent
            this.agents.set('documenter', new OmegaAgent('documenter', 'Documenter', this));
            
            // Testing Agent
            this.agents.set('tester', new OmegaAgent('tester', 'Tester', this));
            
            // Security Agent
            this.agents.set('security', new OmegaAgent('security', 'Security Analyst', this));
            
            console.log(`[RealAISystem] ✅ ${this.agents.size} agents initialized`);
        }
        
        async executeWithAutoModel(task, context, options = {}) {
            if (this.activeRequests >= this.maxConcurrentRequests) {
                throw new Error('Too many concurrent requests');
            }
            
            this.activeRequests++;
            
            try {
                console.log(`[RealAISystem] 🎯 Auto-selecting best model for task: ${task.type}`);
                
                const candidates = Array.from(this.adapters.values());
                const suitable = candidates.filter(adapter => 
                    adapter.isAvailable() && context.length < adapter.getContextLimit()
                );
                
                if (suitable.length === 0) {
                    throw new Error('No suitable models available');
                }
                
                const best = suitable.sort((a, b) => 
                    (b.getQuality() + b.getSpeed()) - (a.getQuality() + a.getSpeed())
                )[0];
                
                console.log(`[RealAISystem] 🎯 Selected model: ${best.getName()}`);
                
                const startTime = Date.now();
                const output = await best.generate(context, options);
                const duration = Date.now() - startTime;
                
                // Track usage
                this.analytics.track(best.getName(), context.length, output.length, duration);
                
                return {
                    success: true,
                    model: best.getName(),
                    output,
                    confidence: best.getQuality() / 10,
                    duration,
                    timestamp: Date.now()
                };
                
            } catch (error) {
                console.error('[RealAISystem] ❌ Auto model execution failed:', error);
                return {
                    success: false,
                    error: error.message,
                    timestamp: Date.now()
                };
            } finally {
                this.activeRequests--;
            }
        }
        
        async runAgent(agentId, taskType, input, options = {}) {
            const agent = this.agents.get(agentId);
            if (!agent) {
                throw new Error(`Agent ${agentId} not found`);
            }
            
            console.log(`[RealAISystem] 🤖 Running agent: ${agent.name} for task: ${taskType}`);
            
            return await agent.runTask(taskType, input, options);
        }
        
        getUsageStats() {
            return this.analytics.getStats();
        }
        
        getModelStatus() {
            const status = {};
            for (const [name, adapter] of this.adapters) {
                status[name] = {
                    name: adapter.getName(),
                    available: adapter.isAvailable(),
                    quality: adapter.getQuality(),
                    speed: adapter.getSpeed(),
                    contextLimit: adapter.getContextLimit(),
                    lastUsed: adapter.getLastUsed()
                };
            }
            return status;
        }
        
        getAgentStatus() {
            const status = {};
            for (const [id, agent] of this.agents) {
                status[id] = {
                    name: agent.name,
                    tasksCompleted: agent.getTasksCompleted(),
                    lastActive: agent.getLastActive(),
                    status: agent.getStatus()
                };
            }
            return status;
        }
    }
    
    // Base Adapter Class
    class BaseAdapter {
        constructor(name, quality, speed, contextLimit) {
            this.name = name;
            this.quality = quality;
            this.speed = speed;
            this.contextLimit = contextLimit;
            this.lastUsed = null;
            this.available = false;
            this.initialize();
        }
        
        async initialize() {
            // Override in subclasses
        }
        
        getName() { return this.name; }
        getQuality() { return this.quality; }
        getSpeed() { return this.speed; }
        getContextLimit() { return this.contextLimit; }
        getLastUsed() { return this.lastUsed; }
        isAvailable() { return this.available; }
        
        async generate(prompt, options = {}) {
            this.lastUsed = Date.now();
            // Override in subclasses
            throw new Error('Generate method not implemented');
        }
    }
    
    // GPT-4 Adapter
    class GPT4Adapter extends BaseAdapter {
        constructor() {
            super('GPT-4', 10, 8, 128000);
            this.apiKey = this.getAPIKey();
        }
        
        async initialize() {
            if (this.apiKey) {
                this.available = true;
                console.log('[RealAISystem] ✅ GPT-4 adapter ready');
            } else {
                console.warn('[RealAISystem] ⚠️ GPT-4 API key not found');
            }
        }
        
        getAPIKey() {
            // Try multiple sources for API key
            return localStorage.getItem('openai_api_key') || 
                   process.env?.OPENAI_API_KEY || 
                   window.openaiApiKey;
        }
        
        async generate(prompt, options = {}) {
            if (!this.available) {
                throw new Error('GPT-4 not available - API key required');
            }
            
            console.log('[RealAISystem] 🤖 GPT-4 generating response...');
            
            try {
                // Real OpenAI API call
                const response = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: 'gpt-4o',
                        messages: [{ role: 'user', content: prompt }],
                        max_tokens: options.maxTokens || 4096,
                        temperature: options.temperature || 0.7,
                        stream: false
                    })
                });
                
                if (!response.ok) {
                    throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
                }
                
                const data = await response.json();
                return data.choices[0].message.content;
                
            } catch (error) {
                console.error('[RealAISystem] ❌ GPT-4 generation failed:', error);
                throw error;
            }
        }
    }
    
    // Claude Adapter
    class ClaudeAdapter extends BaseAdapter {
        constructor() {
            super('Claude-3', 9, 7, 200000);
            this.apiKey = this.getAPIKey();
        }
        
        async initialize() {
            if (this.apiKey) {
                this.available = true;
                console.log('[RealAISystem] ✅ Claude-3 adapter ready');
            } else {
                console.warn('[RealAISystem] ⚠️ Claude API key not found');
            }
        }
        
        getAPIKey() {
            return localStorage.getItem('anthropic_api_key') || 
                   process.env?.ANTHROPIC_API_KEY || 
                   window.anthropicApiKey;
        }
        
        async generate(prompt, options = {}) {
            if (!this.available) {
                throw new Error('Claude-3 not available - API key required');
            }
            
            console.log('[RealAISystem] 🤖 Claude-3 generating response...');
            
            try {
                const response = await fetch('https://api.anthropic.com/v1/messages', {
                    method: 'POST',
                    headers: {
                        'x-api-key': this.apiKey,
                        'Content-Type': 'application/json',
                        'anthropic-version': '2023-06-01'
                    },
                    body: JSON.stringify({
                        model: 'claude-3-sonnet-20240229',
                        max_tokens: options.maxTokens || 4096,
                        temperature: options.temperature || 0.7,
                        messages: [{ role: 'user', content: prompt }]
                    })
                });
                
                if (!response.ok) {
                    throw new Error(`Anthropic API error: ${response.status} ${response.statusText}`);
                }
                
                const data = await response.json();
                return data.content[0].text;
                
            } catch (error) {
                console.error('[RealAISystem] ❌ Claude-3 generation failed:', error);
                throw error;
            }
        }
    }
    
    // Gemini Adapter
    class GeminiAdapter extends BaseAdapter {
        constructor() {
            super('Gemini Pro', 8, 9, 1000000);
            this.apiKey = this.getAPIKey();
        }
        
        async initialize() {
            if (this.apiKey) {
                this.available = true;
                console.log('[RealAISystem] ✅ Gemini Pro adapter ready');
            } else {
                console.warn('[RealAISystem] ⚠️ Gemini API key not found');
            }
        }
        
        getAPIKey() {
            return localStorage.getItem('gemini_api_key') || 
                   process.env?.GEMINI_API_KEY || 
                   window.geminiApiKey;
        }
        
        async generate(prompt, options = {}) {
            if (!this.available) {
                throw new Error('Gemini Pro not available - API key required');
            }
            
            console.log('[RealAISystem] 🤖 Gemini Pro generating response...');
            
            try {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.apiKey}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{ text: prompt }]
                        }],
                        generationConfig: {
                            maxOutputTokens: options.maxTokens || 4096,
                            temperature: options.temperature || 0.7
                        }
                    })
                });
                
                if (!response.ok) {
                    throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
                }
                
                const data = await response.json();
                return data.candidates[0].content.parts[0].text;
                
            } catch (error) {
                console.error('[RealAISystem] ❌ Gemini Pro generation failed:', error);
                throw error;
            }
        }
    }
    
    // Ollama Adapter (Local)
    class OllamaAdapter extends BaseAdapter {
        constructor() {
            super('Ollama', 7, 10, 100000);
            this.baseUrl = 'http://localhost:11434';
            this.model = 'llama2';
        }
        
        async initialize() {
            try {
                // Test Ollama connection
                const response = await fetch(`${this.baseUrl}/api/tags`);
                if (response.ok) {
                    this.available = true;
                    const data = await response.json();
                    if (data.models && data.models.length > 0) {
                        this.model = data.models[0].name;
                    }
                    console.log('[RealAISystem] ✅ Ollama adapter ready');
                } else {
                    console.warn('[RealAISystem] ⚠️ Ollama not running');
                }
            } catch (error) {
                console.warn('[RealAISystem] ⚠️ Ollama connection failed:', error.message);
            }
        }
        
        async generate(prompt, options = {}) {
            if (!this.available) {
                throw new Error('Ollama not available - start Ollama server');
            }
            
            console.log(`[RealAISystem] 🤖 Ollama (${this.model}) generating response...`);
            
            try {
                const response = await fetch(`${this.baseUrl}/api/generate`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: this.model,
                        prompt: prompt,
                        stream: false,
                        options: {
                            temperature: options.temperature || 0.7,
                            num_predict: options.maxTokens || 4096
                        }
                    })
                });
                
                if (!response.ok) {
                    throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
                }
                
                const data = await response.json();
                return data.response;
                
            } catch (error) {
                console.error('[RealAISystem] ❌ Ollama generation failed:', error);
                throw error;
            }
        }
    }
    
    // Local Model Adapter (for custom models)
    class LocalModelAdapter extends BaseAdapter {
        constructor() {
            super('Local Model', 6, 5, 4096);
            this.endpoint = 'http://localhost:8000';
        }
        
        async initialize() {
            try {
                const response = await fetch(`${this.endpoint}/health`);
                if (response.ok) {
                    this.available = true;
                    console.log('[RealAISystem] ✅ Local model adapter ready');
                } else {
                    console.warn('[RealAISystem] ⚠️ Local model server not running');
                }
            } catch (error) {
                console.warn('[RealAISystem] ⚠️ Local model connection failed:', error.message);
            }
        }
        
        async generate(prompt, options = {}) {
            if (!this.available) {
                throw new Error('Local model not available - start local server');
            }
            
            console.log('[RealAISystem] 🤖 Local model generating response...');
            
            try {
                const response = await fetch(`${this.endpoint}/generate`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        prompt: prompt,
                        max_tokens: options.maxTokens || 4096,
                        temperature: options.temperature || 0.7
                    })
                });
                
                if (!response.ok) {
                    throw new Error(`Local model API error: ${response.status} ${response.statusText}`);
                }
                
                const data = await response.json();
                return data.response;
                
            } catch (error) {
                console.error('[RealAISystem] ❌ Local model generation failed:', error);
                throw error;
            }
        }
    }
    
    // Omega Agent Class
    class OmegaAgent {
        constructor(id, name, aiSystem) {
            this.id = id;
            this.name = name;
            this.aiSystem = aiSystem;
            this.tasks = [];
            this.status = 'idle';
            this.lastActive = null;
        }
        
        async runTask(taskType, input, options = {}) {
            this.status = 'working';
            this.lastActive = Date.now();
            
            console.log(`[RealAISystem] 🤖 Agent ${this.name} executing task: ${taskType}`);
            
            try {
                const prompt = this.createPrompt(taskType, input);
                const result = await this.aiSystem.executeWithAutoModel({ type: taskType }, prompt, options);
                
                const task = {
                    id: `task_${Date.now()}`,
                    type: taskType,
                    input: input.substring(0, 1000) + '...',
                    result: result,
                    timestamp: Date.now(),
                    agent: this.name
                };
                
                this.tasks.push(task);
                this.status = 'idle';
                
                return {
                    success: true,
                    task,
                    output: result.output
                };
                
            } catch (error) {
                this.status = 'error';
                console.error(`[RealAISystem] ❌ Agent ${this.name} task failed:`, error);
                return {
                    success: false,
                    error: error.message,
                    agent: this.name
                };
            }
        }
        
        createPrompt(type, input) {
            const prompts = {
                'code-generation': `Generate high-quality code for the following requirement:\n\n${input}\n\nProvide clean, well-documented, and efficient code with proper error handling.`,
                
                'bug-fixing': `Analyze and fix the following code. Identify bugs, security issues, and potential improvements:\n\n${input}\n\nProvide the corrected code with explanations of what was fixed.`,
                
                'refactoring': `Refactor the following code for better maintainability, performance, and readability:\n\n${input}\n\nProvide the refactored code with explanations of improvements made.`,
                
                'documentation': `Generate comprehensive documentation for the following code:\n\n${input}\n\nInclude function descriptions, parameters, return values, examples, and usage notes.`,
                
                'testing': `Generate comprehensive unit tests for the following code:\n\n${input}\n\nInclude edge cases, error conditions, and various scenarios.`,
                
                'security': `Perform a security analysis of the following code:\n\n${input}\n\nIdentify vulnerabilities, security risks, and provide recommendations for improvements.`,
                
                'optimization': `Optimize the following code for performance:\n\n${input}\n\nFocus on algorithmic improvements, memory usage, and execution speed.`,
                
                'review': `Perform a thorough code review of the following:\n\n${input}\n\nProvide feedback on code quality, best practices, and suggestions for improvement.`
            };
            
            return prompts[type] || `Perform ${type} on the following:\n\n${input}`;
        }
        
        getTasksCompleted() {
            return this.tasks.length;
        }
        
        getLastActive() {
            return this.lastActive;
        }
        
        getStatus() {
            return this.status;
        }
        
        getTaskHistory() {
            return this.tasks.slice(-10); // Last 10 tasks
        }
    }
    
    // Persistent Usage Tracker
    class OmegaUsage {
        constructor() {
            this.storageKey = 'omega_ai_usage';
            this.initialize();
        }
        
        initialize() {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.data = JSON.parse(stored);
            } else {
                this.data = {
                    daily: { requests: 0, tokens: 0, models: {} },
                    monthly: { requests: 0, tokens: 0, models: {} },
                    total: { requests: 0, tokens: 0, models: {} },
                    lastReset: {
                        daily: Date.now(),
                        monthly: Date.now()
                    }
                };
                this.save();
            }
            
            // Reset counters if needed
            this.resetIfNeeded();
        }
        
        resetIfNeeded() {
            const now = new Date();
            const lastDailyReset = new Date(this.data.lastReset.daily);
            const lastMonthlyReset = new Date(this.data.lastReset.monthly);
            
            // Reset daily if new day
            if (now.getDate() !== lastDailyReset.getDate() || 
                now.getMonth() !== lastDailyReset.getMonth() || 
                now.getFullYear() !== lastDailyReset.getFullYear()) {
                this.data.daily = { requests: 0, tokens: 0, models: {} };
                this.data.lastReset.daily = Date.now();
                console.log('[RealAISystem] 📊 Daily usage reset');
            }
            
            // Reset monthly if new month
            if (now.getMonth() !== lastMonthlyReset.getMonth() || 
                now.getFullYear() !== lastMonthlyReset.getFullYear()) {
                this.data.monthly = { requests: 0, tokens: 0, models: {} };
                this.data.lastReset.monthly = Date.now();
                console.log('[RealAISystem] 📊 Monthly usage reset');
            }
        }
        
        track(modelName, inputTokens, outputTokens, duration) {
            const totalTokens = inputTokens + outputTokens;
            
            // Update daily
            this.data.daily.requests++;
            this.data.daily.tokens += totalTokens;
            this.data.daily.models[modelName] = (this.data.daily.models[modelName] || 0) + totalTokens;
            
            // Update monthly
            this.data.monthly.requests++;
            this.data.monthly.tokens += totalTokens;
            this.data.monthly.models[modelName] = (this.data.monthly.models[modelName] || 0) + totalTokens;
            
            // Update total
            this.data.total.requests++;
            this.data.total.tokens += totalTokens;
            this.data.total.models[modelName] = (this.data.total.models[modelName] || 0) + totalTokens;
            
            this.save();
            
            console.log(`[RealAISystem] 📊 Usage tracked: ${modelName} - ${totalTokens} tokens, ${duration}ms`);
        }
        
        save() {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
        }
        
        getStats() {
            return {
                daily: { ...this.data.daily },
                monthly: { ...this.data.monthly },
                total: { ...this.data.total },
                lastReset: { ...this.data.lastReset }
            };
        }
        
        getModelUsage(modelName) {
            return {
                daily: this.data.daily.models[modelName] || 0,
                monthly: this.data.monthly.models[modelName] || 0,
                total: this.data.total.models[modelName] || 0
            };
        }
    }
    
    // API Key Management
    class APIKeyManager {
        constructor() {
            this.keys = new Map();
            this.loadStoredKeys();
        }
        
        loadStoredKeys() {
            const stored = localStorage.getItem('omega_api_keys');
            if (stored) {
                this.keys = new Map(JSON.parse(stored));
                console.log('[RealAISystem] 🔑 Loaded stored API keys');
            }
        }
        
        saveKeys() {
            localStorage.setItem('omega_api_keys', JSON.stringify(Array.from(this.keys.entries())));
        }
        
        setKey(provider, key) {
            this.keys.set(provider, key);
            this.saveKeys();
            
            // Update adapters
            if (window.omegaAI) {
                window.omegaAI.adapters.get(provider.toLowerCase().replace(' ', '-'))?.initialize();
            }
            
            console.log(`[RealAISystem] 🔑 API key set for ${provider}`);
        }
        
        getKey(provider) {
            return this.keys.get(provider);
        }
        
        hasKey(provider) {
            return this.keys.has(provider);
        }
        
        removeKey(provider) {
            this.keys.delete(provider);
            this.saveKeys();
            console.log(`[RealAISystem] 🔑 API key removed for ${provider}`);
        }
        
        listProviders() {
            return Array.from(this.keys.keys());
        }
    }
    
    // Real-time Collaboration System
    class RealTimeCollaboration {
        constructor() {
            this.socket = null;
            this.connected = false;
            this.sessions = new Map();
            this.participants = new Map();
            this.connect();
        }
        
        connect() {
            try {
                // Try to connect to WebSocket server
                this.socket = new WebSocket('ws://localhost:3001');
                
                this.socket.onopen = () => {
                    this.connected = true;
                    console.log('[RealAISystem] 🔌 Real-time collaboration connected');
                };
                
                this.socket.onmessage = (event) => {
                    const message = JSON.parse(event.data);
                    this.handleMessage(message);
                };
                
                this.socket.onclose = () => {
                    this.connected = false;
                    console.log('[RealAISystem] 🔌 Real-time collaboration disconnected');
                    
                    // Attempt to reconnect
                    setTimeout(() => this.connect(), 5000);
                };
                
                this.socket.onerror = (error) => {
                    console.warn('[RealAISystem] ⚠️ Collaboration WebSocket error:', error);
                };
                
            } catch (error) {
                console.warn('[RealAISystem] ⚠️ Collaboration not available:', error.message);
            }
        }
        
        handleMessage(message) {
            switch (message.type) {
                case 'participant_joined':
                    this.participants.set(message.participant.id, message.participant);
                    this.notifyParticipants('participant_joined', message.participant);
                    break;
                    
                case 'participant_left':
                    this.participants.delete(message.participantId);
                    this.notifyParticipants('participant_left', message.participantId);
                    break;
                    
                case 'file_changed':
                    this.notifyParticipants('file_changed', message.file);
                    break;
                    
                case 'cursor_update':
                    this.notifyParticipants('cursor_update', message);
                    break;
                    
                case 'chat_message':
                    this.notifyParticipants('chat_message', message.message);
                    break;
                    
                default:
                    console.log('[RealAISystem] 📨 Unknown collaboration message:', message.type);
            }
        }
        
        sendMessage(type, data) {
            if (this.connected && this.socket) {
                this.socket.send(JSON.stringify({ type, data }));
            }
        }
        
        notifyParticipants(event, data) {
            // Dispatch custom events for the IDE to handle
            window.dispatchEvent(new CustomEvent(`collaboration:${event}`, { detail: data }));
        }
        
        joinSession(sessionId, participantInfo) {
            this.sendMessage('join_session', { sessionId, participantInfo });
        }
        
        leaveSession(sessionId, participantId) {
            this.sendMessage('leave_session', { sessionId, participantId });
        }
        
        shareFile(sessionId, filePath, content) {
            this.sendMessage('share_file', { sessionId, filePath, content });
        }
        
        makeChange(sessionId, participantId, filePath, change) {
            this.sendMessage('make_change', { sessionId, participantId, filePath, change });
        }
        
        updateCursor(sessionId, participantId, cursor) {
            this.sendMessage('update_cursor', { sessionId, participantId, cursor });
        }
        
        sendChatMessage(sessionId, participantId, message) {
            this.sendMessage('chat_message', { sessionId, participantId, message });
        }
    }
    
    // Custom Model Training System
    class CustomModelTrainer {
        constructor() {
            this.trainingJobs = new Map();
            this.models = new Map();
        }
        
        async startTraining(modelName, dataset, options = {}) {
            const jobId = `training_${Date.now()}`;
            
            const trainingJob = {
                id: jobId,
                modelName,
                dataset,
                options,
                status: 'starting',
                progress: 0,
                started: Date.now(),
                logs: []
            };
            
            this.trainingJobs.set(jobId, trainingJob);
            
            console.log(`[RealAISystem] 🎨 Starting custom model training: ${modelName}`);
            
            // Start training process
            this.executeTraining(trainingJob);
            
            return { success: true, jobId, trainingJob };
        }
        
        async executeTraining(trainingJob) {
            trainingJob.status = 'training';
            
            try {
                // Send training request to local training server
                const response = await fetch('http://localhost:8001/train', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        modelName: trainingJob.modelName,
                        dataset: trainingJob.dataset,
                        options: trainingJob.options
                    })
                });
                
                if (!response.ok) {
                    throw new Error(`Training server error: ${response.status}`);
                }
                
                // Stream training progress
                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    
                    const chunk = decoder.decode(value);
                    const lines = chunk.split('\n');
                    
                    for (const line of lines) {
                        if (line.trim()) {
                            try {
                                const data = JSON.parse(line);
                                trainingJob.progress = data.progress || trainingJob.progress;
                                trainingJob.logs.push(data.log || '');
                                
                                if (data.status) {
                                    trainingJob.status = data.status;
                                }
                                
                                if (data.completed) {
                                    this.finalizeTraining(trainingJob, data.modelPath);
                                    return;
                                }
                            } catch (e) {
                                trainingJob.logs.push(line);
                            }
                        }
                    }
                }
                
            } catch (error) {
                trainingJob.status = 'failed';
                trainingJob.error = error.message;
                console.error('[RealAISystem] ❌ Custom model training failed:', error);
            }
        }
        
        finalizeTraining(trainingJob, modelPath) {
            trainingJob.status = 'completed';
            trainingJob.completed = Date.now();
            trainingJob.modelPath = modelPath;
            
            // Register the new model
            this.models.set(trainingJob.modelName, {
                name: trainingJob.modelName,
                path: modelPath,
                trained: Date.now(),
                jobId: trainingJob.id
            });
            
            console.log(`[RealAISystem] ✅ Custom model training completed: ${trainingJob.modelName}`);
        }
        
        getTrainingStatus(jobId) {
            return this.trainingJobs.get(jobId);
        }
        
        listTrainingJobs() {
            return Array.from(this.trainingJobs.values());
        }
        
        listCustomModels() {
            return Array.from(this.models.values());
        }
    }
    
    // Initialize the real AI system
    window.omegaAI = new OmegaAIFeatures();
    window.apiKeyManager = new APIKeyManager();
    window.collaboration = new RealTimeCollaboration();
    window.customModelTrainer = new CustomModelTrainer();
    
    // Convenience functions
    window.generateWithAI = (prompt, options = {}) => window.omegaAI.executeWithAutoModel({ type: 'general' }, prompt, options);
    window.runAgent = (agentId, taskType, input, options = {}) => window.omegaAI.runAgent(agentId, taskType, input, options);
    window.getAIUsage = () => window.omegaAI.getUsageStats();
    window.getModelStatus = () => window.omegaAI.getModelStatus();
    window.getAgentStatus = () => window.omegaAI.getAgentStatus();
    
    // API Key management functions
    window.setAPIKey = (provider, key) => window.apiKeyManager.setKey(provider, key);
    window.getAPIKey = (provider) => window.apiKeyManager.getKey(provider);
    window.hasAPIKey = (provider) => window.apiKeyManager.hasKey(provider);
    window.removeAPIKey = (provider) => window.apiKeyManager.removeKey(provider);
    
    console.log('[RealAISystem] 🎉 REAL multi-model AI subsystem ready!');
    console.log('[RealAISystem] 📝 Available functions:');
    console.log('  - generateWithAI(prompt, options) - Generate with auto-selected model');
    console.log('  - runAgent(agentId, taskType, input, options) - Run specific agent');
    console.log('  - getAIUsage() - Get usage statistics');
    console.log('  - getModelStatus() - Get model availability status');
    console.log('  - getAgentStatus() - Get agent status');
    console.log('  - setAPIKey(provider, key) - Set API key for provider');
    console.log('  - getAPIKey(provider) - Get API key for provider');
    console.log('  - hasAPIKey(provider) - Check if API key exists');
    console.log('  - removeAPIKey(provider) - Remove API key');
    console.log('[RealAISystem] 🚀 All systems operational - REAL AI capabilities active!');
    
})();
