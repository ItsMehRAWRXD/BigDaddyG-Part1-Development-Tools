// Command Palette System for MyCopilot-IDE
// VS Code-style command system with fuzzy search and keyboard shortcuts

class CommandPaletteSystem {
    constructor() {
        this.commands = new Map();
        this.categories = new Map();
        this.keybindings = new Map();
        this.isOpen = false;
        this.searchQuery = '';
        this.filteredCommands = [];
        this.selectedIndex = 0;
        this.maxVisibleItems = 10;
        
        this.setupEventListeners();
        this.initializeDefaultCommands();
        this.createCommandPaletteUI();
    }

    setupEventListeners() {
        // Global keyboard shortcuts
        document.addEventListener('keydown', (event) => {
            this.handleGlobalKeydown(event);
        });

        // Command palette specific events
        document.addEventListener('keydown', (event) => {
            if (this.isOpen) {
                this.handleCommandPaletteKeydown(event);
            }
        });

        // Listen for command execution requests
        document.addEventListener('execute-command', (event) => {
            this.executeCommand(event.detail.commandId, event.detail.args);
        });

        // Listen for command registration requests
        document.addEventListener('register-command', (event) => {
            this.registerCommand(event.detail);
        });
    }

    createCommandPaletteUI() {
        // Create command palette container
        const container = document.createElement('div');
        container.id = 'command-palette-container';
        container.className = 'command-palette-container';
        container.style.display = 'none';

        // Create backdrop
        const backdrop = document.createElement('div');
        backdrop.className = 'command-palette-backdrop';
        backdrop.onclick = () => this.close();

        // Create command palette
        const commandPalette = document.createElement('div');
        commandPalette.className = 'command-palette';
        commandPalette.id = 'command-palette';

        // Create search input
        const searchInput = document.createElement('input');
        searchInput.className = 'command-palette-search';
        searchInput.id = 'command-palette-search';
        searchInput.type = 'text';
        searchInput.placeholder = 'Type a command or search...';
        searchInput.autocomplete = 'off';

        // Create results container
        const resultsContainer = document.createElement('div');
        resultsContainer.className = 'command-palette-results';
        resultsContainer.id = 'command-palette-results';

        // Create help text
        const helpText = document.createElement('div');
        helpText.className = 'command-palette-help';
        helpText.innerHTML = `
            <div class="help-item">
                <span class="help-key">↑↓</span>
                <span class="help-desc">Navigate</span>
            </div>
            <div class="help-item">
                <span class="help-key">Enter</span>
                <span class="help-desc">Execute</span>
            </div>
            <div class="help-item">
                <span class="help-key">Esc</span>
                <span class="help-desc">Close</span>
            </div>
        `;

        // Assemble command palette
        commandPalette.appendChild(searchInput);
        commandPalette.appendChild(resultsContainer);
        commandPalette.appendChild(helpText);

        container.appendChild(backdrop);
        container.appendChild(commandPalette);
        document.body.appendChild(container);

        // Store references
        this.container = container;
        this.backdrop = backdrop;
        this.commandPalette = commandPalette;
        this.searchInput = searchInput;
        this.resultsContainer = resultsContainer;
        this.helpText = helpText;

        // Setup search input events
        this.searchInput.oninput = (event) => {
            this.handleSearchInput(event.target.value);
        };

        this.searchInput.onkeydown = (event) => {
            this.handleSearchInputKeydown(event);
        };
    }

