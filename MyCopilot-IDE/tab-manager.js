/**
 * Multi-Tab Manager with Split Editor Support
 * Supports 30+ tabs, split views, and git integration
 */

class TabManager {
    constructor(container) {
        this.container = container;
        this.tabs = []; // { id, name, path, editorInstance, content, language, isDirty }
        this.activeTabId = null;
        this.tabCounter = 0;
        this.maxTabs = 50; // Support up to 50 tabs
        
        this.setupUI();
    }

    setupUI() {
        this.container.innerHTML = `
            <div class="tab-manager">
                <div class="tab-bar">
                    <div class="tab-list" id="tabList"></div>
                    <div class="tab-actions">
                        <button class="tab-action-btn" id="newTabBtn" title="New File (Ctrl+N)">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M8 4v8M4 8h8" stroke="currentColor" stroke-width="2"/>
                            </svg>
                        </button>
                        <button class="tab-action-btn" id="splitRightBtn" title="Split Right (Ctrl+\\)">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <rect x="1" y="2" width="6" height="12" stroke="currentColor" fill="none"/>
                                <rect x="9" y="2" width="6" height="12" stroke="currentColor" fill="none"/>
                            </svg>
                        </button>
                        <button class="tab-action-btn" id="splitDownBtn" title="Split Down (Ctrl+Shift+\\)">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <rect x="2" y="1" width="12" height="6" stroke="currentColor" fill="none"/>
                                <rect x="2" y="9" width="12" height="6" stroke="currentColor" fill="none"/>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="editor-panes" id="editorPanes">
                    <div class="editor-pane active" id="pane-0" data-pane-id="0">
                        <div class="editor-container" id="editor-0"></div>
                    </div>
                </div>
            </div>

            <style>
                .tab-manager {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    background: #1e1e1e;
                }

                .tab-bar {
                    display: flex;
                    background: #252526;
                    border-bottom: 1px solid #3c3c3c;
                    min-height: 35px;
                    max-height: 35px;
                    overflow: hidden;
                }

                .tab-list {
                    flex: 1;
                    display: flex;
                    overflow-x: auto;
                    overflow-y: hidden;
                    scrollbar-width: thin;
                    scrollbar-color: #424242 #252526;
                }

                .tab-list::-webkit-scrollbar {
                    height: 3px;
                }

                .tab-list::-webkit-scrollbar-track {
                    background: #252526;
                }

                .tab-list::-webkit-scrollbar-thumb {
                    background: #424242;
                }

                .tab {
                    display: flex;
                    align-items: center;
                    padding: 8px 12px 8px 16px;
                    background: #2d2d30;
                    border-right: 1px solid #3c3c3c;
                    cursor: pointer;
                    min-width: 120px;
                    max-width: 200px;
                    position: relative;
                    user-select: none;
                }

                .tab:hover {
                    background: #323233;
                }

                .tab.active {
                    background: #1e1e1e;
                    border-top: 2px solid #007acc;
                }

                .tab.dirty .tab-name::after {
                    content: " •";
                    color: #fff;
                    font-weight: bold;
                }

                .tab-icon {
                    width: 16px;
                    height: 16px;
                    margin-right: 6px;
                    flex-shrink: 0;
                }

                .tab-name {
                    flex: 1;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    color: #ccc;
                    font-size: 13px;
                }

                .tab.active .tab-name {
                    color: #fff;
                }

                .tab-close {
                    width: 16px;
                    height: 16px;
                    margin-left: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 2px;
                    flex-shrink: 0;
                }

                .tab-close:hover {
                    background: #444;
                }

                .tab-menu-btn {
                    width: 20px;
                    height: 20px;
                    margin-left: 4px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 2px;
                    flex-shrink: 0;
                    background: none;
                    border: none;
                    color: #ccc;
                    cursor: pointer;
                }

                .tab-menu-btn:hover {
                    background: #444;
                    color: #fff;
                }

                .tab-actions {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    padding: 0 8px;
                    border-left: 1px solid #3c3c3c;
                }

                .tab-action-btn {
                    width: 28px;
                    height: 28px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: none;
                    border: none;
                    border-radius: 4px;
                    color: #ccc;
                    cursor: pointer;
                }

                .tab-action-btn:hover {
                    background: #37373d;
                    color: #fff;
                }

                .editor-panes {
                    flex: 1;
                    display: flex;
                    overflow: hidden;
                }

                .editor-pane {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    border-right: 1px solid #3c3c3c;
                    position: relative;
                }

                .editor-pane:last-child {
                    border-right: none;
                }

                .editor-pane.horizontal {
                    border-right: none;
                    border-bottom: 1px solid #3c3c3c;
                }

                .editor-container {
                    flex: 1;
                    overflow: hidden;
                    position: relative;
                    background: #1e1e1e !important;
                    min-height: 400px;
                }

                .editor-container:empty::before {
                    content: 'Loading editor...';
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    color: #858585;
                    font-size: 14px;
                }

                /* Remove ANY overlays from editor */
                .editor-container::before,
                .editor-container::after {
                    display: none !important;
                }

                /* Fix Monaco editor text visibility */
                .editor-container .monaco-editor {
                    position: relative !important;
                    background: #1e1e1e !important;
                }

                .editor-container .monaco-editor * {
                    box-sizing: border-box;
                }

                .editor-container .monaco-editor .view-lines {
                    color: #d4d4d4 !important;
                }

                .editor-container .monaco-editor .mtk1 {
                    color: #d4d4d4 !important;
                }

                .editor-container .monaco-editor .view-line {
                    color: #d4d4d4 !important;
                    opacity: 1 !important;
                }

                .editor-container .monaco-editor .view-line > span {
                    color: #d4d4d4 !important;
                    opacity: 1 !important;
                }

                .editor-container .monaco-editor .view-line > span > span {
                    color: #d4d4d4 !important;
                    opacity: 1 !important;
                }

                .editor-container .monaco-editor .monaco-mouse-cursor-text {
                    color: #d4d4d4 !important;
                }

                .editor-container .monaco-editor-background {
                    background-color: #1e1e1e !important;
                }

                .editor-container .monaco-editor .margin {
                    background-color: #1e1e1e !important;
                }
                
                /* Remove any black overlays */
                .editor-container .monaco-editor .overlayWidgets,
                .editor-container .monaco-editor .overflowingContentWidgets {
                    pointer-events: none;
                }

                .editor-container .monaco-editor .lines-content {
                    z-index: 1 !important;
                }

                .context-menu {
                    position: fixed;
                    background: #252526;
                    border: 1px solid #454545;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.4);
                    z-index: 10000;
                    min-width: 200px;
                    border-radius: 4px;
                    overflow: hidden;
                }

                .context-menu-item {
                    padding: 8px 16px;
                    cursor: pointer;
                    color: #ccc;
                    font-size: 13px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .context-menu-item:hover {
                    background: #094771;
                    color: #fff;
                }

                .context-menu-separator {
                    height: 1px;
                    background: #454545;
                    margin: 4px 0;
                }

                .context-menu-icon {
                    width: 16px;
                    height: 16px;
                }
            </style>
        `;

        this.setupEventListeners();
    }

