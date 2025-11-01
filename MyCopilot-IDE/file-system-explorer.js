/**
 * File System Explorer - Full Drive Access
 * Browse and navigate entire file system (C:\, D:\, all drives)
 */

class FileSystemExplorer {
    constructor() {
        this.currentPath = this.getInitialPath();
        this.drives = [];
        this.expandedFolders = new Set();
        this.fileWatchers = new Map();
        
        this.init();
    }

    getInitialPath() {
        // Start from IDE root or user's home directory
        if (typeof __dirname !== 'undefined') {
            return __dirname;
        }
        return 'D:\\MyCopilot-IDE';
    }

    async init() {
        console.log('[FileExplorer] Initializing file system explorer...');
        await this.detectDrives();
        this.setupFileTree();
    }

    async detectDrives() {
        console.log('[FileExplorer] Detecting available drives...');
        
        // Common drive letters
        const possibleDrives = 'CDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        
        for (const letter of possibleDrives) {
            const drivePath = `${letter}:\\`;
            
            if (await this.pathExists(drivePath)) {
                const info = await this.getDriveInfo(drivePath);
                this.drives.push({
                    letter,
                    path: drivePath,
                    label: info.label || `${letter}: Drive`,
                    type: info.type || 'Fixed',
                    freeSpace: info.freeSpace,
                    totalSpace: info.totalSpace
                });
            }
        }
        
        console.log(`[FileExplorer] Found ${this.drives.length} drives:`, this.drives.map(d => d.letter).join(', '));
    }

    async pathExists(path) {
        try {
            if (window.electronAPI && window.electronAPI.pathExists) {
                return await window.electronAPI.pathExists(path);
            }
            
            // Fallback for web version - always return true
            return true;
        } catch (error) {
            return false;
        }
    }

    async getDriveInfo(drivePath) {
        try {
            if (window.electronAPI && window.electronAPI.getDriveInfo) {
                return await window.electronAPI.getDriveInfo(drivePath);
            }
            
            return { label: '', type: 'Fixed', freeSpace: 0, totalSpace: 0 };
        } catch (error) {
            return { label: '', type: 'Fixed', freeSpace: 0, totalSpace: 0 };
        }
    }

    async setupFileTree() {
        const fileTree = document.getElementById('fileTree');
        if (!fileTree) return;
        
        // Clear existing content
        fileTree.innerHTML = '';
        
        // Add drives section
        const drivesSection = this.createDrivesSection();
        fileTree.appendChild(drivesSection);
        
        // Add quick access section
        const quickAccessSection = await this.createQuickAccessSection();
        fileTree.appendChild(quickAccessSection);
        
        // Add current folder section
        const currentFolderSection = this.createCurrentFolderSection();
        fileTree.appendChild(currentFolderSection);
    }

    createDrivesSection() {
        const section = document.createElement('div');
        section.className = 'file-tree-section';
        
        const header = document.createElement('div');
        header.className = 'tree-section-header';
        header.innerHTML = `
            <span class="section-icon">💾</span>
            <span class="section-title">Drives</span>
        `;
        section.appendChild(header);
        
        const drivesContainer = document.createElement('div');
        drivesContainer.className = 'tree-section-content';
        
        this.drives.forEach(drive => {
            const driveItem = this.createDriveItem(drive);
            drivesContainer.appendChild(driveItem);
        });
        
        section.appendChild(drivesContainer);
        return section;
    }

