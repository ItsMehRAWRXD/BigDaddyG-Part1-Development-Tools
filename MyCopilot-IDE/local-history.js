/**
 * Local History Manager
 * Tracks all file changes over time, similar to JetBrains Local History
 */

class LocalHistory {
    constructor() {
        this.storageKey = 'ide-local-history';
        this.maxEntriesPerFile = 50; // Keep last 50 versions
        this.maxTotalEntries = 1000; // Keep 1000 total entries across all files
        this.autoSaveInterval = null;
        
        this.init();
    }

    init() {
        console.log('[LocalHistory] Initializing local history...');
        this.cleanupOldEntries();
        this.setupAutoCapture();
    }

    /**
     * Capture current state of a file
     */
    async captureSnapshot(filePath, content, action = 'Edit') {
        try {
            const history = this.getHistory();
            const fileKey = this.normalizeFilePath(filePath);
            
            if (!history[fileKey]) {
                history[fileKey] = [];
            }

            const snapshot = {
                id: this.generateId(),
                timestamp: Date.now(),
                action: action, // 'Edit', 'Save', 'Create', 'Delete', 'Rename'
                content: content,
                size: content.length,
                hash: this.hashContent(content)
            };

            // Check if content actually changed
            if (history[fileKey].length > 0) {
                const lastSnapshot = history[fileKey][0];
                if (lastSnapshot.hash === snapshot.hash) {
                    console.log('[LocalHistory] Content unchanged, skipping snapshot');
                    return;
                }
            }

            // Add to beginning (newest first)
            history[fileKey].unshift(snapshot);

            // Limit entries per file
            if (history[fileKey].length > this.maxEntriesPerFile) {
                history[fileKey] = history[fileKey].slice(0, this.maxEntriesPerFile);
            }

            this.saveHistory(history);
            console.log(`[LocalHistory] Captured snapshot for ${filePath} (${action})`);

            // Update UI if panel is open
            this.refreshUI();

        } catch (error) {
            console.error('[LocalHistory] Error capturing snapshot:', error);
        }
    }

    /**
     * Get all history entries for a file
     */
    getFileHistory(filePath) {
        const history = this.getHistory();
        const fileKey = this.normalizeFilePath(filePath);
        return history[fileKey] || [];
    }

    /**
     * Get all history entries across all files
     */
    getAllHistory() {
        const history = this.getHistory();
        const allEntries = [];

        for (const [filePath, entries] of Object.entries(history)) {
            entries.forEach(entry => {
                allEntries.push({
                    filePath: filePath,
                    ...entry
                });
            });
        }

        // Sort by timestamp (newest first)
        allEntries.sort((a, b) => b.timestamp - a.timestamp);
        return allEntries;
    }

    /**
     * Restore a specific version
     */
    async restoreVersion(filePath, snapshotId) {
        const history = this.getFileHistory(filePath);
        const snapshot = history.find(s => s.id === snapshotId);

        if (!snapshot) {
            throw new Error('Snapshot not found');
        }

        return snapshot.content;
    }

    /**
     * Compare two versions
     */
    async compareVersions(filePath, snapshotId1, snapshotId2) {
        const history = this.getFileHistory(filePath);
        const snapshot1 = history.find(s => s.id === snapshotId1);
        const snapshot2 = history.find(s => s.id === snapshotId2);

        if (!snapshot1 || !snapshot2) {
            throw new Error('One or both snapshots not found');
        }

        return {
            left: snapshot1.content,
            right: snapshot2.content,
            leftLabel: this.formatTimestamp(snapshot1.timestamp),
            rightLabel: this.formatTimestamp(snapshot2.timestamp)
        };
    }

