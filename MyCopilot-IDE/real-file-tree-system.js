// Real File Tree System for MyCopilot-IDE
// VS Code-level file explorer with actual file system operations

const { ipcRenderer } = require('electron');
const path = require('path');

class RealFileTreeSystem {
    constructor() {
        this.fileTree = null;
        this.currentWorkspace = null;
        this.watchers = new Map();
        this.expandedNodes = new Set();
        this.selectedNodes = new Set();
        this.fileIcons = new Map();
        this.folderIcons = new Map();
        this.initFileIcons();
        this.setupEventListeners();
    }

    initFileIcons() {
        // File type icons mapping
        this.fileIcons.set('js', '📄');
        this.fileIcons.set('ts', '📘');
        this.fileIcons.set('jsx', '⚛️');
        this.fileIcons.set('tsx', '⚛️');
        this.fileIcons.set('html', '🌐');
        this.fileIcons.set('css', '🎨');
        this.fileIcons.set('scss', '🎨');
        this.fileIcons.set('less', '🎨');
        this.fileIcons.set('json', '📋');
        this.fileIcons.set('xml', '📄');
        this.fileIcons.set('md', '📝');
        this.fileIcons.set('txt', '📄');
        this.fileIcons.set('py', '🐍');
        this.fileIcons.set('java', '☕');
        this.fileIcons.set('cpp', '⚙️');
        this.fileIcons.set('c', '⚙️');
        this.fileIcons.set('cs', '🔷');
        this.fileIcons.set('php', '🐘');
        this.fileIcons.set('rb', '💎');
        this.fileIcons.set('go', '🐹');
        this.fileIcons.set('rs', '🦀');
        this.fileIcons.set('swift', '🐦');
        this.fileIcons.set('kt', '🟣');
        this.fileIcons.set('sh', '🐚');
        this.fileIcons.set('bat', '🖥️');
        this.fileIcons.set('ps1', '🔷');
        this.fileIcons.set('sql', '🗄️');
        this.fileIcons.set('yml', '⚙️');
        this.fileIcons.set('yaml', '⚙️');
        this.fileIcons.set('dockerfile', '🐳');
        this.fileIcons.set('gitignore', '🙈');
        this.fileIcons.set('env', '⚙️');
        this.fileIcons.set('config', '⚙️');
        this.fileIcons.set('ini', '⚙️');
        this.fileIcons.set('log', '📊');
        this.fileIcons.set('lock', '🔒');
        this.fileIcons.set('package', '📦');
        this.fileIcons.set('readme', '📖');

        // Special folder icons
        this.folderIcons.set('node_modules', '📦');
        this.folderIcons.set('.git', '🔧');
        this.folderIcons.set('.vscode', '🔧');
        this.folderIcons.set('.idea', '🔧');
        this.folderIcons.set('src', '📁');
        this.folderIcons.set('lib', '📚');
        this.folderIcons.set('dist', '📦');
        this.folderIcons.set('build', '🔨');
        this.folderIcons.set('public', '🌐');
        this.folderIcons.set('assets', '🎨');
        this.folderIcons.set('images', '🖼️');
        this.folderIcons.set('styles', '🎨');
        this.folderIcons.set('components', '🧩');
        this.folderIcons.set('utils', '🔧');
        this.folderIcons.set('tests', '🧪');
        this.folderIcons.set('docs', '📚');
        this.folderIcons.set('config', '⚙️');
        this.folderIcons.set('scripts', '📜');
    }

    setupEventListeners() {
        // Listen for file system changes from main process
        ipcRenderer.on('file-system-changed', (event, data) => {
            this.handleFileSystemChange(data);
        });

        // Listen for workspace changes
        ipcRenderer.on('workspace-changed', (event, workspacePath) => {
            this.loadWorkspace(workspacePath);
        });
    }

    async loadWorkspace(workspacePath) {
        try {
            this.currentWorkspace = workspacePath;
            this.clearWatchers();
            
            // Request file tree from main process
            const fileTree = await ipcRenderer.invoke('get-file-tree', workspacePath);
            this.fileTree = fileTree;
            
            // Set up file system watcher
            await this.setupFileWatcher(workspacePath);
            
            // Render the file tree
            this.renderFileTree();
            
            // Expand root by default
            this.expandNode(this.fileTree.id);
            
            return true;
        } catch (error) {
            console.error('Failed to load workspace:', error);
            this.showError('Failed to load workspace: ' + error.message);
            return false;
        }
    }

    async setupFileWatcher(workspacePath) {
        try {
            await ipcRenderer.invoke('setup-file-watcher', workspacePath);
        } catch (error) {
            console.error('Failed to setup file watcher:', error);
        }
    }

