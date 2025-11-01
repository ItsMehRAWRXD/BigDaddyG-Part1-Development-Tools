/**
 * Browser-Based AI Authentication System
 * Login to ChatGPT, Kimi, Claude, Gemini, Cursor, etc. and extract credentials
 */

class BrowserAIAuth {
    constructor() {
        this.supportedProviders = {
            'chatgpt': {
                name: 'ChatGPT',
                icon: '🤖',
                loginUrl: 'https://chat.openai.com/auth/login',
                sessionUrl: 'https://chat.openai.com/api/auth/session',
                cookiePatterns: ['__Secure-next-auth.session-token'],
                detectLoggedIn: () => this.detectChatGPTLogin()
            },
            'kimi': {
                name: 'Kimi',
                icon: '🌙',
                loginUrl: 'https://kimi.moonshot.cn/',
                sessionUrl: 'https://kimi.moonshot.cn/api/auth/session',
                cookiePatterns: ['refresh_token', 'access_token'],
                detectLoggedIn: () => this.detectKimiLogin()
            },
            'claude': {
                name: 'Claude',
                icon: '🧠',
                loginUrl: 'https://claude.ai/login',
                sessionUrl: 'https://claude.ai/api/auth/session',
                cookiePatterns: ['sessionKey'],
                detectLoggedIn: () => this.detectClaudeLogin()
            },
            'gemini': {
                name: 'Gemini',
                icon: '✨',
                loginUrl: 'https://gemini.google.com/',
                sessionUrl: 'https://gemini.google.com/app',
                cookiePatterns: ['SID', 'HSID', 'SSID'],
                detectLoggedIn: () => this.detectGeminiLogin()
            },
            'cursor': {
                name: 'Cursor AI',
                icon: '🎯',
                loginUrl: 'https://cursor.com/sign-in',
                sessionUrl: 'https://cursor.com/api/auth/session',
                cookiePatterns: ['cursor-token'],
                detectLoggedIn: () => this.detectCursorLogin()
            },
            'perplexity': {
                name: 'Perplexity',
                icon: '🔍',
                loginUrl: 'https://www.perplexity.ai/signin',
                sessionUrl: 'https://www.perplexity.ai/api/auth/session',
                cookiePatterns: ['perplexity_session'],
                detectLoggedIn: () => this.detectPerplexityLogin()
            }
        };
        
        this.sessions = this.loadSessions();
        this.monitoringInterval = null;
        
        this.init();
    }

    init() {
        console.log('[BrowserAuth] Initializing AI authentication system...');
        this.createAuthPanel();
        this.setupEventListeners();
        this.startSessionMonitoring();
    }

