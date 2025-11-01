/**
 * Terminal Manager
 * Manages multiple terminal instances with split support
 */

class TerminalManager {
    constructor() {
        this.terminals = [];
        this.activeTerminalId = null;
        this.terminalCounter = 0;
        this.splitLayout = 'none'; // 'none', 'horizontal', 'vertical'
        
        this.init();
    }

    init() {
        console.log('[TerminalManager] Initializing...');
        
        // Get terminal panel
        this.terminalPanel = document.getElementById('terminalPanel');
        
        // Replace existing terminal content with container
        const existingHeader = this.terminalPanel.querySelector('.terminal-header');
        const existingOutput = this.terminalPanel.querySelector('.terminal-output');
        const existingInputArea = this.terminalPanel.querySelector('.terminal-input-area');
        
        // Create new container structure
        this.terminalPanel.innerHTML = '';
        
        // Create header with tabs
        const header = document.createElement('div');
        header.className = 'terminal-tabs-header';
        header.innerHTML = `
            <div class="terminal-tabs" id="terminalTabs"></div>
            <div class="terminal-actions">
                <button class="terminal-action-btn" id="newTerminalBtn" title="New Terminal">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                        <path d="M7 3v4H3v2h4v4h2V9h4V7H9V3H7z"/>
                    </svg>
                </button>
                <button class="terminal-action-btn" id="splitTerminalBtn" title="Split Terminal">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                        <rect x="1" y="1" width="5" height="12" stroke="currentColor" fill="none"/>
                        <rect x="8" y="1" width="5" height="12" stroke="currentColor" fill="none"/>
                    </svg>
                </button>
                <button class="terminal-action-btn" id="killAllTerminalsBtn" title="Kill All Terminals">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                        <path d="M14 1.4L12.6 0 7 5.6 1.4 0 0 1.4 5.6 7 0 12.6 1.4 14 7 8.4l5.6 5.6 1.4-1.4L8.4 7z"/>
                    </svg>
                </button>
                <button class="terminal-close" id="terminalPanelClose">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                        <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                    </svg>
                </button>
            </div>
        `;
        this.terminalPanel.appendChild(header);
        
        // Create terminals container
        const terminalsContainer = document.createElement('div');
        terminalsContainer.className = 'terminals-container';
        terminalsContainer.id = 'terminalsContainer';
        this.terminalPanel.appendChild(terminalsContainer);
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Create first terminal
        this.createTerminal();
    }

    setupEventListeners() {
        document.getElementById('newTerminalBtn')?.addEventListener('click', () => this.createTerminal());
        document.getElementById('splitTerminalBtn')?.addEventListener('click', () => this.showSplitModal());
        document.getElementById('killAllTerminalsBtn')?.addEventListener('click', () => this.killAllTerminals());
        document.getElementById('terminalPanelClose')?.addEventListener('click', () => {
            this.terminalPanel.classList.remove('show');
        });
    }

    createTerminal() {
        const id = `terminal-${this.terminalCounter++}`;
        
        const terminal = {
            id: id,
            output: [],
            history: [],
            historyIndex: -1,
            workingDirectory: 'D:\\'
        };
        
        this.terminals.push(terminal);
        this.activeTerminalId = id;
        
        // Render terminal UI
        this.renderTerminal(terminal);
        this.renderTabs();
        this.updateLayout();
        
        console.log(`[TerminalManager] Created terminal: ${id}`);
        
        return terminal;
    }

    renderTerminal(terminal) {
        const container = document.getElementById('terminalsContainer');
        
        const terminalElement = document.createElement('div');
        terminalElement.className = 'terminal-instance';
        terminalElement.id = terminal.id;
        terminalElement.dataset.terminalId = terminal.id;
        
        terminalElement.innerHTML = `
            <div class="terminal-output" id="${terminal.id}-output">
                <div style="color: #4ec9b0;">MyCopilot++ Terminal</div>
                <div style="color: #858585; font-size: 11px;">Type 'help' for available commands</div>
            </div>
            <div class="terminal-input-area">
                <span class="terminal-prompt">$</span>
                <input type="text" class="terminal-input" id="${terminal.id}-input" placeholder="Enter command..." data-terminal-id="${terminal.id}">
            </div>
        `;
        
        container.appendChild(terminalElement);
        
        // Set up terminal input handler
        const input = document.getElementById(`${terminal.id}-input`);
        input.addEventListener('keydown', (e) => this.handleTerminalInput(e, terminal));
        
        // Focus new terminal
        input.focus();
    }

