// Enhanced Professional File Explorer for MyCopilot-IDE
// VS Code-level file management with advanced features

const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');

class EnhancedFileExplorerPro extends EventEmitter {
    constructor(options = {}) {
        super();
        this.rootPath = options.rootPath || process.cwd();
        this.fileCache = new Map();
        this.watchMap = new Map();
        this.expandedNodes = new Set();
        this.selectedNodes = new Set();
        this.ignorePatterns = [
            'node_modules',
            '.git',
            'dist',
            'build',
            '*.log',
            '*.tmp',
            '*.cache',
            '*.lock',
            '.DS_Store',
            'Thumbs.db'
        ];
        this.fileIcons = this.initializeFileIcons();
        this.initializeWatchers();
    }

    initializeFileIcons() {
        return {
            // Folders
            'folder': '📁',
            'folder-open': '📂',
            'folder-src': '📁',
            'folder-test': '📁',
            'folder-dist': '📁',
            'folder-docs': '📁',
            
            // Programming Languages
            'js': '📄', 'ts': '📘', 'jsx': '📄', 'tsx': '📘',
            'py': '🐍', 'java': '☕', 'cpp': '⚙️', 'c': '⚙️', 'h': '⚙️', 'hpp': '⚙️',
            'cs': '🔷', 'go': '🐹', 'rs': '🦀', 'php': '🐘', 'rb': '💎',
            'swift': '🐦', 'kt': '📱', 'scala': '🔴', 'clj': '🟢',
            
            // Web Technologies
            'html': '🌐', 'htm': '🌐', 'css': '🎨', 'scss': '🎨', 'sass': '🎨', 'less': '🎨',
            'vue': '💚', 'svelte': '🧡', 'astro': '🟣',
            
            // Data & Config
            'json': '📋', 'xml': '📋', 'yaml': '📋', 'yml': '📋', 'toml': '📋',
            'env': '⚙️', 'config': '⚙️', 'ini': '⚙️', 'conf': '⚙️',
            
            // Documentation
            'md': '📝', 'markdown': '📝', 'txt': '📄', 'rtf': '📄',
            'pdf': '📕', 'doc': '📘', 'docx': '📘', 'ppt': '📊', 'pptx': '📊',
            
            // Scripts & Automation
            'ps1': '💻', 'sh': '💻', 'bat': '💻', 'cmd': '💻',
            'sql': '🗄️', 'r': '📊', 'm': '📊', 'pl': '🐪',
            
            // Images & Media
            'png': '🖼️', 'jpg': '🖼️', 'jpeg': '🖼️', 'gif': '🖼️', 'svg': '🖼️',
            'mp4': '🎥', 'avi': '🎥', 'mov': '🎥', 'mp3': '🎵', 'wav': '🎵',
            
            // Archives
            'zip': '📦', 'rar': '📦', '7z': '📦', 'tar': '📦', 'gz': '📦',
            
            // Default
            'default': '📄'
        };
    }

    async initializeWatchers() {
        try {
            await this.watchDirectory(this.rootPath);
            console.log('✅ File system watchers initialized');
        } catch (error) {
            console.error('❌ Error initializing watchers:', error);
        }
    }

    async watchDirectory(dirPath) {
        if (this.watchMap.has(dirPath)) return;

        try {
            const watcher = fs.watch(dirPath, { recursive: true }, (eventType, filename) => {
                if (filename) {
                    this.handleFileSystemEvent(eventType, path.join(dirPath, filename));
                }
            });

            this.watchMap.set(dirPath, watcher);
        } catch (error) {
            console.error(`Error watching directory ${dirPath}:`, error);
        }
    }

    handleFileSystemEvent(eventType, filePath) {
        const relativePath = path.relative(this.rootPath, filePath);
        
        if (eventType === 'rename') {
            // File/folder added or removed
            this.fileCache.delete(relativePath);
            this.emit('fileSystemChange', { type: eventType, path: relativePath });
        } else if (eventType === 'change') {
            // File modified
            this.fileCache.delete(relativePath);
            this.emit('fileModified', { path: relativePath });
        }
    }