    /**
     * Show local history panel
     */
    showHistoryPanel(filePath = null) {
        console.log('[LocalHistory] Opening history panel for:', filePath || 'all files');

        const modal = document.createElement('div');
        modal.className = 'local-history-modal';
        modal.id = 'localHistoryModal';
        modal.innerHTML = `
            <div class="history-modal-overlay"></div>
            <div class="history-modal-content">
                <div class="history-header">
                    <h2>${filePath ? 'File History' : 'Local History'}</h2>
                    <div class="history-actions">
                        <button class="history-btn" onclick="window.localHistory.refreshUI()">🔄 Refresh</button>
                        <button class="history-btn" onclick="window.localHistory.clearHistory('${filePath || ''}')">🗑️ Clear</button>
                        <button class="history-close" onclick="window.localHistory.closePanel()">×</button>
                    </div>
                </div>
                ${filePath ? `<div class="history-file-path">${filePath}</div>` : ''}
                <div class="history-body">
                    <div class="history-list" id="historyList">
                        ${this.renderHistoryList(filePath)}
                    </div>
                </div>
            </div>
        `;

        // Add styles if not already present
        if (!document.getElementById('localHistoryStyles')) {
            this.injectStyles();
        }

        document.body.appendChild(modal);

        // Close on overlay click
        modal.querySelector('.history-modal-overlay').addEventListener('click', () => {
            this.closePanel();
        });

        this.currentFilePath = filePath;
    }

