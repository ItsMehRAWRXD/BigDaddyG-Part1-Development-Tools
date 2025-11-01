/**
 * AI Integration for MyCopilot IDE
 * Connects the AI Agent with the IDE interface
 */

class AIIntegration {
    constructor() {
        this.agent = null;
        this.chatContainer = null;
        this.inputField = null;
        this.isInitialized = false;
        
        this.init();
    }

    async init() {
        console.log('[AI Integration] Initializing...');
        
        // Load AI Agent
        if (typeof MyCopilotAIAgent !== 'undefined') {
            this.agent = new MyCopilotAIAgent();
        } else {
            console.error('[AI Integration] MyCopilotAIAgent not found');
            return;
        }

        // Setup UI
        this.setupUI();
        
        // Setup event listeners
        this.setupEventListeners();
        
        this.isInitialized = true;
        console.log('[AI Integration] ✅ Ready with 36 compilers');
        
        // Show welcome message
        this.addMessage('assistant', this.agent.handleGeneral('hello'));
    }

    setupUI() {
        // Find or create AI chat container
        this.chatContainer = document.getElementById('aiChatArea') || 
                           document.getElementById('ai-chat') ||
                           this.createChatContainer();
        
        // Find or create input field
        this.inputField = document.getElementById('aiInput') || 
                         document.getElementById('ai-input') ||
                         this.createInputField();
        
        // Add AI status indicator
        this.addStatusIndicator();
    }

    createChatContainer() {
        const container = document.createElement('div');
        container.id = 'aiChatArea';
        container.style.cssText = `
            height: 300px;
            overflow-y: auto;
            padding: 10px;
            background: rgba(0,0,0,0.1);
            border-radius: 8px;
            margin-bottom: 10px;
            font-family: 'Segoe UI', sans-serif;
        `;
        
        // Try to find a good place to insert it
        const aiPanel = document.getElementById('aiPane') || 
                       document.getElementById('compiler-panel') ||
                       document.body;
        
        aiPanel.appendChild(container);
        return container;
    }

    createInputField() {
        const input = document.createElement('input');
        input.id = 'aiInput';
        input.type = 'text';
        input.placeholder = 'Ask AI about compiling, generating code, or debugging...';
        input.style.cssText = `
            width: 100%;
            padding: 10px;
            border: 1px solid #555;
            border-radius: 6px;
            background: rgba(0,0,0,0.3);
            color: white;
            font-size: 14px;
        `;
        
        const aiPanel = document.getElementById('aiPane') || 
                       document.getElementById('compiler-panel') ||
                       document.body;
        
        aiPanel.appendChild(input);
        return input;
    }

    addStatusIndicator() {
        const status = document.createElement('div');
        status.id = 'aiStatus';
        status.style.cssText = `
            padding: 8px;
            background: linear-gradient(135deg, #4ade80, #22c55e);
            color: white;
            border-radius: 4px;
            font-size: 12px;
            margin-bottom: 10px;
            text-align: center;
        `;
        
        const stats = this.agent.getStats();
        status.textContent = `🤖 AI Ready • ${stats.totalCompilers} Compilers • ${stats.supportedExtensions} Extensions`;
        
        if (this.chatContainer && this.chatContainer.parentNode) {
            this.chatContainer.parentNode.insertBefore(status, this.chatContainer);
        }
    }

    setupEventListeners() {
        if (!this.inputField) return;

        // Enter key to send message
        this.inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Send button if exists
        const sendBtn = document.getElementById('aiSendBtn') || 
                       document.getElementById('ai-send-btn');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
        }

        // Listen for file changes to update context
        document.addEventListener('tab:tabActivated', (e) => {
            if (e.detail && this.agent) {
                this.updateContext(e.detail);
            }
        });

