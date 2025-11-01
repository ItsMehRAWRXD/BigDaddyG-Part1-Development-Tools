// Health Checker - Frontend process monitoring and auto-start
class HealthChecker {
    constructor() {
        this.backendUrl = 'http://localhost:3001';
        this.checkInterval = 3000;
        this.timeout = 2000;
        this.isChecking = false;
        this.status = 'unknown';
        this.callbacks = [];
        this.processManager = null;
    }

    onStatusChange(callback) {
        this.callbacks.push(callback);
    }

    async start() {
        if (this.isChecking) return;
        this.isChecking = true;
        
        console.log('🔍 Starting health monitoring...');
        await this.check();
        
        // Start periodic checks
        setInterval(() => this.check(), this.checkInterval);
        
        // Start keep-alive mechanism
        this.startKeepAlive();
    }

    startKeepAlive() {
        // Send keep-alive requests every 30 seconds to prevent connection drops
        setInterval(async () => {
            if (this.status === 'healthy') {
                try {
                    const response = await fetch(`${this.backendUrl}/health`, {
                        method: 'GET',
                        timeout: 5000
                    });
                    if (!response.ok) {
                        console.warn('🔗 Keep-alive failed, triggering health check');
                        this.check();
                    }
                } catch (error) {
                    console.warn('🔗 Keep-alive error, triggering health check:', error.message);
                    this.check();
                }
            }
        }, 30000); // Every 30 seconds
    }

    async check() {
        const isHealthy = await this.ping();
        const newStatus = isHealthy ? 'healthy' : 'unhealthy';
        
        if (newStatus !== this.status) {
            this.status = newStatus;
            console.log(`📊 Backend status: ${newStatus}`);
            
            if (newStatus === 'unhealthy') {
                await this.handleUnhealthy();
            }
            
            this.callbacks.forEach(cb => cb(newStatus));
        }
    }

    async ping() {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);
            
            const response = await fetch(`${this.backendUrl}/health`, {
                signal: controller.signal,
                cache: 'no-store'
            });
            
            clearTimeout(timeoutId);
            return response.ok;
        } catch (error) {
            return false;
        }
    }

    async handleUnhealthy() {
        console.log('🚨 Backend unhealthy - attempting restart...');
        
        // Show user notification
        this.showNotification('Backend disconnected - attempting reconnection...', 'warning');
        
        // Try multiple restart attempts with exponential backoff
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                console.log(`🔄 Restart attempt ${attempt}/3`);
                await this.startBackend();
                
                // Wait for backend to come up with exponential backoff
                const waitTime = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
                let healthChecks = 0;
                while (healthChecks < 10) {
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                    if (await this.ping()) {
                        console.log('✅ Backend reconnected successfully!');
                        this.showNotification('Backend reconnected successfully!', 'success');
                        return;
                    }
                    healthChecks++;
                }
                
                console.log(`❌ Attempt ${attempt} failed, trying again...`);
            } catch (error) {
                console.error(`Failed to start backend (attempt ${attempt}):`, error);
            }
        }
        
        this.showNotification('Failed to reconnect backend - please check manually', 'error');
    }

    async startBackend() {
        // Try different methods based on environment
        if (typeof require !== 'undefined') {
            // Node.js environment (Electron)
            return this.startBackendNode();
        } else if (window.showDirectoryPicker) {
            // Modern browser with File System Access API
            return this.startBackendBrowser();
        } else {
            // Fallback - show manual instructions
            this.showManualInstructions();
        }
    }

    async startBackendNode() {
        const ProcessManager = require('./processManager.js');
        this.processManager = new ProcessManager();
        await this.processManager.start();
    }

    async startBackendBrowser() {
        try {
            // Get project directory
            const dirHandle = await window.showDirectoryPicker();
            
            // Create startup script
            const startScript = `
const { spawn } = require('child_process');
const path = require('path');

console.log('Starting IDE backend...');
const child = spawn('node', ['processManager.js', 'start'], {
    cwd: '${dirHandle.name}',
    detached: true,
    stdio: 'ignore'
});

child.unref();
console.log('Backend started');
window.close();
`;

            // Execute in popup
            const popup = window.open('', 'backend-starter', 'width=400,height=200');
            popup.document.write(`
                <html>
                <head><title>Starting Backend...</title></head>
                <body>
                    <h3>Starting IDE Backend...</h3>
                    <p>Please wait...</p>
                    <script>${startScript}</script>
                </body>
                </html>
            `);
            
            setTimeout(() => popup.close(), 3000);
        } catch (error) {
            console.error('Browser start failed:', error);
            this.showManualInstructions();
        }
    }

    showManualInstructions() {
        const instructions = `
To start the IDE backend manually:

1. Open terminal in project directory
2. Run: node processManager.js start
3. Or run: npm start

The IDE will automatically reconnect when ready.
        `;
        
        this.showNotification(instructions, 'info', 10000);
    }

    showNotification(message, type = 'info', duration = 5000) {
        // Remove existing notifications
        document.querySelectorAll('.health-notification').forEach(n => n.remove());
        
        const notification = document.createElement('div');
        notification.className = `health-notification health-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 16px;
            border-radius: 6px;
            color: white;
            font-family: monospace;
            font-size: 14px;
            z-index: 10000;
            max-width: 400px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            ${this.getNotificationStyles(type)}
        `;
        
        notification.innerHTML = message.replace(/\n/g, '<br>');
        document.body.appendChild(notification);
        
        if (duration > 0) {
            setTimeout(() => notification.remove(), duration);
        }
        
        // Click to dismiss
        notification.onclick = () => notification.remove();
    }

    getNotificationStyles(type) {
        const styles = {
            success: 'background: #10b981; border-left: 4px solid #059669;',
            warning: 'background: #f59e0b; border-left: 4px solid #d97706;',
            error: 'background: #ef4444; border-left: 4px solid #dc2626;',
            info: 'background: #3b82f6; border-left: 4px solid #2563eb;'
        };
        return styles[type] || styles.info;
    }

    stop() {
        this.isChecking = false;
        if (this.processManager) {
            this.processManager.shutdown();
        }
    }

    getStatus() {
        return {
            status: this.status,
            isChecking: this.isChecking,
            backendUrl: this.backendUrl
        };
    }
}

// Auto-start if in browser
if (typeof window !== 'undefined') {
    window.healthChecker = new HealthChecker();
    
    // Start monitoring when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.healthChecker.start();
        });
    } else {
        window.healthChecker.start();
    }
}

// Export for Node.js
if (typeof module !== 'undefined') {
    module.exports = HealthChecker;
}