    renderTabs() {
        const tabsContainer = document.getElementById('terminalTabs');
        
        tabsContainer.innerHTML = this.terminals.map(terminal => `
            <div class="terminal-tab ${terminal.id === this.activeTerminalId ? 'active' : ''}" 
                 data-terminal-id="${terminal.id}"
                 onclick="window.terminalManager.switchTerminal('${terminal.id}')">
                <span class="terminal-tab-icon">$</span>
                <span class="terminal-tab-title">${terminal.id}</span>
                <button class="terminal-tab-close" onclick="event.stopPropagation(); window.terminalManager.closeTerminal('${terminal.id}')">×</button>
            </div>
        `).join('');
    }

    switchTerminal(terminalId) {
        this.activeTerminalId = terminalId;
        
        // Update tab active state
        this.renderTabs();
        
        // Show/hide terminals
        document.querySelectorAll('.terminal-instance').forEach(el => {
            el.style.display = el.dataset.terminalId === terminalId ? 'flex' : 'none';
        });
        
        // Focus input
        document.getElementById(`${terminalId}-input`)?.focus();
    }

    closeTerminal(terminalId) {
        const index = this.terminals.findIndex(t => t.id === terminalId);
        if (index === -1) return;
        
        // Remove terminal
        this.terminals.splice(index, 1);
        
        // Remove UI
        document.getElementById(terminalId)?.remove();
        
        // Switch to another terminal if this was active
        if (this.activeTerminalId === terminalId) {
            if (this.terminals.length > 0) {
                this.switchTerminal(this.terminals[0].id);
            } else {
                this.terminalPanel.classList.remove('show');
            }
        }
        
        this.renderTabs();
        this.updateLayout();
        
        console.log(`[TerminalManager] Closed terminal: ${terminalId}`);
    }

    closeActive() {
        if (this.activeTerminalId) {
            this.closeTerminal(this.activeTerminalId);
        }
    }

    clearActive() {
        if (this.activeTerminalId) {
            const terminal = this.terminals.find(t => t.id === this.activeTerminalId);
            if (terminal) {
                terminal.output = [];
                document.getElementById(`${terminal.id}-output`).innerHTML = '<div style="color: #858585;">Terminal cleared</div>';
            }
        }
    }

    killAllTerminals() {
        if (!confirm('Kill all terminals?')) return;
        
        this.terminals = [];
        this.activeTerminalId = null;
        document.getElementById('terminalsContainer').innerHTML = '';
        this.renderTabs();
        this.terminalPanel.classList.remove('show');
        
        console.log('[TerminalManager] All terminals killed');
    }

    showSplitModal() {
        if (window.ide && window.ide.showSplitTerminalModal) {
            window.ide.showSplitTerminalModal();
        }
    }

    splitTerminal(direction) {
        console.log(`[TerminalManager] Splitting terminal: ${direction}`);
        
        this.splitLayout = direction;
        
        // Create new terminal
        this.createTerminal();
        
        // Update layout
        this.updateLayout();
    }

    updateLayout() {
        const container = document.getElementById('terminalsContainer');
        
        if (this.terminals.length <= 1) {
            // Single terminal - no split
            container.style.display = 'block';
            container.style.flexDirection = '';
            return;
        }
        
        // Apply split layout
        if (this.splitLayout === 'horizontal') {
            container.style.display = 'flex';
            container.style.flexDirection = 'row';
            
            document.querySelectorAll('.terminal-instance').forEach(el => {
                el.style.width = `${100 / this.terminals.length}%`;
                el.style.height = '100%';
                el.style.borderRight = '1px solid #3c3c3c';
            });
        } else if (this.splitLayout === 'vertical') {
            container.style.display = 'flex';
            container.style.flexDirection = 'column';
            
            document.querySelectorAll('.terminal-instance').forEach(el => {
                el.style.width = '100%';
                el.style.height = `${100 / this.terminals.length}%`;
                el.style.borderBottom = '1px solid #3c3c3c';
            });
        }
        
        // Show all terminals when split
        document.querySelectorAll('.terminal-instance').forEach(el => {
            el.style.display = 'flex';
        });
    }