    createDriveItem(drive) {
        const item = document.createElement('div');
        item.className = 'tree-item drive-item';
        item.dataset.path = drive.path;
        
        const freeSpaceGB = (drive.freeSpace / (1024**3)).toFixed(1);
        const totalSpaceGB = (drive.totalSpace / (1024**3)).toFixed(1);
        const spaceInfo = drive.totalSpace > 0 ? ` (${freeSpaceGB} GB free of ${totalSpaceGB} GB)` : '';
        
        item.innerHTML = `
            <svg class="expand-icon" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M4 2l4 4-4 4V2z"/>
            </svg>
            <span class="file-icon">💾</span>
            <span class="file-name">${drive.letter}:\\ ${drive.label}</span>
            <span class="drive-info">${spaceInfo}</span>
        `;
        
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleFolder(drive.path, item);
        });
        
        return item;
    }

    async createQuickAccessSection() {
        const section = document.createElement('div');
        section.className = 'file-tree-section';
        
        const header = document.createElement('div');
        header.className = 'tree-section-header';
        header.innerHTML = `
            <span class="section-icon">⭐</span>
            <span class="section-title">Quick Access</span>
        `;
        section.appendChild(header);
        
        const quickAccessContainer = document.createElement('div');
        quickAccessContainer.className = 'tree-section-content';
        
        const quickAccessPaths = await this.getQuickAccessPaths();
        
        quickAccessPaths.forEach(({ name, path, icon }) => {
            const item = document.createElement('div');
            item.className = 'tree-item quick-access-item';
            item.dataset.path = path;
            
            item.innerHTML = `
                <span class="file-icon">${icon}</span>
                <span class="file-name">${name}</span>
            `;
            
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                this.navigateToPath(path);
            });
            
            quickAccessContainer.appendChild(item);
        });
        
        section.appendChild(quickAccessContainer);
        return section;
    }

    async getQuickAccessPaths() {
        const userProfile = await this.getUserProfilePath();
        
        return [
            { name: 'Home', path: userProfile, icon: '🏠' },
            { name: 'Desktop', path: `${userProfile}\\Desktop`, icon: '🖥️' },
            { name: 'Documents', path: `${userProfile}\\Documents`, icon: '📄' },
            { name: 'Downloads', path: `${userProfile}\\Downloads`, icon: '📥' },
            { name: 'Pictures', path: `${userProfile}\\Pictures`, icon: '🖼️' },
            { name: 'Music', path: `${userProfile}\\Music`, icon: '🎵' },
            { name: 'Videos', path: `${userProfile}\\Videos`, icon: '🎬' },
            { name: 'IDE Root', path: 'D:\\MyCopilot-IDE', icon: '⚡' }
        ];
    }

    async getUserProfilePath() {
        // Try to get from environment or use default
        if (window.electronAPI && window.electronAPI.getUserProfile) {
            return await window.electronAPI.getUserProfile();
        }
        return 'C:\\Users\\' + (window.navigator.userAgent.match(/Windows NT.*?\\(([^)]+)\\)/) || ['', 'User'])[1];
    }

    createCurrentFolderSection() {
        const section = document.createElement('div');
        section.className = 'file-tree-section';
        section.id = 'currentFolderSection';
        
        const header = document.createElement('div');
        header.className = 'tree-section-header';
        header.innerHTML = `
            <span class="section-icon">📁</span>
            <span class="section-title">Current Folder</span>
            <div class="section-actions">
                <button class="section-action-btn" id="refreshFolderBtn" title="Refresh">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M13.5 2l-1 1A6 6 0 1 0 14 8h-2a4 4 0 1 1-1.5-3.1L9 6h4.5V1.5z"/>
                    </svg>
                </button>
                <button class="section-action-btn" id="navigateUpBtn" title="Go Up">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M8 12V4M8 4l-4 4M8 4l4 4"/>
                    </svg>
                </button>
            </div>
        `;
        section.appendChild(header);
        
        const pathBar = document.createElement('div');
        pathBar.className = 'path-bar';
        pathBar.innerHTML = `
            <input type="text" class="path-input" id="pathInput" value="${this.currentPath}" placeholder="Enter path...">
            <button class="path-go-btn" id="pathGoBtn">Go</button>
        `;
        section.appendChild(pathBar);
        
        const folderContainer = document.createElement('div');
        folderContainer.className = 'tree-section-content';
        folderContainer.id = 'currentFolderContent';
        section.appendChild(folderContainer);
        
        // Setup event listeners
        setTimeout(() => {
            document.getElementById('refreshFolderBtn')?.addEventListener('click', () => this.refreshCurrentFolder());
            document.getElementById('navigateUpBtn')?.addEventListener('click', () => this.navigateUp());
            document.getElementById('pathGoBtn')?.addEventListener('click', () => this.navigateToPathFromInput());
            document.getElementById('pathInput')?.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.navigateToPathFromInput();
            });
        }, 100);
        
        // Load initial folder
        this.loadFolder(this.currentPath, folderContainer);
        
        return section;
    }

    async navigateToPath(path) {
        this.currentPath = path;
        const pathInput = document.getElementById('pathInput');
        if (pathInput) pathInput.value = path;
        
        const folderContainer = document.getElementById('currentFolderContent');
        if (folderContainer) {
            await this.loadFolder(path, folderContainer);
        }
    }

    navigateToPathFromInput() {
        const pathInput = document.getElementById('pathInput');
        if (pathInput) {
            this.navigateToPath(pathInput.value);
        }
    }

    navigateUp() {
        const parentPath = this.getParentPath(this.currentPath);
        if (parentPath) {
            this.navigateToPath(parentPath);
        }
    }

    getParentPath(path) {
        // Remove trailing slash
        path = path.replace(/\\$/, '');
        
        // Check if it's a root drive
        if (path.match(/^[A-Z]:$/i)) {
            return null; // Can't go up from root
        }
        
        // Get parent directory
        const lastSlash = path.lastIndexOf('\\');
        if (lastSlash === -1) return null;
        
        let parent = path.substring(0, lastSlash);
        
        // If parent is just "C:", add backslash
        if (parent.match(/^[A-Z]:$/i)) {
            parent += '\\';
        }
        
        return parent;
    }

    refreshCurrentFolder() {
        this.navigateToPath(this.currentPath);
    }

    async toggleFolder(path, itemElement) {
        const childrenContainer = itemElement.nextElementSibling;
        
        if (childrenContainer && childrenContainer.classList.contains('tree-children')) {
            // Already loaded, just toggle
            childrenContainer.classList.toggle('show');
            itemElement.classList.toggle('expanded');
        } else {
            // Load children
            itemElement.classList.add('expanded');
            const children = await this.loadFolderContents(path);
            const childrenContainer = this.createChildrenContainer(children, path);
            itemElement.after(childrenContainer);
        }
    }

    async loadFolder(path, container) {
        container.innerHTML = '<div class="loading-indicator">Loading...</div>';
        
        try {
            const contents = await this.loadFolderContents(path);
            container.innerHTML = '';
            
            contents.forEach(item => {
                const itemElement = this.createFileTreeItem(item);
                container.appendChild(itemElement);
            });
            
            if (contents.length === 0) {
                container.innerHTML = '<div class="empty-folder">Empty folder</div>';
            }
        } catch (error) {
            container.innerHTML = `<div class="error-message">Error: ${error.message}</div>`;
        }
    }

    async loadFolderContents(path) {
        try {
            if (window.electronAPI && window.electronAPI.readDirectory) {
                return await window.electronAPI.readDirectory(path);
            }
            
            // Fallback: return demo data
            return [
                { name: 'folder1', type: 'directory', path: `${path}\\folder1` },
                { name: 'file.txt', type: 'file', path: `${path}\\file.txt`, size: 1024 }
            ];
        } catch (error) {
            console.error('[FileExplorer] Error reading directory:', error);
            throw error;
        }
    }

    createFileTreeItem(item) {
        const itemElement = document.createElement('div');
        itemElement.className = 'tree-item';
        itemElement.dataset.path = item.path;
        
        const icon = this.getFileIcon(item);
        const expandIcon = item.type === 'directory' ? 
            '<svg class="expand-icon" width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M4 2l4 4-4 4V2z"/></svg>' : 
            '<span class="expand-icon-placeholder"></span>';
        
        itemElement.innerHTML = `
            ${expandIcon}
            <span class="file-icon">${icon}</span>
            <span class="file-name">${item.name}</span>
        `;
        
        if (item.type === 'directory') {
            itemElement.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleFolder(item.path, itemElement);
            });
        } else {
            // Single-click to open file (like VS Code)
            itemElement.addEventListener('click', (e) => {
                e.stopPropagation();
                this.openFile(item.path, item.name);
            });
            
            // Also support double-click
            itemElement.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                this.openFile(item.path, item.name);
            });
        }
        
        // Context menu
        itemElement.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showContextMenu(e, item);
        });
        
        return itemElement;
    }

    createChildrenContainer(children, parentPath) {
        const container = document.createElement('div');
        container.className = 'tree-children show';
        
        children.forEach(item => {
            const itemElement = this.createFileTreeItem(item);
            container.appendChild(itemElement);
        });
        
        return container;
    }

    getFileIcon(item) {
        if (item.type === 'directory') {
            return '📁';
        }
        
        const ext = item.name.split('.').pop().toLowerCase();
        const iconMap = {
            'js': '📜', 'ts': '📘', 'py': '🐍', 'java': '☕',
            'cs': '🔷', 'cpp': '⚙️', 'c': '🔧', 'h': '📋',
            'rs': '🦀', 'go': '🐹', 'rb': '💎', 'php': '🐘',
            'html': '🌐', 'css': '🎨', 'json': '📋', 'xml': '📄',
            'md': '📝', 'txt': '📄', 'pdf': '📕', 'doc': '📘',
            'zip': '📦', 'rar': '📦', '7z': '📦',
            'png': '🖼️', 'jpg': '🖼️', 'gif': '🖼️', 'svg': '🖼️',
            'mp3': '🎵', 'wav': '🎵', 'mp4': '🎬', 'avi': '🎬',
            'ps1': '⚡', 'psm1': '⚡', 'bat': '⚙️', 'cmd': '⚙️',
            'exe': '⚙️', 'dll': '📚', 'so': '📚'
        };
        
        return iconMap[ext] || '📄';
    }

    async openFile(filePath, fileName) {
        console.log('[FileExplorer] Opening file:', filePath);
        
        try {
            // ✅ CHECK IF IDE IS READY
            if (!window.ideReady) {
                console.warn('[FileExplorer] IDE not ready yet, waiting...');
                
                // Wait for IDE to be ready (max 10 seconds)
                let attempts = 0;
                while (!window.ideReady && attempts < 100) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                    attempts++;
                }
                
                if (!window.ideReady) {
                    throw new Error('IDE initialization timed out. Please refresh the page.');
                }
                
                console.log('[FileExplorer] IDE ready after waiting');
            }
            
            // Read file content
            let content = '';
            
            if (window.electronAPI && window.electronAPI.readFile) {
                const result = await window.electronAPI.readFile(filePath);
                if (result.success) {
                    content = result.content;
                } else {
                    throw new Error(result.error || 'Failed to read file');
                }
            } else {
                throw new Error('electronAPI not available');
            }
            
            // Get file name if not provided
            if (!fileName) {
                fileName = filePath.split('\\').pop();
            }
            
            // Detect language from file extension
            const language = this.detectLanguage(fileName);
            
            // Open in tab manager
            if (window.ide && window.ide.tabManager) {
                console.log('[FileExplorer] Opening in tab manager:', fileName);
                window.ide.tabManager.openFile(filePath, content, language);
            } else {
                console.error('[FileExplorer] TabManager not available!');
                throw new Error('Editor not initialized. Please wait and try again.');
            }
            
            // Trigger file open event for any listeners
            const event = new CustomEvent('fileOpen', {
                detail: { path: filePath, content: content, language: language }
            });
            document.dispatchEvent(event);
            
        } catch (error) {
            console.error('[FileExplorer] Error opening file:', error);
            alert(`Error opening file: ${error.message}`);
        }
    }
    
    detectLanguage(fileName) {
        const ext = fileName.split('.').pop().toLowerCase();
        const languageMap = {
            'js': 'javascript',
            'ts': 'typescript',
            'tsx': 'typescript',
            'jsx': 'javascript',
            'py': 'python',
            'java': 'java',
            'c': 'c',
            'cpp': 'cpp',
            'cs': 'csharp',
            'rs': 'rust',
            'go': 'go',
            'rb': 'ruby',
            'php': 'php',
            'html': 'html',
            'htm': 'html',
            'css': 'css',
            'scss': 'scss',
            'sass': 'sass',
            'less': 'less',
            'json': 'json',
            'xml': 'xml',
            'yaml': 'yaml',
            'yml': 'yaml',
            'md': 'markdown',
            'sql': 'sql',
            'sh': 'shell',
            'bash': 'shell',
            'ps1': 'powershell',
            'psm1': 'powershell',
            'bat': 'bat',
            'cmd': 'bat',
            'dockerfile': 'dockerfile',
            'txt': 'plaintext'
        };
        
        return languageMap[ext] || 'plaintext';
    }

    showContextMenu(event, item) {
        console.log('[FileExplorer] Showing context menu for:', item.name);
        
        // Remove any existing context menu
        this.closeContextMenu();
        
        // Create context menu
        const menu = document.createElement('div');
        menu.className = 'file-context-menu';
        menu.id = 'fileContextMenu';
        
        // Position menu
        menu.style.left = event.clientX + 'px';
        menu.style.top = event.clientY + 'px';
        
        // Build menu items based on file type
        const menuItems = this.getContextMenuItems(item);
        
        menuItems.forEach(({ label, icon, action, separator }) => {
            if (separator) {
                const sep = document.createElement('div');
                sep.className = 'context-menu-separator';
                menu.appendChild(sep);
            } else {
                const menuItem = document.createElement('div');
                menuItem.className = 'file-context-menu-item';
                menuItem.innerHTML = `
                    ${icon ? `<span class="context-menu-icon">${icon}</span>` : ''}
                    <span class="context-menu-label">${label}</span>
                `;
                menuItem.addEventListener('click', () => {
                    action(item);
                    this.closeContextMenu();
                });
                menu.appendChild(menuItem);
            }
        });
        
        document.body.appendChild(menu);
        
        // Close on click outside
        setTimeout(() => {
            document.addEventListener('click', this.contextMenuCloseHandler);
        }, 0);
    }
    
    getContextMenuItems(item) {
        const isFile = item.type === 'file';
        const isDirectory = item.type === 'directory';
        
        const items = [];
        
        if (isFile) {
            items.push(
                { label: 'Open', icon: '📂', action: (item) => this.openFile(item.path) },
                { label: 'Open in New Tab', icon: '📑', action: (item) => this.openFileInNewTab(item.path) },
                { label: 'Open With...', icon: '🔧', action: (item) => this.openFileWith(item.path) },
                { separator: true },
                { label: 'Reveal in File Explorer', icon: '🗂️', action: (item) => this.revealInExplorer(item.path) },
                { separator: true },
                { label: 'Copy Path', icon: '📋', action: (item) => this.copyPath(item.path) },
                { label: 'Copy Relative Path', icon: '📋', action: (item) => this.copyRelativePath(item.path) },
                { separator: true },
                { label: 'Rename', icon: '✏️', action: (item) => this.renameItem(item) },
                { label: 'Delete', icon: '🗑️', action: (item) => this.deleteItem(item) },
                { separator: true },
                { label: 'Cut', icon: '✂️', action: (item) => this.cutItem(item) },
                { label: 'Copy', icon: '📄', action: (item) => this.copyItem(item) },
                { separator: true },
                    { label: 'Properties', icon: 'ℹ️', action: (item) => this.showProperties(item) },
                    { separator: true },
                    { label: 'Show Local History', icon: '📜', action: (item) => this.showLocalHistory(item.path) }
                );
            } else if (isDirectory) {
            items.push(
                { label: 'Open Folder', icon: '📂', action: (item) => this.navigateToPath(item.path) },
                { label: 'Open in Integrated Terminal', icon: '⚡', action: (item) => this.openInTerminal(item.path) },
                { separator: true },
                { label: 'New File', icon: '📄', action: (item) => this.createNewFile(item.path) },
                { label: 'New Folder', icon: '📁', action: (item) => this.createNewFolder(item.path) },
                { separator: true },
                { label: 'Reveal in File Explorer', icon: '🗂️', action: (item) => this.revealInExplorer(item.path) },
                { separator: true },
                { label: 'Copy Path', icon: '📋', action: (item) => this.copyPath(item.path) },
                { label: 'Copy Relative Path', icon: '📋', action: (item) => this.copyRelativePath(item.path) },
                { separator: true },
                { label: 'Rename', icon: '✏️', action: (item) => this.renameItem(item) },
                { label: 'Delete', icon: '🗑️', action: (item) => this.deleteItem(item) },
                { separator: true },
                { label: 'Cut', icon: '✂️', action: (item) => this.cutItem(item) },
                { label: 'Copy', icon: '📄', action: (item) => this.copyItem(item) },
                { separator: true },
                { label: 'Find in Folder', icon: '🔍', action: (item) => this.findInFolder(item.path) },
                { separator: true },
                { label: 'Properties', icon: 'ℹ️', action: (item) => this.showProperties(item) }
            );
        }
        
        return items;
    }
    
    contextMenuCloseHandler = () => {
        this.closeContextMenu();
    };
    
    closeContextMenu() {
        const menu = document.getElementById('fileContextMenu');
        if (menu) {
            menu.remove();
        }
        document.removeEventListener('click', this.contextMenuCloseHandler);
    }
    
    // ========== CONTEXT MENU ACTIONS ==========
    
    openFileInNewTab(filePath) {
        console.log('[FileExplorer] Open in new tab:', filePath);
        if (window.ide && window.ide.tabManager) {
            window.ide.tabManager.openFile(filePath, '', this.detectLanguage(filePath));
        }
    }
    
    openFileWith(filePath) {
        console.log('[FileExplorer] Open with:', filePath);
        // Show editor selector modal
        if (window.ide && window.ide.versionSelector) {
            window.ide.versionSelector.show();
        }
        this.openFile(filePath);
    }
    
    revealInExplorer(path) {
        console.log('[FileExplorer] Reveal in explorer:', path);
        if (window.electronAPI && window.electronAPI.showItemInFolder) {
            window.electronAPI.showItemInFolder(path);
        } else {
            alert(`Path: ${path}\n\n(Requires Electron to open native file explorer)`);
        }
    }
    
    copyPath(path) {
        console.log('[FileExplorer] Copy path:', path);
        navigator.clipboard.writeText(path).then(() => {
            this.showNotification('Path copied to clipboard');
        });
    }
    
    copyRelativePath(path) {
        console.log('[FileExplorer] Copy relative path:', path);
        const relativePath = path.replace(this.currentPath, '').replace(/^\\/, '');
        navigator.clipboard.writeText(relativePath).then(() => {
            this.showNotification('Relative path copied to clipboard');
        });
    }
    
    async renameItem(item) {
        const newName = prompt(`Rename ${item.type}:`, item.name);
        if (!newName || newName === item.name) return;
        
        const parentPath = this.getParentPath(item.path);
        const newPath = `${parentPath}\\${newName}`;
        
        try {
            if (window.electronAPI && window.electronAPI.renameFile) {
                const result = await window.electronAPI.renameFile(item.path, newPath);
                if (result.success) {
                    this.showNotification(`Renamed to ${newName}`);
                    this.refreshCurrentFolder();
                } else {
                    alert(`Failed to rename: ${result.error}`);
                }
            } else {
                alert('Rename requires Electron API');
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    }
    
    async deleteItem(item) {
        const confirmed = confirm(`Delete ${item.name}?\n\nThis action cannot be undone.`);
        if (!confirmed) return;
        
        try {
            if (window.electronAPI && window.electronAPI.deleteFile) {
                const result = await window.electronAPI.deleteFile(item.path);
                if (result.success) {
                    this.showNotification(`Deleted ${item.name}`);
                    this.refreshCurrentFolder();
                } else {
                    alert(`Failed to delete: ${result.error}`);
                }
            } else {
                alert('Delete requires Electron API');
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    }
    
    cutItem(item) {
        console.log('[FileExplorer] Cut:', item.path);
        this.clipboard = { path: item.path, action: 'cut' };
        this.showNotification(`Cut: ${item.name}`);
    }
    
    copyItem(item) {
        console.log('[FileExplorer] Copy:', item.path);
        this.clipboard = { path: item.path, action: 'copy' };
        this.showNotification(`Copied: ${item.name}`);
    }
    
    openInTerminal(path) {
        console.log('[FileExplorer] Open in terminal:', path);
        if (window.ide) {
            window.ide.newTerminal();
            // Set working directory
            setTimeout(() => {
                if (window.terminalManager) {
                    const activeTerminal = window.terminalManager.terminals.find(
                        t => t.id === window.terminalManager.activeTerminalId
                    );
                    if (activeTerminal) {
                        activeTerminal.workingDirectory = path;
                    }
                }
            }, 100);
        }
    }
    
    async createNewFile(parentPath) {
        const fileName = prompt('Enter file name:');
        if (!fileName) return;
        
        const filePath = `${parentPath}\\${fileName}`;
        
        try {
            if (window.electronAPI && window.electronAPI.writeFile) {
                const result = await window.electronAPI.writeFile(filePath, '');
                if (result.success) {
                    this.showNotification(`Created: ${fileName}`);
                    this.refreshCurrentFolder();
                    this.openFile(filePath);
                } else {
                    alert(`Failed to create file: ${result.error}`);
                }
            } else {
                alert('Create file requires Electron API');
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    }
    
    async createNewFolder(parentPath) {
        const folderName = prompt('Enter folder name:');
        if (!folderName) return;
        
        const folderPath = `${parentPath}\\${folderName}`;
        
        try {
            if (window.electronAPI && window.electronAPI.createDirectory) {
                const result = await window.electronAPI.createDirectory(folderPath);
                if (result.success) {
                    this.showNotification(`Created folder: ${folderName}`);
                    this.refreshCurrentFolder();
                } else {
                    alert(`Failed to create folder: ${result.error}`);
                }
            } else {
                alert('Create folder requires Electron API');
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    }
    
    findInFolder(path) {
        console.log('[FileExplorer] Find in folder:', path);
        if (window.ide && window.ide.openSearchPanel) {
            window.ide.openSearchPanel();
            // Set search path
            setTimeout(() => {
                const searchPathInput = document.getElementById('searchPath');
                if (searchPathInput) {
                    searchPathInput.value = path;
                }
            }, 100);
        }
    }
    
    async showProperties(item) {
        console.log('[FileExplorer] Properties:', item.path);
        
        try {
            let stats = null;
            if (window.electronAPI && window.electronAPI.getFileStats) {
                const result = await window.electronAPI.getFileStats(item.path);
                if (result.success) {
                    stats = result.stats;
                }
            }
            
            const modal = document.createElement('div');
            modal.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.7);
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
            `;
            
            modal.innerHTML = `
                <div style="background: #1e1e1e; padding: 30px; border-radius: 8px; min-width: 400px; max-width: 600px; color: #d4d4d4;">
                    <h2 style="margin: 0 0 20px; color: #fff;">Properties</h2>
                    
                    <div style="margin-bottom: 15px;">
                        <strong>Name:</strong> ${item.name}
                    </div>
                    <div style="margin-bottom: 15px;">
                        <strong>Type:</strong> ${item.type === 'file' ? 'File' : 'Folder'}
                    </div>
                    <div style="margin-bottom: 15px;">
                        <strong>Path:</strong><br>
                        <code style="background: #252526; padding: 8px; border-radius: 4px; display: block; word-break: break-all;">${item.path}</code>
                    </div>
                    
                    ${stats ? `
                        <div style="margin-bottom: 15px;">
                            <strong>Size:</strong> ${this.formatFileSize(stats.size)}
                        </div>
                        <div style="margin-bottom: 15px;">
                            <strong>Created:</strong> ${new Date(stats.created).toLocaleString()}
                        </div>
                        <div style="margin-bottom: 15px;">
                            <strong>Modified:</strong> ${new Date(stats.modified).toLocaleString()}
                        </div>
                        <div style="margin-bottom: 15px;">
                            <strong>Accessed:</strong> ${new Date(stats.accessed).toLocaleString()}
                        </div>
                    ` : ''}
                    
                    <div style="display: flex; justify-content: flex-end; margin-top: 20px;">
                        <button onclick="this.closest('[style*=fixed]').remove()" 
                                style="padding: 10px 20px; background: #0e639c; color: white; border: none; border-radius: 4px; cursor: pointer;">
                            OK
                        </button>
                    </div>
                </div>
            `;
            
            modal.onclick = (e) => {
                if (e.target === modal) modal.remove();
            };
            
            document.body.appendChild(modal);
        } catch (error) {
            alert(`Error getting properties: ${error.message}`);
        }
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    }
    
    detectLanguage(filePath) {
        const ext = filePath.split('.').pop().toLowerCase();
        const langMap = {
            'js': 'javascript', 'ts': 'typescript', 'py': 'python', 'java': 'java',
            'cs': 'csharp', 'cpp': 'cpp', 'c': 'c', 'h': 'c', 'rs': 'rust',
            'go': 'go', 'rb': 'ruby', 'php': 'php', 'html': 'html',
            'css': 'css', 'json': 'json', 'xml': 'xml', 'md': 'markdown',
            'txt': 'plaintext', 'ps1': 'powershell', 'psm1': 'powershell',
            'bat': 'bat', 'cmd': 'bat', 'sh': 'shell'
        };
        return langMap[ext] || 'plaintext';
    }
    
    showNotification(message) {
        // Show notification toast
        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification(message);
        } else {
            console.log('[FileExplorer] Notification:', message);
        }
    }
}

// Create global instance
window.fileSystemExplorer = new FileSystemExplorer();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FileSystemExplorer;
}