    createAuthPanel() {
        const panel = document.createElement('div');
        panel.className = 'browser-auth-panel';
        panel.id = 'browserAuthPanel';
        
        panel.innerHTML = `
            <div class="auth-panel-header">
                <h3>🔐 AI Service Logins</h3>
                <button class="auth-panel-close" id="authPanelClose">×</button>
            </div>
            
            <div class="auth-panel-content">
                <p class="auth-instruction">
                    Click a service below to login. After logging in, we'll automatically detect your session and enable AI features!
                </p>
                
                <div class="auth-providers" id="authProviders">
                    ${this.renderProviders()}
                </div>
                
                <div class="auth-sessions" id="authSessions">
                    <h4>Active Sessions</h4>
                    <div class="session-list" id="sessionList">
                        ${this.renderSessions()}
                    </div>
                </div>
                
                <div class="auth-actions">
                    <button class="btn-secondary" id="checkAllSessions">
                        🔄 Check All Sessions
                    </button>
                    <button class="btn-secondary" id="clearAllSessions">
                        🗑️ Clear All Sessions
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(panel);
    }

    renderProviders() {
        return Object.entries(this.supportedProviders).map(([key, provider]) => {
            const isLoggedIn = this.sessions[key]?.active;
            const statusClass = isLoggedIn ? 'logged-in' : 'logged-out';
            const statusIcon = isLoggedIn ? '✅' : '🔓';
            
            return `
                <div class="auth-provider ${statusClass}" data-provider="${key}">
                    <div class="provider-icon">${provider.icon}</div>
                    <div class="provider-info">
                        <div class="provider-name">${provider.name}</div>
                        <div class="provider-status">
                            ${statusIcon} ${isLoggedIn ? 'Logged In' : 'Not Logged In'}
                        </div>
                    </div>
                    <button class="provider-login-btn" data-provider="${key}">
                        ${isLoggedIn ? 'Re-login' : 'Login'}
                    </button>
                </div>
            `;
        }).join('');
    }

    renderSessions() {
        const activeSessions = Object.entries(this.sessions).filter(([_, session]) => session.active);
        
        if (activeSessions.length === 0) {
            return '<div class="no-sessions">No active sessions. Login to a service above!</div>';
        }
        
        return activeSessions.map(([key, session]) => {
            const provider = this.supportedProviders[key];
            return `
                <div class="session-item">
                    <span class="session-icon">${provider.icon}</span>
                    <span class="session-name">${provider.name}</span>
                    <span class="session-status">Active</span>
                    <span class="session-time">${this.formatTime(session.loginTime)}</span>
                    <button class="session-revoke" data-provider="${key}">Revoke</button>
                </div>
            `;
        }).join('');
    }

    setupEventListeners() {
        // Close button
        document.getElementById('authPanelClose')?.addEventListener('click', () => {
            this.closeAuthPanel();
        });

        // Provider login buttons
        document.querySelectorAll('.provider-login-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const provider = e.target.dataset.provider;
                this.loginToProvider(provider);
            });
        });

        // Check all sessions
        document.getElementById('checkAllSessions')?.addEventListener('click', () => {
            this.checkAllSessions();
        });

        // Clear all sessions
        document.getElementById('clearAllSessions')?.addEventListener('click', () => {
            if (confirm('Clear all active sessions? You will need to re-login.')) {
                this.clearAllSessions();
            }
        });

        // Revoke buttons
        document.querySelectorAll('.session-revoke').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const provider = e.target.dataset.provider;
                this.revokeSession(provider);
            });
        });
    }

    loginToProvider(providerKey) {
        const provider = this.supportedProviders[providerKey];
        if (!provider) return;

        console.log(`[BrowserAuth] Opening login page for ${provider.name}...`);

        // Open in browser panel
        if (window.browserPanel) {
            window.browserPanel.navigate(provider.loginUrl);
            
            // Show browser if hidden
            const browserPanel = document.getElementById('browserPanel');
            if (browserPanel) {
                browserPanel.classList.add('show');
            }
        }

        // Show notification
        this.showNotification(`Login to ${provider.name} in the browser. We'll detect when you're logged in!`);

        // Start monitoring this specific provider
        this.startProviderMonitoring(providerKey);
    }

    startProviderMonitoring(providerKey) {
        // Monitor every 2 seconds for login
        const checkInterval = setInterval(async () => {
            const isLoggedIn = await this.checkProviderSession(providerKey);
            
            if (isLoggedIn) {
                clearInterval(checkInterval);
                this.showNotification(`✅ Successfully logged in to ${this.supportedProviders[providerKey].name}!`);
                this.updateAuthPanel();
            }
        }, 2000);

        // Stop checking after 5 minutes
        setTimeout(() => clearInterval(checkInterval), 300000);
    }

    async checkProviderSession(providerKey) {
        const provider = this.supportedProviders[providerKey];
        if (!provider) return false;

        try {
            // Try to detect login
            const isLoggedIn = await provider.detectLoggedIn();
            
            if (isLoggedIn) {
                // Extract cookies
                const cookies = await this.extractCookies(providerKey);
                
                if (cookies && cookies.length > 0) {
                    // Save session
                    this.sessions[providerKey] = {
                        active: true,
                        cookies: cookies,
                        loginTime: Date.now(),
                        provider: provider.name
                    };
                    
                    this.saveSessions();
                    
                    // Notify AI panel that new credentials are available
                    this.notifyAIPanel(providerKey, cookies);
                    
                    return true;
                }
            }
            
            return false;
        } catch (error) {
            console.error(`[BrowserAuth] Error checking ${providerKey} session:`, error);
            return false;
        }
    }

    async extractCookies(providerKey) {
        const provider = this.supportedProviders[providerKey];
        if (!provider) return [];

        try {
            // Get cookies from browser frame
            const frame = window.browserPanel?.getActiveFrame();
            if (!frame || !frame.contentWindow) {
                // Try electron API if available
                if (window.electronAPI) {
                    return await window.electronAPI.getCookies(provider.cookiePatterns);
                }
                return [];
            }

            // Try to read cookies from iframe (will fail for cross-origin, but worth trying)
            try {
                const cookies = frame.contentWindow.document.cookie;
                return this.parseCookies(cookies, provider.cookiePatterns);
            } catch (crossOriginError) {
                // Expected for cross-origin iframes
                console.log(`[BrowserAuth] Cross-origin cookie access blocked for ${providerKey}, using electron API`);
                
                if (window.electronAPI) {
                    return await window.electronAPI.getCookies(provider.cookiePatterns);
                }
                
                return [];
            }
        } catch (error) {
            console.error(`[BrowserAuth] Error extracting cookies for ${providerKey}:`, error);
            return [];
        }
    }

    parseCookies(cookieString, patterns) {
        const cookies = [];
        const cookiePairs = cookieString.split(';');
        
        cookiePairs.forEach(pair => {
            const [name, value] = pair.trim().split('=');
            
            // Check if cookie name matches any pattern
            if (patterns.some(pattern => name.includes(pattern))) {
                cookies.push({ name, value });
            }
        });
        
        return cookies;
    }

    // Detection methods for each provider
    async detectChatGPTLogin() {
        try {
            const frame = window.browserPanel?.getActiveFrame();
            if (!frame) return false;

            // Check if we can access ChatGPT session API
            const url = frame.src;
            if (!url.includes('chat.openai.com')) return false;

            // Try to fetch session
            const response = await fetch('https://chat.openai.com/api/auth/session', { credentials: 'include' });
            const data = await response.json();
            
            return data.user !== null && data.user !== undefined;
        } catch (error) {
            return false;
        }
    }

    async detectKimiLogin() {
        try {
            const frame = window.browserPanel?.getActiveFrame();
            if (!frame) return false;

            const url = frame.src;
            if (!url.includes('kimi.moonshot.cn')) return false;

            // Kimi shows user info when logged in
            // Try to detect user avatar or profile elements
            return false; // Will be enhanced with actual detection
        } catch (error) {
            return false;
        }
    }

    async detectClaudeLogin() {
        try {
            const frame = window.browserPanel?.getActiveFrame();
            if (!frame) return false;

            const url = frame.src;
            if (!url.includes('claude.ai')) return false;

            return false; // Will be enhanced
        } catch (error) {
            return false;
        }
    }

    async detectGeminiLogin() {
        try {
            const frame = window.browserPanel?.getActiveFrame();
            if (!frame) return false;

            const url = frame.src;
            if (!url.includes('gemini.google.com')) return false;

            return false; // Will be enhanced
        } catch (error) {
            return false;
        }
    }

    async detectCursorLogin() {
        try {
            const frame = window.browserPanel?.getActiveFrame();
            if (!frame) return false;

            const url = frame.src;
            if (!url.includes('cursor.com')) return false;

            return false; // Will be enhanced
        } catch (error) {
            return false;
        }
    }

    async detectPerplexityLogin() {
        try {
            const frame = window.browserPanel?.getActiveFrame();
            if (!frame) return false;

            const url = frame.src;
            if (!url.includes('perplexity.ai')) return false;

            return false; // Will be enhanced
        } catch (error) {
            return false;
        }
    }

    startSessionMonitoring() {
        // Check all sessions every 30 seconds to ensure they're still valid
        this.monitoringInterval = setInterval(() => {
            this.checkAllSessions();
        }, 30000);
    }

    stopSessionMonitoring() {
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }
    }

    async checkAllSessions() {
        console.log('[BrowserAuth] Checking all active sessions...');
        
        for (const [key, session] of Object.entries(this.sessions)) {
            if (session.active) {
                const isValid = await this.checkProviderSession(key);
                
                if (!isValid) {
                    // Session expired
                    console.log(`[BrowserAuth] Session expired for ${key}`);
                    this.sessions[key].active = false;
                    this.saveSessions();
                }
            }
        }
        
        this.updateAuthPanel();
    }

    clearAllSessions() {
        this.sessions = {};
        this.saveSessions();
        this.updateAuthPanel();
        this.showNotification('All sessions cleared');
    }

    revokeSession(providerKey) {
        if (this.sessions[providerKey]) {
            this.sessions[providerKey].active = false;
            this.saveSessions();
            this.updateAuthPanel();
            
            const provider = this.supportedProviders[providerKey];
            this.showNotification(`Session revoked for ${provider.name}`);
        }
    }

    notifyAIPanel(providerKey, cookies) {
        // Send credentials to AI panel
        const event = new CustomEvent('aiauth:login', {
            detail: {
                provider: providerKey,
                cookies: cookies,
                timestamp: Date.now()
            }
        });
        
        document.dispatchEvent(event);
        
        console.log(`[BrowserAuth] Notified AI panel of ${providerKey} login`);
    }

    saveSessions() {
        try {
            localStorage.setItem('browserAuthSessions', JSON.stringify(this.sessions));
        } catch (error) {
            console.error('[BrowserAuth] Failed to save sessions:', error);
        }
    }

    loadSessions() {
        try {
            const saved = localStorage.getItem('browserAuthSessions');
            return saved ? JSON.parse(saved) : {};
        } catch (error) {
            console.error('[BrowserAuth] Failed to load sessions:', error);
            return {};
        }
    }

    updateAuthPanel() {
        // Re-render providers
        const providersContainer = document.getElementById('authProviders');
        if (providersContainer) {
            providersContainer.innerHTML = this.renderProviders();
            
            // Re-attach event listeners
            providersContainer.querySelectorAll('.provider-login-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const provider = e.target.dataset.provider;
                    this.loginToProvider(provider);
                });
            });
        }

        // Re-render sessions
        const sessionsContainer = document.getElementById('sessionList');
        if (sessionsContainer) {
            sessionsContainer.innerHTML = this.renderSessions();
            
            // Re-attach event listeners
            sessionsContainer.querySelectorAll('.session-revoke').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const provider = e.target.dataset.provider;
                    this.revokeSession(provider);
                });
            });
        }
    }

    openAuthPanel() {
        document.getElementById('browserAuthPanel')?.classList.add('show');
    }

    closeAuthPanel() {
        document.getElementById('browserAuthPanel')?.classList.remove('show');
    }

    showNotification(message) {
        console.log('[BrowserAuth]', message);
        
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = 'auth-toast';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    formatTime(timestamp) {
        const now = Date.now();
        const diff = now - timestamp;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (days > 0) return `${days}d ago`;
        if (hours > 0) return `${hours}h ago`;
        if (minutes > 0) return `${minutes}m ago`;
        return 'Just now';
    }

    // Public API for AI panel to check if provider is available
    isProviderAvailable(providerKey) {
        return this.sessions[providerKey]?.active === true;
    }

    getProviderCookies(providerKey) {
        if (!this.isProviderAvailable(providerKey)) {
            return null;
        }
        
        return this.sessions[providerKey].cookies;
    }

    getAllAvailableProviders() {
        return Object.keys(this.sessions).filter(key => this.sessions[key]?.active);
    }
}

// Create global instance
window.browserAIAuth = new BrowserAIAuth();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BrowserAIAuth;
}

