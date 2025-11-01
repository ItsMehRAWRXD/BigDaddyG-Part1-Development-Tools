/**
 * Output Panel
 * Shows logs from various services (Git, Debugger, Compiler, Terminal Backend, etc.)
 */

class OutputPanel {
    constructor() {
        this.channels = new Map();
        this.activeChannel = null;
        this.autoscroll = true;
        this.wordWrap = true;
        this.maxLines = 1000;
        
        this.init();
    }

    init() {
        console.log('[OutputPanel] Initializing...');
        this.createPanel();
        this.setupEventListeners();
        this.createDefaultChannels();
    }

    createPanel() {
        const panel = document.getElementById('outputPanel');
        if (!panel) {
            console.warn('[OutputPanel] Panel element not found');
            return;
        }

        panel.innerHTML = `
            <div class="output-panel">
                <div class="output-header">
                    <div class="output-title-bar">
                        <span class="output-title">OUTPUT</span>
                        <div class="output-channel-selector">
                            <label style="font-size: 11px; color: #858585; margin-right: 8px;">Show output from:</label>
                            <select id="outputChannelSelect" class="output-channel-select">
                                <!-- Channels populated dynamically -->
                            </select>
                        </div>
                    </div>
                    <div class="output-toolbar">
                        <button class="output-action-btn" id="clearOutputBtn" title="Clear Output">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M14 3l-1-1-5 5-5-5-1 1 5 5-5 5 1 1 5-5 5 5 1-1-5-5z"/>
                            </svg>
                        </button>
                        <button class="output-action-btn" id="toggleWordWrapBtn" title="Toggle Word Wrap">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M3 3h10v2H3V3zm0 4h10v2H3V7zm0 4h6v2H3v-2z"/>
                            </svg>
                        </button>
                        <button class="output-action-btn" id="toggleAutoscrollBtn" title="Toggle Autoscroll" class="active">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M8 3l4 4H9v6H7V7H4l4-4z"/>
                            </svg>
                        </button>
                        <button class="output-action-btn" id="exportOutputBtn" title="Export Output">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M14 2H2v12h12V2zM4 12V4h8v8H4z"/>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="output-content" id="outputContent">
                    <pre class="output-text" id="outputText"></pre>
                </div>
            </div>

            <style>
                .output-panel {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    background: #1e1e1e;
                }

                .output-header {
                    background: #252526;
                    border-bottom: 1px solid #3c3c3c;
                }

                .output-title-bar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 8px 12px;
                }

                .output-title {
                    font-size: 11px;
                    font-weight: 600;
                    color: #ccc;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .output-channel-selector {
                    display: flex;
                    align-items: center;
                }

                .output-channel-select {
                    padding: 4px 8px;
                    background: #3c3c3c;
                    border: 1px solid #555;
                    border-radius: 3px;
                    color: #ccc;
                    font-size: 12px;
                    outline: none;
                    cursor: pointer;
                }

                .output-channel-select:focus {
                    border-color: #007acc;
                }

                .output-toolbar {
                    display: flex;
                    gap: 4px;
                    padding: 4px 12px;
                    border-top: 1px solid #2d2d30;
                }

                .output-action-btn {
                    padding: 4px 8px;
                    background: none;
                    border: none;
                    color: #858585;
                    cursor: pointer;
                    border-radius: 3px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.2s;
                }

                .output-action-btn:hover {
                    background: #3c3c3c;
                    color: #ccc;
                }

                .output-action-btn.active {
                    color: #007acc;
                }

                .output-content {
                    flex: 1;
                    overflow: auto;
                    background: #1e1e1e;
                }

                .output-text {
                    padding: 12px;
                    margin: 0;
                    font-family: 'Consolas', 'Courier New', monospace;
                    font-size: 13px;
                    line-height: 1.6;
                    color: #d4d4d4;
                    white-space: pre-wrap;
                    word-break: break-all;
                }

                .output-text.no-wrap {
                    white-space: pre;
                    word-break: normal;
                }

                .output-log-entry {
                    margin-bottom: 2px;
                }

                .output-log-timestamp {
                    color: #858585;
                    margin-right: 8px;
                }

                .output-log-level {
                    font-weight: 600;
                    margin-right: 8px;
                }

                .output-log-level.info {
                    color: #75beff;
                }

                .output-log-level.warn {
                    color: #cca700;
                }

                .output-log-level.error {
                    color: #f48771;
                }

                .output-log-level.success {
                    color: #89d185;
                }

                .output-log-message {
                    color: #d4d4d4;
                }
            </style>
        `;
    }

