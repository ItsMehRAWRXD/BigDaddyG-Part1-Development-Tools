// Real File Operations for MyCopilot-IDE
// VS Code-level file reading, writing, and management

const { ipcRenderer } = require('electron');
const path = require('path');

class RealFileOperations {
    constructor() {
        this.openFiles = new Map();
        this.currentFile = null;
        this.unsavedFiles = new Set();
        this.fileWatchers = new Map();
        this.autoSaveEnabled = true;
        this.autoSaveDelay = 1000; // 1 second
        this.autoSaveTimer = null;
        this.setupEventListeners();
        this.setupAutoSave();
    }

    setupEventListeners() {
        // Listen for file changes from main process
        ipcRenderer.on('file-changed', (event, data) => {
            this.handleFileChanged(data);
        });

        // Listen for file open requests
        document.addEventListener('open-file', (event) => {
            this.openFile(event.detail.path, event.detail.name, event.detail.content);
        });

        // Listen for save requests
        document.addEventListener('save-file', (event) => {
            this.saveFile(event.detail.path || this.currentFile);
        });

        // Listen for close file requests
        document.addEventListener('close-file', (event) => {
            this.closeFile(event.detail.path || this.currentFile);
        });

        // Listen for new file requests
        document.addEventListener('new-file', (event) => {
            this.createNewFile();
        });

        // Handle beforeunload to warn about unsaved changes
        window.addEventListener('beforeunload', (event) => {
            if (this.unsavedFiles.size > 0) {
                event.preventDefault();
                event.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
            }
        });
    }

    setupAutoSave() {
        if (this.autoSaveEnabled) {
            // Auto-save every 30 seconds for modified files
            setInterval(() => {
                this.autoSaveModifiedFiles();
            }, 30000);
        }
    }

    async openFile(filePath, fileName = null, content = null) {
        try {
            // Check if file is already open
            if (this.openFiles.has(filePath)) {
                this.switchToFile(filePath);
                return;
            }

            // Get file content if not provided
            if (content === null) {
                content = await ipcRenderer.invoke('read-file', filePath);
            }

            // Get file stats
            const stats = await ipcRenderer.invoke('get-file-stats', filePath);
            
            // Create file object
            const fileObj = {
                path: filePath,
                name: fileName || path.basename(filePath),
                content: content,
                originalContent: content,
                stats: stats,
                isModified: false,
                encoding: 'utf8',
                lineEndings: this.detectLineEndings(content),
                language: this.detectLanguage(filePath),
                lastSaved: new Date(),
                lastModified: new Date(stats.mtime)
            };

            // Add to open files
            this.openFiles.set(filePath, fileObj);
            this.currentFile = filePath;

            // Set up file watcher
            await this.setupFileWatcher(filePath);

            // Notify editor to open file
            this.notifyFileOpened(fileObj);

            // Update UI
            this.updateTabUI(fileObj);
            this.updateTitle();

            return fileObj;
        } catch (error) {
            console.error('Failed to open file:', error);
            this.showError('Failed to open file: ' + error.message);
            throw error;
        }
    }

    async saveFile(filePath = null) {
        const targetPath = filePath || this.currentFile;
        if (!targetPath) return false;

        const fileObj = this.openFiles.get(targetPath);
        if (!fileObj) return false;

        try {
            // Save file to disk
            await ipcRenderer.invoke('write-file', targetPath, fileObj.content, fileObj.encoding);

            // Update file object
            fileObj.originalContent = fileObj.content;
            fileObj.isModified = false;
            fileObj.lastSaved = new Date();
            this.unsavedFiles.delete(targetPath);

            // Update stats
            const stats = await ipcRenderer.invoke('get-file-stats', targetPath);
            fileObj.stats = stats;
            fileObj.lastModified = new Date(stats.mtime);

            // Notify editor
            this.notifyFileSaved(fileObj);

            // Update UI
            this.updateTabUI(fileObj);
            this.updateTitle();

            return true;
        } catch (error) {
            console.error('Failed to save file:', error);
            this.showError('Failed to save file: ' + error.message);
            throw error;
        }
    }

