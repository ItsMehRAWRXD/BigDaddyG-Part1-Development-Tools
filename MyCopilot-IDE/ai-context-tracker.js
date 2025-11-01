/**
 * AI Context Usage Tracker
 * Tracks and displays context window usage percentage
 */

class AIContextTracker {
    constructor() {
        this.conversationHistory = [];
        this.maxTokens = 0; // DISABLED: Context tracking disabled
        this.currentTokens = 0;
        this.fillElement = null;
        this.textElement = null;
        this.containerElement = null;
        this.disabled = true; // Context tracking disabled
        
        console.log('[AIContextTracker] Context tracking functionality DISABLED');
        
        // Model context limits
        this.modelLimits = {
            // Ollama models
            'llama2:70b': 4096,
            'llama3.1:latest': 128000,
            'llama3.2:latest': 128000,
            'llama3.2:3b': 128000,
            'phi3:mini': 4096,
            'phi3:medium': 128000,
            'phi3:latest': 4096,
            'qwen2.5:latest': 32768,
            'qwen2.5:3b': 32768,
            'qwen2.5:7b': 32768,
            'qwen2.5-coder:latest': 32768,
            'qwen2.5-coder:1.5b': 32768,
            'qwen2.5-coder:7b': 32768,
            'mistral:latest': 8192,
            'mistral:7b': 8192,
            'gemma:latest': 8192,
            'gemma2:latest': 8192,
            'codellama:7b': 16384,
            'deepseek-coder:6.7b': 16384,
            'deepseek-r1:latest': 64000,
            'gpt-oss:latest': 32768,
            'llava:latest': 4096,
            'llava:7b': 4096,
            
            // Web-based models (estimates)
            'chatgpt': 128000,
            'claude': 200000,
            'gemini': 1000000,
            'kimi': 200000,
            'perplexity': 128000
        };
        
        this.init();
    }
    
    init() {
        this.fillElement = document.getElementById('aiContextFill');
        this.textElement = document.getElementById('aiContextText');
        this.containerElement = document.getElementById('aiContextUsage');
        
        // Listen for model changes
        const modelSelect = document.getElementById('aiModelSelect');
        const providerSelect = document.getElementById('aiProviderSelect');
        
        if (modelSelect) {
            modelSelect.addEventListener('change', () => this.updateModelLimit());
        }
        
        if (providerSelect) {
            providerSelect.addEventListener('change', () => this.updateModelLimit());
        }
        
        // Initial update
        this.updateModelLimit();
        
        console.log('[ContextTracker] Initialized');
    }
    
    updateModelLimit() {
        const provider = document.getElementById('aiProviderSelect')?.value || 'ollama';
        const model = document.getElementById('aiModelSelect')?.value || '';
        
        if (provider !== 'ollama') {
            this.maxTokens = this.modelLimits[provider] || 128000;
        } else {
            this.maxTokens = this.modelLimits[model] || 4096;
        }
        
        console.log(`[ContextTracker] Model: ${model || provider}, Max tokens: ${this.maxTokens}`);
        this.updateDisplay();
    }
    
    // Rough token estimation (1 token ≈ 4 characters)
    estimateTokens(text) {
        return Math.ceil(text.length / 4);
    }
    
    addMessage(role, content) {
        // DISABLED: Context tracking is disabled
        console.log('[AIContextTracker] Context tracking DISABLED - message not tracked');
        return;
    }
    
    calculateTokens() {
        this.currentTokens = 0;
        for (const msg of this.conversationHistory) {
            this.currentTokens += this.estimateTokens(msg.content);
            this.currentTokens += 4; // Role overhead
        }
    }
    
    clearHistory() {
        this.conversationHistory = [];
        this.currentTokens = 0;
        this.updateDisplay();
    }
    
    getUsagePercentage() {
        return Math.min(100, Math.round((this.currentTokens / this.maxTokens) * 100));
    }
    
    getUsageLevel() {
        const percentage = this.getUsagePercentage();
        if (percentage < 50) return 'low';
        if (percentage < 75) return 'medium';
        if (percentage < 90) return 'high';
        return 'critical';
    }
    
    updateDisplay() {
        const percentage = this.getUsagePercentage();
        const level = this.getUsageLevel();
        
        if (this.fillElement) {
            this.fillElement.style.width = `${percentage}%`;
            this.fillElement.setAttribute('data-level', level);
        }
        
        if (this.textElement) {
            this.textElement.textContent = `${percentage}%`;
            this.textElement.setAttribute('data-level', level);
        }
        
        if (this.containerElement) {
            const tooltip = `${this.currentTokens.toLocaleString()} / ${this.maxTokens.toLocaleString()} tokens`;
            this.containerElement.setAttribute('data-tooltip', tooltip);
            this.containerElement.title = tooltip;
        }
        
        // Warn if context is getting full
        if (percentage >= 90 && window.ide) {
            window.ide.showNotification?.('⚠️ Context nearly full! Consider clearing chat.', 'warning');
        }
    }
    
    // Get context summary
    getSummary() {
        return {
            currentTokens: this.currentTokens,
            maxTokens: this.maxTokens,
            percentage: this.getUsagePercentage(),
            level: this.getUsageLevel(),
            messageCount: this.conversationHistory.length,
            canContinue: this.currentTokens < this.maxTokens * 0.95
        };
    }
    
    // Export conversation for external analysis
    exportConversation() {
        return {
            messages: this.conversationHistory,
            tokenEstimate: this.currentTokens,
            model: document.getElementById('aiModelSelect')?.value,
            provider: document.getElementById('aiProviderSelect')?.value,
            timestamp: new Date().toISOString()
        };
    }
}

// Initialize
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.aiContextTracker = new AIContextTracker();
        });
    } else {
        window.aiContextTracker = new AIContextTracker();
    }
}