    handleFileSystemChange(data) {
        const { type, path: changedPath, newPath } = data;
        
        switch (type) {
            case 'add':
                this.handleFileAdded(changedPath);
                break;
            case 'delete':
                this.handleFileDeleted(changedPath);
                break;
            case 'change':
                this.handleFileChanged(changedPath);
                break;
            case 'rename':
                this.handleFileRenamed(changedPath, newPath);
                break;
        }
    }

    handleFileAdded(filePath) {
        this.refreshNode(this.getParentPath(filePath));
    }

    handleFileDeleted(filePath) {
        this.refreshNode(this.getParentPath(filePath));
    }

    handleFileChanged(filePath) {
        // Update file info if needed
        this.updateFileInfo(filePath);
    }

    handleFileRenamed(oldPath, newPath) {
        this.refreshNode(this.getParentPath(oldPath));
    }

    getParentPath(filePath) {
        return path.dirname(filePath);
    }

    async refreshNode(nodePath) {
        try {
            const nodeData = await ipcRenderer.invoke('get-file-tree', nodePath);
            this.updateNodeInTree(nodePath, nodeData);
            this.renderFileTree();
        } catch (error) {
            console.error('Failed to refresh node:', error);
        }
    }

    updateNodeInTree(nodePath, nodeData) {
        // Find and update the node in the tree
        const node = this.findNodeByPath(this.fileTree, nodePath);
        if (node) {
            Object.assign(node, nodeData);
        }
    }

    findNodeByPath(node, targetPath) {
        if (node.path === targetPath) {
            return node;
        }
        
        if (node.children) {
            for (const child of node.children) {
                const found = this.findNodeByPath(child, targetPath);
                if (found) return found;
            }
        }
        
        return null;
    }

    renderFileTree() {
        const container = document.getElementById('file-tree-container');
        if (!container) return;

        container.innerHTML = '';
        
        if (this.fileTree) {
            const treeElement = this.createTreeNode(this.fileTree);
            container.appendChild(treeElement);
        }
    }

    createTreeNode(node, depth = 0) {
        const nodeElement = document.createElement('div');
        nodeElement.className = 'file-tree-node';
        nodeElement.style.paddingLeft = `${depth * 20}px`;
        nodeElement.dataset.path = node.path;
        nodeElement.dataset.id = node.id;

        // Node content
        const contentElement = document.createElement('div');
        contentElement.className = 'file-tree-node-content';
        
        // Expand/collapse button for folders
        if (node.isDirectory) {
            const expandButton = document.createElement('span');
            expandButton.className = 'file-tree-expand';
            expandButton.textContent = this.expandedNodes.has(node.id) ? '📂' : '📁';
            expandButton.onclick = (e) => {
                e.stopPropagation();
                this.toggleNode(node.id);
            };
            contentElement.appendChild(expandButton);
        } else {
            const spacer = document.createElement('span');
            spacer.className = 'file-tree-spacer';
            spacer.textContent = '  ';
            contentElement.appendChild(spacer);
        }

        // File/folder icon
        const iconElement = document.createElement('span');
        iconElement.className = 'file-tree-icon';
        iconElement.textContent = this.getNodeIcon(node);
        contentElement.appendChild(iconElement);

        // File/folder name
        const nameElement = document.createElement('span');
        nameElement.className = 'file-tree-name';
        nameElement.textContent = node.name;
        contentElement.appendChild(nameElement);

        // Git status indicator
        if (node.gitStatus) {
            const gitElement = document.createElement('span');
            gitElement.className = `file-tree-git-status git-${node.gitStatus}`;
            gitElement.textContent = this.getGitStatusIcon(node.gitStatus);
            contentElement.appendChild(gitElement);
        }

        // Click handler
        contentElement.onclick = () => this.selectNode(node);
        contentElement.ondblclick = () => this.openNode(node);

        // Context menu
        contentElement.oncontextmenu = (e) => {
            e.preventDefault();
            this.showContextMenu(e, node);
        };

        nodeElement.appendChild(contentElement);

        // Add children if expanded
        if (node.isDirectory && this.expandedNodes.has(node.id) && node.children) {
            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'file-tree-children';
            
            // Sort children: folders first, then files
            const sortedChildren = [...node.children].sort((a, b) => {
                if (a.isDirectory !== b.isDirectory) {
                    return a.isDirectory ? -1 : 1;
                }
                return a.name.localeCompare(b.name);
            });

            sortedChildren.forEach(child => {
                const childElement = this.createTreeNode(child, depth + 1);
                childrenContainer.appendChild(childElement);
            });

            nodeElement.appendChild(childrenContainer);
        }

        return nodeElement;
    }