    renderHistoryList(filePath = null) {
        const entries = filePath ? this.getFileHistory(filePath) : this.getAllHistory();

        if (entries.length === 0) {
            return `
                <div class="history-empty">
                    <p>No history entries found</p>
                    <small>File changes will be automatically tracked</small>
                </div>
            `;
        }

        let html = '<div class="history-entries">';

        entries.forEach((entry, index) => {
            const timestamp = this.formatTimestamp(entry.timestamp);
            const displayPath = entry.filePath || filePath;
            const sizeKb = (entry.size / 1024).toFixed(2);

            html += `
                <div class="history-entry" data-id="${entry.id}" data-path="${displayPath}">
                    <div class="history-entry-header">
                        <span class="history-action ${entry.action.toLowerCase()}">${entry.action}</span>
                        <span class="history-timestamp">${timestamp}</span>
                        <span class="history-size">${sizeKb} KB</span>
                    </div>
                    ${!filePath ? `<div class="history-entry-path">${displayPath}</div>` : ''}
                    <div class="history-entry-actions">
                        <button onclick="window.localHistory.viewVersion('${displayPath}', '${entry.id}')">👁️ View</button>
                        <button onclick="window.localHistory.restoreVersionUI('${displayPath}', '${entry.id}')">⟲ Restore</button>
                        ${index < entries.length - 1 ? `
                            <button onclick="window.localHistory.compareWithPrevious('${displayPath}', ${index})">⚖️ Compare</button>
                        ` : ''}
                        <button onclick="window.localHistory.deleteSnapshot('${displayPath}', '${entry.id}')">🗑️</button>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        return html;
    }

    async viewVersion(filePath, snapshotId) {
        try {
            const content = await this.restoreVersion(filePath, snapshotId);
            const history = this.getFileHistory(filePath);
            const snapshot = history.find(s => s.id === snapshotId);
            
            // Open in a read-only tab
            if (window.ide && window.ide.tabManager) {
                const label = `${this.getFileName(filePath)} (${this.formatTimestamp(snapshot.timestamp)})`;
                window.ide.tabManager.openTab(label, content, null, true); // Read-only
            }

        } catch (error) {
            console.error('[LocalHistory] Error viewing version:', error);
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification(`Error: ${error.message}`);
            }
        }
    }

    async restoreVersionUI(filePath, snapshotId) {
        if (!confirm('Are you sure you want to restore this version? Current unsaved changes will be lost.')) {
            return;
        }

        try {
            const content = await this.restoreVersion(filePath, snapshotId);
            
            // Open in active tab or new tab
            if (window.ide && window.ide.tabManager) {
                const label = this.getFileName(filePath);
                window.ide.tabManager.openTab(label, content, filePath);
            }

            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification('Version restored successfully');
            }

        } catch (error) {
            console.error('[LocalHistory] Error restoring version:', error);
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification(`Error: ${error.message}`);
            }
        }
    }

    async compareWithPrevious(filePath, currentIndex) {
        try {
            const entries = this.currentFilePath ? 
                this.getFileHistory(this.currentFilePath) : 
                this.getAllHistory().filter(e => e.filePath === filePath);

            if (currentIndex >= entries.length - 1) {
                throw new Error('No previous version available');
            }

            const current = entries[currentIndex];
            const previous = entries[currentIndex + 1];

            // Use file compare module if available
            if (window.fileCompare) {
                // Create temporary comparison
                this.closePanel();
                this.showDiffComparison(filePath, current, previous);
            }

        } catch (error) {
            console.error('[LocalHistory] Error comparing versions:', error);
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification(`Error: ${error.message}`);
            }
        }
    }

    showDiffComparison(filePath, snapshot1, snapshot2) {
        const modal = document.createElement('div');
        modal.className = 'history-diff-modal';
        modal.id = 'historyDiffModal';
        modal.innerHTML = `
            <div class="history-modal-overlay"></div>
            <div class="history-modal-content">
                <div class="history-header">
                    <h2>Compare Versions</h2>
                    <button class="history-close" onclick="document.getElementById('historyDiffModal').remove()">×</button>
                </div>
                <div class="compare-paths">
                    <div class="compare-path left">${this.formatTimestamp(snapshot1.timestamp)} (Newer)</div>
                    <div class="compare-path right">${this.formatTimestamp(snapshot2.timestamp)} (Older)</div>
                </div>
                <div class="history-diff-container" id="historyDiffContainer"></div>
            </div>
        `;

        document.body.appendChild(modal);

        // Initialize Monaco diff editor
        setTimeout(() => {
            this.initializeDiffEditor(filePath, snapshot1.content, snapshot2.content);
        }, 100);

        // Close on overlay click
        modal.querySelector('.history-modal-overlay').addEventListener('click', () => {
            modal.remove();
        });
    }

    initializeDiffEditor(filePath, newerContent, olderContent) {
        if (typeof monaco === 'undefined') {
            console.error('[LocalHistory] Monaco not available');
            return;
        }

        const container = document.getElementById('historyDiffContainer');
        if (!container) return;

        const diffEditor = monaco.editor.createDiffEditor(container, {
            theme: 'vs-dark',
            automaticLayout: true,
            readOnly: true,
            renderSideBySide: true
        });

        const language = this.detectLanguage(filePath);
        const originalModel = monaco.editor.createModel(olderContent, language);
        const modifiedModel = monaco.editor.createModel(newerContent, language);

        diffEditor.setModel({
            original: originalModel,
            modified: modifiedModel
        });
    }

    deleteSnapshot(filePath, snapshotId) {
        if (!confirm('Are you sure you want to delete this history entry?')) {
            return;
        }

        try {
            const history = this.getHistory();
            const fileKey = this.normalizeFilePath(filePath);
            
            if (history[fileKey]) {
                history[fileKey] = history[fileKey].filter(s => s.id !== snapshotId);
                
                // Remove file entry if empty
                if (history[fileKey].length === 0) {
                    delete history[fileKey];
                }
            }

            this.saveHistory(history);
            this.refreshUI();

            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification('History entry deleted');
            }

        } catch (error) {
            console.error('[LocalHistory] Error deleting snapshot:', error);
        }
    }

    clearHistory(filePath = '') {
        const message = filePath ? 
            'Are you sure you want to clear history for this file?' : 
            'Are you sure you want to clear ALL local history?';

        if (!confirm(message)) {
            return;
        }

        try {
            if (filePath) {
                const history = this.getHistory();
                const fileKey = this.normalizeFilePath(filePath);
                delete history[fileKey];
                this.saveHistory(history);
            } else {
                localStorage.removeItem(this.storageKey);
            }

            this.refreshUI();

            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification('History cleared');
            }

        } catch (error) {
            console.error('[LocalHistory] Error clearing history:', error);
        }
    }

    refreshUI() {
        const listElement = document.getElementById('historyList');
        if (listElement) {
            listElement.innerHTML = this.renderHistoryList(this.currentFilePath);
        }
    }

    closePanel() {
        const modal = document.getElementById('localHistoryModal');
        if (modal) {
            modal.remove();
        }
        this.currentFilePath = null;
    }

    // Helper methods
    getHistory() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.error('[LocalHistory] Error reading history:', error);
            return {};
        }
    }

    saveHistory(history) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(history));
        } catch (error) {
            console.error('[LocalHistory] Error saving history:', error);
            // Handle quota exceeded
            if (error.name === 'QuotaExceededError') {
                this.cleanupOldEntries(true);
            }
        }
    }

    cleanupOldEntries(aggressive = false) {
        const history = this.getHistory();
        let totalEntries = 0;
        const allEntries = [];

        // Collect all entries with metadata
        for (const [filePath, entries] of Object.entries(history)) {
            entries.forEach(entry => {
                allEntries.push({ filePath, entry });
                totalEntries++;
            });
        }

        // If over limit, keep only newest entries
        const limit = aggressive ? Math.floor(this.maxTotalEntries * 0.5) : this.maxTotalEntries;

        if (totalEntries > limit) {
            console.log(`[LocalHistory] Cleanup: ${totalEntries} entries, reducing to ${limit}`);

            // Sort by timestamp
            allEntries.sort((a, b) => b.entry.timestamp - a.entry.timestamp);

            // Keep only newest entries
            const newHistory = {};
            allEntries.slice(0, limit).forEach(({ filePath, entry }) => {
                if (!newHistory[filePath]) {
                    newHistory[filePath] = [];
                }
                newHistory[filePath].push(entry);
            });

            this.saveHistory(newHistory);
        }
    }

    setupAutoCapture() {
        // Hook into file save operations
        console.log('[LocalHistory] Setting up auto-capture hooks');
        
        // This will be called by the IDE when files are saved
        window.addEventListener('ide:file-saved', (e) => {
            if (e.detail && e.detail.path && e.detail.content) {
                this.captureSnapshot(e.detail.path, e.detail.content, 'Save');
            }
        });

        window.addEventListener('ide:file-created', (e) => {
            if (e.detail && e.detail.path && e.detail.content) {
                this.captureSnapshot(e.detail.path, e.detail.content, 'Create');
            }
        });
    }

    normalizeFilePath(path) {
        return path.replace(/\\/g, '/').toLowerCase();
    }

    hashContent(content) {
        let hash = 0;
        for (let i = 0; i < content.length; i++) {
            const char = content.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return hash.toString(36);
    }

    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        // Less than 1 minute
        if (diff < 60000) {
            return 'Just now';
        }

        // Less than 1 hour
        if (diff < 3600000) {
            const mins = Math.floor(diff / 60000);
            return `${mins} minute${mins > 1 ? 's' : ''} ago`;
        }

        // Less than 24 hours
        if (diff < 86400000) {
            const hours = Math.floor(diff / 3600000);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        }

        // Less than 7 days
        if (diff < 604800000) {
            const days = Math.floor(diff / 86400000);
            return `${days} day${days > 1 ? 's' : ''} ago`;
        }

        // Format as date
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    getFileName(path) {
        return path.split(/[\/\\]/).pop();
    }

    detectLanguage(path) {
        const ext = path.split('.').pop().toLowerCase();
        const langMap = {
            'js': 'javascript', 'ts': 'typescript', 'py': 'python',
            'html': 'html', 'css': 'css', 'json': 'json',
            'md': 'markdown', 'xml': 'xml', 'ps1': 'powershell',
            'sh': 'shell', 'c': 'c', 'cpp': 'cpp', 'cs': 'csharp',
            'java': 'java', 'go': 'go', 'rs': 'rust', 'php': 'php'
        };
        return langMap[ext] || 'plaintext';
    }

    injectStyles() {
        const style = document.createElement('style');
        style.id = 'localHistoryStyles';
        style.textContent = `
            .local-history-modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 10000;
            }

            .history-modal-overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.75);
            }

