/**
 * Logger - Simple logging utility
 */

class Logger {
    constructor() {
        this.logs = [];
        this.maxLogs = 1000;
        
        // Initialize outputPanel with safe fallback - FIXED
        this.outputPanel = this.outputPanel || {
            appendLine: (message) => {
                console.log('[OUTPUT]', message);
                // Try to find and update output panel if it exists
                const outputPanel = document.getElementById('output-panel') || 
                                  document.querySelector('.output-panel') ||
                                  document.querySelector('#output') ||
                                  document.getElementById('outputPanel');
                if (outputPanel) {
                    const line = document.createElement('div');
                    line.textContent = message;
                    outputPanel.appendChild(line);
                    outputPanel.scrollTop = outputPanel.scrollHeight;
                }
            },
            clear: () => {
                const outputPanel = document.getElementById('output-panel') || 
                                  document.querySelector('.output-panel') ||
                                  document.querySelector('#output') ||
                                  document.getElementById('outputPanel');
                if (outputPanel) {
                    outputPanel.innerHTML = '';
                }
            }
        };
    }

    log(level, message, ...args) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message,
            args
        };
        
        this.logs.push(logEntry);
        
        // Keep log size manageable
        if (this.logs.length > this.maxLogs) {
            this.logs.shift();
        }
        
        // Console output
        console[level] ? console[level](message, ...args) : console.log(message, ...args);
    }

    info(message, ...args) {
        this.log('info', message, ...args);
    }

    warn(message, ...args) {
        this.log('warn', message, ...args);
    }

    error(message, ...args) {
        this.log('error', message, ...args);
        // Safe output panel logging
        try {
            if (this.outputPanel && this.outputPanel.appendLine) {
                this.outputPanel.appendLine(`[ERROR] ${message}`);
            }
        } catch (e) {
            console.error('Logger outputPanel error:', e);
        }
    }

    debug(message, ...args) {
        this.log('debug', message, ...args);
    }

    getLogs() {
        return this.logs;
    }

    clear() {
        this.logs = [];
    }
}

window.logger = new Logger();
console.log('[Logger] Initialized');