    async saveAllFiles() {
        const savePromises = Array.from(this.openFiles.values())
            .filter(file => file.isModified)
            .map(file => this.saveFile(file.path));

        try {
            await Promise.all(savePromises);
            this.showNotification('All files saved');
            return true;
        } catch (error) {
            console.error('Failed to save all files:', error);
            this.showError('Failed to save some files: ' + error.message);
            return false;
        }
    }

    async closeFile(filePath = null) {
        const targetPath = filePath || this.currentFile;
        if (!targetPath) return false;

        const fileObj = this.openFiles.get(targetPath);
        if (!fileObj) return false;

        // Check for unsaved changes
        if (fileObj.isModified) {
            const shouldSave = confirm(`File "${fileObj.name}" has unsaved changes. Do you want to save?`);
            if (shouldSave === null) return false; // User cancelled
            
            if (shouldSave) {
                try {
                    await this.saveFile(targetPath);
                } catch (error) {
                    return false; // Save failed, don't close
                }
            }
        }

        // Remove file watcher
        this.removeFileWatcher(targetPath);

        // Remove from open files
        this.openFiles.delete(targetPath);
        this.unsavedFiles.delete(targetPath);

        // Switch to another file if this was the current file
        if (targetPath === this.currentFile) {
            const remainingFiles = Array.from(this.openFiles.keys());
            this.currentFile = remainingFiles.length > 0 ? remainingFiles[0] : null;
        }

        // Notify editor
        this.notifyFileClosed(fileObj);

        // Update UI
        this.updateTabsUI();
        this.updateTitle();

        return true;
    }

    async closeAllFiles() {
        // Check for unsaved changes
        const unsavedFiles = Array.from(this.openFiles.values()).filter(file => file.isModified);
        if (unsavedFiles.length > 0) {
            const shouldSave = confirm(`You have ${unsavedFiles.length} file(s) with unsaved changes. Do you want to save all?`);
            if (shouldSave === null) return false; // User cancelled
            
            if (shouldSave) {
                await this.saveAllFiles();
            }
        }

        // Close all files
        const filePaths = Array.from(this.openFiles.keys());
        for (const filePath of filePaths) {
            await this.closeFile(filePath);
        }

        return true;
    }

    switchToFile(filePath) {
        if (!this.openFiles.has(filePath)) return false;

        this.currentFile = filePath;
        const fileObj = this.openFiles.get(filePath);

        // Notify editor
        this.notifyFileSwitched(fileObj);

        // Update UI
        this.updateTabsUI();
        this.updateTitle();

        return true;
    }

    updateFileContent(filePath, content, isModified = true) {
        const fileObj = this.openFiles.get(filePath);
        if (!fileObj) return false;

        fileObj.content = content;
        fileObj.isModified = isModified;

        if (isModified) {
            this.unsavedFiles.add(filePath);
            this.scheduleAutoSave(filePath);
        } else {
            this.unsavedFiles.delete(filePath);
        }

        // Update UI
        this.updateTabUI(fileObj);
        this.updateTitle();

        // Notify editor
        this.notifyFileContentChanged(fileObj);

        return true;
    }

    scheduleAutoSave(filePath) {
        if (!this.autoSaveEnabled) return;

        // Clear existing timer
        if (this.autoSaveTimer) {
            clearTimeout(this.autoSaveTimer);
        }

        // Set new timer
        this.autoSaveTimer = setTimeout(() => {
            const fileObj = this.openFiles.get(filePath);
            if (fileObj && fileObj.isModified) {
                this.saveFile(filePath);
            }
        }, this.autoSaveDelay);
    }

    async autoSaveModifiedFiles() {
        const modifiedFiles = Array.from(this.openFiles.values()).filter(file => file.isModified);
        
        for (const file of modifiedFiles) {
            try {
                await this.saveFile(file.path);
            } catch (error) {
                console.error(`Auto-save failed for ${file.path}:`, error);
            }
        }
    }

    async createNewFile() {
        try {
            // Generate temporary file path
            const tempDir = await ipcRenderer.invoke('get-temp-directory');
            const tempPath = path.join(tempDir, `untitled-${Date.now()}.txt`);

            // Create empty file
            await ipcRenderer.invoke('write-file', tempPath, '', 'utf8');

            // Open the new file
            await this.openFile(tempPath, 'Untitled-1', '');
            
            return tempPath;
        } catch (error) {
            console.error('Failed to create new file:', error);
            this.showError('Failed to create new file: ' + error.message);
            throw error;
        }
    }

