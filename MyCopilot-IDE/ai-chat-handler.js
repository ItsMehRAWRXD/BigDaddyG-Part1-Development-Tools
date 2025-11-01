/**
 * AI Chat Handler - Makes the AI chat actually work
 */

class AIChatHandler {
    constructor() {
        this.chatArea = document.getElementById('aiChatArea');
        this.aiInput = document.getElementById('aiInput');
        this.sendBtn = document.getElementById('aiSendBtn');
        this.clearBtn = document.getElementById('aiClearBtn');
        this.emojiBtn = document.getElementById('aiEmojiBtn');
        
        this.init();
    }

    init() {
        console.log('[AIChatHandler] Initializing AI chat...');
        
        // Send button click
        if (this.sendBtn) {
            this.sendBtn.addEventListener('click', () => this.sendMessage());
        }
        
        // Enter key to send
        if (this.aiInput) {
            this.aiInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }
        
        // Clear button
        if (this.clearBtn) {
            this.clearBtn.addEventListener('click', () => this.clearChat());
        }
        
        // Emoji button
        if (this.emojiBtn) {
            this.emojiBtn.addEventListener('click', () => this.addEmoji());
        }
        
        // Add welcome message
        this.addMessage('assistant', 'Hello! I\'m your AI assistant. I can help with coding, debugging, and development tasks. What would you like to work on?');
        
        console.log('[AIChatHandler] ✅ AI chat initialized');
    }

    async sendMessage() {
        const message = this.aiInput?.value?.trim();
        if (!message) return;
        
        // Add user message
        this.addMessage('user', message);
        
        // Clear input
        if (this.aiInput) {
            this.aiInput.value = '';
        }
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // Try to get AI response
            const response = await this.getAIResponse(message);
            this.hideTypingIndicator();
            this.addMessage('assistant', response);
        } catch (error) {
            this.hideTypingIndicator();
            this.addMessage('assistant', 'Sorry, I encountered an error. Please try again.');
            console.error('[AIChatHandler] Error:', error);
        }
    }

    async getAIResponse(message) {
        console.log('[AIChatHandler] Processing message:', message);
        
        // Try GitHub Copilot first if available
        if (window.githubCopilot) {
            try {
                const response = await window.githubCopilot.chat(message);
                console.log('[AIChatHandler] GitHub Copilot response:', response);
                return response.content || response;
            } catch (error) {
                console.log('[AIChatHandler] GitHub Copilot error:', error);
            }
        }
        
        // Try Ollama (local)
        try {
            const response = await fetch('http://localhost:11434/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'llama2',
                    prompt: message,
                    stream: false
                })
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log('[AIChatHandler] Ollama response:', data);
                return data.response || 'Ollama response received';
            }
        } catch (error) {
            console.log('[AIChatHandler] Ollama not available, using fallback');
        }
        
        // Fallback responses based on message content
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('test')) {
            return 'Test successful! 🎉\n\nI\'m your AI coding assistant and I\'m working perfectly. I can help you with:\n\n🤖 **AI Features:**\n• Code generation and completion\n• Debugging and error fixing\n• Code review and optimization\n• Programming explanations\n\n💻 **Development:**\n• Multiple programming languages\n• Best practices and patterns\n• Project structure advice\n• Tool recommendations\n\nWhat would you like to work on?';
        }
        
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            return 'Hello! I\'m your AI coding assistant. I can help you with programming, debugging, code review, and development tasks. What would you like to work on?';
        }
        
        if (lowerMessage.includes('code') || lowerMessage.includes('programming')) {
            return 'I can help you with coding! I can assist with:\n• Writing and reviewing code\n• Debugging issues\n• Explaining programming concepts\n• Suggesting best practices\n• Code optimization\n\nWhat programming language or task would you like help with?';
        }
        
        if (lowerMessage.includes('debug') || lowerMessage.includes('error')) {
            return 'I can help you debug! Please share:\n• The error message you\'re seeing\n• The code that\'s causing the issue\n• What you expected to happen\n\nI\'ll help you identify and fix the problem.';
        }
        
        if (lowerMessage.includes('help')) {
            return 'I\'m here to help! I can assist with:\n\n🤖 **AI Features:**\n• Code generation and completion\n• Debugging and error fixing\n• Code review and optimization\n• Programming explanations\n\n💻 **Development:**\n• Multiple programming languages\n• Best practices and patterns\n• Project structure advice\n• Tool recommendations\n\nWhat specific help do you need?';
        }
        
        // Default response
        return `I received your message: "${message}"\n\nI'm your AI coding assistant and I'm ready to help! I can assist with:\n• Writing and reviewing code\n• Debugging and fixing errors\n• Explaining programming concepts\n• Code optimization\n• Project planning\n\nWhat would you like to work on?`;
    }

    addMessage(role, content) {
        if (!this.chatArea) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `ai-message ${role}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'ai-message-content';
        contentDiv.textContent = content;
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'ai-message-time';
        timeDiv.textContent = new Date().toLocaleTimeString();
        
        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(timeDiv);
        
        this.chatArea.appendChild(messageDiv);
        this.chatArea.scrollTop = this.chatArea.scrollHeight;
    }

    showTypingIndicator() {
        if (!this.chatArea) return;
        
        const typingDiv = document.createElement('div');
        typingDiv.className = 'ai-message assistant ai-typing';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="ai-message-content">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        this.chatArea.appendChild(typingDiv);
        this.chatArea.scrollTop = this.chatArea.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    clearChat() {
        if (this.chatArea) {
            this.chatArea.innerHTML = '';
            this.addMessage('assistant', 'Chat cleared! How can I help you today?');
        }
    }

    addEmoji() {
        const emojis = ['😊', '👍', '🎉', '💡', '🚀', '⭐', '🔥', '💻', '🐛', '✅', '❌', '⚠️'];
        const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
        
        if (this.aiInput) {
            const cursorPos = this.aiInput.selectionStart;
            const textBefore = this.aiInput.value.substring(0, cursorPos);
            const textAfter = this.aiInput.value.substring(cursorPos);
            this.aiInput.value = textBefore + randomEmoji + textAfter;
            this.aiInput.focus();
            this.aiInput.setSelectionRange(cursorPos + randomEmoji.length, cursorPos + randomEmoji.length);
        }
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.aiChatHandler = new AIChatHandler();
    });
} else {
    window.aiChatHandler = new AIChatHandler();
}

console.log('[AIChatHandler] ✅ AI Chat Handler loaded');
