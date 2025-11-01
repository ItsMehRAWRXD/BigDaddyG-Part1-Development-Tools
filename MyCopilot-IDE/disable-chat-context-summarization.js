/**
 * DISABLE CHAT CONTEXT SUMMARIZATION
 * Removes all chat context summarization features from MyCopilot-IDE
 * 
 * This script disables:
 * - Chat history tracking
 * - Context window management
 * - Conversation summarization
 * - Auto-save of chat sessions
 * - Context usage tracking
 * - Chat persistence features
 */

class ChatContextDisabler {
    constructor() {
        this.disabledFeatures = [];
        this.originalFunctions = new Map();
        this.init();
    }

    init() {
        console.log('[ChatContextDisabler] Disabling all chat context summarization features...');
        
        // Disable AI Chat History
        this.disableAIChatHistory();
        
        // Disable AI Context Tracker
        this.disableAIContextTracker();
        
        // Disable conversation persistence
        this.disableConversationPersistence();
        
        // Disable auto-save features
        this.disableAutoSave();
        
        // Clear existing chat data
        this.clearExistingChatData();
        
        // Disable context window management
        this.disableContextWindowManagement();
        
        console.log('[ChatContextDisabler] Chat context summarization disabled successfully');
        console.log('[ChatContextDisabler] Disabled features:', this.disabledFeatures);
    }

    disableAIChatHistory() {
        try {
            // Disable the global AI chat history instance
            if (window.aiChatHistory) {
                // Store original functions for potential restoration
                this.originalFunctions.set('aiChatHistory.saveHistory', window.aiChatHistory.saveHistory);
                this.originalFunctions.set('aiChatHistory.addMessage', window.aiChatHistory.addMessage);
                this.originalFunctions.set('aiChatHistory.createSession', window.aiChatHistory.createSession);
                
                // Replace with no-op functions
                window.aiChatHistory.saveHistory = () => {
                    console.log('[ChatContextDisabler] Chat history saving disabled');
                    return false;
                };
                
                window.aiChatHistory.addMessage = () => {
                    console.log('[ChatContextDisabler] Chat message tracking disabled');
                    return null;
                };
                
                window.aiChatHistory.createSession = () => {
                    console.log('[ChatContextDisabler] Chat session creation disabled');
                    return null;
                };
                
                // Disable auto-save
                window.aiChatHistory.setupAutoSave = () => {
                    console.log('[ChatContextDisabler] Auto-save disabled');
                };
                
                this.disabledFeatures.push('AI Chat History');
            }
        } catch (error) {
            console.error('[ChatContextDisabler] Error disabling AI Chat History:', error);
        }
    }

    disableAIContextTracker() {
        try {
            // Disable the global AI context tracker instance
            if (window.aiContextTracker) {
                // Store original functions
                this.originalFunctions.set('aiContextTracker.addMessage', window.aiContextTracker.addMessage);
                this.originalFunctions.set('aiContextTracker.calculateTokens', window.aiContextTracker.calculateTokens);
                this.originalFunctions.set('aiContextTracker.updateDisplay', window.aiContextTracker.updateDisplay);
                
                // Replace with no-op functions
                window.aiContextTracker.addMessage = () => {
                    console.log('[ChatContextDisabler] Context tracking disabled');
                };
                
                window.aiContextTracker.calculateTokens = () => {
                    console.log('[ChatContextDisabler] Token calculation disabled');
                };
                
                window.aiContextTracker.updateDisplay = () => {
                    console.log('[ChatContextDisabler] Context display updates disabled');
                };
                
                // Clear the conversation history
                window.aiContextTracker.conversationHistory = [];
                window.aiContextTracker.currentTokens = 0;
                
                this.disabledFeatures.push('AI Context Tracker');
            }
        } catch (error) {
            console.error('[ChatContextDisabler] Error disabling AI Context Tracker:', error);
        }
    }

    disableConversationPersistence() {
        try {
            // Disable localStorage chat persistence
            const originalSetItem = localStorage.setItem;
            const originalGetItem = localStorage.getItem;
            
            this.originalFunctions.set('localStorage.setItem', originalSetItem);
            this.originalFunctions.set('localStorage.getItem', originalGetItem);
            
            // Override localStorage methods to block chat-related data
            localStorage.setItem = (key, value) => {
                if (this.isChatRelatedKey(key)) {
                    console.log('[ChatContextDisabler] Blocked chat data storage:', key);
                    return;
                }
                return originalSetItem.call(localStorage, key, value);
            };
            
            localStorage.getItem = (key) => {
                if (this.isChatRelatedKey(key)) {
                    console.log('[ChatContextDisabler] Blocked chat data retrieval:', key);
                    return null;
                }
                return originalGetItem.call(localStorage, key);
            };
            
            this.disabledFeatures.push('Conversation Persistence');
        } catch (error) {
            console.error('[ChatContextDisabler] Error disabling conversation persistence:', error);
        }
    }

