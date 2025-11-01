/**
 * AI Pane Menu System
 * Handles three-dots menu in AI pane
 */

class AIPaneMenu {
    constructor() {
        this.menuBtn = null;
        this.menu = null;
        this.feedbackLog = [];
        this.currentRequestId = this.generateRequestId();
        this.init();
    }

    init() {
        this.menuBtn = document.getElementById('aiPaneMenuBtn');
        this.menu = document.getElementById('aiPaneMenu');

        if (!this.menuBtn || !this.menu) {
            console.error('[AIPaneMenu] Elements not found');
            return;
        }

        // Toggle menu
        this.menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMenu();
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.menu.contains(e.target) && e.target !== this.menuBtn) {
                this.closeMenu();
            }
        });

        // Handle menu items
        this.menu.querySelectorAll('.ai-menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const action = item.dataset.action;
                if (action && !item.classList.contains('disabled')) {
                    this.handleAction(action);
                    if (!item.classList.contains('ai-menu-checkbox')) {
                        this.closeMenu();
                    }
                }
            });
        });

        // Keyboard shortcuts
        this.setupKeyboardShortcuts();

        console.log('[AIPaneMenu] Initialized');
    }

    toggleMenu() {
        if (this.menu.style.display === 'none') {
            this.menu.style.display = 'block';
        } else {
            this.menu.style.display = 'none';
        }
    }

    closeMenu() {
        if (this.menu) {
            this.menu.style.display = 'none';
        }
    }

    handleAction(action) {
        console.log(`[AIPaneMenu] Action: ${action}`);

        switch (action) {
            case 'open-chat':
                this.openChatInPane();
                break;
            case 'close-chat':
                this.closeChat();
                break;
            case 'export-chat':
                this.exportChat();
                break;
            case 'copy-request-id':
                this.copyRequestId();
                break;
            case 'give-feedback':
                this.giveFeedback();
                break;
            case 'chat-settings':
                this.openChatSettings();
                break;
            case 'show-editors':
                this.showOpenedEditors();
                break;
            case 'close-all':
                this.closeAllEditors();
                break;
            case 'close-saved':
                this.closeSavedEditors();
                break;
            case 'maximize-group':
                this.maximizeGroup();
                break;
            case 'configure-editors':
                this.configureEditors();
                break;
        }
    }

    openChatInPane() {
        const aiPane = document.getElementById('aiPane');
        if (aiPane) {
            aiPane.classList.add('show');
            window.ide?.showNotification?.('AI Chat opened in pane');
        }
    }

    closeChat() {
        const aiPane = document.getElementById('aiPane');
        if (aiPane) {
            aiPane.classList.remove('show');
            window.ide?.showNotification?.('AI Chat closed');
        }
    }

    exportChat() {
        try {
            const chatArea = document.getElementById('aiChatArea');
            const messages = Array.from(chatArea.querySelectorAll('.ai-message')).map(msg => {
                return {
                    role: msg.classList.contains('user') ? 'user' : 'assistant',
                    content: msg.textContent
                };
            });

            const exportData = {
                timestamp: new Date().toISOString(),
                requestId: this.currentRequestId,
                provider: document.getElementById('aiProviderSelect')?.value,
                model: document.getElementById('aiModelSelect')?.value,
                messages,
                contextUsage: window.aiContextTracker?.getSummary?.()
            };

            const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ai-chat-${this.currentRequestId}.json`;
            a.click();
            URL.revokeObjectURL(url);

            window.ide?.showNotification?.('✅ Chat exported successfully');
        } catch (error) {
            console.error('[AIPaneMenu] Export failed:', error);
            window.ide?.showNotification?.('❌ Export failed', 'error');
        }
    }

    copyRequestId() {
        navigator.clipboard.writeText(this.currentRequestId).then(() => {
            window.ide?.showNotification?.(`✅ Request ID copied: ${this.currentRequestId}`);
        }).catch(err => {
            console.error('[AIPaneMenu] Failed to copy:', err);
        });
    }

    giveFeedback() {
        const feedback = prompt('📝 Share your feedback about this AI chat:\n(This will be saved locally for your reference)');
        if (feedback) {
            const feedbackEntry = {
                requestId: this.currentRequestId,
                timestamp: new Date().toISOString(),
                feedback,
                provider: document.getElementById('aiProviderSelect')?.value,
                model: document.getElementById('aiModelSelect')?.value
            };

            this.feedbackLog.push(feedbackEntry);
            
            // Save to localStorage
            const allFeedback = JSON.parse(localStorage.getItem('aiFeedbackLog') || '[]');
            allFeedback.push(feedbackEntry);
            localStorage.setItem('aiFeedbackLog', JSON.stringify(allFeedback));

            window.ide?.showNotification?.('✅ Feedback saved! Access via View → Show Feedback');

            // Also export to file
            this.exportFeedback(feedbackEntry);
        }
    }

    exportFeedback(feedbackEntry) {
        const content = `
=== AI Chat Feedback ===
Request ID: ${feedbackEntry.requestId}
Date: ${new Date(feedbackEntry.timestamp).toLocaleString()}
Provider: ${feedbackEntry.provider}
Model: ${feedbackEntry.model}

Feedback:
${feedbackEntry.feedback}

========================
`;

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `feedback-${feedbackEntry.requestId}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    openChatSettings() {
        // Open settings with AI chat tab selected
        if (window.ide?.openSettings) {
            window.ide.openSettings('ai-chat');
        } else {
            window.ide?.showNotification?.('Opening chat settings...');
            // Could integrate with existing settings system
        }
    }

    showOpenedEditors() {
        // Show list of all opened editors/tabs
        const tabs = document.querySelectorAll('.tab');
        const editorList = Array.from(tabs).map(tab => {
            const fileName = tab.querySelector('.tab-label')?.textContent || 'Untitled';
            const isDirty = tab.classList.contains('dirty') ? '●' : '';
            return `${isDirty} ${fileName}`;
        }).join('\n');

        if (editorList) {
            alert(`📂 Opened Editors:\n\n${editorList}`);
        } else {
            window.ide?.showNotification?.('No editors open');
        }
    }

    closeAllEditors() {
        if (window.ide?.tabManager?.closeAll) {
            window.ide.tabManager.closeAll();
            window.ide?.showNotification?.('All editors closed');
        }
    }

    closeSavedEditors() {
        // Close all saved (non-dirty) editors
        const tabs = document.querySelectorAll('.tab:not(.dirty)');
        tabs.forEach(tab => {
            const closeBtn = tab.querySelector('.tab-close');
            if (closeBtn) closeBtn.click();
        });
        window.ide?.showNotification?.(`Closed ${tabs.length} saved editors`);
    }

    maximizeGroup() {
        const editorArea = document.querySelector('.editor-area');
        if (editorArea) {
            editorArea.classList.toggle('maximized');
            const isMaximized = editorArea.classList.contains('maximized');
            window.ide?.showNotification?.(isMaximized ? 'Editor maximized' : 'Editor restored');
        }
    }

    configureEditors() {
        if (window.ide?.openSettings) {
            window.ide.openSettings('editor');
        } else {
            window.ide?.showNotification?.('Opening editor configuration...');
        }
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+W - Close chat
            if (e.ctrlKey && e.key === 'w' && document.getElementById('aiPane')?.classList.contains('show')) {
                e.preventDefault();
                this.closeChat();
            }

            // Ctrl+M W - Close all
            if (e.ctrlKey && e.key === 'm') {
                this.nextKeyIsM = true;
                setTimeout(() => this.nextKeyIsM = false, 1000);
            }
            if (this.nextKeyIsM && e.key === 'w') {
                e.preventDefault();
                this.closeAllEditors();
            }

            // Ctrl+M U - Close saved
            if (this.nextKeyIsM && e.key === 'u') {
                e.preventDefault();
                this.closeSavedEditors();
            }

            // Ctrl+M Ctrl+M - Maximize
            if (e.ctrlKey && e.key === 'm' && this.lastKeyWasCtrlM) {
                e.preventDefault();
                this.maximizeGroup();
            }
            this.lastKeyWasCtrlM = e.ctrlKey && e.key === 'm';
        });
    }

    generateRequestId() {
        return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    newRequest() {
        this.currentRequestId = this.generateRequestId();
        console.log(`[AIPaneMenu] New request: ${this.currentRequestId}`);
    }
}

// Initialize
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.aiPaneMenu = new AIPaneMenu();
        });
    } else {
        window.aiPaneMenu = new AIPaneMenu();
    }
}