    initializeDefaultCommands() {
        // File Commands
        this.registerCommand({
            id: 'file.new',
            title: 'New File',
            category: 'File',
            description: 'Create a new file',
            icon: '📄',
            keybinding: 'Ctrl+N',
            execute: () => {
                document.dispatchEvent(new CustomEvent('new-file'));
            }
        });

        this.registerCommand({
            id: 'file.open',
            title: 'Open File',
            category: 'File',
            description: 'Open an existing file',
            icon: '📂',
            keybinding: 'Ctrl+O',
            execute: () => {
                document.dispatchEvent(new CustomEvent('open-file-dialog'));
            }
        });

        this.registerCommand({
            id: 'file.save',
            title: 'Save',
            category: 'File',
            description: 'Save the current file',
            icon: '💾',
            keybinding: 'Ctrl+S',
            execute: () => {
                document.dispatchEvent(new CustomEvent('save-file'));
            }
        });

        this.registerCommand({
            id: 'file.saveAs',
            title: 'Save As...',
            category: 'File',
            description: 'Save the current file with a new name',
            icon: '💾',
            keybinding: 'Ctrl+Shift+S',
            execute: () => {
                document.dispatchEvent(new CustomEvent('save-file-as'));
            }
        });

        this.registerCommand({
            id: 'file.close',
            title: 'Close File',
            category: 'File',
            description: 'Close the current file',
            icon: '❌',
            keybinding: 'Ctrl+W',
            execute: () => {
                document.dispatchEvent(new CustomEvent('close-file'));
            }
        });

        this.registerCommand({
            id: 'file.closeAll',
            title: 'Close All Files',
            category: 'File',
            description: 'Close all open files',
            icon: '❌',
            execute: () => {
                document.dispatchEvent(new CustomEvent('close-all-files'));
            }
        });

        // Edit Commands
        this.registerCommand({
            id: 'edit.undo',
            title: 'Undo',
            category: 'Edit',
            description: 'Undo the last action',
            icon: '↶',
            keybinding: 'Ctrl+Z',
            execute: () => {
                document.dispatchEvent(new CustomEvent('editor-undo'));
            }
        });

        this.registerCommand({
            id: 'edit.redo',
            title: 'Redo',
            category: 'Edit',
            description: 'Redo the last undone action',
            icon: '↷',
            keybinding: 'Ctrl+Y',
            execute: () => {
                document.dispatchEvent(new CustomEvent('editor-redo'));
            }
        });

        this.registerCommand({
            id: 'edit.cut',
            title: 'Cut',
            category: 'Edit',
            description: 'Cut the selected text to clipboard',
            icon: '✂️',
            keybinding: 'Ctrl+X',
            execute: () => {
                document.dispatchEvent(new CustomEvent('editor-cut'));
            }
        });

        this.registerCommand({
            id: 'edit.copy',
            title: 'Copy',
            category: 'Edit',
            description: 'Copy the selected text to clipboard',
            icon: '📋',
            keybinding: 'Ctrl+C',
            execute: () => {
                document.dispatchEvent(new CustomEvent('editor-copy'));
            }
        });

        this.registerCommand({
            id: 'edit.paste',
            title: 'Paste',
            category: 'Edit',
            description: 'Paste text from clipboard',
            icon: '📋',
            keybinding: 'Ctrl+V',
            execute: () => {
                document.dispatchEvent(new CustomEvent('editor-paste'));
            }
        });

        this.registerCommand({
            id: 'edit.selectAll',
            title: 'Select All',
            category: 'Edit',
            description: 'Select all text in the current file',
            icon: '📄',
            keybinding: 'Ctrl+A',
            execute: () => {
                document.dispatchEvent(new CustomEvent('editor-select-all'));
            }
        });

        this.registerCommand({
            id: 'edit.find',
            title: 'Find',
            category: 'Edit',
            description: 'Find text in the current file',
            icon: '🔍',
            keybinding: 'Ctrl+F',
            execute: () => {
                document.dispatchEvent(new CustomEvent('editor-find'));
            }
        });

        this.registerCommand({
            id: 'edit.replace',
            title: 'Replace',
            category: 'Edit',
            description: 'Find and replace text in the current file',
            icon: '🔄',
            keybinding: 'Ctrl+H',
            execute: () => {
                document.dispatchEvent(new CustomEvent('editor-replace'));
            }
        });

        // View Commands
        this.registerCommand({
            id: 'view.toggleSidebar',
            title: 'Toggle Sidebar',
            category: 'View',
            description: 'Show or hide the sidebar',
            icon: '📁',
            keybinding: 'Ctrl+B',
            execute: () => {
                document.dispatchEvent(new CustomEvent('toggle-sidebar'));
            }
        });

        this.registerCommand({
            id: 'view.toggleTerminal',
            title: 'Toggle Terminal',
            category: 'View',
            description: 'Show or hide the integrated terminal',
            icon: '💻',
            keybinding: 'Ctrl+`',
            execute: () => {
                document.dispatchEvent(new CustomEvent('toggle-terminal'));
            }
        });

        this.registerCommand({
            id: 'view.toggleExplorer',
            title: 'Toggle Explorer',
            category: 'View',
            description: 'Show or hide the file explorer',
            icon: '📂',
            keybinding: 'Ctrl+Shift+E',
            execute: () => {
                document.dispatchEvent(new CustomEvent('toggle-explorer'));
            }
        });

        this.registerCommand({
            id: 'view.toggleSearch',
            title: 'Toggle Search',
            category: 'View',
            description: 'Show or hide the search panel',
            icon: '🔍',
            keybinding: 'Ctrl+Shift+F',
            execute: () => {
                document.dispatchEvent(new CustomEvent('toggle-search'));
            }
        });

        this.registerCommand({
            id: 'view.toggleGit',
            title: 'Toggle Git',
            category: 'View',
            description: 'Show or hide the Git panel',
            icon: '🔧',
            keybinding: 'Ctrl+Shift+G',
            execute: () => {
                document.dispatchEvent(new CustomEvent('toggle-git'));
            }
        });

        this.registerCommand({
            id: 'view.toggleDebug',
            title: 'Toggle Debug',
            category: 'View',
            description: 'Show or hide the debug panel',
            icon: '🐛',
            keybinding: 'Ctrl+Shift+D',
            execute: () => {
                document.dispatchEvent(new CustomEvent('toggle-debug'));
            }
        });

        // Editor Commands
        this.registerCommand({
            id: 'editor.splitHorizontal',
            title: 'Split Editor Horizontally',
            category: 'Editor',
            description: 'Split the editor horizontally',
            icon: '↔️',
            keybinding: 'Ctrl+\\',
            execute: () => {
                document.dispatchEvent(new CustomEvent('split-editor', {
                    detail: { orientation: 'horizontal' }
                }));
            }
        });

        this.registerCommand({
            id: 'editor.splitVertical',
            title: 'Split Editor Vertically',
            category: 'Editor',
            description: 'Split the editor vertically',
            icon: '↕️',
            keybinding: 'Ctrl+K Ctrl+\\',
            execute: () => {
                document.dispatchEvent(new CustomEvent('split-editor', {
                    detail: { orientation: 'vertical' }
                }));
            }
        });

        this.registerCommand({
            id: 'editor.closeGroup',
            title: 'Close Editor Group',
            category: 'Editor',
            description: 'Close the current editor group',
            icon: '❌',
            keybinding: 'Ctrl+K W',
            execute: () => {
                document.dispatchEvent(new CustomEvent('close-editor-group'));
            }
        });

        this.registerCommand({
            id: 'editor.nextGroup',
            title: 'Next Editor Group',
            category: 'Editor',
            description: 'Switch to the next editor group',
            icon: '➡️',
            keybinding: 'Ctrl+K Ctrl+→',
            execute: () => {
                document.dispatchEvent(new CustomEvent('next-editor-group'));
            }
        });

        this.registerCommand({
            id: 'editor.previousGroup',
            title: 'Previous Editor Group',
            category: 'Editor',
            description: 'Switch to the previous editor group',
            icon: '⬅️',
            keybinding: 'Ctrl+K Ctrl+←',
            execute: () => {
                document.dispatchEvent(new CustomEvent('previous-editor-group'));
            }
        });

        // Theme Commands
        this.registerCommand({
            id: 'theme.dark',
            title: 'Switch to Dark Theme',
            category: 'Theme',
            description: 'Switch to the dark theme',
            icon: '🌙',
            execute: () => {
                if (window.themeSystem) {
                    window.themeSystem.setTheme('vs-dark');
                }
            }
        });

        this.registerCommand({
            id: 'theme.light',
            title: 'Switch to Light Theme',
            category: 'Theme',
            description: 'Switch to the light theme',
            icon: '☀️',
            execute: () => {
                if (window.themeSystem) {
                    window.themeSystem.setTheme('vs-light');
                }
            }
        });

        this.registerCommand({
            id: 'theme.highContrast',
            title: 'Switch to High Contrast Theme',
            category: 'Theme',
            description: 'Switch to the high contrast theme',
            icon: '🔆',
            execute: () => {
                if (window.themeSystem) {
                    window.themeSystem.setTheme('hc-black');
                }
            }
        });

        // Git Commands
        this.registerCommand({
            id: 'git.init',
            title: 'Initialize Git Repository',
            category: 'Git',
            description: 'Initialize a new Git repository',
            icon: '🔧',
            execute: () => {
                document.dispatchEvent(new CustomEvent('git-init'));
            }
        });

        this.registerCommand({
            id: 'git.clone',
            title: 'Clone Repository',
            category: 'Git',
            description: 'Clone a Git repository',
            icon: '📥',
            execute: () => {
                document.dispatchEvent(new CustomEvent('git-clone'));
            }
        });

        this.registerCommand({
            id: 'git.status',
            title: 'Git Status',
            category: 'Git',
            description: 'Show the status of the Git repository',
            icon: '📊',
            execute: () => {
                document.dispatchEvent(new CustomEvent('git-status'));
            }
        });

        this.registerCommand({
            id: 'git.add',
            title: 'Git Add',
            category: 'Git',
            description: 'Add files to the Git staging area',
            icon: '➕',
            execute: () => {
                document.dispatchEvent(new CustomEvent('git-add'));
            }
        });

        this.registerCommand({
            id: 'git.commit',
            title: 'Git Commit',
            category: 'Git',
            description: 'Commit staged changes',
            icon: '✅',
            execute: () => {
                document.dispatchEvent(new CustomEvent('git-commit'));
            }
        });

        this.registerCommand({
            id: 'git.push',
            title: 'Git Push',
            category: 'Git',
            description: 'Push commits to the remote repository',
            icon: '📤',
            execute: () => {
                document.dispatchEvent(new CustomEvent('git-push'));
            }
        });

        this.registerCommand({
            id: 'git.pull',
            title: 'Git Pull',
            category: 'Git',
            description: 'Pull changes from the remote repository',
            icon: '📥',
            execute: () => {
                document.dispatchEvent(new CustomEvent('git-pull'));
            }
        });

        // Debug Commands
        this.registerCommand({
            id: 'debug.start',
            title: 'Start Debugging',
            category: 'Debug',
            description: 'Start debugging the current application',
            icon: '▶️',
            keybinding: 'F5',
            execute: () => {
                document.dispatchEvent(new CustomEvent('debug-start'));
            }
        });

        this.registerCommand({
            id: 'debug.stop',
            title: 'Stop Debugging',
            category: 'Debug',
            description: 'Stop the current debugging session',
            icon: '⏹️',
            keybinding: 'Shift+F5',
            execute: () => {
                document.dispatchEvent(new CustomEvent('debug-stop'));
            }
        });

        this.registerCommand({
            id: 'debug.restart',
            title: 'Restart Debugging',
            category: 'Debug',
            description: 'Restart the debugging session',
            icon: '🔄',
            keybinding: 'Ctrl+Shift+F5',
            execute: () => {
                document.dispatchEvent(new CustomEvent('debug-restart'));
            }
        });

        this.registerCommand({
            id: 'debug.stepOver',
            title: 'Step Over',
            category: 'Debug',
            description: 'Step over the current line',
            icon: '➡️',
            keybinding: 'F10',
            execute: () => {
                document.dispatchEvent(new CustomEvent('debug-step-over'));
            }
        });

        this.registerCommand({
            id: 'debug.stepInto',
            title: 'Step Into',
            category: 'Debug',
            description: 'Step into the current function',
            icon: '⬇️',
            keybinding: 'F11',
            execute: () => {
                document.dispatchEvent(new CustomEvent('debug-step-into'));
            }
        });

        this.registerCommand({
            id: 'debug.stepOut',
            title: 'Step Out',
            category: 'Debug',
            description: 'Step out of the current function',
            icon: '⬆️',
            keybinding: 'Shift+F11',
            execute: () => {
                document.dispatchEvent(new CustomEvent('debug-step-out'));
            }
        });

        // Terminal Commands
        this.registerCommand({
            id: 'terminal.new',
            title: 'New Terminal',
            category: 'Terminal',
            description: 'Create a new terminal instance',
            icon: '💻',
            keybinding: 'Ctrl+Shift+`',
            execute: () => {
                document.dispatchEvent(new CustomEvent('terminal-new'));
            }
        });

        this.registerCommand({
            id: 'terminal.split',
            title: 'Split Terminal',
            category: 'Terminal',
            description: 'Split the current terminal',
            icon: '↔️',
            keybinding: 'Ctrl+Shift+5',
            execute: () => {
                document.dispatchEvent(new CustomEvent('terminal-split'));
            }
        });

        // Settings Commands
        this.registerCommand({
            id: 'settings.open',
            title: 'Open Settings',
            category: 'Settings',
            description: 'Open the settings panel',
            icon: '⚙️',
            keybinding: 'Ctrl+,',
            execute: () => {
                document.dispatchEvent(new CustomEvent('open-settings'));
            }
        });

        this.registerCommand({
            id: 'settings.openKeyboardShortcuts',
            title: 'Open Keyboard Shortcuts',
            category: 'Settings',
            description: 'Open the keyboard shortcuts settings',
            icon: '⌨️',
            keybinding: 'Ctrl+K Ctrl+S',
            execute: () => {
                document.dispatchEvent(new CustomEvent('open-keyboard-shortcuts'));
            }
        });

        // Help Commands
        this.registerCommand({
            id: 'help.documentation',
            title: 'Documentation',
            category: 'Help',
            description: 'Open the documentation',
            icon: '📚',
            execute: () => {
                document.dispatchEvent(new CustomEvent('open-documentation'));
            }
        });

        this.registerCommand({
            id: 'help.keyboardShortcuts',
            title: 'Keyboard Shortcuts Reference',
            category: 'Help',
            description: 'Show the keyboard shortcuts reference',
            icon: '⌨️',
            execute: () => {
                this.showKeyboardShortcuts();
            }
        });

        this.registerCommand({
            id: 'help.about',
            title: 'About',
            category: 'Help',
            description: 'Show information about MyCopilot-IDE',
            icon: 'ℹ️',
            execute: () => {
                this.showAbout();
            }
        });

        // Command Palette Commands
        this.registerCommand({
            id: 'commandPalette.show',
            title: 'Show Command Palette',
            category: 'Command Palette',
            description: 'Show the command palette',
            icon: '⌘',
            keybinding: 'Ctrl+Shift+P',
            execute: () => {
                this.open();
            }
        });

        this.registerCommand({
            id: 'commandPalette.showFile',
            title: 'Show File Commands',
            category: 'Command Palette',
            description: 'Show file-related commands',
            icon: '📄',
            keybinding: 'Ctrl+P',
            execute: () => {
                this.openWithQuery('file.');
            }
        });

        this.registerCommand({
            id: 'commandPalette.showSymbols',
            title: 'Show Symbol Commands',
            category: 'Command Palette',
            description: 'Show symbol-related commands',
            icon: '🔍',
            keybinding: 'Ctrl+Shift+O',
            execute: () => {
                this.openWithQuery('symbol.');
            }
        });
    }