    async saveAsFile(currentPath, newPath) {
        const fileObj = this.openFiles.get(currentPath);
        if (!fileObj) return false;

        try {
            // Save to new location
            await ipcRenderer.invoke('write-file', newPath, fileObj.content, fileObj.encoding);

            // Close old file
            await this.closeFile(currentPath);

            // Open new file
            await this.openFile(newPath, path.basename(newPath), fileObj.content);

            return true;
        } catch (error) {
            console.error('Failed to save as:', error);
            this.showError('Failed to save as: ' + error.message);
            throw error;
        }
    }

    async duplicateFile(filePath) {
        const fileObj = this.openFiles.get(filePath);
        if (!fileObj) return false;

        try {
            // Generate new file path
            const dir = path.dirname(filePath);
            const ext = path.extname(filePath);
            const baseName = path.basename(filePath, ext);
            const newPath = path.join(dir, `${baseName}-copy${ext}`);

            // Save to new location
            await ipcRenderer.invoke('write-file', newPath, fileObj.content, fileObj.encoding);

            // Open new file
            await this.openFile(newPath, path.basename(newPath), fileObj.content);

            return newPath;
        } catch (error) {
            console.error('Failed to duplicate file:', error);
            this.showError('Failed to duplicate file: ' + error.message);
            throw error;
        }
    }

    async reloadFile(filePath) {
        const fileObj = this.openFiles.get(filePath);
        if (!fileObj) return false;

        // Check for unsaved changes
        if (fileObj.isModified) {
            const shouldReload = confirm('File has unsaved changes. Reloading will lose your changes. Continue?');
            if (!shouldReload) return false;
        }

        try {
            // Read file from disk
            const content = await ipcRenderer.invoke('read-file', filePath);
            
            // Update file object
            fileObj.content = content;
            fileObj.originalContent = content;
            fileObj.isModified = false;
            fileObj.lastSaved = new Date();
            this.unsavedFiles.delete(filePath);

            // Update stats
            const stats = await ipcRenderer.invoke('get-file-stats', filePath);
            fileObj.stats = stats;
            fileObj.lastModified = new Date(stats.mtime);

            // Notify editor
            this.notifyFileReloaded(fileObj);

            // Update UI
            this.updateTabUI(fileObj);

            return true;
        } catch (error) {
            console.error('Failed to reload file:', error);
            this.showError('Failed to reload file: ' + error.message);
            throw error;
        }
    }

    async setupFileWatcher(filePath) {
        try {
            await ipcRenderer.invoke('setup-file-watcher', filePath);
            this.fileWatchers.set(filePath, true);
        } catch (error) {
            console.error('Failed to setup file watcher:', error);
        }
    }

    removeFileWatcher(filePath) {
        this.fileWatchers.delete(filePath);
        // Note: Main process will handle cleanup
    }

    handleFileChanged(data) {
        const { path: filePath, content } = data;
        const fileObj = this.openFiles.get(filePath);
        
        if (fileObj && !fileObj.isModified) {
            // Only reload if file hasn't been modified by user
            this.reloadFile(filePath);
        }
    }

    detectLineEndings(content) {
        if (content.includes('\r\n')) return 'CRLF';
        if (content.includes('\n')) return 'LF';
        if (content.includes('\r')) return 'CR';
        return 'LF'; // Default
    }

    detectLanguage(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        
        const languageMap = {
            '.js': 'javascript',
            '.jsx': 'javascriptreact',
            '.ts': 'typescript',
            '.tsx': 'typescriptreact',
            '.html': 'html',
            '.css': 'css',
            '.scss': 'scss',
            '.less': 'less',
            '.json': 'json',
            '.xml': 'xml',
            '.md': 'markdown',
            '.txt': 'plaintext',
            '.py': 'python',
            '.java': 'java',
            '.cpp': 'cpp',
            '.c': 'c',
            '.cs': 'csharp',
            '.php': 'php',
            '.rb': 'ruby',
            '.go': 'go',
            '.rs': 'rust',
            '.swift': 'swift',
            '.kt': 'kotlin',
            '.sh': 'shellscript',
            '.bat': 'batch',
            '.ps1': 'powershell',
            '.sql': 'sql',
            '.yml': 'yaml',
            '.yaml': 'yaml',
            '.dockerfile': 'dockerfile',
            '.gitignore': 'ignore',
            '.env': 'dotenv'
        };

        return languageMap[ext] || 'plaintext';
    }