    setupEventListeners() {
        // New tab button
        document.getElementById('newTabBtn')?.addEventListener('click', () => {
            this.createTab('Untitled', null, '');
        });

        // Split buttons
        document.getElementById('splitRightBtn')?.addEventListener('click', () => {
            this.splitEditor('vertical');
        });

        document.getElementById('splitDownBtn')?.addEventListener('click', () => {
            this.splitEditor('horizontal');
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.createTab('Untitled', null, '');
            }
            if (e.ctrlKey && e.key === 'w') {
                e.preventDefault();
                this.closeTab(this.activeTabId);
            }
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.saveActiveTab();
            }
            if (e.ctrlKey && e.shiftKey && e.key === 'S') {
                e.preventDefault();
                this.saveActiveTabAs();
            }
            if (e.ctrlKey && !e.shiftKey && e.key === '\\') {
                e.preventDefault();
                this.splitEditor('vertical');
            }
            if (e.ctrlKey && e.shiftKey && e.key === '\\') {
                e.preventDefault();
                this.splitEditor('horizontal');
            }
        });

        // Close context menu on click outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.context-menu') && !e.target.closest('.tab-menu-btn')) {
                this.closeContextMenu();
            }
        });
    }

    openFile(path, content, language) {
        console.log('[TabManager] Opening file:', path);
        
        // Check if file is already open
        const existingTab = this.tabs.find(tab => tab.path === path);
        if (existingTab) {
            console.log('[TabManager] File already open, activating tab:', existingTab.id);
            this.activateTab(existingTab.id);
            return existingTab.id;
        }
        
        // Extract file name from path
        const fileName = path.split('\\').pop() || path.split('/').pop() || 'Untitled';
        
        // Create new tab
        return this.createTab(fileName, path, content, language);
    }

    createTab(name, path, content = '', language = 'javascript') {
        if (this.tabs.length >= this.maxTabs) {
            alert(`Maximum ${this.maxTabs} tabs allowed`);
            return null;
        }

        const tab = {
            id: `tab-${this.tabCounter++}`,
            name: name,
            path: path,
            content: content,
            language: language,
            isDirty: false,
            editorInstance: null
        };

        this.tabs.push(tab);
        this.renderTabs();
        this.activateTab(tab.id);

        return tab;
    }

    renderTabs() {
        const tabList = document.getElementById('tabList');
        if (!tabList) return;

        tabList.innerHTML = '';

        this.tabs.forEach(tab => {
            const tabEl = document.createElement('div');
            tabEl.className = `tab ${tab.id === this.activeTabId ? 'active' : ''} ${tab.isDirty ? 'dirty' : ''}`;
            tabEl.dataset.tabId = tab.id;

            tabEl.innerHTML = `
                <svg class="tab-icon" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M13.5 1h-12c-.28 0-.5.22-.5.5v13c0 .28.22.5.5.5h12c.28 0 .5-.22.5-.5v-13c0-.28-.22-.5-.5-.5zM13 14H2V2h11v12z"/>
                </svg>
                <span class="tab-name" title="${tab.path || tab.name}">${tab.name}</span>
                <button class="tab-menu-btn" title="More options">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <circle cx="3" cy="8" r="1.5"/>
                        <circle cx="8" cy="8" r="1.5"/>
                        <circle cx="13" cy="8" r="1.5"/>
                    </svg>
                </button>
                <button class="tab-close" title="Close (Ctrl+W)">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                        <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                    </svg>
                </button>
            `;

            // Click to activate
            tabEl.addEventListener('click', (e) => {
                if (!e.target.closest('.tab-close') && !e.target.closest('.tab-menu-btn')) {
                    this.activateTab(tab.id);
                }
            });

            // Close button
            const closeBtn = tabEl.querySelector('.tab-close');
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.closeTab(tab.id);
            });

            // Menu button
            const menuBtn = tabEl.querySelector('.tab-menu-btn');
            menuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showContextMenu(tab, e.currentTarget);
            });

            tabList.appendChild(tabEl);
        });
    }

    activateTab(tabId) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) {
            console.warn('[TabManager] Tab not found:', tabId);
            return;
        }

        console.log('[TabManager] Activating tab:', tab.name, tab.id);

        // Save current editor content
        if (this.activeTabId) {
            const currentTab = this.tabs.find(t => t.id === this.activeTabId);
            if (currentTab && window.ide && window.ide.editorManager) {
                try {
                    currentTab.content = window.ide.editorManager.getValue();
                    console.log('[TabManager] Saved content from previous tab');
                } catch (e) {
                    console.warn('[TabManager] Failed to save previous tab content:', e);
                }
            }
        }

        this.activeTabId = tabId;
        this.renderTabs();

        // Load content into editor - use window.ide.editorManager!
        if (window.ide && window.ide.editorManager) {
            try {
                console.log('[TabManager] Setting editor content, length:', (tab.content || '').length);
                console.log('[TabManager] Content preview:', (tab.content || '').substring(0, 100));
                window.ide.editorManager.setValue(tab.content || '');
                window.ide.editorManager.setLanguage(tab.language || 'plaintext');
                
                // Focus editor after short delay
                setTimeout(() => {
                    if (window.ide.editorManager.currentEditor && window.ide.editorManager.currentEditor.instance) {
                        window.ide.editorManager.currentEditor.instance.focus();
                    }
                }, 100);
                
                console.log('[TabManager] ✅ Tab activated and content loaded');
            } catch (e) {
                console.error('[TabManager] ❌ Failed to load tab content:', e);
            }
        } else {
            console.error('[TabManager] ❌ Editor Manager not found! IDE not initialized?');
            console.log('[TabManager] window.ide:', !!window.ide);
            console.log('[TabManager] window.ide.editorManager:', !!(window.ide && window.ide.editorManager));
        }

        // Emit event
        this.emit('tabActivated', tab);
    }

    closeTab(tabId) {
        const tabIndex = this.tabs.findIndex(t => t.id === tabId);
        if (tabIndex === -1) return;

        const tab = this.tabs[tabIndex];

        // Check if dirty
        if (tab.isDirty) {
            const result = confirm(`${tab.name} has unsaved changes. Close anyway?`);
            if (!result) return;
        }

        // Remove tab
        this.tabs.splice(tabIndex, 1);

        // Activate adjacent tab
        if (tab.id === this.activeTabId) {
            if (this.tabs.length > 0) {
                const newActiveIndex = Math.min(tabIndex, this.tabs.length - 1);
                this.activateTab(this.tabs[newActiveIndex].id);
            } else {
                this.activeTabId = null;
                if (window.ide && window.ide.editorManager) {
                    window.ide.editorManager.setValue('');
                }
            }
        }

        this.renderTabs();
        this.emit('tabClosed', tab);
    }

    showContextMenu(tab, anchorElement) {
        this.closeContextMenu();

        const menu = document.createElement('div');
        menu.className = 'context-menu';
        menu.id = 'tabContextMenu';

        const rect = anchorElement.getBoundingClientRect();
        menu.style.left = rect.left + 'px';
        menu.style.top = (rect.bottom + 4) + 'px';

        menu.innerHTML = `
            <div class="context-menu-item" data-action="splitRight">
                <svg class="context-menu-icon" viewBox="0 0 16 16" fill="currentColor">
                    <rect x="1" y="2" width="6" height="12" stroke="currentColor" fill="none"/>
                    <rect x="9" y="2" width="6" height="12" stroke="currentColor" fill="none"/>
                </svg>
                <span>Split Editor Right</span>
            </div>
            <div class="context-menu-item" data-action="splitDown">
                <svg class="context-menu-icon" viewBox="0 0 16 16" fill="currentColor">
                    <rect x="2" y="1" width="12" height="6" stroke="currentColor" fill="none"/>
                    <rect x="2" y="9" width="12" height="6" stroke="currentColor" fill="none"/>
                </svg>
                <span>Split Editor Down</span>
            </div>
            <div class="context-menu-separator"></div>
            <div class="context-menu-item" data-action="gitHistory">
                <svg class="context-menu-icon" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M13.5 3l-1-1-5 5-5-5-1 1 5 5-5 5 1 1 5-5 5 5 1-1-5-5z"/>
                </svg>
                <span>Git: View File History</span>
            </div>
            <div class="context-menu-item" data-action="copyPath">
                <svg class="context-menu-icon" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M13 3H9v2h4v9H4V5h4V3H3v13h10z"/>
                </svg>
                <span>Copy Path</span>
            </div>
            <div class="context-menu-separator"></div>
            <div class="context-menu-item" data-action="closeTab">
                <svg class="context-menu-icon" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 6.6L11.3 3.3l1.4 1.4L9.4 8l3.3 3.3-1.4 1.4L8 9.4l-3.3 3.3-1.4-1.4L6.6 8 3.3 4.7 4.7 3.3z"/>
                </svg>
                <span>Close</span>
            </div>
            <div class="context-menu-item" data-action="closeOthers">
                <svg class="context-menu-icon" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M4 2v2H2v10h12V4h-2V2z"/>
                </svg>
                <span>Close Others</span>
            </div>
            <div class="context-menu-item" data-action="closeAll">
                <svg class="context-menu-icon" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M14 3l-1-1-5 5-5-5-1 1 5 5-5 5 1 1 5-5 5 5 1-1-5-5z"/>
                </svg>
                <span>Close All</span>
            </div>
        `;

        // Event handlers
        menu.querySelectorAll('.context-menu-item').forEach(item => {
            item.addEventListener('click', () => {
                const action = item.dataset.action;
                this.handleContextMenuAction(action, tab);
                this.closeContextMenu();
            });
        });

        document.body.appendChild(menu);
    }

    closeContextMenu() {
        const menu = document.getElementById('tabContextMenu');
        if (menu) {
            menu.remove();
        }
    }

    handleContextMenuAction(action, tab) {
        switch (action) {
            case 'splitRight':
                this.splitEditor('vertical', tab);
                break;
            case 'splitDown':
                this.splitEditor('horizontal', tab);
                break;
            case 'gitHistory':
                this.showGitHistory(tab);
                break;
            case 'copyPath':
                this.copyPath(tab);
                break;
            case 'closeTab':
                this.closeTab(tab.id);
                break;
            case 'closeOthers':
                this.closeOtherTabs(tab.id);
                break;
            case 'closeAll':
                this.closeAllTabs();
                break;
        }
    }

    splitEditor(direction, tab = null) {
        const panesContainer = document.getElementById('editorPanes');
        if (!panesContainer) return;

        const currentPane = panesContainer.querySelector('.editor-pane.active');
        const paneCount = panesContainer.querySelectorAll('.editor-pane').length;

        if (paneCount >= 10) {
            alert('Maximum 10 split editors allowed');
            return;
        }

        // Create new pane
        const newPane = document.createElement('div');
        newPane.className = `editor-pane ${direction === 'horizontal' ? 'horizontal' : ''}`;
        newPane.id = `pane-${paneCount}`;
        newPane.dataset.paneId = paneCount;
        newPane.innerHTML = `<div class="editor-container" id="editor-${paneCount}"></div>`;

        if (direction === 'horizontal') {
            panesContainer.style.flexDirection = 'column';
        }

        panesContainer.appendChild(newPane);

        // Initialize editor in new pane if editorManager exists
        if (window.editorManager && tab) {
            // Clone current editor to new pane
            const container = newPane.querySelector('.editor-container');
            // This would need integration with EditorManager
            console.log(`[TabManager] Split editor ${direction} for tab: ${tab.name}`);
        }

        this.emit('editorSplit', { direction, paneId: paneCount });
    }

    async showGitHistory(tab) {
        if (!tab.path) {
            alert('No file path available for this tab');
            return;
        }

        console.log(`[TabManager] Showing git history for: ${tab.path}`);

        // Call git log
        try {
            const response = await fetch('/api/git/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: tab.path })
            });

            const data = await response.json();

            if (data.success) {
                this.displayGitHistory(tab, data.commits);
            } else {
                alert(`Git error: ${data.error}`);
            }
        } catch (error) {
            console.error('[TabManager] Git history error:', error);
            alert('Failed to retrieve git history');
        }
    }

    displayGitHistory(tab, commits) {
        // Create a modal to display git history
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 600px;
            max-height: 70vh;
            background: #252526;
            border: 1px solid #454545;
            border-radius: 8px;
            padding: 20px;
            z-index: 10001;
            overflow-y: auto;
            box-shadow: 0 4px 16px rgba(0,0,0,0.5);
        `;

        modal.innerHTML = `
            <h3 style="margin-top: 0; color: #fff;">Git History: ${tab.name}</h3>
            <div style="color: #ccc; font-family: monospace; font-size: 12px;">
                ${commits.map(c => `
                    <div style="padding: 8px; border-bottom: 1px solid #3c3c3c;">
                        <div style="color: #4ec9b0;">${c.hash.substring(0, 7)}</div>
                        <div>${c.message}</div>
                        <div style="color: #888; font-size: 11px;">${c.author} - ${c.date}</div>
                    </div>
                `).join('')}
            </div>
            <button onclick="this.parentElement.remove()" style="margin-top: 16px; padding: 8px 16px; background: #0e639c; border: none; color: #fff; border-radius: 4px; cursor: pointer;">Close</button>
        `;

        // Backdrop
        const backdrop = document.createElement('div');
        backdrop.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.6);
            z-index: 10000;
        `;
        backdrop.onclick = () => {
            backdrop.remove();
            modal.remove();
        };

        document.body.appendChild(backdrop);
        document.body.appendChild(modal);
    }

    copyPath(tab) {
        if (!tab.path) {
            alert('No file path available for this tab');
            return;
        }

        navigator.clipboard.writeText(tab.path).then(() => {
            console.log(`[TabManager] Copied path: ${tab.path}`);
            // Could show a toast notification here
        });
    }

    closeOtherTabs(keepTabId) {
        const tabsToClose = this.tabs.filter(t => t.id !== keepTabId);
        tabsToClose.forEach(tab => {
            this.closeTab(tab.id);
        });
    }

    closeAllTabs() {
        const tabsCopy = [...this.tabs];
        tabsCopy.forEach(tab => {
            this.closeTab(tab.id);
        });
    }

    markDirty(tabId, isDirty = true) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (tab) {
            tab.isDirty = isDirty;
            this.renderTabs();
        }
    }

    getActiveTab() {
        return this.tabs.find(t => t.id === this.activeTabId);
    }

    getAllTabs() {
        return this.tabs;
    }

    openFile(path, content, language) {
        // Check if already open
        const existingTab = this.tabs.find(t => t.path === path);
        if (existingTab) {
            this.activateTab(existingTab.id);
            return existingTab;
        }

        // Create new tab
        const name = path.split(/[/\\]/).pop();
        return this.createTab(name, path, content, language);
    }

    async saveActiveTab() {
        const tab = this.getActiveTab();
        if (!tab) return;

        if (!tab.path) {
            // Untitled file - prompt for save location
            return this.saveActiveTabAs();
        }

        return this.saveTab(tab);
    }

    async saveActiveTabAs() {
        const tab = this.getActiveTab();
        if (!tab) return;

        // Get current content from editor
        let content = tab.content;
        if (window.editorManager) {
            content = window.editorManager.getValue();
        }

        try {
            // Use Electron save dialog
            if (window.electronAPI && window.electronAPI.showSaveDialog) {
                const result = await window.electronAPI.showSaveDialog({
                    title: 'Save File As',
                    defaultPath: tab.path || tab.name || 'untitled.txt',
                    filters: [
                        { name: 'All Files', extensions: ['*'] },
                        { name: 'Text Files', extensions: ['txt'] },
                        { name: 'JavaScript', extensions: ['js', 'jsx'] },
                        { name: 'TypeScript', extensions: ['ts', 'tsx'] },
                        { name: 'HTML', extensions: ['html', 'htm'] },
                        { name: 'CSS', extensions: ['css', 'scss', 'sass'] },
                        { name: 'JSON', extensions: ['json'] },
                        { name: 'Markdown', extensions: ['md'] }
                    ]
                });
                
                if (!result.canceled && result.filePath) {
                    tab.path = result.filePath;
                    tab.name = result.filePath.split(/[/\\]/).pop();
                    return this.saveTab(tab);
                }
            } else {
                // Fallback: download file (browser mode)
                const blob = new Blob([content], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = tab.name || 'untitled.txt';
                a.click();
                URL.revokeObjectURL(url);
                return { success: true };
            }
        } catch (error) {
            console.error('[TabManager] Save As error:', error);
            return { success: false, error: error.message };
        }
    }

    async saveTab(tab) {
        if (!tab.path) {
            console.error('[TabManager] Cannot save: no path specified');
            return { success: false, error: 'No path specified' };
        }

        try {
            // Get current content from editor
            let content = tab.content;
            if (window.editorManager) {
                content = window.editorManager.getValue();
            }

            // Save using Electron API
            if (window.electronAPI && window.electronAPI.writeFile) {
                const result = await window.electronAPI.writeFile(tab.path, content);
                
                if (result.success) {
                    // Update tab state
                    tab.content = content;
                    tab.isDirty = false;
                    this.renderTabs();
                    
                    console.log(`[TabManager] Saved: ${tab.path}`);
                    
                    // Show success indicator
                    this.showSaveIndicator(tab, 'success');
                    
                    this.emit('tabSaved', tab);
                    return result;
                } else {
                    throw new Error(result.error);
                }
            } else {
                // Fallback: show error
                throw new Error('File system not available (Electron API not loaded)');
            }
        } catch (error) {
            console.error('[TabManager] Save error:', error);
            alert(`Failed to save file: ${error.message}`);
            
            this.showSaveIndicator(tab, 'error');
            
            return { success: false, error: error.message };
        }
    }

    showSaveIndicator(tab, status) {
        // Find the tab element
        const tabEl = document.querySelector(`[data-tab-id="${tab.id}"]`);
        if (!tabEl) return;

        // Add a temporary indicator
        const indicator = document.createElement('span');
        indicator.style.cssText = `
            position: absolute;
            top: 50%;
            right: 40px;
            transform: translateY(-50%);
            font-size: 12px;
            color: ${status === 'success' ? '#4ec9b0' : '#f48771'};
        `;
        indicator.textContent = status === 'success' ? '✓' : '✗';
        
        tabEl.style.position = 'relative';
        tabEl.appendChild(indicator);
        
        // Remove after 1 second
        setTimeout(() => {
            indicator.remove();
        }, 1000);
    }

    setupEditorChangeListener() {
        // Listen for editor content changes to mark tabs as dirty
        if (window.editorManager) {
            window.editorManager.onDidChangeContent(() => {
                const activeTab = this.getActiveTab();
                if (activeTab && !activeTab.isDirty) {
                    const currentContent = window.editorManager.getValue();
                    if (currentContent !== activeTab.content) {
                        this.markDirty(activeTab.id, true);
                    }
                }
            });
        }
    }

    emit(event, data) {
        const customEvent = new CustomEvent(`tab:${event}`, { detail: data });
        document.dispatchEvent(customEvent);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TabManager;
}

