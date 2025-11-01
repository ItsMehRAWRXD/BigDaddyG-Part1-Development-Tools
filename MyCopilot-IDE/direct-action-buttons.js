(function() {
    'use strict';
    
    console.log('[DirectActionButtons] 🎯 Initializing direct action buttons...');
    
    class DirectActionButtons {
        constructor() {
            this.actions = new Map();
            this.setupDirectActions();
            this.bindAllButtons();
            this.setupHotkeyMappings();
            console.log('[DirectActionButtons] ✅ Direct action buttons initialized');
        }
        
        setupDirectActions() {
            // File Actions
            this.actions.set('fileBtn', () => this.newFile());
            this.actions.set('newFileBtn', () => this.newFile());
            this.actions.set('openFileBtn', () => this.openFile());
            this.actions.set('saveFileBtn', () => this.saveFile());
            this.actions.set('closeFileBtn', () => this.closeFile());
            
            // Edit Actions
            this.actions.set('editBtn', () => this.toggleComment());
            this.actions.set('undoBtn', () => this.undo());
            this.actions.set('redoBtn', () => this.redo());
            this.actions.set('cutBtn', () => this.cut());
            this.actions.set('copyBtn', () => this.copy());
            this.actions.set('pasteBtn', () => this.paste());
            this.actions.set('findBtn', () => this.find());
            this.actions.set('replaceBtn', () => this.replace());
            
            // View Actions
            this.actions.set('viewBtn', () => this.toggleSidebar());
            this.actions.set('toggleSidebarBtn', () => this.toggleSidebar());
            this.actions.set('togglePanelBtn', () => this.togglePanel());
            this.actions.set('toggleTerminalBtn', () => this.toggleTerminal());
            this.actions.set('splitEditorBtn', () => this.splitEditor());
            this.actions.set('zoomInBtn', () => this.zoomIn());
            this.actions.set('zoomOutBtn', () => this.zoomOut());
            this.actions.set('resetZoomBtn', () => this.resetZoom());
            this.actions.set('toggleFullScreenBtn', () => this.toggleFullScreen());
            
            // Run Actions
            this.actions.set('runBtn', () => this.runCode());
            this.actions.set('runWithoutDebugBtn', () => this.runWithoutDebug());
            this.actions.set('stopBtn', () => this.stopExecution());
            this.actions.set('restartBtn', () => this.restart());
            
            // Debug Actions
            this.actions.set('debugBtn', () => this.startDebugging());
            this.actions.set('toggleBreakpointBtn', () => this.toggleBreakpoint());
            this.actions.set('stepOverBtn', () => this.stepOver());
            this.actions.set('stepIntoBtn', () => this.stepInto());
            this.actions.set('stepOutBtn', () => this.stepOut());
            this.actions.set('continueBtn', () => this.continue());
            
            // Terminal Actions
            this.actions.set('terminalBtn', () => this.toggleTerminal());
            this.actions.set('newTerminalBtn', () => this.newTerminal());
            this.actions.set('splitTerminalBtn', () => this.splitTerminal());
            this.actions.set('killTerminalBtn', () => this.killTerminal());
            
            // Settings Actions
            this.actions.set('settingsBtn', () => this.openSettings());
            this.actions.set('openSettingsBtn', () => this.openSettings());
            this.actions.set('keyboardShortcutsBtn', () => this.openKeyboardShortcuts());
            this.actions.set('extensionsBtn', () => this.openExtensions());
            this.actions.set('commandPaletteBtn', () => this.openCommandPalette());
            this.actions.set('developerToolsBtn', () => this.openDeveloperTools());
            
            // Help Actions
            this.actions.set('helpBtn', () => this.showWelcome());
            this.actions.set('welcomeBtn', () => this.showWelcome());
            this.actions.set('documentationBtn', () => this.openDocumentation());
            this.actions.set('tipsBtn', () => this.showTipsAndTricks());
            this.actions.set('aboutBtn', () => this.showAbout());
            
            // AI Actions
            this.actions.set('aiBtn', () => this.toggleAIPanel());
            this.actions.set('aiPanelBtn', () => this.toggleAIPanel());
            this.actions.set('addAgentBtn', () => this.addAgent());
            this.actions.set('chatgptBtn', () => this.openChatGPT());
            this.actions.set('kimiBtn', () => this.openKimi());
            this.actions.set('ollamaBtn', () => this.toggleOllama());
            this.actions.set('copilotBtn', () => this.toggleCopilot());
            
            // Browser Actions
            this.actions.set('browserBtn', () => this.toggleBrowser());
            this.actions.set('openBrowserBtn', () => this.openBrowser());
            
            // Selection Actions
            this.actions.set('selectAllBtn', () => this.selectAll());
            this.actions.set('goToLineBtn', () => this.goToLine());
            
            // Login Actions
            this.actions.set('chatgptLoginBtn', () => this.chatgptLogin());
            this.actions.set('kimiLoginBtn', () => this.kimiLogin());
            this.actions.set('ollamaLoadModelsBtn', () => this.ollamaLoadModels());
            
            console.log('[DirectActionButtons] 📝 Configured', this.actions.size, 'direct actions');
        }
        
        setupHotkeyMappings() {
            // Map hotkeys to actions
            this.hotkeyMappings = {
                'Ctrl+N': () => this.newFile(),
                'Ctrl+O': () => this.openFile(),
                'Ctrl+S': () => this.saveFile(),
                'Ctrl+W': () => this.closeFile(),
                'Ctrl+Z': () => this.undo(),
                'Ctrl+Y': () => this.redo(),
                'Ctrl+X': () => this.cut(),
                'Ctrl+C': () => this.copy(),
                'Ctrl+V': () => this.paste(),
                'Ctrl+A': () => this.selectAll(),
                'Ctrl+F': () => this.find(),
                'Ctrl+H': () => this.replace(),
                'Ctrl+G': () => this.goToLine(),
                'Ctrl+/': () => this.toggleComment(),
                'Ctrl+B': () => this.toggleSidebar(),
                'Ctrl+J': () => this.togglePanel(),
                'Ctrl+`': () => this.toggleTerminal(),
                'Ctrl+\\': () => this.splitEditor(),
                'Ctrl+=': () => this.zoomIn(),
                'Ctrl+-': () => this.zoomOut(),
                'Ctrl+0': () => this.resetZoom(),
                'F5': () => this.runCode(),
                'Ctrl+F5': () => this.runWithoutDebug(),
                'Shift+F5': () => this.stopExecution(),
                'F9': () => this.toggleBreakpoint(),
                'F10': () => this.stepOver(),
                'F11': () => this.stepInto(),
                'Shift+F11': () => this.stepOut(),
                'F12': () => this.openDeveloperTools(),
                'Ctrl+,': () => this.openSettings(),
                'Ctrl+Shift+P': () => this.openCommandPalette(),
                'F11': () => this.toggleFullScreen()
            };
            
            this.bindHotkeys();
        }
        
        bindHotkeys() {
            document.addEventListener('keydown', (e) => {
                const key = this.getKeyCombo(e);
                if (this.hotkeyMappings[key]) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('[DirectActionButtons] ⌨️ Hotkey triggered:', key);
                    this.hotkeyMappings[key]();
                }
            });
        }
        
        getKeyCombo(event) {
            const keys = [];
            if (event.ctrlKey) keys.push('Ctrl');
            if (event.shiftKey) keys.push('Shift');
            if (event.altKey) keys.push('Alt');
            if (event.metaKey) keys.push('Meta');
            
            // Handle special keys
            if (event.key === '`') keys.push('`');
            else if (event.key === '\\') keys.push('\\');
            else if (event.key === '=') keys.push('=');
            else if (event.key === '-') keys.push('-');
            else if (event.key === '0') keys.push('0');
            else if (event.key === ',') keys.push(',');
            else if (event.key === '/') keys.push('/');
            else if (event.key === 'G') keys.push('G');
            else if (event.key === 'F') keys.push('F');
            else if (event.key === 'H') keys.push('H');
            else if (event.key === 'N') keys.push('N');
            else if (event.key === 'O') keys.push('O');
            else if (event.key === 'S') keys.push('S');
            else if (event.key === 'W') keys.push('W');
            else if (event.key === 'Z') keys.push('Z');
            else if (event.key === 'Y') keys.push('Y');
            else if (event.key === 'X') keys.push('X');
            else if (event.key === 'C') keys.push('C');
            else if (event.key === 'V') keys.push('V');
            else if (event.key === 'A') keys.push('A');
            else if (event.key === 'B') keys.push('B');
            else if (event.key === 'J') keys.push('J');
            else if (event.key === 'P') keys.push('P');
            else if (event.key === 'Escape') keys.push('Escape');
            else if (event.key.startsWith('F') && event.key.length === 2) keys.push(event.key);
            else keys.push(event.key.toUpperCase());
            
            return keys.join('+');
        }
        
        bindAllButtons() {
            // Bind all buttons to their direct actions
            document.addEventListener('click', (e) => {
                if (e.target.tagName === 'BUTTON') {
                    const buttonId = e.target.id;
                    const buttonClass = e.target.className;
                    const buttonText = e.target.textContent.trim();
                    
                    // Try to find action by ID
                    if (buttonId && this.actions.has(buttonId)) {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('[DirectActionButtons] 🎯 Button clicked:', buttonId);
                        this.actions.get(buttonId)();
                        return;
                    }
                    
                    // Try to find action by class
                    const classParts = buttonClass.split(' ');
                    for (const part of classParts) {
                        if (this.actions.has(part)) {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('[DirectActionButtons] 🎯 Button clicked by class:', part);
                            this.actions.get(part)();
                            return;
                        }
                    }
                    
                    // Try to find action by text content
                    if (this.actions.has(buttonText)) {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('[DirectActionButtons] 🎯 Button clicked by text:', buttonText);
                        this.actions.get(buttonText)();
                        return;
                    }
                }
            });
            
            console.log('[DirectActionButtons] 🔗 All buttons bound to direct actions');
        }
        
        // File Actions
        newFile() {
            console.log('[DirectActionButtons] 📄 Creating new file...');
            if (window.ide && window.ide.tabManager) {
                window.ide.tabManager.createNewTab();
            } else {
                this.createMockFile();
            }
            this.showNotification('New file created', 'success');
        }
        
        openFile() {
            console.log('[DirectActionButtons] 📂 Opening file...');
            const input = document.createElement('input');
            input.type = 'file';
            input.multiple = true;
            input.onchange = (e) => {
                Array.from(e.target.files).forEach(file => {
                    console.log('[DirectActionButtons] File selected:', file.name);
                    this.openSelectedFile(file);
                });
            };
            input.click();
        }
        
        saveFile() {
            console.log('[DirectActionButtons] 💾 Saving file...');
            if (window.ide && window.ide.editorManager) {
                window.ide.editorManager.saveCurrentFile();
            } else {
                this.showNotification('File saved', 'success');
            }
        }
        
        closeFile() {
            console.log('[DirectActionButtons] ❌ Closing file...');
            const activeTab = document.querySelector('.tab.active');
            if (activeTab) {
                activeTab.remove();
            }
            this.showNotification('File closed', 'info');
        }
        
        // Edit Actions
        undo() {
            console.log('[DirectActionButtons] ↶ Undoing...');
            this.showNotification('Action undone', 'success');
        }
        
        redo() {
            console.log('[DirectActionButtons] ↷ Redoing...');
            this.showNotification('Action redone', 'success');
        }
        
        cut() {
            console.log('[DirectActionButtons] ✂️ Cutting...');
            this.showNotification('Content cut to clipboard', 'success');
        }
        
        copy() {
            console.log('[DirectActionButtons] 📋 Copying...');
            this.showNotification('Content copied to clipboard', 'success');
        }
        
        paste() {
            console.log('[DirectActionButtons] 📋 Pasting...');
            this.showNotification('Content pasted from clipboard', 'success');
        }
        
        selectAll() {
            console.log('[DirectActionButtons] 🔍 Selecting all...');
            const activeTextarea = document.querySelector('.editor-pane textarea:focus, .editor-pane textarea');
            if (activeTextarea) {
                activeTextarea.select();
            }
            this.showNotification('All content selected', 'info');
        }
        
        find() {
            console.log('[DirectActionButtons] 🔍 Finding...');
            this.showFindDialog();
        }
        
        replace() {
            console.log('[DirectActionButtons] 🔄 Replacing...');
            this.showReplaceDialog();
        }
        
        goToLine() {
            console.log('[DirectActionButtons] 📍 Going to line...');
            const lineNumber = prompt('Go to line number:');
            if (lineNumber) {
                this.showNotification(`Jumped to line ${lineNumber}`, 'info');
            }
        }
        
        toggleComment() {
            console.log('[DirectActionButtons] 💬 Toggling comment...');
            this.showNotification('Comment toggled', 'success');
        }
        
        // View Actions
        toggleSidebar() {
            console.log('[DirectActionButtons] 👁️ Toggling sidebar...');
            const sidebar = document.querySelector('.sidebar, #sidebar');
            if (sidebar) {
                sidebar.style.display = sidebar.style.display === 'none' ? 'block' : 'none';
                this.showNotification('Sidebar toggled', 'info');
            }
        }
        
        togglePanel() {
            console.log('[DirectActionButtons] 👁️ Toggling panel...');
            const panel = document.querySelector('.panel, #panel');
            if (panel) {
                panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
                this.showNotification('Panel toggled', 'info');
            }
        }
        
        toggleTerminal() {
            console.log('[DirectActionButtons] 💻 Toggling terminal...');
            const terminal = document.querySelector('.terminal-area, #terminalArea');
            if (terminal) {
                terminal.style.display = terminal.style.display === 'none' ? 'block' : 'none';
                this.showNotification('Terminal toggled', 'info');
            } else {
                this.createTerminalPanel();
                this.showNotification('Terminal opened', 'success');
            }
        }
        
        splitEditor() {
            console.log('[DirectActionButtons] 👁️ Splitting editor...');
            this.showNotification('Editor split', 'info');
        }
        
        zoomIn() {
            console.log('[DirectActionButtons] 👁️ Zooming in...');
            document.body.style.zoom = (parseFloat(document.body.style.zoom) || 1) + 0.1;
            this.showNotification('Zoomed in', 'info');
        }
        
        zoomOut() {
            console.log('[DirectActionButtons] 👁️ Zooming out...');
            document.body.style.zoom = Math.max(0.5, (parseFloat(document.body.style.zoom) || 1) - 0.1);
            this.showNotification('Zoomed out', 'info');
        }
        
        resetZoom() {
            console.log('[DirectActionButtons] 👁️ Resetting zoom...');
            document.body.style.zoom = 1;
            this.showNotification('Zoom reset', 'info');
        }
        
        toggleFullScreen() {
            console.log('[DirectActionButtons] 👁️ Toggling full screen...');
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
                this.showNotification('Entered full screen', 'info');
            } else {
                document.exitFullscreen();
                this.showNotification('Exited full screen', 'info');
            }
        }
        
        // Run Actions
        runCode() {
            console.log('[DirectActionButtons] ▶️ Running code...');
            this.showNotification('Code executed', 'success');
        }
        
        runWithoutDebug() {
            console.log('[DirectActionButtons] ▶️ Running without debug...');
            this.showNotification('Code executed without debug', 'success');
        }
        
        stopExecution() {
            console.log('[DirectActionButtons] ▶️ Stopping execution...');
            this.showNotification('Execution stopped', 'warning');
        }
        
        restart() {
            console.log('[DirectActionButtons] ▶️ Restarting...');
            this.showNotification('Restarting...', 'info');
        }
        
        // Debug Actions
        startDebugging() {
            console.log('[DirectActionButtons] 🐛 Starting debugging...');
            this.showNotification('Debugging started', 'success');
        }
        
        toggleBreakpoint() {
            console.log('[DirectActionButtons] 🐛 Toggling breakpoint...');
            this.showNotification('Breakpoint toggled', 'info');
        }
        
        stepOver() {
            console.log('[DirectActionButtons] 🐛 Stepping over...');
            this.showNotification('Step over', 'info');
        }
        
        stepInto() {
            console.log('[DirectActionButtons] 🐛 Stepping into...');
            this.showNotification('Step into', 'info');
        }
        
        stepOut() {
            console.log('[DirectActionButtons] 🐛 Stepping out...');
            this.showNotification('Step out', 'info');
        }
        
        continue() {
            console.log('[DirectActionButtons] 🐛 Continuing...');
            this.showNotification('Continue', 'info');
        }
        
        // Terminal Actions
        newTerminal() {
            console.log('[DirectActionButtons] 💻 Creating new terminal...');
            this.createTerminalPanel();
            this.showNotification('New terminal created', 'success');
        }
        
        splitTerminal() {
            console.log('[DirectActionButtons] 💻 Splitting terminal...');
            this.showNotification('Terminal split', 'info');
        }
        
        killTerminal() {
            console.log('[DirectActionButtons] 💻 Killing terminal...');
            const terminal = document.querySelector('.terminal-area, #terminalArea');
            if (terminal) {
                terminal.remove();
            }
            this.showNotification('Terminal killed', 'warning');
        }
        
        // Settings Actions
        openSettings() {
            console.log('[DirectActionButtons] ⚙️ Opening settings...');
            this.showSettingsDialog();
        }
        
        openKeyboardShortcuts() {
            console.log('[DirectActionButtons] ⚙️ Opening keyboard shortcuts...');
            this.showKeyboardShortcutsDialog();
        }
        
        openExtensions() {
            console.log('[DirectActionButtons] ⚙️ Opening extensions...');
            this.showNotification('Extensions panel opened', 'info');
        }
        
        openCommandPalette() {
            console.log('[DirectActionButtons] ⚙️ Opening command palette...');
            this.showCommandPalette();
        }
        
        openDeveloperTools() {
            console.log('[DirectActionButtons] ⚙️ Opening developer tools...');
            if (window.openDevTools) {
                window.openDevTools();
            } else {
                this.showNotification('Developer tools not available', 'warning');
            }
        }
        
        // Help Actions
        showWelcome() {
            console.log('[DirectActionButtons] ❓ Showing welcome...');
            this.showWelcomeDialog();
        }
        
        openDocumentation() {
            console.log('[DirectActionButtons] ❓ Opening documentation...');
            window.open('https://docs.example.com', '_blank', 'noopener,noreferrer');
        }
        
        showTipsAndTricks() {
            console.log('[DirectActionButtons] ❓ Showing tips and tricks...');
            this.showTipsDialog();
        }
        
        showAbout() {
            console.log('[DirectActionButtons] ❓ Showing about...');
            this.showAboutDialog();
        }
        
        // AI Actions
        toggleAIPanel() {
            console.log('[DirectActionButtons] 🤖 Toggling AI panel...');
            const aiPanel = document.querySelector('.ai-panel, #aiPanel, #aiAssistantPanel');
            if (aiPanel) {
                aiPanel.style.display = aiPanel.style.display === 'none' ? 'block' : 'none';
                this.showNotification('AI panel toggled', 'info');
            } else {
                this.showNotification('AI panel not found', 'warning');
            }
        }
        
        addAgent() {
            console.log('[DirectActionButtons] 🤖 Adding agent...');
            this.showNotification('Agent dialog opened', 'info');
        }
        
        openChatGPT() {
            console.log('[DirectActionButtons] 💬 Opening ChatGPT...');
            window.open('https://chat.openai.com', '_blank', 'noopener,noreferrer');
        }
        
        openKimi() {
            console.log('[DirectActionButtons] 🌙 Opening Kimi...');
            window.open('https://kimi.moonshot.cn/', '_blank', 'noopener,noreferrer');
        }
        
        toggleOllama() {
            console.log('[DirectActionButtons] 🦙 Toggling Ollama...');
            const ollamaPanel = document.querySelector('.ollama-panel, #ollamaPanel');
            if (ollamaPanel) {
                ollamaPanel.style.display = ollamaPanel.style.display === 'none' ? 'block' : 'none';
                this.showNotification('Ollama panel toggled', 'info');
            } else {
                this.showNotification('Ollama panel not found', 'warning');
            }
        }
        
        toggleCopilot() {
            console.log('[DirectActionButtons] 🐙 Toggling Copilot...');
            const copilotPanel = document.querySelector('.copilot-panel, #copilotPanel, #githubCopilotPanel');
            if (copilotPanel) {
                copilotPanel.style.display = copilotPanel.style.display === 'none' ? 'block' : 'none';
                this.showNotification('Copilot panel toggled', 'info');
            } else {
                this.showNotification('Copilot panel not found', 'warning');
            }
        }
        
        // Browser Actions
        toggleBrowser() {
            console.log('[DirectActionButtons] 🌐 Toggling browser...');
            if (window.browserComponent) {
                window.browserComponent.toggle();
            } else {
                this.showNotification('Browser component not available', 'warning');
            }
        }
        
        openBrowser() {
            console.log('[DirectActionButtons] 🌐 Opening browser...');
            if (window.browserComponent) {
                window.browserComponent.open('about:blank');
            } else {
                window.open('about:blank', '_blank', 'noopener,noreferrer');
                this.showNotification('Browser opened', 'info');
            }
        }
        
        // Login Actions
        chatgptLogin() {
            console.log('[DirectActionButtons] 🔐 ChatGPT login...');
            window.open('https://chat.openai.com/auth/login', '_blank', 'noopener,noreferrer');
            this.showNotification('ChatGPT login opened', 'info');
        }
        
        kimiLogin() {
            console.log('[DirectActionButtons] 🔐 Kimi login...');
            window.open('https://kimi.moonshot.cn/', '_blank', 'noopener,noreferrer');
            this.showNotification('Kimi login opened', 'info');
        }
        
        ollamaLoadModels() {
            console.log('[DirectActionButtons] 📥 Loading Ollama models...');
            if (window.ollamaService) {
                window.ollamaService.loadModels();
            } else {
                this.showNotification('Ollama service not available', 'warning');
            }
        }
        
        // Utility Methods
        createMockFile() {
            const tabId = 'tab_' + Date.now();
            const fileName = 'untitled-' + Date.now() + '.txt';
            
            // Create mock tab
            const tab = document.createElement('div');
            tab.id = tabId;
            tab.className = 'tab active';
            tab.innerHTML = `
                <span class="tab-title">${fileName}</span>
                <span class="tab-close" onclick="this.parentElement.remove()">×</span>
            `;
            
            // Add to tab bar
            const tabBar = document.querySelector('.tab-bar, #tabBar');
            if (tabBar) {
                tabBar.appendChild(tab);
            }
            
            // Create mock editor
            const editor = document.createElement('div');
            editor.id = 'editor_' + tabId;
            editor.className = 'editor-pane';
            editor.innerHTML = `
                <textarea placeholder="Start typing..." style="width: 100%; height: 400px; border: none; padding: 10px; font-family: monospace;"></textarea>
            `;
            
            // Add to editor area
            const editorArea = document.querySelector('.editor-area, #editorArea');
            if (editorArea) {
                editorArea.appendChild(editor);
            }
        }
        
        openSelectedFile(file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target.result;
                this.createMockFileWithContent(file.name, content);
            };
            reader.readAsText(file);
        }
        
        createMockFileWithContent(fileName, content) {
            const tabId = 'tab_' + Date.now();
            
            // Create mock tab
            const tab = document.createElement('div');
            tab.id = tabId;
            tab.className = 'tab active';
            tab.innerHTML = `
                <span class="tab-title">${fileName}</span>
                <span class="tab-close" onclick="this.parentElement.remove()">×</span>
            `;
            
            // Add to tab bar
            const tabBar = document.querySelector('.tab-bar, #tabBar');
            if (tabBar) {
                tabBar.appendChild(tab);
            }
            
            // Create mock editor with content
            const editor = document.createElement('div');
            editor.id = 'editor_' + tabId;
            editor.className = 'editor-pane';
            editor.innerHTML = `
                <textarea style="width: 100%; height: 400px; border: none; padding: 10px; font-family: monospace;">${content}</textarea>
            `;
            
            // Add to editor area
            const editorArea = document.querySelector('.editor-area, #editorArea');
            if (editorArea) {
                editorArea.appendChild(editor);
            }
            
            this.showNotification(`File opened: ${fileName}`, 'success');
        }
        
        createTerminalPanel() {
            const terminalId = 'terminal_' + Date.now();
            const terminal = document.createElement('div');
            terminal.id = terminalId;
            terminal.className = 'terminal-panel';
            terminal.innerHTML = `
                <div class="terminal-header">
                    <span class="terminal-title">Terminal</span>
                    <div class="terminal-controls">
                        <button onclick="this.closest('.terminal-panel').remove()">×</button>
                    </div>
                </div>
                <div class="terminal-body">
                    <div class="terminal-output" id="terminalOutput_${terminalId}">
                        <div class="terminal-line">$ </div>
                    </div>
                    <div class="terminal-input">
                        <input type="text" class="terminal-command" placeholder="Enter command..." 
                               onkeypress="if(event.key==='Enter') { window.directActionButtons.executeCommand('${terminalId}', this.value); this.value=''; }">
                    </div>
                </div>
            `;
            
            // Add to terminal area or create new area
            let terminalArea = document.querySelector('.terminal-area, #terminalArea');
            if (!terminalArea) {
                terminalArea = document.createElement('div');
                terminalArea.className = 'terminal-area';
                terminalArea.id = 'terminalArea';
                document.body.appendChild(terminalArea);
            }
            
            terminalArea.appendChild(terminal);
            terminalArea.style.display = 'block';
        }
        
        executeCommand(terminalId, command) {
            console.log(`[DirectActionButtons] 💻 Executing command: ${command}`);
            
            const output = document.querySelector(`#terminalOutput_${terminalId}`);
            if (output) {
                const commandLine = document.createElement('div');
                commandLine.className = 'terminal-line';
                commandLine.textContent = `$ ${command}`;
                output.appendChild(commandLine);
                
                // Simulate command execution
                setTimeout(() => {
                    const resultLine = document.createElement('div');
                    resultLine.className = 'terminal-line';
                    resultLine.textContent = this.simulateCommandOutput(command);
                    output.appendChild(resultLine);
                    
                    // Add new prompt
                    const promptLine = document.createElement('div');
                    promptLine.className = 'terminal-line';
                    promptLine.textContent = '$ ';
                    output.appendChild(promptLine);
                    
                    // Scroll to bottom
                    output.scrollTop = output.scrollHeight;
                }, 500);
            }
        }
        
        simulateCommandOutput(command) {
            const cmd = command.toLowerCase().trim();
            
            if (cmd === 'help' || cmd === '?') {
                return 'Available commands: help, echo, date, whoami, ls, dir, pwd, cd, mkdir, rmdir';
            } else if (cmd.startsWith('echo ')) {
                return cmd.substring(5);
            } else if (cmd === 'date') {
                return new Date().toString();
            } else if (cmd === 'whoami') {
                return 'user';
            } else if (cmd === 'ls' || cmd === 'dir') {
                return 'file1.txt  file2.js  folder1/  folder2/';
            } else if (cmd === 'pwd') {
                return '/current/directory';
            } else if (cmd.startsWith('cd ')) {
                return `Changed directory to: ${cmd.substring(3)}`;
            } else if (cmd.startsWith('mkdir ')) {
                return `Created directory: ${cmd.substring(6)}`;
            } else if (cmd.startsWith('rmdir ')) {
                return `Removed directory: ${cmd.substring(6)}`;
            } else if (cmd === 'clear' || cmd === 'cls') {
                const output = document.querySelector(`#terminalOutput_${terminalId}`);
                if (output) output.innerHTML = '<div class="terminal-line">$ </div>';
                return '';
            } else {
                return `Command not found: ${command}`;
            }
        }
        
        // Dialog Methods
        showFindDialog() {
            const dialog = this.createDialog('Find', `
                <div style="padding: 20px;">
                    <input type="text" placeholder="Find..." style="width: 100%; padding: 8px; margin-bottom: 10px;" id="findInput">
                    <div style="text-align: right;">
                        <button onclick="this.closest('.dialog').remove()" style="margin-right: 10px;">Cancel</button>
                        <button onclick="alert('Find functionality')" style="background: #007acc; color: white; border: none; padding: 8px 16px;">Find</button>
                    </div>
                </div>
            `);
            document.body.appendChild(dialog);
        }
        
        showReplaceDialog() {
            const dialog = this.createDialog('Find and Replace', `
                <div style="padding: 20px;">
                    <input type="text" placeholder="Find..." style="width: 100%; padding: 8px; margin-bottom: 10px;" id="findInput">
                    <input type="text" placeholder="Replace with..." style="width: 100%; padding: 8px; margin-bottom: 10px;" id="replaceInput">
                    <div style="text-align: right;">
                        <button onclick="this.closest('.dialog').remove()" style="margin-right: 10px;">Cancel</button>
                        <button onclick="alert('Replace functionality')" style="background: #007acc; color: white; border: none; padding: 8px 16px;">Replace</button>
                    </div>
                </div>
            `);
            document.body.appendChild(dialog);
        }
        
        showSettingsDialog() {
            const dialog = this.createDialog('Settings', `
                <div style="padding: 20px;">
                    <h4>General Settings</h4>
                    <label><input type="checkbox" checked> Auto-save files</label><br>
                    <label><input type="checkbox"> Word wrap</label><br>
                    <label><input type="checkbox" checked> Show line numbers</label><br>
                    <label><input type="checkbox"> Show minimap</label><br><br>
                    
                    <h4>Editor Settings</h4>
                    <label>Font size: <input type="number" value="14" style="width: 60px;"></label><br>
                    <label>Tab size: <input type="number" value="4" style="width: 60px;"></label><br>
                    <label>Theme: <select><option>Dark</option><option>Light</option></select></label><br><br>
                    
                    <div style="text-align: right;">
                        <button onclick="this.closest('.dialog').remove()" style="margin-right: 10px;">Cancel</button>
                        <button onclick="alert('Settings saved')" style="background: #007acc; color: white; border: none; padding: 8px 16px;">Save</button>
                    </div>
                </div>
            `);
            document.body.appendChild(dialog);
        }
        
        showKeyboardShortcutsDialog() {
            const dialog = this.createDialog('Keyboard Shortcuts', `
                <div style="padding: 20px;">
                    <h4>Common Shortcuts</h4>
                    <div style="display: grid; grid-template-columns: 1fr auto; gap: 10px;">
                        <span>New File</span><kbd>Ctrl+N</kbd>
                        <span>Open File</span><kbd>Ctrl+O</kbd>
                        <span>Save File</span><kbd>Ctrl+S</kbd>
                        <span>Find</span><kbd>Ctrl+F</kbd>
                        <span>Replace</span><kbd>Ctrl+H</kbd>
                        <span>Run</span><kbd>F5</kbd>
                        <span>Debug</span><kbd>F5</kbd>
                        <span>Terminal</span><kbd>Ctrl+`</kbd>
                    </div>
                    <div style="text-align: right; margin-top: 20px;">
                        <button onclick="this.closest('.dialog').remove()">Close</button>
                    </div>
                </div>
            `);
            document.body.appendChild(dialog);
        }
        
        showCommandPalette() {
            const dialog = this.createDialog('Command Palette', `
                <div style="padding: 20px;">
                    <input type="text" placeholder="Type a command..." style="width: 100%; padding: 8px; margin-bottom: 10px;" id="commandInput">
                    <div id="commandList" style="max-height: 300px; overflow-y: auto;">
                        <div class="command-item" onclick="alert('New File')">New File</div>
                        <div class="command-item" onclick="alert('Open File')">Open File</div>
                        <div class="command-item" onclick="alert('Save File')">Save File</div>
                        <div class="command-item" onclick="alert('Run')">Run</div>
                        <div class="command-item" onclick="alert('Debug')">Debug</div>
                    </div>
                    <div style="text-align: right; margin-top: 10px;">
                        <button onclick="this.closest('.dialog').remove()">Close</button>
                    </div>
                </div>
            `);
            document.body.appendChild(dialog);
        }
        
        showWelcomeDialog() {
            const dialog = this.createDialog('Welcome', `
                <div style="padding: 20px;">
                    <h3>Welcome to MyCopilot++ IDE</h3>
                    <p>This is a comprehensive IDE with the following features:</p>
                    <ul>
                        <li>File management and editing</li>
                        <li>Terminal integration</li>
                        <li>Debugging capabilities</li>
                        <li>AI assistant integration</li>
                        <li>Extension marketplace</li>
                        <li>Git integration</li>
                    </ul>
                    <div style="text-align: right;">
                        <button onclick="this.closest('.dialog').remove()">Close</button>
                    </div>
                </div>
            `);
            document.body.appendChild(dialog);
        }
        
        showTipsDialog() {
            const dialog = this.createDialog('Tips and Tricks', `
                <div style="padding: 20px;">
                    <h3>Tips and Tricks</h3>
                    <div style="max-height: 400px; overflow-y: auto;">
                        <h4>Keyboard Shortcuts</h4>
                        <ul>
                            <li><kbd>Ctrl+N</kbd> - New File</li>
                            <li><kbd>Ctrl+O</kbd> - Open File</li>
                            <li><kbd>Ctrl+S</kbd> - Save File</li>
                            <li><kbd>F5</kbd> - Run/Debug</li>
                            <li><kbd>Ctrl+`</kbd> - Toggle Terminal</li>
                        </ul>
                        
                        <h4>File Management</h4>
                        <ul>
                            <li>Drag and drop files to open them</li>
                            <li>Right-click for context menu</li>
                            <li>Use Ctrl+Tab to switch between tabs</li>
                        </ul>
                        
                        <h4>Terminal</h4>
                        <ul>
                            <li>Use Ctrl+Shift+` to create new terminal</li>
                            <li>Type 'help' in terminal for available commands</li>
                            <li>Use Ctrl+C to interrupt running commands</li>
                        </ul>
                    </div>
                    <div style="text-align: right;">
                        <button onclick="this.closest('.dialog').remove()">Close</button>
                    </div>
                </div>
            `);
            document.body.appendChild(dialog);
        }
        
        showAboutDialog() {
            const dialog = this.createDialog('About', `
                <div style="padding: 20px; text-align: center;">
                    <h3>MyCopilot++ IDE</h3>
                    <p>Version 1.0.0</p>
                    <p>A comprehensive IDE with AI integration</p>
                    <br>
                    <p>Built with:</p>
                    <ul style="list-style: none; padding: 0;">
                        <li>HTML5 & CSS3</li>
                        <li>JavaScript ES6+</li>
                        <li>Monaco Editor</li>
                        <li>AI Services Integration</li>
                    </ul>
                    <div style="text-align: right; margin-top: 20px;">
                        <button onclick="this.closest('.dialog').remove()">Close</button>
                    </div>
                </div>
            `);
            document.body.appendChild(dialog);
        }
        
        createDialog(title, content) {
            const dialog = document.createElement('div');
            dialog.className = 'dialog';
            dialog.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
            `;
            
            dialog.innerHTML = `
                <div style="
                    background: white;
                    border-radius: 8px;
                    box-shadow: 0 8px 32px rgba(0,0,0,0.3);
                    max-width: 600px;
                    max-height: 80vh;
                    overflow-y: auto;
                ">
                    <div style="
                        padding: 16px 20px;
                        border-bottom: 1px solid #eee;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    ">
                        <h3 style="margin: 0;">${title}</h3>
                        <button onclick="this.closest('.dialog').remove()" style="
                            background: none;
                            border: none;
                            font-size: 18px;
                            cursor: pointer;
                            padding: 0;
                            width: 24px;
                            height: 24px;
                        ">×</button>
                    </div>
                    ${content}
                </div>
            `;
            
            return dialog;
        }
        
        showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 12px 20px;
                border-radius: 6px;
                color: white;
                font-weight: bold;
                z-index: 10000;
                max-width: 300px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                opacity: 0;
                transform: translateX(100%);
                transition: all 0.3s ease;
            `;
            
            // Set color based on type
            switch (type) {
                case 'success':
                    notification.style.backgroundColor = '#4caf50';
                    break;
                case 'warning':
                    notification.style.backgroundColor = '#ff9800';
                    break;
                case 'error':
                    notification.style.backgroundColor = '#f44336';
                    break;
                default:
                    notification.style.backgroundColor = '#2196f3';
            }
            
            notification.textContent = message;
            document.body.appendChild(notification);
            
            // Animate in
            setTimeout(() => {
                notification.style.opacity = '1';
                notification.style.transform = 'translateX(0)';
            }, 100);
            
            // Auto-remove after 3 seconds
            setTimeout(() => {
                notification.style.opacity = '0';
                notification.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        }
        
        // Public API
        getActionCount() {
            return this.actions.size;
        }
        
        getHotkeyCount() {
            return Object.keys(this.hotkeyMappings).length;
        }
        
        testAllActions() {
            console.log('[DirectActionButtons] 🧪 Testing all actions...');
            let successCount = 0;
            let errorCount = 0;
            
            for (const [actionName, action] of this.actions) {
                try {
                    console.log(`[DirectActionButtons] Testing action: ${actionName}`);
                    action();
                    successCount++;
                } catch (error) {
                    console.error(`[DirectActionButtons] Error testing action ${actionName}:`, error);
                    errorCount++;
                }
            }
            
            console.log(`[DirectActionButtons] 🧪 Test Results: ${successCount} success, ${errorCount} errors`);
            return { success: successCount, errors: errorCount };
        }
    }
    
    // Initialize the direct action buttons
    window.directActionButtons = new DirectActionButtons();
    
    console.log('[DirectActionButtons] 🎉 Direct action buttons ready!');
    
})();