    async getDirectoryContents(dirPath = this.rootPath) {
        try {
            const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
            const items = [];

            for (const entry of entries) {
                if (this.shouldIgnoreFile(entry.name)) continue;

                const fullPath = path.join(dirPath, entry.name);
                const relativePath = path.relative(this.rootPath, fullPath);
                const stats = await fs.promises.stat(fullPath);

                const item = {
                    name: entry.name,
                    path: fullPath,
                    relativePath: relativePath,
                    type: entry.isDirectory() ? 'folder' : 'file',
                    size: entry.isFile() ? stats.size : 0,
                    modified: stats.mtime,
                    created: stats.birthtime,
                    permissions: stats.mode,
                    icon: this.getFileIcon(entry.name, entry.isDirectory()),
                    children: entry.isDirectory() ? [] : null,
                    expanded: this.expandedNodes.has(relativePath),
                    selected: this.selectedNodes.has(relativePath)
                };

                // Get folder-specific icon
                if (entry.isDirectory()) {
                    item.icon = this.getFolderIcon(entry.name);
                }

                items.push(item);
            }

            // Sort: folders first, then files, both alphabetically
            return items.sort((a, b) => {
                if (a.type !== b.type) {
                    return a.type === 'folder' ? -1 : 1;
                }
                return a.name.localeCompare(b.name, undefined, { numeric: true });
            });

        } catch (error) {
            console.error(`Error reading directory ${dirPath}:`, error);
            return [];
        }
    }

    shouldIgnoreFile(fileName) {
        return this.ignorePatterns.some(pattern => {
            if (pattern.includes('*')) {
                const regex = new RegExp(pattern.replace(/\*/g, '.*'));
                return regex.test(fileName);
            }
            return fileName === pattern || fileName.startsWith(pattern + '.');
        });
    }

    getFileIcon(fileName, isDirectory = false) {
        if (isDirectory) {
            return this.getFolderIcon(fileName);
        }

        const ext = path.extname(fileName).toLowerCase().substring(1);
        return this.fileIcons[ext] || this.fileIcons.default;
    }

    getFolderIcon(folderName) {
        const name = folderName.toLowerCase();
        
        if (name.includes('src')) return '📁';
        if (name.includes('test')) return '📁';
        if (name.includes('dist') || name.includes('build')) return '📁';
        if (name.includes('docs') || name.includes('doc')) return '📁';
        if (name.includes('assets') || name.includes('static')) return '📁';
        if (name.includes('config') || name.includes('conf')) return '📁';
        if (name.includes('node_modules')) return '📦';
        if (name.includes('.git')) return '🌿';
        
        return '📁';
    }

    async expandFolder(folderPath) {
        const relativePath = path.relative(this.rootPath, folderPath);
        
        if (this.expandedNodes.has(relativePath)) {
            // Already expanded, get children
            return await this.getDirectoryContents(folderPath);
        } else {
            // Expand and get children
            this.expandedNodes.add(relativePath);
            const children = await this.getDirectoryContents(folderPath);
            this.emit('folderExpanded', { path: relativePath, children });
            return children;
        }
    }

    async collapseFolder(folderPath) {
        const relativePath = path.relative(this.rootPath, folderPath);
        this.expandedNodes.delete(relativePath);
        this.emit('folderCollapsed', { path: relativePath });
    }

    selectNode(nodePath, multiSelect = false) {
        const relativePath = path.relative(this.rootPath, nodePath);
        
        if (!multiSelect) {
            this.selectedNodes.clear();
        }
        
        this.selectedNodes.add(relativePath);
        this.emit('nodeSelected', { path: relativePath, multiSelect });
    }

    deselectNode(nodePath) {
        const relativePath = path.relative(this.rootPath, nodePath);
        this.selectedNodes.delete(relativePath);
        this.emit('nodeDeselected', { path: relativePath });
    }

    clearSelection() {
        this.selectedNodes.clear();
        this.emit('selectionCleared');
    }

    getSelectedNodes() {
        return Array.from(this.selectedNodes);
    }