        // Listen for editor changes
        if (window.ide && window.ide.editorManager) {
            // Update context when editor content changes
            setInterval(() => {
                this.updateContextFromEditor();
            }, 2000);
        }
    }

    updateContext(tabInfo) {
        if (!this.agent) return;

        this.agent.activeContext = {
            language: tabInfo.language,
            fileName: tabInfo.name,
            filePath: tabInfo.path,
            hasSelection: false
        };

        console.log('[AI Integration] Context updated:', this.agent.activeContext);
    }

    updateContextFromEditor() {
        if (!window.ide || !window.ide.editorManager || !this.agent) return;

        try {
            const activeTab = window.ide.tabManager?.getActiveTab();
            const editorContent = window.ide.editorManager.getValue();
            
            if (activeTab) {
                this.agent.activeContext = {
                    language: activeTab.language,
                    fileName: activeTab.name,
                    filePath: activeTab.path,
                    fileContent: editorContent?.substring(0, 1000), // First 1000 chars
                    hasSelection: false
                };
            }
        } catch (error) {
            // Silently handle errors
        }
    }

    async sendMessage() {
        if (!this.agent || !this.inputField) return;

        const message = this.inputField.value.trim();
        if (!message) return;

        // Clear input
        this.inputField.value = '';

        // Add user message
        this.addMessage('user', message);

        // Show typing indicator
        const typingId = this.addMessage('assistant', '🤔 Thinking...');

        try {
            // Get AI response
            const response = await this.agent.processRequest(message);
            
            // Replace typing indicator with response
            this.updateMessage(typingId, response);
        } catch (error) {
            console.error('[AI Integration] Error:', error);
            this.updateMessage(typingId, `❌ Error: ${error.message}`);
        }
    }

    addMessage(role, content) {
        if (!this.chatContainer) return null;

        const messageId = 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        const messageEl = document.createElement('div');
        messageEl.id = messageId;
        messageEl.className = `ai-message ${role}`;
        
        const isUser = role === 'user';
        messageEl.style.cssText = `
            margin: 8px 0;
            padding: 12px;
            border-radius: 8px;
            background: ${isUser ? 'rgba(102,126,234,0.3)' : 'rgba(0,0,0,0.4)'};
            color: white;
            font-size: 13px;
            line-height: 1.5;
            ${isUser ? 'margin-left: 20%; text-align: right;' : 'margin-right: 20%;'}
            animation: slideIn 0.3s ease-out;
        `;

        // Format content
        const formattedContent = this.formatMessage(content);
        messageEl.innerHTML = `
            <div style="font-size: 11px; color: #aaa; margin-bottom: 4px;">
                ${isUser ? '👤 You' : '🤖 MyCopilot AI'}
            </div>
            <div>${formattedContent}</div>
        `;

        this.chatContainer.appendChild(messageEl);
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;

        return messageId;
    }

    updateMessage(messageId, newContent) {
        const messageEl = document.getElementById(messageId);
        if (messageEl) {
            const contentDiv = messageEl.querySelector('div:last-child');
            if (contentDiv) {
                contentDiv.innerHTML = this.formatMessage(newContent);
            }
        }
    }

    formatMessage(content) {
        // Basic formatting
        return content
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/`(.*?)`/g, '<code style="background: rgba(255,255,255,0.1); padding: 2px 4px; border-radius: 3px;">$1</code>')
            .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre style="background: rgba(0,0,0,0.6); padding: 10px; border-radius: 4px; overflow-x: auto; margin: 8px 0;"><code>$2</code></pre>');
    }

    // Public API methods
    async askAI(question) {
        if (!this.agent) return 'AI not initialized';
        return await this.agent.processRequest(question);
    }

    getCompilers() {
        return this.agent ? this.agent.compilers : {};
    }

    getStats() {
        return this.agent ? this.agent.getStats() : null;
    }

    isReady() {
        return this.isInitialized && this.agent;
    }
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.aiIntegration = new AIIntegration();
    });
} else {
    window.aiIntegration = new AIIntegration();
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);

console.log('[AI Integration] Module loaded');