    registerCommand(command) {
        if (!command.id || !command.title || !command.execute) {
            console.error('Invalid command:', command);
            return false;
        }

        this.commands.set(command.id, command);

        // Add to category
        if (command.category) {
            if (!this.categories.has(command.category)) {
                this.categories.set(command.category, []);
            }
            this.categories.get(command.category).push(command.id);
        }

        // Register keybinding
        if (command.keybinding) {
            this.registerKeybinding(command.keybinding, command.id);
        }

        return true;
    }

    unregisterCommand(commandId) {
        const command = this.commands.get(commandId);
        if (!command) return false;

        // Remove from category
        if (command.category && this.categories.has(command.category)) {
            const categoryCommands = this.categories.get(command.category);
            const index = categoryCommands.indexOf(commandId);
            if (index > -1) {
                categoryCommands.splice(index, 1);
            }
        }

        // Remove keybinding
        if (command.keybinding) {
            this.unregisterKeybinding(command.keybinding);
        }

        this.commands.delete(commandId);
        return true;
    }

    registerKeybinding(keybinding, commandId) {
        this.keybindings.set(keybinding, commandId);
    }

    unregisterKeybinding(keybinding) {
        this.keybindings.delete(keybinding);
    }

    open(query = '') {
        this.isOpen = true;
        this.searchQuery = query;
        this.selectedIndex = 0;
        
        this.container.style.display = 'block';
        this.searchInput.value = query;
        this.searchInput.focus();
        
        this.handleSearchInput(query);
    }