    async createFile(filePath, content = '') {
        try {
            const dir = path.dirname(filePath);
            await fs.promises.mkdir(dir, { recursive: true });
            await fs.promises.writeFile(filePath, content, 'utf8');
            
            const relativePath = path.relative(this.rootPath, filePath);
            this.emit('fileCreated', { path: relativePath });
            
            return { success: true, message: 'File created successfully' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async createFolder(folderPath) {
        try {
            await fs.promises.mkdir(folderPath, { recursive: true });
            
            const relativePath = path.relative(this.rootPath, folderPath);
            this.emit('folderCreated', { path: relativePath });
            
            return { success: true, message: 'Folder created successfully' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async deleteFile(filePath) {
        try {
            await fs.promises.unlink(filePath);
            
            const relativePath = path.relative(this.rootPath, filePath);
            this.emit('fileDeleted', { path: relativePath });
            
            return { success: true, message: 'File deleted successfully' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async deleteFolder(folderPath) {
        try {
            await fs.promises.rmdir(folderPath, { recursive: true });
            
            const relativePath = path.relative(this.rootPath, folderPath);
            this.emit('folderDeleted', { path: relativePath });
            
            return { success: true, message: 'Folder deleted successfully' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async renameFile(oldPath, newPath) {
        try {
            await fs.promises.rename(oldPath, newPath);
            
            const oldRelative = path.relative(this.rootPath, oldPath);
            const newRelative = path.relative(this.rootPath, newPath);
            
            this.emit('fileRenamed', { oldPath: oldRelative, newPath: newRelative });
            
            return { success: true, message: 'File renamed successfully' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async copyFile(sourcePath, destinationPath) {
        try {
            await fs.promises.copyFile(sourcePath, destinationPath);
            
            const relativePath = path.relative(this.rootPath, destinationPath);
            this.emit('fileCopied', { path: relativePath });
            
            return { success: true, message: 'File copied successfully' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async moveFile(sourcePath, destinationPath) {
        try {
            await fs.promises.rename(sourcePath, destinationPath);
            
            const oldRelative = path.relative(this.rootPath, sourcePath);
            const newRelative = path.relative(this.rootPath, destinationPath);
            
            this.emit('fileMoved', { oldPath: oldRelative, newPath: newRelative });
            
            return { success: true, message: 'File moved successfully' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    formatDate(date) {
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return 'Today';
        if (diffDays === 2) return 'Yesterday';
        if (diffDays <= 7) return `${diffDays - 1} days ago`;
        
        return date.toLocaleDateString();
    }

    // Create professional file explorer HTML
    createProfessionalFileExplorerHTML() {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>MyCopilot-IDE Professional File Explorer</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #1e1e1e;
            color: #d4d4d4;
            height: 100vh;
            overflow: hidden;
        }
        
        .file-explorer-container {
            display: flex;
            flex-direction: column;
            height: 100vh;
        }
        
        .explorer-header {
            background: #2d2d30;
            border-bottom: 1px solid #3e3e42;
            padding: 8px 12px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        
        .explorer-title {
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #cccccc;
        }
        
        .explorer-actions {
            display: flex;
            gap: 4px;
        }
        
        .explorer-button {
            background: transparent;
            border: none;
            color: #cccccc;
            cursor: pointer;
            padding: 4px;
            border-radius: 3px;
            font-size: 12px;
            transition: all 0.1s;
        }
        
        .explorer-button:hover {
            background: #464647;
            color: #ffffff;
        }
        
        .file-tree-container {
            flex: 1;
            overflow-y: auto;
            padding: 8px 0;
        }
        
        .file-tree {
            user-select: none;
        }
        
        .tree-node {
            display: flex;
            align-items: center;
            padding: 2px 12px;
            cursor: pointer;
            transition: background-color 0.1s;
            position: relative;
        }
        
        .tree-node:hover {
            background: #2a2d2e;
        }
        
        .tree-node.selected {
            background: #094771;
        }
        
        .tree-node.selected:hover {
            background: #0e639c;
        }
        
        .tree-indent {
            width: 16px;
            display: inline-block;
        }
        
        .tree-toggle {
            width: 16px;
            height: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 10px;
            color: #cccccc;
            margin-right: 4px;
        }
        
        .tree-toggle:hover {
            color: #ffffff;
        }
        
        .tree-icon {
            width: 16px;
            height: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 6px;
            font-size: 14px;
        }
        
        .tree-label {
            flex: 1;
            font-size: 13px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        
        .tree-status {
            font-size: 10px;
            color: #6a9955;
            margin-left: 8px;
            opacity: 0;
            transition: opacity 0.1s;
        }
        
        .tree-node:hover .tree-status {
            opacity: 1;
        }
        
        .context-menu {
            position: fixed;
            background: #3c3c3c;
            border: 1px solid #3e3e42;
            border-radius: 4px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 1000;
            min-width: 150px;
            padding: 4px 0;
        }
        
        .context-menu-item {
            padding: 6px 12px;
            cursor: pointer;
            font-size: 12px;
            color: #d4d4d4;
            transition: background-color 0.1s;
        }
        
        .context-menu-item:hover {
            background: #464647;
        }
        
        .context-menu-separator {
            height: 1px;
            background: #3e3e42;
            margin: 4px 0;
        }
        
        .search-box {
            background: #3c3c3c;
            border: 1px solid #3e3e42;
            color: #d4d4d4;
            padding: 6px 12px;
            border-radius: 3px;
            font-size: 12px;
            width: 100%;
            margin: 8px 12px;
        }
        
        .search-box:focus {
            outline: none;
            border-color: #007acc;
        }
        
        .tree-children {
            display: none;
        }
        
        .tree-children.expanded {
            display: block;
        }
        
        .drag-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 122, 204, 0.1);
            border: 2px dashed #007acc;
            z-index: 999;
            display: none;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            color: #007acc;
        }
        
        .drag-overlay.active {
            display: flex;
        }
        
        /* Scrollbar styling */
        .file-tree-container::-webkit-scrollbar {
            width: 8px;
        }
        
        .file-tree-container::-webkit-scrollbar-track {
            background: #1e1e1e;
        }
        
        .file-tree-container::-webkit-scrollbar-thumb {
            background: #555;
            border-radius: 4px;
        }
        
        .file-tree-container::-webkit-scrollbar-thumb:hover {
            background: #777;
        }
    </style>
</head>
<body>
    <div class="file-explorer-container">
        <div class="explorer-header">
            <div class="explorer-title">Explorer</div>
            <div class="explorer-actions">
                <button class="explorer-button" onclick="refreshExplorer()" title="Refresh">🔄</button>
                <button class="explorer-button" onclick="newFile()" title="New File">📄</button>
                <button class="explorer-button" onclick="newFolder()" title="New Folder">📁</button>
            </div>
        </div>
        
        <input type="text" class="search-box" placeholder="Search files..." onkeyup="searchFiles(this.value)">
        
        <div class="file-tree-container">
            <div class="file-tree" id="fileTree">
                <!-- File tree will be populated here -->
            </div>
        </div>
    </div>
    
    <div class="context-menu" id="contextMenu" style="display: none;">
        <div class="context-menu-item" onclick="contextNewFile()">New File</div>
        <div class="context-menu-item" onclick="contextNewFolder()">New Folder</div>
        <div class="context-menu-separator"></div>
        <div class="context-menu-item" onclick="contextRename()">Rename</div>
        <div class="context-menu-item" onclick="contextDelete()">Delete</div>
        <div class="context-menu-separator"></div>
        <div class="context-menu-item" onclick="contextCopy()">Copy</div>
        <div class="context-menu-item" onclick="contextCut()">Cut</div>
        <div class="context-menu-item" onclick="contextPaste()">Paste</div>
    </div>
    
    <div class="drag-overlay" id="dragOverlay">
        Drop files here to upload
    </div>

    <script>
        class ProfessionalFileExplorerManager {
            constructor() {
                this.currentPath = process.cwd();
                this.selectedNodes = new Set();
                this.expandedNodes = new Set();
                this.contextMenuTarget = null;
                this.dragOverTarget = null;
                this.initializeExplorer();
            }
            
            async initializeExplorer() {
                await this.loadFileTree();
                this.setupEventListeners();
                this.setupDragAndDrop();
            }
            
            setupEventListeners() {
                // Hide context menu when clicking elsewhere
                document.addEventListener('click', (e) => {
                    if (!e.target.closest('.context-menu')) {
                        this.hideContextMenu();
                    }
                });
                
                // Handle keyboard shortcuts
        document.addEventListener('keydown', (e) => {
                    if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                            case 'f':
                                e.preventDefault();
                                document.querySelector('.search-box').focus();
                                break;
                            case 'n':
                    e.preventDefault();
                                this.newFile();
                                break;
                        }
                    }
                });
            }
            
            setupDragAndDrop() {
                const container = document.querySelector('.file-explorer-container');
                const dragOverlay = document.getElementById('dragOverlay');
                
                container.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    dragOverlay.classList.add('active');
                        });
                
                container.addEventListener('dragleave', (e) => {
                    if (!container.contains(e.relatedTarget)) {
                        dragOverlay.classList.remove('active');
                    }
                });
                
                container.addEventListener('drop', (e) => {
                    e.preventDefault();
                    dragOverlay.classList.remove('active');
                    this.handleFileDrop(e.dataTransfer.files);
                });
            }
            
            async loadFileTree() {
                try {
                    const files = await this.getDirectoryContents(this.currentPath);
                    this.renderFileTree(files, document.getElementById('fileTree'));
                } catch (error) {
                    console.error('Error loading file tree:', error);
                }
            }
            
            async getDirectoryContents(path) {
                // This would integrate with the backend FileExplorerPro class
                // For now, return mock data
                return [
                    {
                        name: 'src',
                        type: 'folder',
                        icon: '📁',
                        expanded: false,
                        children: [
                            { name: 'main.js', type: 'file', icon: '📄', size: '2.3 KB' },
                            { name: 'utils.js', type: 'file', icon: '📄', size: '1.8 KB' },
                            { name: 'components', type: 'folder', icon: '📁', expanded: false, children: [] }
                        ]
                    },
                    { name: 'package.json', type: 'file', icon: '📋', size: '856 B' },
                    { name: 'README.md', type: 'file', icon: '📝', size: '1.2 KB' },
                    { name: 'node_modules', type: 'folder', icon: '📦', expanded: false, children: [] }
                ];
            }
            
            renderFileTree(files, container, depth = 0) {
                container.innerHTML = '';
                files.forEach(file => this.renderFileItem(file, container, depth));
            }
            
            renderFileItem(file, container, depth) {
                const item = document.createElement('div');
                item.className = 'tree-node';
                item.style.paddingLeft = (12 + depth * 16) + 'px';
                item.dataset.path = file.name;
                
                const indent = ' '.repeat(depth);
                
                let content = '';
                
                if (file.type === 'folder') {
                    const toggle = file.expanded ? '▼' : '▶';
                    content = \`
                        <div class="tree-indent">\${indent}</div>
                        <div class="tree-toggle" onclick="event.stopPropagation(); toggleFolder('\${file.name}')">\${toggle}</div>
                        <div class="tree-icon">\${file.icon}</div>
                        <div class="tree-label">\${file.name}</div>
                        <div class="tree-status">folder</div>
                    \`;
                } else {
                    content = \`
                        <div class="tree-indent">\${indent}</div>
                        <div class="tree-toggle"></div>
                        <div class="tree-icon">\${file.icon}</div>
                        <div class="tree-label">\${file.name}</div>
                        <div class="tree-status">\${file.size || ''}</div>
                    \`;
                }
                
                item.innerHTML = content;
                
                item.onclick = () => this.selectNode(file, item);
                item.oncontextmenu = (e) => this.showContextMenu(e, file);
                
                container.appendChild(item);
                
                if (file.type === 'folder' && file.expanded && file.children) {
                    const childrenContainer = document.createElement('div');
                    childrenContainer.className = 'tree-children expanded';
                    container.appendChild(childrenContainer);
                    
                    this.renderFileTree(file.children, childrenContainer, depth + 1);
                }
            }
            
            selectNode(file, element) {
                // Remove previous selection
                document.querySelectorAll('.tree-node.selected').forEach(node => {
                    node.classList.remove('selected');
                });
                
                // Add selection to current item
                element.classList.add('selected');
                
                if (file.type === 'file') {
                    this.openFile(file);
                }
            }
            
            async openFile(file) {
                console.log('Opening file:', file.name);
                // This would integrate with the editor
                this.emit('fileOpened', file);
            }
            
            showContextMenu(event, file) {
                event.preventDefault();
                this.contextMenuTarget = file;
                
                const contextMenu = document.getElementById('contextMenu');
                contextMenu.style.display = 'block';
                contextMenu.style.left = event.pageX + 'px';
                contextMenu.style.top = event.pageY + 'px';
            }
            
            hideContextMenu() {
                document.getElementById('contextMenu').style.display = 'none';
                this.contextMenuTarget = null;
            }
            
            async newFile() {
                const fileName = prompt('Enter file name:');
                if (fileName) {
                    console.log('Creating new file:', fileName);
                    // This would integrate with the backend
                }
            }
            
            async newFolder() {
                const folderName = prompt('Enter folder name:');
                if (folderName) {
                    console.log('Creating new folder:', folderName);
                    // This would integrate with the backend
                }
            }
            
            async refreshExplorer() {
                await this.loadFileTree();
            }
            
            searchFiles(query) {
                if (query.length < 2) {
                    this.loadFileTree();
                    return;
                }
                
                // Implement search functionality
                console.log('Searching for:', query);
            }
            
            handleFileDrop(files) {
                console.log('Files dropped:', files);
                // Implement file upload functionality
            }
            
            emit(event, data) {
                console.log('File explorer event:', event, data);
            }
        }
        
        // Initialize file explorer
        const fileExplorer = new ProfessionalFileExplorerManager();
        
        // Global functions
        function toggleFolder(folderName) {
            console.log('Toggling folder:', folderName);
        }
        
        function refreshExplorer() {
            fileExplorer.refreshExplorer();
        }
        
        function newFile() {
            fileExplorer.newFile();
        }
        
        function newFolder() {
            fileExplorer.newFolder();
        }
        
        function searchFiles(query) {
            fileExplorer.searchFiles(query);
        }
        
        function contextNewFile() {
            fileExplorer.newFile();
            fileExplorer.hideContextMenu();
        }
        
        function contextNewFolder() {
            fileExplorer.newFolder();
            fileExplorer.hideContextMenu();
        }
        
        function contextRename() {
            console.log('Rename:', fileExplorer.contextMenuTarget);
            fileExplorer.hideContextMenu();
        }
        
        function contextDelete() {
            console.log('Delete:', fileExplorer.contextMenuTarget);
            fileExplorer.hideContextMenu();
        }
        
        function contextCopy() {
            console.log('Copy:', fileExplorer.contextMenuTarget);
            fileExplorer.hideContextMenu();
        }
        
        function contextCut() {
            console.log('Cut:', fileExplorer.contextMenuTarget);
            fileExplorer.hideContextMenu();
        }
        
        function contextPaste() {
            console.log('Paste');
            fileExplorer.hideContextMenu();
        }
    </script>
</body>
</html>`;
    }

    // Integration methods for MyCopilot-IDE
    getFileExplorerHTML() {
        return this.createProfessionalFileExplorerHTML();
    }

    async refreshExplorer() {
        this.fileCache.clear();
        await this.initializeWatchers();
        this.emit('explorerRefreshed');
    }

    getExplorerState() {
        return {
            expandedNodes: Array.from(this.expandedNodes),
            selectedNodes: Array.from(this.selectedNodes),
            rootPath: this.rootPath
        };
    }

    setExplorerState(state) {
        this.expandedNodes = new Set(state.expandedNodes || []);
        this.selectedNodes = new Set(state.selectedNodes || []);
        this.rootPath = state.rootPath || this.rootPath;
    }

    // Cleanup method
    destroy() {
        // Close all watchers
        this.watchMap.forEach(watcher => watcher.close());
        this.watchMap.clear();
        
        // Clear caches
        this.fileCache.clear();
        this.expandedNodes.clear();
        this.selectedNodes.clear();
        
        // Remove all listeners
        this.removeAllListeners();
    }
}

module.exports = EnhancedFileExplorerPro;