    setupEventListeners() {
        // Channel selector
        const channelSelect = document.getElementById('outputChannelSelect');
        if (channelSelect) {
            channelSelect.addEventListener('change', (e) => {
                this.switchChannel(e.target.value);
            });
        }

        // Action buttons
        document.getElementById('clearOutputBtn')?.addEventListener('click', () => this.clearActiveChannel());
        document.getElementById('toggleWordWrapBtn')?.addEventListener('click', () => this.toggleWordWrap());
        document.getElementById('toggleAutoscrollBtn')?.addEventListener('click', () => this.toggleAutoscroll());
        document.getElementById('exportOutputBtn')?.addEventListener('click', () => this.exportOutput());
    }

    createDefaultChannels() {
        this.createChannel('git', 'Git');
        this.createChannel('debugger', 'Debugger');
        this.createChannel('compiler', 'Compiler');
        this.createChannel('terminal-backend', 'Terminal Backend');
        this.createChannel('search', 'Search');
        this.createChannel('browser', 'Browser');
        this.createChannel('ollama', 'Ollama');
        this.createChannel('chat-proxy', 'Chat Proxy');
        this.createChannel('extension', 'Extension Host');
        this.createChannel('general', 'General');

        // Activate first channel
        this.switchChannel('git');
    }

    createChannel(id, name) {
        if (this.channels.has(id)) {
            console.warn(`[OutputPanel] Channel ${id} already exists`);
            return;
        }

        const channel = {
            id,
            name,
            logs: [],
            element: null
        };

        this.channels.set(id, channel);
        this.updateChannelSelector();

        console.log(`[OutputPanel] Created channel: ${name}`);
    }

    updateChannelSelector() {
        const select = document.getElementById('outputChannelSelect');
        if (!select) return;

        select.innerHTML = '';
        this.channels.forEach((channel) => {
            const option = document.createElement('option');
            option.value = channel.id;
            option.textContent = channel.name;
            if (channel.id === this.activeChannel) {
                option.selected = true;
            }
            select.appendChild(option);
        });
    }

    switchChannel(channelId) {
        const channel = this.channels.get(channelId);
        if (!channel) {
            console.warn(`[OutputPanel] Channel ${channelId} not found`);
            return;
        }

        this.activeChannel = channelId;
        this.renderChannel(channel);

        console.log(`[OutputPanel] Switched to channel: ${channel.name}`);
    }

    renderChannel(channel) {
        const outputText = document.getElementById('outputText');
        if (!outputText) return;

        outputText.innerHTML = '';
        channel.logs.forEach(log => {
            outputText.innerHTML += this.formatLog(log) + '\n';
        });

        if (this.autoscroll) {
            this.scrollToBottom();
        }
    }

