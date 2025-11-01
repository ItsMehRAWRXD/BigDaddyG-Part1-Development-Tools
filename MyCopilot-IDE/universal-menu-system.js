/**
 * Universal Menu System for MyCopilot++ IDE
 * Original implementation - context menus and dropdowns for all IDE components
 */

class UniversalMenuSystem {
    constructor() {
        this.activeMenu = null;
        this.menuRegistry = new Map();
        this.contextMenus = new Map();
        this.init();
    }

    init() {
        console.log('[MenuSystem] Initializing universal menu system...');
        
        // Register all IDE menus
        this.registerEditorMenu();
        this.registerTabMenu();
        this.registerExplorerMenu();
        this.registerTerminalMenu();
        this.registerAIPaneMenu();
        this.registerStatusBarMenu();
        this.registerSidebarMenu();
        
        // Setup global event listeners
        this.setupGlobalListeners();
        
        console.log('[MenuSystem] Ready - All menus registered');
    }

    setupGlobalListeners() {
        // Close any open menu when clicking outside
        document.addEventListener('click', (e) => {
            if (this.activeMenu && !this.activeMenu.contains(e.target)) {
                this.closeActiveMenu();
            }
        });

        // Close menu on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeMenu) {
                this.closeActiveMenu();
            }
        });

        // Prevent context menu in certain areas
        document.addEventListener('contextmenu', (e) => {
            // Allow default context menu in input/textarea
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }
            
            e.preventDefault();
            this.handleContextMenu(e);
        });
    }

    handleContextMenu(e) {
        // Determine which context menu to show based on target
        const target = e.target.closest('[data-context-menu]');
        
        if (target) {
            const menuType = target.dataset.contextMenu;
            const menuConfig = this.contextMenus.get(menuType);
            
            if (menuConfig) {
                this.showContextMenu(menuConfig, e.clientX, e.clientY, target);
            }
        }
    }

    createMenu(config) {
        const menu = document.createElement('div');
        menu.className = 'universal-menu';
        menu.style.display = 'none';
        
        config.items.forEach(item => {
            if (item.type === 'separator') {
                const separator = document.createElement('div');
                separator.className = 'menu-separator';
                menu.appendChild(separator);
            } else {
                const menuItem = this.createMenuItem(item);
                menu.appendChild(menuItem);
            }
        });
        
        document.body.appendChild(menu);
        return menu;
    }

    createMenuItem(item) {
        const div = document.createElement('div');
        div.className = 'menu-item';
        
        if (item.disabled) {
            div.classList.add('disabled');
        }
        
        if (item.checked !== undefined) {
            div.classList.add('menu-checkbox');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = item.checked;
            div.appendChild(checkbox);
        }
        
        if (item.icon) {
            const icon = document.createElement('span');
            icon.className = 'menu-icon';
            icon.textContent = item.icon;
            div.appendChild(icon);
        }
        
        const label = document.createElement('span');
        label.className = 'menu-label';
        label.textContent = item.label;
        div.appendChild(label);
        
        if (item.shortcut) {
            const shortcut = document.createElement('span');
            shortcut.className = 'menu-shortcut';
            shortcut.textContent = item.shortcut;
            div.appendChild(shortcut);
        }
        
        if (item.submenu) {
            const arrow = document.createElement('span');
            arrow.className = 'menu-arrow';
            arrow.textContent = '▶';
            div.appendChild(arrow);
            
            // Create submenu (recursive)
            const submenu = this.createMenu({ items: item.submenu });
            submenu.classList.add('submenu');
            div.appendChild(submenu);
            
            div.addEventListener('mouseenter', () => {
                submenu.style.display = 'block';
                submenu.style.left = div.offsetWidth + 'px';
                submenu.style.top = '0';
            });
            
            div.addEventListener('mouseleave', (e) => {
                if (!submenu.contains(e.relatedTarget)) {
                    submenu.style.display = 'none';
                }
            });
        }
        
        if (item.action && !item.disabled) {
            div.addEventListener('click', (e) => {
                e.stopPropagation();
                item.action(e);
                this.closeActiveMenu();
            });
        }
        
        return div;
    }

    showMenu(menu, x, y) {
        this.closeActiveMenu();
        
        menu.style.display = 'block';
        menu.style.position = 'fixed';
        menu.style.left = x + 'px';
        menu.style.top = y + 'px';
        
        // Ensure menu stays on screen
        const rect = menu.getBoundingClientRect();
        if (rect.right > window.innerWidth) {
            menu.style.left = (window.innerWidth - rect.width - 10) + 'px';
        }
        if (rect.bottom > window.innerHeight) {
            menu.style.top = (window.innerHeight - rect.height - 10) + 'px';
        }
        
        this.activeMenu = menu;
    }

    showContextMenu(config, x, y, target) {
        const menu = this.createMenu(config);
        menu.dataset.target = target?.id || '';
        this.showMenu(menu, x, y);
    }

    closeActiveMenu() {
        if (this.activeMenu) {
            this.activeMenu.remove();
            this.activeMenu = null;
        }
    }

    // EDITOR MENU
    registerEditorMenu() {
        const config = {
            items: [
                { label: 'Cut', icon: '✂️', shortcut: 'Ctrl+X', action: () => document.execCommand('cut') },
                { label: 'Copy', icon: '📋', shortcut: 'Ctrl+C', action: () => document.execCommand('copy') },
                { label: 'Paste', icon: '📄', shortcut: 'Ctrl+V', action: () => document.execCommand('paste') },
                { type: 'separator' },
                { label: 'Find', icon: '🔍', shortcut: 'Ctrl+F', action: () => window.ide?.openSearch?.() },
                { label: 'Replace', icon: '🔄', shortcut: 'Ctrl+H', action: () => window.ide?.openReplace?.() },
                { type: 'separator' },
                { label: 'Go to Definition', icon: '➡️', shortcut: 'F12', action: () => window.ide?.goToDefinition?.() },
                { label: 'Go to References', shortcut: 'Shift+F12', action: () => window.ide?.findReferences?.() },
                { label: 'Rename Symbol', shortcut: 'F2', action: () => window.ide?.renameSymbol?.() },
                { type: 'separator' },
                { label: 'Format Document', icon: '✨', shortcut: 'Shift+Alt+F', action: () => window.ide?.formatDocument?.() },
                { label: 'Format Selection', shortcut: 'Ctrl+K Ctrl+F', action: () => window.ide?.formatSelection?.() },
                { type: 'separator' },
                { label: 'Toggle Comment', shortcut: 'Ctrl+/', action: () => window.ide?.toggleComment?.() },
                { label: 'Toggle Block Comment', shortcut: 'Shift+Alt+A', action: () => window.ide?.toggleBlockComment?.() },
                { type: 'separator' },
                { label: 'Command Palette...', icon: '⌘', shortcut: 'Ctrl+Shift+P', action: () => window.ide?.openCommandPalette?.() }
            ]
        };
        
        this.contextMenus.set('editor', config);
    }

    // TAB MENU
    registerTabMenu() {
        const config = {
            items: [
                { label: 'Close', shortcut: 'Ctrl+W', action: (e) => this.closeTab(e) },
                { label: 'Close Others', action: (e) => this.closeOtherTabs(e) },
                { label: 'Close to the Right', action: (e) => this.closeTabsToRight(e) },
                { label: 'Close Saved', shortcut: 'Ctrl+K U', action: () => this.closeSavedTabs() },
                { label: 'Close All', shortcut: 'Ctrl+K W', action: () => this.closeAllTabs() },
                { type: 'separator' },
                { label: 'Split Right', shortcut: 'Ctrl+\\', action: (e) => this.splitEditor(e, 'right') },
                { label: 'Split Down', action: (e) => this.splitEditor(e, 'down') },
                { type: 'separator' },
                { label: 'Copy Path', action: (e) => this.copyFilePath(e) },
                { label: 'Copy Relative Path', shortcut: 'Ctrl+K Ctrl+Shift+C', action: (e) => this.copyRelativePath(e) },
                { label: 'Reveal in Explorer', action: (e) => this.revealInExplorer(e) },
                { type: 'separator' },
                { label: 'Pin Tab', action: (e) => this.pinTab(e) },
                { label: 'Unpin Tab', action: (e) => this.unpinTab(e) }
            ]
        };
        
        this.contextMenus.set('tab', config);
    }

    // EXPLORER MENU
    registerExplorerMenu() {
        const config = {
            items: [
                { label: 'New File', icon: '📄', action: () => this.newFile() },
                { label: 'New Folder', icon: '📁', action: () => this.newFolder() },
                { type: 'separator' },
                { label: 'Open File', shortcut: 'Ctrl+O', action: () => this.openFile() },
                { label: 'Open Folder', shortcut: 'Ctrl+K Ctrl+O', action: () => this.openFolder() },
                { type: 'separator' },
                { label: 'Cut', shortcut: 'Ctrl+X', action: (e) => this.cutFile(e) },
                { label: 'Copy', shortcut: 'Ctrl+C', action: (e) => this.copyFile(e) },
                { label: 'Paste', shortcut: 'Ctrl+V', action: () => this.pasteFile() },
                { type: 'separator' },
                { label: 'Rename', shortcut: 'F2', action: (e) => this.renameFile(e) },
                { label: 'Delete', shortcut: 'Delete', action: (e) => this.deleteFile(e) },
                { type: 'separator' },
                { label: 'Reveal in File Explorer', action: (e) => this.revealInSystem(e) },
                { label: 'Copy Path', action: (e) => this.copyFilePath(e) },
                { label: 'Copy Relative Path', action: (e) => this.copyRelativePath(e) }
            ]
        };
        
        this.contextMenus.set('explorer', config);
    }

    // TERMINAL MENU
    registerTerminalMenu() {
        const config = {
            items: [
                { label: 'New Terminal', icon: '🖥️', shortcut: 'Ctrl+Shift+`', action: () => window.ide?.openTerminal?.() },
                { label: 'Split Terminal', shortcut: 'Ctrl+Shift+5', action: () => window.ide?.splitTerminal?.() },
                { type: 'separator' },
                { label: 'Copy', shortcut: 'Ctrl+C', action: () => document.execCommand('copy') },
                { label: 'Paste', shortcut: 'Ctrl+V', action: () => document.execCommand('paste') },
                { label: 'Select All', shortcut: 'Ctrl+A', action: () => document.execCommand('selectAll') },
                { type: 'separator' },
                { label: 'Clear Terminal', action: () => window.ide?.clearTerminal?.() },
                { label: 'Kill Terminal', action: () => window.ide?.killTerminal?.() },
                { type: 'separator' },
                {
                    label: 'Select Shell', 
                    submenu: [
                        { label: 'PowerShell', action: () => this.switchShell('powershell') },
                        { label: 'Command Prompt', action: () => this.switchShell('cmd') },
                        { label: 'Git Bash', action: () => this.switchShell('bash') },
                        { label: 'WSL', action: () => this.switchShell('wsl') }
                    ]
                }
            ]
        };
        
        this.contextMenus.set('terminal', config);
    }

    // AI PANE MENU
    registerAIPaneMenu() {
        const config = {
            items: [
                { label: 'Open Chat in Pane', action: () => window.aiPaneMenu?.openChatInPane() },
                { label: 'Close Chat', shortcut: 'Ctrl+W', action: () => window.aiPaneMenu?.closeChat() },
                { type: 'separator' },
                { label: 'Export Chat', icon: '💾', action: () => window.aiPaneMenu?.exportChat() },
                { label: 'Copy Request ID', action: () => window.aiPaneMenu?.copyRequestId() },
                { label: 'Give Feedback', icon: '📝', action: () => window.aiPaneMenu?.giveFeedback() },
                { type: 'separator' },
                { label: 'Chat Settings', icon: '⚙️', action: () => window.aiPaneMenu?.openChatSettings() },
                { type: 'separator' },
                { label: 'Show Opened Editors', action: () => window.aiPaneMenu?.showOpenedEditors() },
                { label: 'Close All', shortcut: 'Ctrl+K W', action: () => window.aiPaneMenu?.closeAllEditors() },
                { label: 'Close Saved', shortcut: 'Ctrl+K U', action: () => window.aiPaneMenu?.closeSavedEditors() },
                { type: 'separator' },
                { label: 'Enable Preview Editors', checked: false, action: (e) => this.togglePreviewEditors(e) },
                { type: 'separator' },
                { label: 'Maximize Group', shortcut: 'Ctrl+K Ctrl+M', action: () => window.aiPaneMenu?.maximizeGroup() },
                { label: 'Lock Group', checked: false, action: (e) => this.toggleLockGroup(e) },
                { type: 'separator' },
                { label: 'Configure Editors', action: () => window.aiPaneMenu?.configureEditors() }
            ]
        };
        
        this.contextMenus.set('aipane', config);
    }

    // STATUS BAR MENU
    registerStatusBarMenu() {
        const config = {
            items: [
                { label: 'Toggle Problems', action: () => window.ide?.toggleProblems?.() },
                { label: 'Toggle Output', action: () => window.outputConsole?.toggle() },
                { label: 'Toggle Terminal', shortcut: 'Ctrl+`', action: () => window.ide?.toggleTerminal?.() },
                { type: 'separator' },
                { label: 'Select Language Mode', action: () => window.ide?.selectLanguage?.() },
                { label: 'Select Encoding', action: () => window.ide?.selectEncoding?.() },
                { label: 'Select End of Line Sequence', action: () => window.ide?.selectEOL?.() },
                { type: 'separator' },
                { label: 'Editor Settings', action: () => window.ide?.openSettings?.('editor') }
            ]
        };
        
        this.contextMenus.set('statusbar', config);
    }

    // SIDEBAR MENU
    registerSidebarMenu() {
        const config = {
            items: [
                { label: 'Explorer', icon: '📁', shortcut: 'Ctrl+Shift+E', action: () => window.ide?.showExplorer?.() },
                { label: 'Search', icon: '🔍', shortcut: 'Ctrl+Shift+F', action: () => window.ide?.showSearch?.() },
                { label: 'Source Control', icon: '🔀', shortcut: 'Ctrl+Shift+G', action: () => window.ide?.showSourceControl?.() },
                { label: 'Run and Debug', icon: '▶️', shortcut: 'Ctrl+Shift+D', action: () => window.ide?.showDebug?.() },
                { label: 'Extensions', icon: '🧩', shortcut: 'Ctrl+Shift+X', action: () => window.ide?.showExtensions?.() },
                { type: 'separator' },
                { label: 'Move Sidebar Left', action: () => this.moveSidebar('left') },
                { label: 'Move Sidebar Right', action: () => this.moveSidebar('right') },
                { type: 'separator' },
                { label: 'Hide Sidebar', shortcut: 'Ctrl+B', action: () => window.ide?.toggleSidebar?.() }
            ]
        };
        
        this.contextMenus.set('sidebar', config);
    }

    // Action Methods
    closeTab(e) {
        const tab = e.target.closest('.tab');
        if (tab) tab.querySelector('.tab-close')?.click();
    }

    closeOtherTabs(e) {
        const tab = e.target.closest('.tab');
        document.querySelectorAll('.tab').forEach(t => {
            if (t !== tab) t.querySelector('.tab-close')?.click();
        });
    }

    closeTabsToRight(e) {
        const tab = e.target.closest('.tab');
        let found = false;
        document.querySelectorAll('.tab').forEach(t => {
            if (found) t.querySelector('.tab-close')?.click();
            if (t === tab) found = true;
        });
    }

    closeSavedTabs() {
        document.querySelectorAll('.tab:not(.dirty)').forEach(tab => {
            tab.querySelector('.tab-close')?.click();
        });
    }

    closeAllTabs() {
        document.querySelectorAll('.tab').forEach(tab => {
            tab.querySelector('.tab-close')?.click();
        });
    }

    splitEditor(e, direction) {
        window.ide?.showNotification?.(`Editor split ${direction}`);
    }

    copyFilePath(e) {
        const path = e.target.closest('[data-path]')?.dataset.path || '';
        navigator.clipboard.writeText(path);
        window.ide?.showNotification?.('Path copied');
    }

    copyRelativePath(e) {
        const path = e.target.closest('[data-path]')?.dataset.path || '';
        const relativePath = path.replace(/^.*[\\\/]/, '');
        navigator.clipboard.writeText(relativePath);
        window.ide?.showNotification?.('Relative path copied');
    }

    revealInExplorer(e) {
        window.ide?.showNotification?.('Revealing in explorer...');
    }

    pinTab(e) {
        const tab = e.target.closest('.tab');
        if (tab) tab.classList.add('pinned');
    }

    unpinTab(e) {
        const tab = e.target.closest('.tab');
        if (tab) tab.classList.remove('pinned');
    }

    newFile() {
        window.ide?.createNewFile?.();
    }

    newFolder() {
        window.ide?.createNewFolder?.();
    }

    openFile() {
        window.electronAPI?.invoke('show-open-dialog', {}).then(result => {
            if (!result.canceled && result.filePaths.length > 0) {
                window.ide?.openFile?.(result.filePaths[0]);
            }
        });
    }

    openFolder() {
        window.electronAPI?.invoke('show-open-dialog', { properties: ['openDirectory'] }).then(result => {
            if (!result.canceled && result.filePaths.length > 0) {
                window.ide?.openFolder?.(result.filePaths[0]);
            }
        });
    }

    switchShell(shell) {
        window.ide?.showNotification?.(`Switched to ${shell}`);
    }

    togglePreviewEditors(e) {
        const checkbox = e.target.querySelector('input[type="checkbox"]');
        if (checkbox) {
            checkbox.checked = !checkbox.checked;
            localStorage.setItem('previewEditors', checkbox.checked);
        }
    }

    toggleLockGroup(e) {
        const checkbox = e.target.querySelector('input[type="checkbox"]');
        if (checkbox) {
            checkbox.checked = !checkbox.checked;
            localStorage.setItem('lockGroup', checkbox.checked);
        }
    }

    moveSidebar(direction) {
        window.ide?.showNotification?.(`Sidebar moved to ${direction}`);
    }
}

// Initialize
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.universalMenuSystem = new UniversalMenuSystem();
        });
    } else {
        window.universalMenuSystem = new UniversalMenuSystem();
    }
}