    // UI Update Methods
    updateTabUI(fileObj) {
        const tabElement = document.querySelector(`[data-file-path="${fileObj.path}"]`);
        if (tabElement) {
            // Update modified indicator
            const modifiedIndicator = tabElement.querySelector('.tab-modified-indicator');
            if (modifiedIndicator) {
                modifiedIndicator.style.display = fileObj.isModified ? 'block' : 'none';
            }

            // Update active state
            if (fileObj.path === this.currentFile) {
                tabElement.classList.add('active');
            } else {
                tabElement.classList.remove('active');
            }
        }
    }

    updateTabsUI() {
        const tabsContainer = document.getElementById('tabs-container');
        if (!tabsContainer) return;

        tabsContainer.innerHTML = '';

        this.openFiles.forEach((fileObj, filePath) => {
            const tabElement = document.createElement('div');
            tabElement.className = 'tab';
            tabElement.dataset.filePath = filePath;
            
            if (filePath === this.currentFile) {
                tabElement.classList.add('active');
            }

            // Tab content
            tabElement.innerHTML = `
                <span class="tab-name">${fileObj.name}</span>
                <span class="tab-modified-indicator" style="display: ${fileObj.isModified ? 'block' : 'none'}">●</span>
                <span class="tab-close" data-file-path="${filePath}">×</span>
            `;

            // Tab click handler
            tabElement.onclick = () => this.switchToFile(filePath);

            // Close button handler
            const closeButton = tabElement.querySelector('.tab-close');
            closeButton.onclick = (e) => {
                e.stopPropagation();
                this.closeFile(filePath);
            };

            tabsContainer.appendChild(tabElement);
        });
    }

    updateTitle() {
        if (this.currentFile) {
            const fileObj = this.openFiles.get(this.currentFile);
            const modifiedIndicator = fileObj.isModified ? '● ' : '';
            document.title = `${modifiedIndicator}${fileObj.name} - MyCopilot-IDE`;
        } else {
            document.title = 'MyCopilot-IDE';
        }
    }

    // Event Notification Methods
    notifyFileOpened(fileObj) {
        const event = new CustomEvent('file-opened', {
            detail: { file: fileObj }
        });
        document.dispatchEvent(event);
    }

    notifyFileSaved(fileObj) {
        const event = new CustomEvent('file-saved', {
            detail: { file: fileObj }
        });
        document.dispatchEvent(event);
    }

    notifyFileClosed(fileObj) {
        const event = new CustomEvent('file-closed', {
            detail: { file: fileObj }
        });
        document.dispatchEvent(event);
    }

    notifyFileSwitched(fileObj) {
        const event = new CustomEvent('file-switched', {
            detail: { file: fileObj }
        });
        document.dispatchEvent(event);
    }

    notifyFileContentChanged(fileObj) {
        const event = new CustomEvent('file-content-changed', {
            detail: { file: fileObj }
        });
        document.dispatchEvent(event);
    }

    notifyFileReloaded(fileObj) {
        const event = new CustomEvent('file-reloaded', {
            detail: { file: fileObj }
        });
        document.dispatchEvent(event);
    }

    // Utility Methods
    getCurrentFile() {
        return this.currentFile ? this.openFiles.get(this.currentFile) : null;
    }

    getOpenFiles() {
        return Array.from(this.openFiles.values());
    }

    getUnsavedFiles() {
        return Array.from(this.unsavedFiles).map(path => this.openFiles.get(path));
    }

    hasUnsavedChanges() {
        return this.unsavedFiles.size > 0;
    }

    getFileByPath(filePath) {
        return this.openFiles.get(filePath);
    }

    setAutoSave(enabled, delay = 1000) {
        this.autoSaveEnabled = enabled;
        this.autoSaveDelay = delay;
    }

    // Error and Notification Methods
    showError(message) {
        const notification = document.createElement('div');
        notification.className = 'error-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'success-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Global file operations instance
window.fileOperations = new RealFileOperations();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RealFileOperations;
}