    formatLog(log) {
        const timestamp = log.timestamp ? `<span class="output-log-timestamp">[${this.formatTimestamp(log.timestamp)}]</span>` : '';
        const level = log.level ? `<span class="output-log-level ${log.level}">[${log.level.toUpperCase()}]</span>` : '';
        const message = `<span class="output-log-message">${this.escapeHtml(log.message)}</span>`;
        
        return `<div class="output-log-entry">${timestamp}${level}${message}</div>`;
    }

    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    }

    log(channelId, message, level = 'info') {
        const channel = this.channels.get(channelId);
        if (!channel) {
            console.warn(`[OutputPanel] Channel ${channelId} not found`);
            return;
        }

        const log = {
            timestamp: Date.now(),
            level,
            message
        };

        channel.logs.push(log);

        // Trim to max lines
        if (channel.logs.length > this.maxLines) {
            channel.logs.shift();
        }

        // Update display if this is the active channel
        if (this.activeChannel === channelId) {
            const outputText = document.getElementById('outputText');
            if (outputText) {
                outputText.innerHTML += this.formatLog(log) + '\n';
                
                if (this.autoscroll) {
                    this.scrollToBottom();
                }
            }
        }
    }

    info(channelId, message) {
        this.log(channelId, message, 'info');
    }

    warn(channelId, message) {
        this.log(channelId, message, 'warn');
    }

    error(channelId, message) {
        this.log(channelId, message, 'error');
    }

    success(channelId, message) {
        this.log(channelId, message, 'success');
    }

    clearActiveChannel() {
        if (!this.activeChannel) return;

        const channel = this.channels.get(this.activeChannel);
        if (channel) {
            channel.logs = [];
            this.renderChannel(channel);
            console.log(`[OutputPanel] Cleared channel: ${channel.name}`);
        }
    }

    clearAll() {
        this.channels.forEach(channel => {
            channel.logs = [];
        });
        if (this.activeChannel) {
            this.renderChannel(this.channels.get(this.activeChannel));
        }
        console.log('[OutputPanel] Cleared all channels');
    }

    toggleWordWrap() {
        this.wordWrap = !this.wordWrap;
        const outputText = document.getElementById('outputText');
        if (outputText) {
            if (this.wordWrap) {
                outputText.classList.remove('no-wrap');
            } else {
                outputText.classList.add('no-wrap');
            }
        }
        const btn = document.getElementById('toggleWordWrapBtn');
        if (btn) {
            btn.classList.toggle('active', this.wordWrap);
        }
        console.log(`[OutputPanel] Word wrap: ${this.wordWrap}`);
    }

    toggleAutoscroll() {
        this.autoscroll = !this.autoscroll;
        const btn = document.getElementById('toggleAutoscrollBtn');
        if (btn) {
            btn.classList.toggle('active', this.autoscroll);
        }
        console.log(`[OutputPanel] Autoscroll: ${this.autoscroll}`);
    }

    scrollToBottom() {
        const outputContent = document.getElementById('outputContent');
        if (outputContent) {
            outputContent.scrollTop = outputContent.scrollHeight;
        }
    }

    exportOutput() {
        if (!this.activeChannel) return;

        const channel = this.channels.get(this.activeChannel);
        if (!channel) return;

        const content = channel.logs.map(log => {
            const timestamp = new Date(log.timestamp).toISOString();
            return `[${timestamp}] [${log.level.toUpperCase()}] ${log.message}`;
        }).join('\n');

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `output-${channel.id}-${Date.now()}.log`;
        a.click();
        URL.revokeObjectURL(url);

        console.log(`[OutputPanel] Exported: ${channel.name}`);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    show() {
        const panel = document.getElementById('outputPanel');
        if (panel) {
            panel.style.display = 'block';
        }
    }

    hide() {
        const panel = document.getElementById('outputPanel');
        if (panel) {
            panel.style.display = 'none';
        }
    }

    toggle() {
        const panel = document.getElementById('outputPanel');
        if (panel) {
            if (panel.style.display === 'none') {
                this.show();
            } else {
                this.hide();
            }
        }
    }
}

// Create global instance
window.outputPanel = new OutputPanel();

// Monkey-patch console methods to also log to output panel
if (window.outputPanel) {
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;

    console.log = function(...args) {
        originalLog.apply(console, args);
        const message = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ');
        if (message.startsWith('[Git]')) {
            window.outputPanel.info('git', message.replace('[Git] ', ''));
        } else if (message.startsWith('[Debugger]')) {
            window.outputPanel.info('debugger', message.replace('[Debugger] ', ''));
        } else if (message.startsWith('[Compiler]')) {
            window.outputPanel.info('compiler', message.replace('[Compiler] ', ''));
        } else if (message.startsWith('[Search]')) {
            window.outputPanel.info('search', message.replace('[Search] ', ''));
        } else {
            window.outputPanel.info('general', message);
        }
    };

    console.warn = function(...args) {
        originalWarn.apply(console, args);
        const message = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ');
        window.outputPanel.warn('general', message);
    };

    console.error = function(...args) {
        originalError.apply(console, args);
        const message = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' ');
        window.outputPanel.error('general', message);
    };
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OutputPanel;
}