            .history-modal-content {
                position: absolute;
                top: 5%;
                left: 10%;
                right: 10%;
                bottom: 5%;
                background: #1e1e1e;
                border: 1px solid #454545;
                border-radius: 4px;
                display: flex;
                flex-direction: column;
            }

            .history-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 12px 16px;
                background: #252526;
                border-bottom: 1px solid #3c3c3c;
            }

            .history-header h2 {
                margin: 0;
                color: #ccc;
                font-size: 16px;
            }

            .history-actions {
                display: flex;
                gap: 8px;
            }

            .history-btn {
                padding: 6px 12px;
                background: #0e639c;
                border: none;
                color: #fff;
                border-radius: 3px;
                cursor: pointer;
                font-size: 12px;
            }

            .history-btn:hover {
                background: #1177bb;
            }

            .history-close {
                background: none;
                border: none;
                color: #ccc;
                font-size: 24px;
                cursor: pointer;
                padding: 0;
                width: 30px;
                height: 30px;
                margin-left: 8px;
            }

            .history-close:hover {
                background: #3c3c3c;
                border-radius: 3px;
            }

            .history-file-path {
                padding: 8px 16px;
                background: #2d2d30;
                border-bottom: 1px solid #3c3c3c;
                color: #858585;
                font-size: 11px;
                font-family: 'Consolas', monospace;
            }

            .history-body {
                flex: 1;
                overflow: auto;
                padding: 16px;
            }

            .history-empty {
                text-align: center;
                padding: 60px 20px;
                color: #858585;
            }

            .history-empty p {
                font-size: 16px;
                margin-bottom: 8px;
            }

            .history-empty small {
                font-size: 12px;
            }

            .history-entries {
                display: flex;
                flex-direction: column;
                gap: 12px;
            }

            .history-entry {
                background: #252526;
                border: 1px solid #3c3c3c;
                border-radius: 4px;
                padding: 12px;
            }

            .history-entry:hover {
                border-color: #007acc;
            }

            .history-entry-header {
                display: flex;
                gap: 12px;
                align-items: center;
                margin-bottom: 8px;
            }

            .history-action {
                padding: 2px 8px;
                border-radius: 3px;
                font-size: 11px;
                font-weight: 600;
            }

            .history-action.save {
                background: #0e639c;
                color: #fff;
            }

            .history-action.edit {
                background: #16825d;
                color: #fff;
            }

            .history-action.create {
                background: #89d185;
                color: #000;
            }

            .history-action.delete {
                background: #f48771;
                color: #000;
            }

            .history-timestamp {
                color: #ccc;
                font-size: 12px;
            }

            .history-size {
                color: #858585;
                font-size: 11px;
                margin-left: auto;
            }

            .history-entry-path {
                color: #858585;
                font-size: 11px;
                font-family: 'Consolas', monospace;
                margin-bottom: 8px;
                padding: 4px 0;
                border-bottom: 1px solid #3c3c3c;
            }

            .history-entry-actions {
                display: flex;
                gap: 6px;
            }

            .history-entry-actions button {
                padding: 4px 10px;
                background: #3c3c3c;
                border: none;
                color: #ccc;
                border-radius: 3px;
                cursor: pointer;
                font-size: 11px;
            }

            .history-entry-actions button:hover {
                background: #4e4e4e;
            }

            .history-diff-modal .history-modal-content {
                top: 5%;
                left: 5%;
                right: 5%;
                bottom: 5%;
            }

            .history-diff-container {
                flex: 1;
                overflow: hidden;
            }

            .compare-paths {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 1px;
                background: #3c3c3c;
                border-bottom: 1px solid #3c3c3c;
            }

            .compare-path {
                padding: 8px 12px;
                background: #252526;
                font-size: 11px;
                color: #858585;
                font-family: 'Consolas', monospace;
            }

            .compare-path.left {
                text-align: left;
            }

            .compare-path.right {
                text-align: right;
            }
        `;
        document.head.appendChild(style);
    }
}

// Create global instance
window.localHistory = new LocalHistory();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LocalHistory;
}

console.log('[LocalHistory] Local history system initialized');