    getNodeIcon(node) {
        if (node.isDirectory) {
            return this.folderIcons.get(node.name.toLowerCase()) || '📁';
        } else {
            const ext = path.extname(node.name).toLowerCase().slice(1);
            return this.fileIcons.get(ext) || '📄';
        }
    }

    getGitStatusIcon(status) {
        const statusIcons = {
            'modified': 'M',
            'added': 'A',
            'deleted': 'D',
            'renamed': 'R',
            'untracked': '?',
            'ignored': '!'
        };
        return statusIcons[status] || '';
    }

    toggleNode(nodeId) {
        if (this.expandedNodes.has(nodeId)) {
            this.expandedNodes.delete(nodeId);
        } else {
            this.expandedNodes.add(nodeId);
            // Load children if not already loaded
            this.loadNodeChildren(nodeId);
        }
        this.renderFileTree();
    }

    async loadNodeChildren(nodeId) {
        try {
            const node = this.findNodeById(this.fileTree, nodeId);
            if (node && node.isDirectory && (!node.children || node.children.length === 0)) {
                const children = await ipcRenderer.invoke('get-directory-children', node.path);
                node.children = children;
            }
        } catch (error) {
            console.error('Failed to load node children:', error);
        }
    }

    findNodeById(node, targetId) {
        if (node.id === targetId) {
            return node;
        }
        
        if (node.children) {
            for (const child of node.children) {
                const found = this.findNodeById(child, targetId);
                if (found) return found;
            }
        }
        
        return null;
    }

    selectNode(node) {
        // Clear previous selection
        this.selectedNodes.clear();
        this.selectedNodes.add(node.id);

        // Update UI
        this.updateSelectionUI();

        // Notify other components
        this.notifyNodeSelected(node);
    }

    updateSelectionUI() {
        const nodes = document.querySelectorAll('.file-tree-node-content');
        nodes.forEach(node => {
            node.classList.remove('selected');
        });

        this.selectedNodes.forEach(nodeId => {
            const nodeElement = document.querySelector(`[data-id="${nodeId}"] .file-tree-node-content`);
            if (nodeElement) {
                nodeElement.classList.add('selected');
            }
        });
    }

    notifyNodeSelected(node) {
        // Dispatch custom event
        const event = new CustomEvent('file-tree-node-selected', {
            detail: { node }
        });
        document.dispatchEvent(event);
    }

    async openNode(node) {
        if (node.isDirectory) {
            this.toggleNode(node.id);
        } else {
            try {
                // Request file content from main process
                const content = await ipcRenderer.invoke('read-file', node.path);
                
                // Notify editor to open file
                const event = new CustomEvent('open-file', {
                    detail: { 
                        path: node.path,
                        name: node.name,
                        content: content
                    }
                });
                document.dispatchEvent(event);
            } catch (error) {
                console.error('Failed to open file:', error);
                this.showError('Failed to open file: ' + error.message);
            }
        }
    }

    showContextMenu(event, node) {
        // Remove existing context menu
        const existingMenu = document.getElementById('file-tree-context-menu');
        if (existingMenu) {
            existingMenu.remove();
        }

        // Create context menu
        const menu = document.createElement('div');
        menu.id = 'file-tree-context-menu';
        menu.className = 'context-menu';
        menu.style.position = 'fixed';
        menu.style.left = event.clientX + 'px';
        menu.style.top = event.clientY + 'px';
        menu.style.zIndex = '1000';

        // Menu items
        const menuItems = [
            { label: 'Open', action: () => this.openNode(node) },
            { label: 'Open in New Tab', action: () => this.openNodeInNewTab(node) },
            { label: 'Reveal in Explorer', action: () => this.revealInExplorer(node) },
            { label: 'Copy Path', action: () => this.copyPath(node) },
            { label: '---' },
            { label: 'New File', action: () => this.createNewFile(node) },
            { label: 'New Folder', action: () => this.createNewFolder(node) },
            { label: '---' },
            { label: 'Rename', action: () => this.renameNode(node) },
            { label: 'Delete', action: () => this.deleteNode(node) }
        ];

        menuItems.forEach(item => {
            if (item.label === '---') {
                const separator = document.createElement('div');
                separator.className = 'context-menu-separator';
                menu.appendChild(separator);
            } else {
                const menuItem = document.createElement('div');
                menuItem.className = 'context-menu-item';
                menuItem.textContent = item.label;
                menuItem.onclick = () => {
                    item.action();
                    menu.remove();
                };
                menu.appendChild(menuItem);
            }
        });

        document.body.appendChild(menu);

        // Close menu when clicking outside
        const closeMenu = (e) => {
            if (!menu.contains(e.target)) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        };
        
        setTimeout(() => {
            document.addEventListener('click', closeMenu);
        }, 100);
    }

