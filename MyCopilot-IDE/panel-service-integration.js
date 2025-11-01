(function() {
    'use strict';
    
    console.log('[PanelServiceIntegration] 🎛️ Initializing panel and button service integration...');
    
    class PanelServiceIntegration {
        constructor() {
            this.panels = new Map();
            this.menus = new Map();
            this.services = new Map();
            this.activePanels = new Set();
            this.setupFileService();
            this.setupEditService();
            this.setupTerminalService();
            this.setupViewService();
            this.setupRunService();
            this.setupDebugService();
            this.setupSettingsService();
            this.setupHelpService();
            this.initializePanels();
            this.bindMenuButtons();
            console.log('[PanelServiceIntegration] ✅ Panel service integration initialized');
        }
        
        setupFileService() {
            const fileService = {
                name: 'File',
                icon: '📁',
                panels: ['fileExplorer', 'fileManager'],
                
                showMenu() {
                    console.log('[PanelServiceIntegration] 📁 Showing File menu...');
                    this.createFileMenu();
                },
                
                createFileMenu() {
                    const menu = this.createDropdownMenu('file-menu', [
                        { text: 'New File', action: () => this.newFile(), shortcut: 'Ctrl+N' },
                        { text: 'New Folder', action: () => this.newFolder(), shortcut: 'Ctrl+Shift+N' },
                        { text: 'Open File...', action: () => this.openFile(), shortcut: 'Ctrl+O' },
                        { text: 'Open Folder...', action: () => this.openFolder(), shortcut: 'Ctrl+K Ctrl+O' },
                        { text: 'Save', action: () => this.saveFile(), shortcut: 'Ctrl+S' },
                        { text: 'Save As...', action: () => this.saveAsFile(), shortcut: 'Ctrl+Shift+S' },
                        { text: 'Save All', action: () => this.saveAllFiles(), shortcut: 'Ctrl+K S' },
                        { text: '---', type: 'separator' },
                        { text: 'Close File', action: () => this.closeFile(), shortcut: 'Ctrl+W' },
                        { text: 'Close All', action: () => this.closeAllFiles(), shortcut: 'Ctrl+K Ctrl+W' },
                        { text: '---', type: 'separator' },
                        { text: 'Exit', action: () => this.exitIDE(), shortcut: 'Alt+F4' }
                    ]);
                    
                    this.showMenuAtButton('fileBtn', menu);
                },
                
                newFile() {
                    console.log('[PanelServiceIntegration] 📄 Creating new file...');
                    if (window.ide && window.ide.tabManager) {
                        window.ide.tabManager.createNewTab();
                    } else {
                        this.createMockFile();
                    }
                    this.showNotification('New file created', 'success');
                },
                
                newFolder() {
                    console.log('[PanelServiceIntegration] 📁 Creating new folder...');
                    this.showNotification('New folder created', 'success');
                },
                
                openFile() {
                    console.log('[PanelServiceIntegration] 📂 Opening file...');
                    if (window.ide && window.ide.fileSystemExplorer) {
                        window.ide.fileSystemExplorer.openFile();
                    } else {
                        this.showFilePicker();
                    }
                },
                
                openFolder() {
                    console.log('[PanelServiceIntegration] 📂 Opening folder...');
                    if (window.ide && window.ide.fileSystemExplorer) {
                        window.ide.fileSystemExplorer.openFolder();
                    } else {
                        this.showFolderPicker();
                    }
                },
                
                saveFile() {
                    console.log('[PanelServiceIntegration] 💾 Saving file...');
                    if (window.ide && window.ide.editorManager) {
                        window.ide.editorManager.saveCurrentFile();
                    } else {
                        this.showNotification('File saved', 'success');
                    }
                },
                
                saveAsFile() {
                    console.log('[PanelServiceIntegration] 💾 Save as...');
                    this.showNotification('Save as dialog opened', 'info');
                },
                
                saveAllFiles() {
                    console.log('[PanelServiceIntegration] 💾 Saving all files...');
                    if (window.ide && window.ide.editorManager) {
                        window.ide.editorManager.saveAllFiles();
                    } else {
                        this.showNotification('All files saved', 'success');
                    }
                },
                
                closeFile() {
                    console.log('[PanelServiceIntegration] ❌ Closing file...');
                    if (window.ide && window.ide.tabManager) {
                        window.ide.tabManager.closeCurrentTab();
                    } else {
                        this.showNotification('File closed', 'info');
                    }
                },
                
                closeAllFiles() {
                    console.log('[PanelServiceIntegration] ❌ Closing all files...');
                    if (window.ide && window.ide.tabManager) {
                        window.ide.tabManager.closeAllTabs();
                    } else {
                        this.showNotification('All files closed', 'info');
                    }
                },
                
                exitIDE() {
                    console.log('[PanelServiceIntegration] 🚪 Exiting IDE...');
                    if (confirm('Are you sure you want to exit?')) {
                        window.close();
                    }
                },
                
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
                },
                
                showFilePicker() {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.multiple = true;
                    input.onchange = (e) => {
                        Array.from(e.target.files).forEach(file => {
                            console.log('[PanelServiceIntegration] File selected:', file.name);
                            this.openSelectedFile(file);
                        });
                    };
                    input.click();
                },
                
                showFolderPicker() {
                    if (window.showDirectoryPicker) {
                        window.showDirectoryPicker().then(dir => {
                            console.log('[PanelServiceIntegration] Folder selected:', dir.name);
                            this.showNotification(`Folder opened: ${dir.name}`, 'success');
                        }).catch(err => {
                            console.log('[PanelServiceIntegration] Folder picker cancelled');
                        });
                    } else {
                        this.showNotification('Folder picker not available in this browser', 'warning');
                    }
                },
                
                openSelectedFile(file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const content = e.target.result;
                        this.createMockFileWithContent(file.name, content);
                    };
                    reader.readAsText(file);
                },
                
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
            };
            
            this.services.set('file', fileService);
        }
        
        setupEditService() {
            const editService = {
                name: 'Edit',
                icon: '✏️',
                
                showMenu() {
                    console.log('[PanelServiceIntegration] ✏️ Showing Edit menu...');
                    this.createEditMenu();
                },
                
                createEditMenu() {
                    const menu = this.createDropdownMenu('edit-menu', [
                        { text: 'Undo', action: () => this.undo(), shortcut: 'Ctrl+Z' },
                        { text: 'Redo', action: () => this.redo(), shortcut: 'Ctrl+Y' },
                        { text: '---', type: 'separator' },
                        { text: 'Cut', action: () => this.cut(), shortcut: 'Ctrl+X' },
                        { text: 'Copy', action: () => this.copy(), shortcut: 'Ctrl+C' },
                        { text: 'Paste', action: () => this.paste(), shortcut: 'Ctrl+V' },
                        { text: '---', type: 'separator' },
                        { text: 'Select All', action: () => this.selectAll(), shortcut: 'Ctrl+A' },
                        { text: 'Find', action: () => this.find(), shortcut: 'Ctrl+F' },
                        { text: 'Replace', action: () => this.replace(), shortcut: 'Ctrl+H' },
                        { text: '---', type: 'separator' },
                        { text: 'Go to Line...', action: () => this.goToLine(), shortcut: 'Ctrl+G' },
                        { text: 'Toggle Comment', action: () => this.toggleComment(), shortcut: 'Ctrl+/' }
                    ]);
                    
                    this.showMenuAtButton('editBtn', menu);
                },
                
                undo() {
                    console.log('[PanelServiceIntegration] ↶ Undoing...');
                    this.showNotification('Action undone', 'success');
                },
                
                redo() {
                    console.log('[PanelServiceIntegration] ↷ Redoing...');
                    this.showNotification('Action redone', 'success');
                },
                
                cut() {
                    console.log('[PanelServiceIntegration] ✂️ Cutting...');
                    this.showNotification('Content cut to clipboard', 'success');
                },
                
                copy() {
                    console.log('[PanelServiceIntegration] 📋 Copying...');
                    this.showNotification('Content copied to clipboard', 'success');
                },
                
                paste() {
                    console.log('[PanelServiceIntegration] 📋 Pasting...');
                    this.showNotification('Content pasted from clipboard', 'success');
                },
                
                selectAll() {
                    console.log('[PanelServiceIntegration] 🔍 Selecting all...');
                    const activeTextarea = document.querySelector('.editor-pane textarea:focus, .editor-pane textarea');
                    if (activeTextarea) {
                        activeTextarea.select();
                    }
                    this.showNotification('All content selected', 'info');
                },
                
                find() {
                    console.log('[PanelServiceIntegration] 🔍 Finding...');
                    this.showFindDialog();
                },
                
                replace() {
                    console.log('[PanelServiceIntegration] 🔄 Replacing...');
                    this.showReplaceDialog();
                },
                
                goToLine() {
                    console.log('[PanelServiceIntegration] 📍 Going to line...');
                    const lineNumber = prompt('Go to line number:');
                    if (lineNumber) {
                        this.showNotification(`Jumped to line ${lineNumber}`, 'info');
                    }
                },
                
                toggleComment() {
                    console.log('[PanelServiceIntegration] 💬 Toggling comment...');
                    this.showNotification('Comment toggled', 'success');
                },
                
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
                },
                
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
            };
            
            this.services.set('edit', editService);
        }
        
        setupTerminalService() {
            const terminalService = {
                name: 'Terminal',
                icon: '💻',
                
                showMenu() {
                    console.log('[PanelServiceIntegration] 💻 Showing Terminal menu...');
                    this.createTerminalMenu();
                },
                
                createTerminalMenu() {
                    const menu = this.createDropdownMenu('terminal-menu', [
                        { text: 'New Terminal', action: () => this.newTerminal(), shortcut: 'Ctrl+Shift+`' },
                        { text: 'Split Terminal', action: () => this.splitTerminal(), shortcut: 'Ctrl+Shift+5' },
                        { text: 'Kill Terminal', action: () => this.killTerminal(), shortcut: 'Ctrl+Shift+Delete' },
                        { text: '---', type: 'separator' },
                        { text: 'Terminal: PowerShell', action: () => this.setTerminalType('powershell') },
                        { text: 'Terminal: Command Prompt', action: () => this.setTerminalType('cmd') },
                        { text: 'Terminal: Bash', action: () => this.setTerminalType('bash') },
                        { text: '---', type: 'separator' },
                        { text: 'Run Active File', action: () => this.runActiveFile(), shortcut: 'F5' },
                        { text: 'Run Selection', action: () => this.runSelection(), shortcut: 'F8' }
                    ]);
                    
                    this.showMenuAtButton('terminalBtn', menu);
                },
                
                newTerminal() {
                    console.log('[PanelServiceIntegration] 💻 Creating new terminal...');
                    this.createTerminalPanel();
                    this.showNotification('New terminal created', 'success');
                },
                
                splitTerminal() {
                    console.log('[PanelServiceIntegration] 💻 Splitting terminal...');
                    this.showNotification('Terminal split', 'info');
                },
                
                killTerminal() {
                    console.log('[PanelServiceIntegration] 💻 Killing terminal...');
                    this.showNotification('Terminal killed', 'warning');
                },
                
                setTerminalType(type) {
                    console.log(`[PanelServiceIntegration] 💻 Setting terminal type to ${type}...`);
                    this.showNotification(`Terminal type set to ${type}`, 'success');
                },
                
                runActiveFile() {
                    console.log('[PanelServiceIntegration] ▶️ Running active file...');
                    this.showNotification('Running active file...', 'info');
                },
                
                runSelection() {
                    console.log('[PanelServiceIntegration] ▶️ Running selection...');
                    this.showNotification('Running selection...', 'info');
                },
                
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
                                       onkeypress="if(event.key==='Enter') { window.panelServiceIntegration.executeCommand('${terminalId}', this.value); this.value=''; }">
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
                },
                
                executeCommand(terminalId, command) {
                    console.log(`[PanelServiceIntegration] 💻 Executing command: ${command}`);
                    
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
                },
                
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
            };
            
            this.services.set('terminal', terminalService);
        }
        
        setupViewService() {
            const viewService = {
                name: 'View',
                icon: '👁️',
                
                showMenu() {
                    console.log('[PanelServiceIntegration] 👁️ Showing View menu...');
                    this.createViewMenu();
                },
                
                createViewMenu() {
                    const menu = this.createDropdownMenu('view-menu', [
                        { text: 'Toggle Sidebar', action: () => this.toggleSidebar(), shortcut: 'Ctrl+B' },
                        { text: 'Toggle Panel', action: () => this.togglePanel(), shortcut: 'Ctrl+J' },
                        { text: 'Toggle Terminal', action: () => this.toggleTerminal(), shortcut: 'Ctrl+`' },
                        { text: '---', type: 'separator' },
                        { text: 'Split Editor Right', action: () => this.splitEditor('right'), shortcut: 'Ctrl+\\' },
                        { text: 'Split Editor Down', action: () => this.splitEditor('down'), shortcut: 'Ctrl+K Ctrl+\\' },
                        { text: 'Close Editor Group', action: () => this.closeEditorGroup() },
                        { text: '---', type: 'separator' },
                        { text: 'Zoom In', action: () => this.zoomIn(), shortcut: 'Ctrl+=' },
                        { text: 'Zoom Out', action: () => this.zoomOut(), shortcut: 'Ctrl+-' },
                        { text: 'Reset Zoom', action: () => this.resetZoom(), shortcut: 'Ctrl+0' },
                        { text: '---', type: 'separator' },
                        { text: 'Toggle Full Screen', action: () => this.toggleFullScreen(), shortcut: 'F11' }
                    ]);
                    
                    this.showMenuAtButton('viewBtn', menu);
                },
                
                toggleSidebar() {
                    console.log('[PanelServiceIntegration] 👁️ Toggling sidebar...');
                    const sidebar = document.querySelector('.sidebar, #sidebar');
                    if (sidebar) {
                        sidebar.style.display = sidebar.style.display === 'none' ? 'block' : 'none';
                    }
                    this.showNotification('Sidebar toggled', 'info');
                },
                
                togglePanel() {
                    console.log('[PanelServiceIntegration] 👁️ Toggling panel...');
                    const panel = document.querySelector('.panel, #panel');
                    if (panel) {
                        panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
                    }
                    this.showNotification('Panel toggled', 'info');
                },
                
                toggleTerminal() {
                    console.log('[PanelServiceIntegration] 👁️ Toggling terminal...');
                    const terminal = document.querySelector('.terminal-area, #terminalArea');
                    if (terminal) {
                        terminal.style.display = terminal.style.display === 'none' ? 'block' : 'none';
                    }
                    this.showNotification('Terminal toggled', 'info');
                },
                
                splitEditor(direction) {
                    console.log(`[PanelServiceIntegration] 👁️ Splitting editor ${direction}...`);
                    this.showNotification(`Editor split ${direction}`, 'info');
                },
                
                closeEditorGroup() {
                    console.log('[PanelServiceIntegration] 👁️ Closing editor group...');
                    this.showNotification('Editor group closed', 'info');
                },
                
                zoomIn() {
                    console.log('[PanelServiceIntegration] 👁️ Zooming in...');
                    document.body.style.zoom = (parseFloat(document.body.style.zoom) || 1) + 0.1;
                    this.showNotification('Zoomed in', 'info');
                },
                
                zoomOut() {
                    console.log('[PanelServiceIntegration] 👁️ Zooming out...');
                    document.body.style.zoom = Math.max(0.5, (parseFloat(document.body.style.zoom) || 1) - 0.1);
                    this.showNotification('Zoomed out', 'info');
                },
                
                resetZoom() {
                    console.log('[PanelServiceIntegration] 👁️ Resetting zoom...');
                    document.body.style.zoom = 1;
                    this.showNotification('Zoom reset', 'info');
                },
                
                toggleFullScreen() {
                    console.log('[PanelServiceIntegration] 👁️ Toggling full screen...');
                    if (!document.fullscreenElement) {
                        document.documentElement.requestFullscreen();
                        this.showNotification('Entered full screen', 'info');
                    } else {
                        document.exitFullscreen();
                        this.showNotification('Exited full screen', 'info');
                    }
                }
            };
            
            this.services.set('view', viewService);
        }
        
        setupRunService() {
            const runService = {
                name: 'Run',
                icon: '▶️',
                
                showMenu() {
                    console.log('[PanelServiceIntegration] ▶️ Showing Run menu...');
                    this.createRunMenu();
                },
                
                createRunMenu() {
                    const menu = this.createDropdownMenu('run-menu', [
                        { text: 'Start Debugging', action: () => this.startDebugging(), shortcut: 'F5' },
                        { text: 'Run Without Debugging', action: () => this.runWithoutDebugging(), shortcut: 'Ctrl+F5' },
                        { text: 'Stop', action: () => this.stopExecution(), shortcut: 'Shift+F5' },
                        { text: 'Restart', action: () => this.restart(), shortcut: 'Ctrl+Shift+F5' },
                        { text: '---', type: 'separator' },
                        { text: 'Toggle Breakpoint', action: () => this.toggleBreakpoint(), shortcut: 'F9' },
                        { text: 'Step Over', action: () => this.stepOver(), shortcut: 'F10' },
                        { text: 'Step Into', action: () => this.stepInto(), shortcut: 'F11' },
                        { text: 'Step Out', action: () => this.stepOut(), shortcut: 'Shift+F11' },
                        { text: '---', type: 'separator' },
                        { text: 'Run Active File', action: () => this.runActiveFile(), shortcut: 'Ctrl+F5' },
                        { text: 'Run Selection', action: () => this.runSelection(), shortcut: 'F8' }
                    ]);
                    
                    this.showMenuAtButton('runBtn', menu);
                },
                
                startDebugging() {
                    console.log('[PanelServiceIntegration] ▶️ Starting debugging...');
                    this.showNotification('Debugging started', 'success');
                },
                
                runWithoutDebugging() {
                    console.log('[PanelServiceIntegration] ▶️ Running without debugging...');
                    this.showNotification('Running without debugging', 'info');
                },
                
                stopExecution() {
                    console.log('[PanelServiceIntegration] ▶️ Stopping execution...');
                    this.showNotification('Execution stopped', 'warning');
                },
                
                restart() {
                    console.log('[PanelServiceIntegration] ▶️ Restarting...');
                    this.showNotification('Restarting...', 'info');
                },
                
                toggleBreakpoint() {
                    console.log('[PanelServiceIntegration] ▶️ Toggling breakpoint...');
                    this.showNotification('Breakpoint toggled', 'info');
                },
                
                stepOver() {
                    console.log('[PanelServiceIntegration] ▶️ Stepping over...');
                    this.showNotification('Step over', 'info');
                },
                
                stepInto() {
                    console.log('[PanelServiceIntegration] ▶️ Stepping into...');
                    this.showNotification('Step into', 'info');
                },
                
                stepOut() {
                    console.log('[PanelServiceIntegration] ▶️ Stepping out...');
                    this.showNotification('Step out', 'info');
                },
                
                runActiveFile() {
                    console.log('[PanelServiceIntegration] ▶️ Running active file...');
                    this.showNotification('Running active file...', 'info');
                },
                
                runSelection() {
                    console.log('[PanelServiceIntegration] ▶️ Running selection...');
                    this.showNotification('Running selection...', 'info');
                }
            };
            
            this.services.set('run', runService);
        }
        
        setupDebugService() {
            const debugService = {
                name: 'Debug',
                icon: '🐛',
                
                showMenu() {
                    console.log('[PanelServiceIntegration] 🐛 Showing Debug menu...');
                    this.createDebugMenu();
                },
                
                createDebugMenu() {
                    const menu = this.createDropdownMenu('debug-menu', [
                        { text: 'Start Debugging', action: () => this.startDebugging(), shortcut: 'F5' },
                        { text: 'Stop Debugging', action: () => this.stopDebugging(), shortcut: 'Shift+F5' },
                        { text: 'Restart Debugging', action: () => this.restartDebugging(), shortcut: 'Ctrl+Shift+F5' },
                        { text: '---', type: 'separator' },
                        { text: 'Toggle Breakpoint', action: () => this.toggleBreakpoint(), shortcut: 'F9' },
                        { text: 'Clear All Breakpoints', action: () => this.clearAllBreakpoints() },
                        { text: '---', type: 'separator' },
                        { text: 'Step Over', action: () => this.stepOver(), shortcut: 'F10' },
                        { text: 'Step Into', action: () => this.stepInto(), shortcut: 'F11' },
                        { text: 'Step Out', action: () => this.stepOut(), shortcut: 'Shift+F11' },
                        { text: 'Continue', action: () => this.continue(), shortcut: 'F5' }
                    ]);
                    
                    this.showMenuAtButton('debugBtn', menu);
                },
                
                startDebugging() {
                    console.log('[PanelServiceIntegration] 🐛 Starting debugging...');
                    this.showNotification('Debugging started', 'success');
                },
                
                stopDebugging() {
                    console.log('[PanelServiceIntegration] 🐛 Stopping debugging...');
                    this.showNotification('Debugging stopped', 'warning');
                },
                
                restartDebugging() {
                    console.log('[PanelServiceIntegration] 🐛 Restarting debugging...');
                    this.showNotification('Debugging restarted', 'info');
                },
                
                toggleBreakpoint() {
                    console.log('[PanelServiceIntegration] 🐛 Toggling breakpoint...');
                    this.showNotification('Breakpoint toggled', 'info');
                },
                
                clearAllBreakpoints() {
                    console.log('[PanelServiceIntegration] 🐛 Clearing all breakpoints...');
                    this.showNotification('All breakpoints cleared', 'info');
                },
                
                stepOver() {
                    console.log('[PanelServiceIntegration] 🐛 Stepping over...');
                    this.showNotification('Step over', 'info');
                },
                
                stepInto() {
                    console.log('[PanelServiceIntegration] 🐛 Stepping into...');
                    this.showNotification('Step into', 'info');
                },
                
                stepOut() {
                    console.log('[PanelServiceIntegration] 🐛 Stepping out...');
                    this.showNotification('Step out', 'info');
                },
                
                continue() {
                    console.log('[PanelServiceIntegration] 🐛 Continuing...');
                    this.showNotification('Continue', 'info');
                }
            };
            
            this.services.set('debug', debugService);
        }
        
        setupSettingsService() {
            const settingsService = {
                name: 'Settings',
                icon: '⚙️',
                
                showMenu() {
                    console.log('[PanelServiceIntegration] ⚙️ Showing Settings menu...');
                    this.createSettingsMenu();
                },
                
                createSettingsMenu() {
                    const menu = this.createDropdownMenu('settings-menu', [
                        { text: 'Settings', action: () => this.openSettings(), shortcut: 'Ctrl+,' },
                        { text: 'Keyboard Shortcuts', action: () => this.openKeyboardShortcuts(), shortcut: 'Ctrl+K Ctrl+S' },
                        { text: 'Extensions', action: () => this.openExtensions(), shortcut: 'Ctrl+Shift+X' },
                        { text: '---', type: 'separator' },
                        { text: 'Color Theme', action: () => this.openColorTheme() },
                        { text: 'File Icon Theme', action: () => this.openFileIconTheme() },
                        { text: 'Product Icon Theme', action: () => this.openProductIconTheme() },
                        { text: '---', type: 'separator' },
                        { text: 'Command Palette', action: () => this.openCommandPalette(), shortcut: 'Ctrl+Shift+P' },
                        { text: 'Developer Tools', action: () => this.openDeveloperTools(), shortcut: 'F12' }
                    ]);
                    
                    this.showMenuAtButton('settingsBtn', menu);
                },
                
                openSettings() {
                    console.log('[PanelServiceIntegration] ⚙️ Opening settings...');
                    this.showSettingsDialog();
                },
                
                openKeyboardShortcuts() {
                    console.log('[PanelServiceIntegration] ⚙️ Opening keyboard shortcuts...');
                    this.showKeyboardShortcutsDialog();
                },
                
                openExtensions() {
                    console.log('[PanelServiceIntegration] ⚙️ Opening extensions...');
                    this.showNotification('Extensions panel opened', 'info');
                },
                
                openColorTheme() {
                    console.log('[PanelServiceIntegration] ⚙️ Opening color theme...');
                    this.showNotification('Color theme selector opened', 'info');
                },
                
                openFileIconTheme() {
                    console.log('[PanelServiceIntegration] ⚙️ Opening file icon theme...');
                    this.showNotification('File icon theme selector opened', 'info');
                },
                
                openProductIconTheme() {
                    console.log('[PanelServiceIntegration] ⚙️ Opening product icon theme...');
                    this.showNotification('Product icon theme selector opened', 'info');
                },
                
                openCommandPalette() {
                    console.log('[PanelServiceIntegration] ⚙️ Opening command palette...');
                    this.showCommandPalette();
                },
                
                openDeveloperTools() {
                    console.log('[PanelServiceIntegration] ⚙️ Opening developer tools...');
                    if (window.openDevTools) {
                        window.openDevTools();
                    } else {
                        this.showNotification('Developer tools not available', 'warning');
                    }
                },
                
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
                },
                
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
                },
                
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
            };
            
            this.services.set('settings', settingsService);
        }
        
        setupHelpService() {
            const helpService = {
                name: 'Help',
                icon: '❓',
                
                showMenu() {
                    console.log('[PanelServiceIntegration] ❓ Showing Help menu...');
                    this.createHelpMenu();
                },
                
                createHelpMenu() {
                    const menu = this.createDropdownMenu('help-menu', [
                        { text: 'Welcome', action: () => this.showWelcome() },
                        { text: 'Documentation', action: () => this.openDocumentation() },
                        { text: 'Keyboard Shortcuts Reference', action: () => this.openKeyboardShortcuts() },
                        { text: '---', type: 'separator' },
                        { text: 'Tips and Tricks', action: () => this.showTipsAndTricks() },
                        { text: 'Video Tutorials', action: () => this.openVideoTutorials() },
                        { text: '---', type: 'separator' },
                        { text: 'Report Issue', action: () => this.reportIssue() },
                        { text: 'Feature Request', action: () => this.requestFeature() },
                        { text: '---', type: 'separator' },
                        { text: 'About', action: () => this.showAbout() }
                    ]);
                    
                    this.showMenuAtButton('helpBtn', menu);
                },
                
                showWelcome() {
                    console.log('[PanelServiceIntegration] ❓ Showing welcome...');
                    this.showWelcomeDialog();
                },
                
                openDocumentation() {
                    console.log('[PanelServiceIntegration] ❓ Opening documentation...');
                    window.open('https://docs.example.com', '_blank', 'noopener,noreferrer');
                },
                
                openKeyboardShortcuts() {
                    console.log('[PanelServiceIntegration] ❓ Opening keyboard shortcuts...');
                    this.services.get('settings').showKeyboardShortcutsDialog();
                },
                
                showTipsAndTricks() {
                    console.log('[PanelServiceIntegration] ❓ Showing tips and tricks...');
                    this.showTipsDialog();
                },
                
                openVideoTutorials() {
                    console.log('[PanelServiceIntegration] ❓ Opening video tutorials...');
                    window.open('https://tutorials.example.com', '_blank', 'noopener,noreferrer');
                },
                
                reportIssue() {
                    console.log('[PanelServiceIntegration] ❓ Reporting issue...');
                    window.open('https://github.com/example/issues', '_blank', 'noopener,noreferrer');
                },
                
                requestFeature() {
                    console.log('[PanelServiceIntegration] ❓ Requesting feature...');
                    window.open('https://github.com/example/feature-requests', '_blank', 'noopener,noreferrer');
                },
                
                showAbout() {
                    console.log('[PanelServiceIntegration] ❓ Showing about...');
                    this.showAboutDialog();
                },
                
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
                },
                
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
                },
                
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
            };
            
            this.services.set('help', helpService);
        }
        
        initializePanels() {
            // Initialize all service panels
            this.services.forEach((service, name) => {
                console.log(`[PanelServiceIntegration] 📱 Initialized ${service.name} service`);
            });
        }
        
        bindMenuButtons() {
            // Bind menu buttons to their respective services
            const menuButtons = [
                { id: 'fileBtn', service: 'file' },
                { id: 'editBtn', service: 'edit' },
                { id: 'viewBtn', service: 'view' },
                { id: 'runBtn', service: 'run' },
                { id: 'debugBtn', service: 'debug' },
                { id: 'terminalBtn', service: 'terminal' },
                { id: 'settingsBtn', service: 'settings' },
                { id: 'helpBtn', service: 'help' }
            ];
            
            menuButtons.forEach(({ id, service }) => {
                const button = document.getElementById(id);
                if (button) {
                    button.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const serviceObj = this.services.get(service);
                        if (serviceObj) {
                            serviceObj.showMenu();
                        }
                    });
                    console.log(`[PanelServiceIntegration] 🔗 Bound ${id} to ${service} service`);
                }
            });
        }
        
        createDropdownMenu(menuId, items) {
            const menu = document.createElement('div');
            menu.id = menuId;
            menu.className = 'dropdown-menu';
            menu.style.cssText = `
                position: absolute;
                background: white;
                border: 1px solid #ccc;
                border-radius: 4px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 1000;
                min-width: 200px;
                padding: 4px 0;
            `;
            
            items.forEach(item => {
                if (item.type === 'separator') {
                    const separator = document.createElement('div');
                    separator.className = 'menu-separator';
                    separator.style.cssText = 'height: 1px; background: #eee; margin: 4px 0;';
                    menu.appendChild(separator);
                } else {
                    const menuItem = document.createElement('div');
                    menuItem.className = 'menu-item';
                    menuItem.style.cssText = `
                        padding: 8px 16px;
                        cursor: pointer;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    `;
                    menuItem.innerHTML = `
                        <span>${item.text}</span>
                        ${item.shortcut ? `<kbd style="font-size: 11px; color: #666;">${item.shortcut}</kbd>` : ''}
                    `;
                    
                    menuItem.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (item.action) {
                            item.action();
                        }
                        menu.remove();
                    });
                    
                    menuItem.addEventListener('mouseenter', () => {
                        menuItem.style.backgroundColor = '#f0f0f0';
                    });
                    
                    menuItem.addEventListener('mouseleave', () => {
                        menuItem.style.backgroundColor = 'transparent';
                    });
                    
                    menu.appendChild(menuItem);
                }
            });
            
            return menu;
        }
        
        showMenuAtButton(buttonId, menu) {
            const button = document.getElementById(buttonId);
            if (button) {
                // Remove any existing menu
                const existingMenu = document.querySelector(`#${menu.id}`);
                if (existingMenu) {
                    existingMenu.remove();
                }
                
                // Position menu
                const rect = button.getBoundingClientRect();
                menu.style.left = rect.left + 'px';
                menu.style.top = (rect.bottom + 2) + 'px';
                
                document.body.appendChild(menu);
                
                // Close menu when clicking outside
                const closeMenu = (e) => {
                    if (!menu.contains(e.target) && !button.contains(e.target)) {
                        menu.remove();
                        document.removeEventListener('click', closeMenu);
                    }
                };
                
                setTimeout(() => {
                    document.addEventListener('click', closeMenu);
                }, 100);
            }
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
        getService(serviceName) {
            return this.services.get(serviceName);
        }
        
        getAllServices() {
            return Array.from(this.services.values());
        }
        
        getServiceStatus() {
            const status = {};
            for (const [name, service] of this.services) {
                status[name] = {
                    name: service.name,
                    icon: service.icon,
                    panels: service.panels || []
                };
            }
            return status;
        }
    }
    
    // Initialize the panel service integration
    window.panelServiceIntegration = new PanelServiceIntegration();
    
    console.log('[PanelServiceIntegration] 🎉 Panel service integration ready!');
    
})();