    handleTerminalInput(e, terminal) {
        if (e.key !== 'Enter') return;
        
        const input = e.target;
        const command = input.value.trim();
        
        if (!command) return;
        
        // Add to history
        terminal.history.push(command);
        terminal.historyIndex = terminal.history.length;
        
        // Add command to output
        this.addOutput(terminal, `<span style="color: #4ec9b0;">$</span> ${command}`, 'command');
        
        // Execute command
        this.executeCommand(terminal, command);
        
        // Clear input
        input.value = '';
    }

    addOutput(terminal, text, type = 'output') {
        const output = document.getElementById(`${terminal.id}-output`);
        const line = document.createElement('div');
        
        if (type === 'error') {
            line.style.color = '#f48771';
        } else if (type === 'success') {
            line.style.color = '#4ec9b0';
        } else if (type === 'command') {
            line.style.color = '#d4d4d4';
        } else {
            line.style.color = '#858585';
        }
        
        line.innerHTML = text;
        output.appendChild(line);
        
        // Scroll to bottom
        output.scrollTop = output.scrollHeight;
        
        terminal.output.push({ text, type, timestamp: Date.now() });
    }

    async executeCommand(terminal, command) {
        const parts = command.split(' ');
        const cmd = parts[0].toLowerCase();
        const args = parts.slice(1);
        
        switch (cmd) {
            case 'help':
                this.addOutput(terminal, 'Available commands:', 'output');
                this.addOutput(terminal, '  help - Show this help message', 'output');
                this.addOutput(terminal, '  clear - Clear terminal', 'output');
                this.addOutput(terminal, '  echo [text] - Echo text', 'output');
                this.addOutput(terminal, '  pwd - Print working directory', 'output');
                this.addOutput(terminal, '  cd [dir] - Change directory', 'output');
                this.addOutput(terminal, '  ls - List directory contents', 'output');
                this.addOutput(terminal, '  node [file] - Run Node.js file', 'output');
                this.addOutput(terminal, '  python [file] - Run Python file', 'output');
                this.addOutput(terminal, '  git [command] - Run git command', 'output');
                break;
                
            case 'clear':
                this.clearActive();
                break;
                
            case 'echo':
                this.addOutput(terminal, args.join(' '), 'output');
                break;
                
            case 'pwd':
                this.addOutput(terminal, terminal.workingDirectory, 'output');
                break;
                
            case 'cd':
                if (args.length > 0) {
                    terminal.workingDirectory = args[0];
                    this.addOutput(terminal, `Changed directory to: ${terminal.workingDirectory}`, 'success');
                } else {
                    this.addOutput(terminal, terminal.workingDirectory, 'output');
                }
                break;
                
            case 'ls':
                this.addOutput(terminal, 'Listing directory...', 'output');
                // TODO: Integrate with file system
                break;
                
            default:
                // Try to execute via terminal backend if available
                if (window.electronAPI && window.electronAPI.executeCommand) {
                    try {
                        const result = await window.electronAPI.executeCommand(command, terminal.workingDirectory);
                        this.addOutput(terminal, result.stdout || result.stderr || 'Command executed', result.error ? 'error' : 'output');
                    } catch (error) {
                        this.addOutput(terminal, `Error: ${error.message}`, 'error');
                    }
                } else {
                    this.addOutput(terminal, `Command not found: ${cmd}`, 'error');
                    this.addOutput(terminal, `Type 'help' for available commands`, 'output');
                }
                break;
        }
    }
}

// Initialize global instance when script loads
if (typeof window !== 'undefined') {
    console.log('[TerminalManager] Script loaded');
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TerminalManager;
}