    async createNewFile(parentNode) {
        const fileName = prompt('Enter file name:');
        if (!fileName) return;

        try {
            const filePath = path.join(parentNode.path, fileName);
            await ipcRenderer.invoke('create-file', filePath);
            this.refreshNode(parentNode.path);
        } catch (error) {
            console.error('Failed to create file:', error);
            this.showError('Failed to create file: ' + error.message);
        }
    }

    async createNewFolder(parentNode) {
        const folderName = prompt('Enter folder name:');
        if (!folderName) return;

        try {
            const folderPath = path.join(parentNode.path, folderName);
            await ipcRenderer.invoke('create-directory', folderPath);
            this.refreshNode(parentNode.path);
        } catch (error) {
            console.error('Failed to create folder:', error);
            this.showError('Failed to create folder: ' + error.message);
        }
    }

    async renameNode(node) {
        const newName = prompt('Enter new name:', node.name);
        if (!newName || newName === node.name) return;

        try {
            const newPath = path.join(path.dirname(node.path), newName);
            await ipcRenderer.invoke('rename-file', node.path, newPath);
            this.refreshNode(path.dirname(node.path));
        } catch (error) {
            console.error('Failed to rename:', error);
            this.showError('Failed to rename: ' + error.message);
        }
    }

    async deleteNode(node) {
        const confirmMessage = node.isDirectory 
            ? `Are you sure you want to delete the folder "${node.name}" and all its contents?`
            : `Are you sure you want to delete the file "${node.name}"?`;

        if (!confirm(confirmMessage)) return;

        try {
            await ipcRenderer.invoke('delete-file', node.path);
            this.refreshNode(path.dirname(node.path));
        } catch (error) {
            console.error('Failed to delete:', error);
            this.showError('Failed to delete: ' + error.message);
        }
    }

    async revealInExplorer(node) {
        try {
            await ipcRenderer.invoke('reveal-in-explorer', node.path);
        } catch (error) {
            console.error('Failed to reveal in explorer:', error);
            this.showError('Failed to reveal in explorer: ' + error.message);
        }
    }

    copyPath(node) {
        navigator.clipboard.writeText(node.path).then(() => {
            this.showNotification('Path copied to clipboard');
        }).catch(error => {
            console.error('Failed to copy path:', error);
        });
    }

    openNodeInNewTab(node) {
        if (!node.isDirectory) {
            this.openNode(node);
            // Additional logic for new tab can be implemented here
        }
    }

    expandNode(nodeId) {
        this.expandedNodes.add(nodeId);
        this.loadNodeChildren(nodeId);
        this.renderFileTree();
    }

    collapseNode(nodeId) {
        this.expandedNodes.delete(nodeId);
        this.renderFileTree();
    }

    expandAll() {
        const expandAllNodes = (node) => {
            if (node.isDirectory) {
                this.expandedNodes.add(node.id);
                if (node.children) {
                    node.children.forEach(child => expandAllNodes(child));
                }
            }
        };

        if (this.fileTree) {
            expandAllNodes(this.fileTree);
            this.renderFileTree();
        }
    }

    collapseAll() {
        this.expandedNodes.clear();
        this.renderFileTree();
    }

    refresh() {
        if (this.currentWorkspace) {
            this.loadWorkspace(this.currentWorkspace);
        }
    }

    clearWatchers() {
        this.watchers.clear();
    }

    showError(message) {
        // Show error notification
        const notification = document.createElement('div');
        notification.className = 'error-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    showNotification(message) {
        // Show success notification
        const notification = document.createElement('div');
        notification.className = 'success-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Public API methods
    getCurrentWorkspace() {
        return this.currentWorkspace;
    }

    getSelectedNodes() {
        return Array.from(this.selectedNodes).map(nodeId => 
            this.findNodeById(this.fileTree, nodeId)
        );
    }

    getExpandedNodes() {
        return Array.from(this.expandedNodes);
    }

    setExpandedNodes(nodeIds) {
        this.expandedNodes = new Set(nodeIds);
        this.renderFileTree();
    }

    findNodeByPath(targetPath) {
        return this.findNodeByPath(this.fileTree, targetPath);
    }

    focusOnNode(nodePath) {
        const node = this.findNodeByPath(this.fileTree, nodePath);
        if (node) {
            // Expand parent nodes
            let currentPath = path.dirname(nodePath);
            while (currentPath !== this.currentWorkspace) {
                const parentNode = this.findNodeByPath(this.fileTree, currentPath);
                if (parentNode) {
                    this.expandedNodes.add(parentNode.id);
                }
                currentPath = path.dirname(currentPath);
            }

            this.renderFileTree();
            this.selectNode(node);
        }
    }
}

// Global file tree system instance
window.fileTreeSystem = new RealFileTreeSystem();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RealFileTreeSystem;
}