    disableAutoSave() {
        try {
            // Remove auto-save intervals and event listeners
            const intervals = [];
            const originalSetInterval = window.setInterval;
            const originalAddEventListener = window.addEventListener;
            
            this.originalFunctions.set('setInterval', originalSetInterval);
            this.originalFunctions.set('addEventListener', originalAddEventListener);
            
            // Track intervals to clean up chat-related ones
            window.setInterval = (callback, delay) => {
                const intervalId = originalSetInterval(callback, delay);
                
                // Check if this might be a chat auto-save interval
                if (delay === 30000 || delay === 60000) { // Common auto-save intervals
                    intervals.push(intervalId);
                }
                
                return intervalId;
            };
            
            // Block beforeunload events that might save chat data
            window.addEventListener = (event, handler) => {
                if (event === 'beforeunload' && this.isChatRelatedHandler(handler)) {
                    console.log('[ChatContextDisabler] Blocked chat auto-save on unload');
                    return;
                }
                return originalAddEventListener.call(window, event, handler);
            };
            
            this.disabledFeatures.push('Auto-save Features');
        } catch (error) {
            console.error('[ChatContextDisabler] Error disabling auto-save:', error);
        }
    }

    clearExistingChatData() {
        try {
            // Clear all chat-related localStorage data
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (this.isChatRelatedKey(key)) {
                    keysToRemove.push(key);
                }
            }
            
            keysToRemove.forEach(key => {
                localStorage.removeItem(key);
                console.log('[ChatContextDisabler] Removed chat data:', key);
            });
            
            // Clear sessionStorage as well
            const sessionKeysToRemove = [];
            for (let i = 0; i < sessionStorage.length; i++) {
                const key = sessionStorage.key(i);
                if (this.isChatRelatedKey(key)) {
                    sessionKeysToRemove.push(key);
                }
            }
            
            sessionKeysToRemove.forEach(key => {
                sessionStorage.removeItem(key);
                console.log('[ChatContextDisabler] Removed session chat data:', key);
            });
            
            this.disabledFeatures.push('Existing Chat Data Cleared');
        } catch (error) {
            console.error('[ChatContextDisabler] Error clearing existing chat data:', error);
        }
    }

    disableContextWindowManagement() {
        try {
            // Disable any context window management UI elements
            const contextElements = [
                'aiContextUsage',
                'aiContextFill', 
                'aiContextText',
                'ai-history-panel',
                'history-section',
                'history-item'
            ];
            
            contextElements.forEach(id => {
                const element = document.getElementById(id);
                if (element) {
                    element.style.display = 'none';
                    console.log('[ChatContextDisabler] Hidden context element:', id);
                }
            });
            
            // Hide context-related CSS classes
            const contextClasses = [
                '.ai-context-usage',
                '.ai-history-panel',
                '.history-section',
                '.history-item',
                '.context-tracker'
            ];
            
            contextClasses.forEach(className => {
                const elements = document.querySelectorAll(className);
                elements.forEach(element => {
                    element.style.display = 'none';
                });
            });
            
            this.disabledFeatures.push('Context Window Management UI');
        } catch (error) {
            console.error('[ChatContextDisabler] Error disabling context window management:', error);
        }
    }

    isChatRelatedKey(key) {
        if (!key) return false;
        
        const chatKeywords = [
            'chat',
            'conversation',
            'history',
            'context',
            'session',
            'message',
            'ai-chat',
            'mycopilot-ai',
            'conversation-history',
            'chat-history',
            'ai-session',
            'chat-session'
        ];
        
        const lowerKey = key.toLowerCase();
        return chatKeywords.some(keyword => lowerKey.includes(keyword));
    }

    isChatRelatedHandler(handler) {
        if (!handler || typeof handler !== 'function') return false;
        
        const handlerString = handler.toString();
        const chatKeywords = [
            'saveHistory',
            'saveChat',
            'persistChat',
            'storeChat',
            'chatHistory',
            'conversationHistory'
        ];
        
        return chatKeywords.some(keyword => handlerString.includes(keyword));
    }

    // Method to restore original functionality if needed
    restore() {
        console.log('[ChatContextDisabler] Restoring original chat context functionality...');
        
        this.originalFunctions.forEach((originalFunc, key) => {
            const [object, method] = key.split('.');
            if (object === 'localStorage' || object === 'setInterval' || object === 'addEventListener') {
                window[object][method] = originalFunc;
            } else if (window[object]) {
                window[object][method] = originalFunc;
            }
        });
        
        this.originalFunctions.clear();
        this.disabledFeatures = [];
        
        console.log('[ChatContextDisabler] Chat context functionality restored');
    }

    // Get status of disabled features
    getStatus() {
        return {
            disabledFeatures: this.disabledFeatures,
            isDisabled: this.disabledFeatures.length > 0,
            canRestore: this.originalFunctions.size > 0
        };
    }
}

// Auto-initialize when script loads
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.chatContextDisabler = new ChatContextDisabler();
        });
    } else {
        window.chatContextDisabler = new ChatContextDisabler();
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChatContextDisabler;
}