    openWithQuery(query) {
        this.open(query);
    }

    close() {
        this.isOpen = false;
        this.container.style.display = 'none';
        this.searchQuery = '';
        this.filteredCommands = [];
        this.selectedIndex = 0;
    }

    handleGlobalKeydown(event) {
        // Check for command palette shortcut
        if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'P') {
            event.preventDefault();
            this.open();
            return;
        }

        // Check for file commands shortcut
        if ((event.ctrlKey || event.metaKey) && event.key === 'p' && !event.shiftKey) {
            event.preventDefault();
            this.open('file.');
            return;
        }

        // Check for symbol commands shortcut
        if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'O') {
            event.preventDefault();
            this.open('symbol.');
            return;
        }

        // Check for keyboard shortcuts shortcut
        if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'k' && event.shiftKey) {
            event.preventDefault();
            this.open('keyboard.');
            return;
        }

        // Check for registered keybindings
        const keybinding = this.getKeybindingString(event);
        const commandId = this.keybindings.get(keybinding);
        
        if (commandId) {
            event.preventDefault();
            this.executeCommand(commandId);
        }
    }

    handleCommandPaletteKeydown(event) {
        switch (event.key) {
            case 'Escape':
                event.preventDefault();
                this.close();
                break;

            case 'ArrowDown':
                event.preventDefault();
                this.selectNext();
                break;

            case 'ArrowUp':
                event.preventDefault();
                this.selectPrevious();
                break;

            case 'Enter':
                event.preventDefault();
                this.executeSelectedCommand();
                break;

            case 'Tab':
                event.preventDefault();
                this.selectNext();
                break;
        }
    }

    handleSearchInputKeydown(event) {
        // Prevent event bubbling to command palette handler
        event.stopPropagation();
    }

    handleSearchInput(query) {
        this.searchQuery = query;
        this.filteredCommands = this.filterCommands(query);
        this.selectedIndex = 0;
        this.renderResults();
    }

    filterCommands(query) {
        if (!query) {
            return Array.from(this.commands.values());
        }

        const lowerQuery = query.toLowerCase();
        const results = [];

        for (const command of this.commands.values()) {
            const score = this.calculateMatchScore(command, lowerQuery);
            if (score > 0) {
                results.push({ command, score });
            }
        }

        // Sort by score (higher is better)
        results.sort((a, b) => b.score - a.score);

        return results.map(result => result.command);
    }

    calculateMatchScore(command, query) {
        const title = command.title.toLowerCase();
        const description = command.description ? command.description.toLowerCase() : '';
        const category = command.category ? command.category.toLowerCase() : '';
        const id = command.id.toLowerCase();

        let score = 0;

        // Exact title match
        if (title === query) {
            score += 1000;
        }

        // Title starts with query
        if (title.startsWith(query)) {
            score += 500;
        }

        // Title contains query
        if (title.includes(query)) {
            score += 200;
        }

        // Description contains query
        if (description.includes(query)) {
            score += 100;
        }

        // Category contains query
        if (category.includes(query)) {
            score += 50;
        }

        // ID contains query
        if (id.includes(query)) {
            score += 25;
        }

        // Fuzzy match
        if (this.fuzzyMatch(title, query)) {
            score += 10;
        }

        return score;
    }

    fuzzyMatch(text, pattern) {
        const textLower = text.toLowerCase();
        const patternLower = pattern.toLowerCase();
        
        let patternIndex = 0;
        for (let i = 0; i < textLower.length && patternIndex < patternLower.length; i++) {
            if (textLower[i] === patternLower[patternIndex]) {
                patternIndex++;
            }
        }
        
        return patternIndex === patternLower.length;
    }

    renderResults() {
        this.resultsContainer.innerHTML = '';

        if (this.filteredCommands.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'command-palette-no-results';
            noResults.textContent = 'No commands found';
            this.resultsContainer.appendChild(noResults);
            return;
        }

        const visibleCommands = this.filteredCommands.slice(0, this.maxVisibleItems);
        const startIndex = Math.max(0, this.selectedIndex - Math.floor(this.maxVisibleItems / 2));
        const endIndex = Math.min(this.filteredCommands.length, startIndex + this.maxVisibleItems);

        for (let i = startIndex; i < endIndex; i++) {
            const command = this.filteredCommands[i];
            const isSelected = i === this.selectedIndex;

            const item = document.createElement('div');
            item.className = `command-palette-item ${isSelected ? 'selected' : ''}`;
            item.dataset.index = i;

            // Command icon
            const icon = document.createElement('span');
            icon.className = 'command-palette-icon';
            icon.textContent = command.icon || '⚙️';
            item.appendChild(icon);

            // Command content
            const content = document.createElement('div');
            content.className = 'command-palette-content';

            // Command title
            const title = document.createElement('div');
            title.className = 'command-palette-title';
            title.textContent = command.title;
            content.appendChild(title);

            // Command description
            if (command.description) {
                const description = document.createElement('div');
                description.className = 'command-palette-description';
                description.textContent = command.description;
                content.appendChild(description);
            }

            item.appendChild(content);

            // Command keybinding
            if (command.keybinding) {
                const keybinding = document.createElement('div');
                keybinding.className = 'command-palette-keybinding';
                keybinding.textContent = command.keybinding;
                item.appendChild(keybinding);
            }

            // Click handler
            item.onclick = () => {
                this.selectedIndex = i;
                this.executeSelectedCommand();
            };

            this.resultsContainer.appendChild(item);
        }

        // Scroll to selected item
        this.scrollToSelected();
    }

    selectNext() {
        if (this.filteredCommands.length === 0) return;
        
        this.selectedIndex = (this.selectedIndex + 1) % this.filteredCommands.length;
        this.renderResults();
    }

    selectPrevious() {
        if (this.filteredCommands.length === 0) return;
        
        this.selectedIndex = this.selectedIndex === 0 
            ? this.filteredCommands.length - 1 
            : this.selectedIndex - 1;
        this.renderResults();
    }

    scrollToSelected() {
        const selectedItem = this.resultsContainer.querySelector('.command-palette-item.selected');
        if (selectedItem) {
            selectedItem.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest'
            });
        }
    }

    executeSelectedCommand() {
        if (this.filteredCommands.length === 0) return;
        
        const selectedCommand = this.filteredCommands[this.selectedIndex];
        this.executeCommand(selectedCommand.id);
        this.close();
    }

    executeCommand(commandId, args = []) {
        const command = this.commands.get(commandId);
        if (!command) {
            console.error('Command not found:', commandId);
            return false;
        }

        try {
            command.execute(...args);
            return true;
        } catch (error) {
            console.error('Command execution failed:', commandId, error);
            return false;
        }
    }

    getKeybindingString(event) {
        const parts = [];
        
        if (event.ctrlKey || event.metaKey) {
            parts.push(event.ctrlKey ? 'Ctrl' : 'Cmd');
        }
        
        if (event.shiftKey) {
            parts.push('Shift');
        }
        
        if (event.altKey) {
            parts.push('Alt');
        }
        
        if (event.key && event.key.length === 1) {
            parts.push(event.key.toUpperCase());
        } else {
            parts.push(event.key);
        }
        
        return parts.join('+');
    }

    showKeyboardShortcuts() {
        const shortcuts = [];
        
        for (const [keybinding, commandId] of this.keybindings) {
            const command = this.commands.get(commandId);
            if (command) {
                shortcuts.push({
                    keybinding,
                    title: command.title,
                    category: command.category
                });
            }
        }

        // Sort by category
        shortcuts.sort((a, b) => {
            if (a.category !== b.category) {
                return (a.category || '').localeCompare(b.category || '');
            }
            return a.title.localeCompare(b.title);
        });

        // Create and show shortcuts dialog
        this.showShortcutsDialog(shortcuts);
    }

    showShortcutsDialog(shortcuts) {
        const dialog = document.createElement('div');
        dialog.className = 'shortcuts-dialog';
        dialog.innerHTML = `
            <div class="shortcuts-dialog-content">
                <div class="shortcuts-dialog-header">
                    <h2>Keyboard Shortcuts</h2>
                    <button class="shortcuts-dialog-close">×</button>
                </div>
                <div class="shortcuts-dialog-body">
                    ${this.renderShortcutsList(shortcuts)}
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        // Close button handler
        const closeButton = dialog.querySelector('.shortcuts-dialog-close');
        closeButton.onclick = () => dialog.remove();

        // Backdrop click handler
        dialog.onclick = (event) => {
            if (event.target === dialog) {
                dialog.remove();
            }
        };
    }

    renderShortcutsList(shortcuts) {
        const categories = {};
        
        shortcuts.forEach(shortcut => {
            const category = shortcut.category || 'Other';
            if (!categories[category]) {
                categories[category] = [];
            }
            categories[category].push(shortcut);
        });

        let html = '';
        
        for (const [category, categoryShortcuts] of Object.entries(categories)) {
            html += `
                <div class="shortcuts-category">
                    <h3>${category}</h3>
                    <div class="shortcuts-list">
                        ${categoryShortcuts.map(shortcut => `
                            <div class="shortcuts-item">
                                <span class="shortcuts-title">${shortcut.title}</span>
                                <span class="shortcuts-keybinding">${shortcut.keybinding}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        return html;
    }

    showAbout() {
        const about = document.createElement('div');
        about.className = 'about-dialog';
        about.innerHTML = `
            <div class="about-dialog-content">
                <div class="about-dialog-header">
                    <h2>About MyCopilot-IDE</h2>
                    <button class="about-dialog-close">×</button>
                </div>
                <div class="about-dialog-body">
                    <div class="about-logo">
                        <h1>MyCopilot-IDE</h1>
                    </div>
                    <div class="about-info">
                        <p>A comprehensive integrated development environment with AI-powered features.</p>
                        <p><strong>Version:</strong> 1.0.0</p>
                        <p><strong>Build:</strong> Professional Edition</p>
                        <p><strong>Features:</strong></p>
                        <ul>
                            <li>Multi-language support (36+ languages)</li>
                            <li>AI integrations (Amazon Q, GitHub Copilot, Ollama, LM Studio)</li>
                            <li>VS Code-level features and performance</li>
                            <li>Professional theme system</li>
                            <li>Advanced IntelliSense</li>
                            <li>Multi-window editor support</li>
                            <li>Git integration</li>
                            <li>Debugging capabilities</li>
                            <li>Extension marketplace</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(about);

        // Close button handler
        const closeButton = about.querySelector('.about-dialog-close');
        closeButton.onclick = () => about.remove();

        // Backdrop click handler
        about.onclick = (event) => {
            if (event.target === about) {
                about.remove();
            }
        };
    }

    // Public API
    getCommands() {
        return Array.from(this.commands.values());
    }

    getCommandsByCategory(category) {
        const categoryCommands = this.categories.get(category) || [];
        return categoryCommands.map(commandId => this.commands.get(commandId));
    }

    getCategories() {
        return Array.from(this.categories.keys());
    }

    getKeybindings() {
        return Array.from(this.keybindings.entries());
    }

    isCommandRegistered(commandId) {
        return this.commands.has(commandId);
    }

    getCommand(commandId) {
        return this.commands.get(commandId);
    }
}

// Global command palette system instance
window.commandPalette = new CommandPaletteSystem();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CommandPaletteSystem;
}
