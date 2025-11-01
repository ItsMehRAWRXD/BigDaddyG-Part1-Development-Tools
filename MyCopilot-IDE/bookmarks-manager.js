/**
 * Bookmarks Manager
 * Quick access system for files, folders, and code locations
 */

class BookmarksManager {
    constructor() {
        this.storageKey = 'mycopilot-ide-bookmarks';
        this.bookmarks = [];
        this.maxBookmarks = 50;
        
        this.init();
    }

    init() {
        console.log('[BookmarksManager] Initializing...');
        this.loadBookmarks();
        this.setupAutoSave();
        this.setupKeyboardShortcuts();
    }

    loadBookmarks() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.bookmarks = JSON.parse(stored);
                console.log(`[BookmarksManager] Loaded ${this.bookmarks.length} bookmarks`);
            }
        } catch (error) {
            console.error('[BookmarksManager] Error loading bookmarks:', error);
            this.bookmarks = [];
        }
    }

    saveBookmarks() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.bookmarks));
            console.log(`[BookmarksManager] Saved ${this.bookmarks.length} bookmarks`);
            return true;
        } catch (error) {
            console.error('[BookmarksManager] Error saving bookmarks:', error);
            return false;
        }
    }

    addBookmark(bookmark) {
        // Validate bookmark
        if (!bookmark.path) {
            console.warn('[BookmarksManager] Cannot add bookmark without path');
            return false;
        }

        const newBookmark = {
            id: this.generateId(),
            path: bookmark.path,
            name: bookmark.name || this.getNameFromPath(bookmark.path),
            type: bookmark.type || 'file', // 'file', 'folder', 'line'
            line: bookmark.line || null,
            column: bookmark.column || null,
            timestamp: Date.now(),
            tags: bookmark.tags || [],
            color: bookmark.color || null,
            notes: bookmark.notes || ''
        };

        this.bookmarks.push(newBookmark);

        // Enforce limit
        if (this.bookmarks.length > this.maxBookmarks) {
            this.bookmarks.shift(); // Remove oldest
        }

        this.saveBookmarks();
        console.log(`[BookmarksManager] Added bookmark: ${newBookmark.name}`);
        return newBookmark;
    }

    removeBookmark(id) {
        const index = this.bookmarks.findIndex(b => b.id === id);
        if (index !== -1) {
            const bookmark = this.bookmarks[index];
            this.bookmarks.splice(index, 1);
            this.saveBookmarks();
            console.log(`[BookmarksManager] Removed bookmark: ${bookmark.name}`);
            return true;
        }
        return false;
    }

    getBookmark(id) {
        return this.bookmarks.find(b => b.id === id);
    }

    getAllBookmarks() {
        // Return sorted by timestamp (newest first)
        return [...this.bookmarks].sort((a, b) => b.timestamp - a.timestamp);
    }

    getBookmarksByType(type) {
        return this.bookmarks.filter(b => b.type === type);
    }

    getBookmarksByTag(tag) {
        return this.bookmarks.filter(b => b.tags.includes(tag));
    }

    updateBookmark(id, updates) {
        const bookmark = this.getBookmark(id);
        if (bookmark) {
            Object.assign(bookmark, updates);
            this.saveBookmarks();
            return true;
        }
        return false;
    }

    bookmarkExists(path, line = null) {
        return this.bookmarks.some(b => {
            if (line !== null) {
                return b.path === path && b.line === line;
            }
            return b.path === path;
        });
    }

    toggleBookmark(path, line = null, column = null) {
        const existing = this.bookmarks.find(b => {
            if (line !== null) {
                return b.path === path && b.line === line;
            }
            return b.path === path;
        });

        if (existing) {
            this.removeBookmark(existing.id);
            return { action: 'removed', bookmark: existing };
        } else {
            const type = line !== null ? 'line' : 'file';
            const bookmark = this.addBookmark({ path, type, line, column });
            return { action: 'added', bookmark };
        }
    }

    async openBookmark(id) {
        const bookmark = this.getBookmark(id);
        if (!bookmark) {
            console.warn(`[BookmarksManager] Bookmark ${id} not found`);
            return false;
        }

        console.log(`[BookmarksManager] Opening bookmark: ${bookmark.name}`);

        try {
            if (bookmark.type === 'folder') {
                // Open folder in file tree
                if (window.ide && window.ide.loadWorkspace) {
                    await window.ide.loadWorkspace(bookmark.path);
                }
            } else if (bookmark.type === 'file' || bookmark.type === 'line') {
                // Open file
                if (window.ide && window.ide.tabManager) {
                    await window.ide.tabManager.openFile(bookmark.path);
                    
                    // Navigate to line if specified
                    if (bookmark.line && window.editorManager && window.editorManager.currentEditor) {
                        setTimeout(() => {
                            const editor = window.editorManager.currentEditor.instance;
                            if (editor && editor.revealLineInCenter) {
                                editor.revealLineInCenter(bookmark.line);
                                editor.setPosition({
                                    lineNumber: bookmark.line,
                                    column: bookmark.column || 1
                                });
                                editor.focus();
                            }
                        }, 100);
                    }
                }
            }
            return true;
        } catch (error) {
            console.error('[BookmarksManager] Error opening bookmark:', error);
            return false;
        }
    }

    search(query) {
        const lowerQuery = query.toLowerCase();
        return this.bookmarks.filter(bookmark => {
            return bookmark.name.toLowerCase().includes(lowerQuery) ||
                   bookmark.path.toLowerCase().includes(lowerQuery) ||
                   bookmark.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
                   bookmark.notes.toLowerCase().includes(lowerQuery);
        });
    }

    clearAll() {
        this.bookmarks = [];
        this.saveBookmarks();
        console.log('[BookmarksManager] Cleared all bookmarks');
    }

    exportBookmarks() {
        const exportData = {
            bookmarks: this.bookmarks,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        return JSON.stringify(exportData, null, 2);
    }

    importBookmarks(jsonData, merge = false) {
        try {
            const data = JSON.parse(jsonData);
            
            if (merge) {
                // Merge with existing bookmarks (avoid duplicates)
                const existingPaths = new Set(this.bookmarks.map(b => 
                    b.line ? `${b.path}:${b.line}` : b.path
                ));
                
                data.bookmarks.forEach(bookmark => {
                    const key = bookmark.line ? `${bookmark.path}:${bookmark.line}` : bookmark.path;
                    if (!existingPaths.has(key)) {
                        bookmark.id = this.generateId(); // New ID
                        this.bookmarks.push(bookmark);
                    }
                });
            } else {
                // Replace all bookmarks
                this.bookmarks = data.bookmarks.map(b => ({
                    ...b,
                    id: this.generateId() // Generate new IDs
                }));
            }
            
            this.saveBookmarks();
            console.log(`[BookmarksManager] Imported ${data.bookmarks.length} bookmarks`);
            return true;
        } catch (error) {
            console.error('[BookmarksManager] Error importing bookmarks:', error);
            return false;
        }
    }

    setupAutoSave() {
        // Save on window unload
        window.addEventListener('beforeunload', () => {
            this.saveBookmarks();
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+Alt+B: Toggle bookmark
            if (e.ctrlKey && e.altKey && e.key === 'b') {
                e.preventDefault();
                this.toggleBookmarkAtCursor();
            }

            // Ctrl+Alt+L: Show bookmarks list
            if (e.ctrlKey && e.altKey && e.key === 'l') {
                e.preventDefault();
                this.showBookmarksList();
            }
        });
    }

    toggleBookmarkAtCursor() {
        if (!window.ide || !window.ide.tabManager) return;

        const activeTab = window.ide.tabManager.getActiveTab();
        if (!activeTab || !activeTab.path) return;

        let line = null;
        let column = null;

        // Get current cursor position if in Monaco editor
        if (window.editorManager && window.editorManager.currentEditor) {
            const editor = window.editorManager.currentEditor.instance;
            if (editor && editor.getPosition) {
                const position = editor.getPosition();
                line = position.lineNumber;
                column = position.column;
            }
        }

        const result = this.toggleBookmark(activeTab.path, line, column);
        
        // Show notification
        if (window.ide && window.ide.showNotification) {
            const message = result.action === 'added' 
                ? `Bookmark added: ${result.bookmark.name}` 
                : `Bookmark removed: ${result.bookmark.name}`;
            window.ide.showNotification(message);
        }
    }

    showBookmarksList() {
        const bookmarks = this.getAllBookmarks();
        
        if (bookmarks.length === 0) {
            if (window.ide && window.ide.showModal) {
                window.ide.showModal('Bookmarks', 'No bookmarks yet. Press Ctrl+Alt+B to add one!', [
                    { label: 'OK', primary: true, action: () => {} }
                ]);
            }
            return;
        }

        // Create bookmarks panel modal
        this.renderBookmarksModal(bookmarks);
    }

    renderBookmarksModal(bookmarks) {
        const modal = document.createElement('div');
        modal.className = 'bookmarks-modal';
        modal.innerHTML = `
            <div class="bookmarks-modal-overlay"></div>
            <div class="bookmarks-modal-content">
                <div class="bookmarks-header">
                    <h2>Bookmarks</h2>
                    <button class="bookmarks-close" onclick="this.closest('.bookmarks-modal').remove()">×</button>
                </div>
                <div class="bookmarks-search">
                    <input type="text" id="bookmarksSearch" placeholder="Search bookmarks..." />
                </div>
                <div class="bookmarks-list" id="bookmarksList">
                    ${bookmarks.map(b => this.renderBookmarkItem(b)).join('')}
                </div>
                <div class="bookmarks-footer">
                    <button onclick="window.bookmarksManager.exportBookmarksUI()">Export</button>
                    <button onclick="window.bookmarksManager.importBookmarksUI()">Import</button>
                    <button onclick="window.bookmarksManager.clearAllUI()">Clear All</button>
                </div>
            </div>

            <style>
                .bookmarks-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .bookmarks-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.7);
                }

                .bookmarks-modal-content {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 600px;
                    max-height: 80vh;
                    background: #252526;
                    border: 1px solid #454545;
                    border-radius: 4px;
                    display: flex;
                    flex-direction: column;
                }

                .bookmarks-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px;
                    border-bottom: 1px solid #3c3c3c;
                }

                .bookmarks-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .bookmarks-close {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                }

                .bookmarks-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .bookmarks-search {
                    padding: 12px;
                    border-bottom: 1px solid #3c3c3c;
                }

                .bookmarks-search input {
                    width: 100%;
                    padding: 8px 12px;
                    background: #3c3c3c;
                    border: 1px solid #555;
                    border-radius: 3px;
                    color: #d4d4d4;
                    font-size: 13px;
                }

                .bookmarks-list {
                    flex: 1;
                    overflow-y: auto;
                    padding: 8px;
                }

                .bookmark-item {
                    padding: 12px;
                    margin-bottom: 4px;
                    background: #2d2d30;
                    border-radius: 3px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .bookmark-item:hover {
                    background: #3c3c3c;
                }

                .bookmark-icon {
                    font-size: 20px;
                }

                .bookmark-info {
                    flex: 1;
                    min-width: 0;
                }

                .bookmark-name {
                    font-size: 13px;
                    color: #d4d4d4;
                    font-weight: 500;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .bookmark-path {
                    font-size: 11px;
                    color: #858585;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    margin-top: 4px;
                }

                .bookmark-delete {
                    background: none;
                    border: none;
                    color: #858585;
                    cursor: pointer;
                    padding: 4px 8px;
                    border-radius: 3px;
                }

                .bookmark-delete:hover {
                    background: #f48771;
                    color: #fff;
                }

                .bookmarks-footer {
                    padding: 12px;
                    border-top: 1px solid #3c3c3c;
                    display: flex;
                    gap: 8px;
                    justify-content: flex-end;
                }

                .bookmarks-footer button {
                    padding: 6px 12px;
                    background: #0e639c;
                    border: none;
                    color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .bookmarks-footer button:hover {
                    background: #1177bb;
                }
            </style>
        `;

        document.body.appendChild(modal);

        // Setup search
        const searchInput = document.getElementById('bookmarksSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value;
                const filtered = query ? this.search(query) : this.getAllBookmarks();
                document.getElementById('bookmarksList').innerHTML = 
                    filtered.map(b => this.renderBookmarkItem(b)).join('');
            });
            searchInput.focus();
        }

        // Close on overlay click
        modal.querySelector('.bookmarks-modal-overlay').addEventListener('click', () => {
            modal.remove();
        });
    }

    renderBookmarkItem(bookmark) {
        const icon = bookmark.type === 'folder' ? '📁' : (bookmark.type === 'line' ? '📍' : '📄');
        const lineInfo = bookmark.line ? ` : ${bookmark.line}` : '';
        
        return `
            <div class="bookmark-item" onclick="window.bookmarksManager.openBookmark('${bookmark.id}'); this.closest('.bookmarks-modal').remove();">
                <span class="bookmark-icon">${icon}</span>
                <div class="bookmark-info">
                    <div class="bookmark-name">${bookmark.name}</div>
                    <div class="bookmark-path">${bookmark.path}${lineInfo}</div>
                </div>
                <button class="bookmark-delete" onclick="event.stopPropagation(); window.bookmarksManager.removeBookmarkUI('${bookmark.id}')">🗑️</button>
            </div>
        `;
    }

    removeBookmarkUI(id) {
        this.removeBookmark(id);
        this.showBookmarksList(); // Refresh
    }

    exportBookmarksUI() {
        const json = this.exportBookmarks();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bookmarks-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    importBookmarksUI() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const success = this.importBookmarks(e.target.result, true);
                    if (success) {
                        this.showBookmarksList(); // Refresh
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    clearAllUI() {
        if (confirm('Clear all bookmarks? This cannot be undone.')) {
            this.clearAll();
            document.querySelector('.bookmarks-modal')?.remove();
        }
    }

    getNameFromPath(path) {
        return path.split(/[/\\]/).pop() || path;
    }

    generateId() {
        return `bookmark-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}

// Create global instance
window.bookmarksManager = new BookmarksManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BookmarksManager;
}

