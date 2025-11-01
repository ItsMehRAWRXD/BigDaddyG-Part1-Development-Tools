/**
 * AI Chat History Manager
 * Handles persistence, search, and management of AI chat sessions
 */

class AIChatHistory {
    constructor() {
        this.storageKey = 'mycopilot-ai-chat-history';
        this.sessions = [];
        this.currentSessionId = null;
        this.maxSessions = 0; // DISABLED: Maximum number of sessions to keep
        this.maxMessagesPerSession = 0; // DISABLED: Maximum messages per session
        this.disabled = true; // Chat history disabled
        
        console.log('[AIChatHistory] Chat history functionality DISABLED');
        // this.init(); // Disabled initialization
    }

    init() {
        console.log('[AIChatHistory] Initializing...');
        this.loadHistory();
        this.setupAutoSave();
    }

    loadHistory() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.sessions = JSON.parse(stored);
                console.log(`[AIChatHistory] Loaded ${this.sessions.length} sessions`);
            }
        } catch (error) {
            console.error('[AIChatHistory] Error loading history:', error);
            this.sessions = [];
        }
    }

    saveHistory() {
        // DISABLED: Chat history saving is disabled
        console.log('[AIChatHistory] Chat history saving DISABLED');
        return false;
    }

    createSession(title = 'New Chat', metadata = {}) {
        const session = {
            id: this.generateId(),
            title: title || `Chat ${this.sessions.length + 1}`,
            timestamp: Date.now(),
            lastModified: Date.now(),
            messages: [],
            metadata: {
                model: metadata.model || 'unknown',
                provider: metadata.provider || 'unknown',
                ...metadata
            },
            tags: [],
            pinned: false
        };

        this.sessions.push(session);
        this.currentSessionId = session.id;
        this.saveHistory();

        console.log(`[AIChatHistory] Created session: ${session.id}`);
        return session;
    }

    addMessage(sessionId, message) {
        const session = this.getSession(sessionId);
        if (!session) {
            console.warn(`[AIChatHistory] Session ${sessionId} not found`);
            return false;
        }

        const messageObj = {
            id: this.generateId(),
            timestamp: Date.now(),
            role: message.role || 'user', // 'user', 'assistant', 'system'
            content: message.content || '',
            metadata: message.metadata || {}
        };

        session.messages.push(messageObj);
        session.lastModified = Date.now();

        // Trim messages if exceeding limit
        if (session.messages.length > this.maxMessagesPerSession) {
            session.messages = session.messages.slice(-this.maxMessagesPerSession);
        }

        this.saveHistory();
        return messageObj;
    }

    getSession(sessionId) {
        return this.sessions.find(s => s.id === sessionId);
    }

    getAllSessions() {
        // Return sorted by last modified (newest first)
        return [...this.sessions].sort((a, b) => b.lastModified - a.lastModified);
    }

    deleteSession(sessionId) {
        const index = this.sessions.findIndex(s => s.id === sessionId);
        if (index !== -1) {
            this.sessions.splice(index, 1);
            this.saveHistory();
            console.log(`[AIChatHistory] Deleted session: ${sessionId}`);
            return true;
        }
        return false;
    }

    updateSession(sessionId, updates) {
        const session = this.getSession(sessionId);
        if (session) {
            Object.assign(session, updates);
            session.lastModified = Date.now();
            this.saveHistory();
            return true;
        }
        return false;
    }

    renameSession(sessionId, newTitle) {
        return this.updateSession(sessionId, { title: newTitle });
    }

    togglePin(sessionId) {
        const session = this.getSession(sessionId);
        if (session) {
            session.pinned = !session.pinned;
            this.saveHistory();
            return session.pinned;
        }
        return false;
    }

    addTag(sessionId, tag) {
        const session = this.getSession(sessionId);
        if (session && !session.tags.includes(tag)) {
            session.tags.push(tag);
            this.saveHistory();
            return true;
        }
        return false;
    }

    removeTag(sessionId, tag) {
        const session = this.getSession(sessionId);
        if (session) {
            session.tags = session.tags.filter(t => t !== tag);
            this.saveHistory();
            return true;
        }
        return false;
    }

    search(query) {
        const lowerQuery = query.toLowerCase();
        const results = [];

        this.sessions.forEach(session => {
            // Search in title
            if (session.title.toLowerCase().includes(lowerQuery)) {
                results.push({
                    type: 'title',
                    session,
                    highlight: session.title
                });
            }

            // Search in tags
            session.tags.forEach(tag => {
                if (tag.toLowerCase().includes(lowerQuery)) {
                    results.push({
                        type: 'tag',
                        session,
                        highlight: tag
                    });
                }
            });

            // Search in messages
            session.messages.forEach(message => {
                if (message.content.toLowerCase().includes(lowerQuery)) {
                    results.push({
                        type: 'message',
                        session,
                        message,
                        highlight: this.getHighlightSnippet(message.content, lowerQuery)
                    });
                }
            });
        });

        return results;
    }

    getHighlightSnippet(text, query, contextLength = 50) {
        const index = text.toLowerCase().indexOf(query.toLowerCase());
        if (index === -1) return text.substring(0, 100);

        const start = Math.max(0, index - contextLength);
        const end = Math.min(text.length, index + query.length + contextLength);
        
        let snippet = text.substring(start, end);
        if (start > 0) snippet = '...' + snippet;
        if (end < text.length) snippet = snippet + '...';
        
        return snippet;
    }

    exportSession(sessionId) {
        const session = this.getSession(sessionId);
        if (!session) return null;

        const exportData = {
            ...session,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        return JSON.stringify(exportData, null, 2);
    }

    importSession(jsonData) {
        try {
            const session = JSON.parse(jsonData);
            
            // Generate new ID to avoid conflicts
            session.id = this.generateId();
            session.timestamp = Date.now();
            session.lastModified = Date.now();
            
            this.sessions.push(session);
            this.saveHistory();
            
            console.log(`[AIChatHistory] Imported session: ${session.id}`);
            return session;
        } catch (error) {
            console.error('[AIChatHistory] Error importing session:', error);
            return null;
        }
    }

    exportAll() {
        const exportData = {
            sessions: this.sessions,
            exportDate: new Date().toISOString(),
            version: '1.0',
            count: this.sessions.length
        };

        return JSON.stringify(exportData, null, 2);
    }

    importAll(jsonData, merge = false) {
        try {
            const data = JSON.parse(jsonData);
            
            if (merge) {
                // Merge with existing sessions
                const existingIds = new Set(this.sessions.map(s => s.id));
                data.sessions.forEach(session => {
                    if (!existingIds.has(session.id)) {
                        this.sessions.push(session);
                    }
                });
            } else {
                // Replace all sessions
                this.sessions = data.sessions;
            }
            
            this.saveHistory();
            console.log(`[AIChatHistory] Imported ${data.sessions.length} sessions`);
            return true;
        } catch (error) {
            console.error('[AIChatHistory] Error importing all:', error);
            return false;
        }
    }

    clearHistory() {
        this.sessions = [];
        this.currentSessionId = null;
        this.saveHistory();
        console.log('[AIChatHistory] Cleared all history');
    }

    getStatistics() {
        const stats = {
            totalSessions: this.sessions.length,
            totalMessages: 0,
            pinnedSessions: 0,
            taggedSessions: 0,
            oldestSession: null,
            newestSession: null,
            totalSize: 0,
            averageMessagesPerSession: 0,
            modelUsage: {},
            providerUsage: {}
        };

        this.sessions.forEach(session => {
            stats.totalMessages += session.messages.length;
            if (session.pinned) stats.pinnedSessions++;
            if (session.tags.length > 0) stats.taggedSessions++;

            if (!stats.oldestSession || session.timestamp < stats.oldestSession.timestamp) {
                stats.oldestSession = session;
            }
            if (!stats.newestSession || session.timestamp > stats.newestSession.timestamp) {
                stats.newestSession = session;
            }

            // Model usage
            const model = session.metadata.model;
            stats.modelUsage[model] = (stats.modelUsage[model] || 0) + 1;

            // Provider usage
            const provider = session.metadata.provider;
            stats.providerUsage[provider] = (stats.providerUsage[provider] || 0) + 1;
        });

        if (stats.totalSessions > 0) {
            stats.averageMessagesPerSession = stats.totalMessages / stats.totalSessions;
        }

        // Calculate approximate size
        stats.totalSize = new Blob([JSON.stringify(this.sessions)]).size;
        stats.totalSizeFormatted = this.formatBytes(stats.totalSize);

        return stats;
    }

    formatBytes(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }

    generateId() {
        return `chat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    setupAutoSave() {
        // Save on window unload
        window.addEventListener('beforeunload', () => {
            this.saveHistory();
        });

        // Periodic save (every 30 seconds)
        setInterval(() => {
            if (this.sessions.length > 0) {
                this.saveHistory();
            }
        }, 30000);
    }

    // UI Helper Methods
    renderHistoryPanel() {
        const sessions = this.getAllSessions();
        let html = '<div class="ai-history-panel">';
        
        // Pinned sessions
        const pinnedSessions = sessions.filter(s => s.pinned);
        if (pinnedSessions.length > 0) {
            html += '<div class="history-section"><h3>📌 Pinned</h3>';
            pinnedSessions.forEach(session => {
                html += this.renderSessionItem(session);
            });
            html += '</div>';
        }

        // Recent sessions
        const recentSessions = sessions.filter(s => !s.pinned).slice(0, 20);
        if (recentSessions.length > 0) {
            html += '<div class="history-section"><h3>📝 Recent</h3>';
            recentSessions.forEach(session => {
                html += this.renderSessionItem(session);
            });
            html += '</div>';
        }

        html += '</div>';
        return html;
    }

    renderSessionItem(session) {
        const date = new Date(session.lastModified).toLocaleString();
        const messageCount = session.messages.length;
        const tags = session.tags.map(t => `<span class="tag">${t}</span>`).join('');
        
        return `
            <div class="history-item" data-session-id="${session.id}">
                <div class="history-item-header">
                    <span class="history-title">${session.title}</span>
                    ${session.pinned ? '<span class="pin-icon">📌</span>' : ''}
                </div>
                <div class="history-item-meta">
                    <span class="date">${date}</span>
                    <span class="message-count">${messageCount} messages</span>
                </div>
                ${tags ? `<div class="history-tags">${tags}</div>` : ''}
            </div>
        `;
    }
}

// Create global instance
window.aiChatHistory = new AIChatHistory();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIChatHistory;
}

