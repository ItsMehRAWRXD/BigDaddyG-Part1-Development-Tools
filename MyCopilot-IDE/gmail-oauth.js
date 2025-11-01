/**
 * Gmail OAuth Integration for AI Assistant
 */

class GmailOAuth {
    constructor() {
        this.isAuthenticated = false;
        this.accessToken = null;
        this.userInfo = null;
        this.clientId = '1234567890-abcdefghijklmnopqrstuvwxyz.apps.googleusercontent.com'; // Replace with actual
        this.redirectUri = 'http://localhost:3000/oauth/callback';
        this.scope = 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/userinfo.profile';
    }

    async initialize() {
        console.log('[Gmail] Initializing OAuth...');
        
        // Check for existing token
        const savedToken = localStorage.getItem('gmail_access_token');
        if (savedToken) {
            this.accessToken = savedToken;
            await this.validateToken();
        }
        
        this.updateUI();
    }

    async login() {
        console.log('[Gmail] Starting OAuth flow...');
        
        try {
            // Create OAuth URL
            const authUrl = this.buildAuthUrl();
            
            // Open popup window for OAuth
            const popup = window.open(
                authUrl,
                'gmail-oauth',
                'width=500,height=600,scrollbars=yes,resizable=yes'
            );

            // Listen for OAuth callback
            const token = await this.waitForCallback(popup);
            
            if (token) {
                this.accessToken = token;
                localStorage.setItem('gmail_access_token', token);
                await this.fetchUserInfo();
                this.isAuthenticated = true;
                this.updateUI();
                console.log('[Gmail] Authentication successful');
                return true;
            }
        } catch (error) {
            console.error('[Gmail] Authentication failed:', error);
            this.showError('Gmail authentication failed: ' + error.message);
        }
        
        return false;
    }

    buildAuthUrl() {
        const params = new URLSearchParams({
            client_id: this.clientId,
            redirect_uri: this.redirectUri,
            response_type: 'token',
            scope: this.scope,
            access_type: 'online'
        });
        
        return `https://accounts.google.com/oauth/authorize?${params.toString()}`;
    }

    waitForCallback(popup) {
        return new Promise((resolve, reject) => {
            const checkClosed = setInterval(() => {
                if (popup.closed) {
                    clearInterval(checkClosed);
                    reject(new Error('OAuth popup was closed'));
                }
            }, 1000);

            // Listen for message from popup
            const messageHandler = (event) => {
                if (event.origin !== window.location.origin) return;
                
                if (event.data.type === 'GMAIL_OAUTH_SUCCESS') {
                    clearInterval(checkClosed);
                    window.removeEventListener('message', messageHandler);
                    popup.close();
                    resolve(event.data.token);
                } else if (event.data.type === 'GMAIL_OAUTH_ERROR') {
                    clearInterval(checkClosed);
                    window.removeEventListener('message', messageHandler);
                    popup.close();
                    reject(new Error(event.data.error));
                }
            };

            window.addEventListener('message', messageHandler);
        });
    }

    async validateToken() {
        if (!this.accessToken) return false;
        
        try {
            const response = await fetch(`https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${this.accessToken}`);
            if (response.ok) {
                await this.fetchUserInfo();
                this.isAuthenticated = true;
                return true;
            }
        } catch (error) {
            console.error('[Gmail] Token validation failed:', error);
        }
        
        this.logout();
        return false;
    }

    async fetchUserInfo() {
        if (!this.accessToken) return;
        
        try {
            const response = await fetch('https://www.googleapis.com/oauth2/v1/userinfo', {
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`
                }
            });
            
            if (response.ok) {
                this.userInfo = await response.json();
                console.log('[Gmail] User info fetched:', this.userInfo.email);
            }
        } catch (error) {
            console.error('[Gmail] Failed to fetch user info:', error);
        }
    }

    async getEmails(query = '', maxResults = 10) {
        if (!this.isAuthenticated) {
            throw new Error('Not authenticated with Gmail');
        }
        
        try {
            const response = await fetch(
                `https://www.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(query)}&maxResults=${maxResults}`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.accessToken}`
                    }
                }
            );
            
            if (response.ok) {
                const data = await response.json();
                return data.messages || [];
            }
        } catch (error) {
            console.error('[Gmail] Failed to fetch emails:', error);
        }
        
        return [];
    }

    async getEmailContent(messageId) {
        if (!this.isAuthenticated) {
            throw new Error('Not authenticated with Gmail');
        }
        
        try {
            const response = await fetch(
                `https://www.googleapis.com/gmail/v1/users/me/messages/${messageId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${this.accessToken}`
                    }
                }
            );
            
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.error('[Gmail] Failed to fetch email content:', error);
        }
        
        return null;
    }

    logout() {
        this.isAuthenticated = false;
        this.accessToken = null;
        this.userInfo = null;
        localStorage.removeItem('gmail_access_token');
        this.updateUI();
        console.log('[Gmail] Logged out');
    }

    updateUI() {
        const statusElement = document.getElementById('gmail-status');
        const loginButton = document.getElementById('gmail-login');
        
        if (statusElement) {
            if (this.isAuthenticated && this.userInfo) {
                statusElement.textContent = `Connected: ${this.userInfo.email}`;
                statusElement.className = 'connected';
            } else {
                statusElement.textContent = 'Not connected';
                statusElement.className = '';
            }
        }
        
        if (loginButton) {
            if (this.isAuthenticated) {
                loginButton.textContent = 'Logout';
                loginButton.onclick = () => this.logout();
            } else {
                loginButton.textContent = 'Login to Gmail';
                loginButton.onclick = () => this.login();
            }
        }
    }

    showError(message) {
        const aiOutput = document.getElementById('ai-output');
        if (aiOutput) {
            aiOutput.innerHTML += `<div style="color: #f48771; margin: 5px 0;">[Error] ${message}</div>`;
        }
    }
}

// Initialize Gmail OAuth
window.gmailOAuth = new GmailOAuth();

// Global function for login button
window.loginToGmail = () => {
    if (window.gmailOAuth.isAuthenticated) {
        window.gmailOAuth.logout();
    } else {
        window.gmailOAuth.login();
    }
};

console.log('[Gmail] OAuth system loaded');