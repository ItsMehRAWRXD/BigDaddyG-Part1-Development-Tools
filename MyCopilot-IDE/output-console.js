/**
 * Output Console - Build logs and compilation errors
 */

class OutputConsole {
    constructor() {
        this.panel = null;
        this.content = null;
        this.isVisible = false;
        this.logs = [];
        this.init();
    }

    init() {
        this.createPanel();
        this.bindEvents();
        console.log('[OutputConsole] Initialized');
    }

    createPanel() {
        // Check if panel already exists
        this.panel = document.getElementById('outputConsolePanel');
        if (!this.panel) {
            this.panel = document.createElement('div');
            this.panel.id = 'outputConsolePanel';
            this.panel.className = 'output-console-panel';
            this.panel.innerHTML = `
                <div class="output-console-header">
                    <div class="output-console-tabs">
                        <button class="output-tab active" data-tab="build">Build Output</button>
                        <button class="output-tab" data-tab="compiler">Compiler</button>
                        <button class="output-tab" data-tab="terminal">Terminal</button>
                    </div>
                    <div class="output-console-actions">
                        <button class="output-action-btn" id="clearOutputBtn" title="Clear Output">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M8 1C4.1 1 1 4.1 1 8s3.1 7 7 7 7-3.1 7-7-3.1-7-7-7zm3.5 10.1l-1.4 1.4L8 10.4l-2.1 2.1-1.4-1.4L6.6 8 4.5 5.9l1.4-1.4L8 6.6l2.1-2.1 1.4 1.4L9.4 8l2.1 2.1z"/>
                            </svg>
                        </button>
                        <button class="output-action-btn" id="scrollLockBtn" title="Scroll Lock">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M8 2v6l4-4-4-2zm0 12V8l-4 4 4 2z"/>
                            </svg>
                        </button>
                        <button class="output-action-btn" id="closeOutputBtn" title="Close">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M8 6.6L11.3 3.3l1.4 1.4L9.4 8l3.3 3.3-1.4 1.4L8 9.4l-3.3 3.3-1.4-1.4L6.6 8 3.3 4.7 4.7 3.3z"/>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="output-console-content" id="outputConsoleContent"></div>
            `;
            document.body.appendChild(this.panel);
        }
        
        this.content = document.getElementById('outputConsoleContent');
    }

    bindEvents() {
        // Clear button
        document.getElementById('clearOutputBtn')?.addEventListener('click', () => {
            this.clear();
        });

        // Close button
        document.getElementById('closeOutputBtn')?.addEventListener('click', () => {
            this.hide();
        });

        // Tab switching
        document.querySelectorAll('.output-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                document.querySelectorAll('.output-tab').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Scroll lock
        document.getElementById('scrollLockBtn')?.addEventListener('click', (e) => {
            e.target.classList.toggle('active');
        });
    }

    switchTab(tabName) {
        // Tab switching logic can be expanded
        console.log(`[OutputConsole] Switched to ${tabName} tab`);
    }

    show() {
        if (this.panel) {
            this.panel.style.display = 'flex';
            this.isVisible = true;
        }
    }

    hide() {
        if (this.panel) {
            this.panel.style.display = 'none';
            this.isVisible = false;
        }
    }

    toggle() {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }

    clear() {
        if (this.content) {
            this.content.innerHTML = '';
            this.logs = [];
        }
    }

    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = { timestamp, message, type };
        this.logs.push(logEntry);

        const logElement = document.createElement('div');
        logElement.className = `output-log output-log-${type}`;
        
        const typeIcon = {
            'info': 'ℹ️',
            'success': '✅',
            'error': '❌',
            'warning': '⚠️',
            'build': '🔨'
        }[type] || 'ℹ️';

        logElement.innerHTML = `
            <span class="output-timestamp">[${timestamp}]</span>
            <span class="output-icon">${typeIcon}</span>
            <span class="output-message">${this.escapeHtml(message)}</span>
        `;

        if (this.content) {
            this.content.appendChild(logElement);
            
            // Auto-scroll unless locked
            const scrollLock = document.getElementById('scrollLockBtn');
            if (!scrollLock?.classList.contains('active')) {
                this.content.scrollTop = this.content.scrollHeight;
            }
        }
    }

    logBuild(message) {
        this.log(message, 'build');
        this.show(); // Auto-show on build
    }

    logSuccess(message) {
        this.log(message, 'success');
    }

    logError(message) {
        this.log(message, 'error');
        this.show(); // Auto-show on error
    }

    logWarning(message) {
        this.log(message, 'warning');
    }

    logCompilation(stage, details) {
        const message = `[${stage}] ${details}`;
        this.logBuild(message);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Export logs
    exportLogs() {
        const logsText = this.logs.map(log => 
            `[${log.timestamp}] [${log.type.toUpperCase()}] ${log.message}`
        ).join('\n');
        
        const blob = new Blob([logsText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `build-log-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.outputConsole = new OutputConsole();
        });
    } else {
        window.outputConsole = new OutputConsole();
    }
}

