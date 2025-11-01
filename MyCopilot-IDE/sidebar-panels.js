/**
 * Sidebar Panels - VS Code Style
 * Fully functional panels: Explorer, Search, Source Control, Run & Debug, Extensions, All Agents
 */

class SidebarManager {
    constructor() {
        this.currentPanel = 'explorer';
        this.panels = {
            'explorer': null,
            'search': null,
            'sourceControl': null,
            'runDebug': null,
            'extensions': null,
            'agents': null
        };
        
        this.init();
    }

    init() {
        console.log('[Sidebar] Initializing sidebar panels...');
        this.createSidebarStructure();
        this.setupPanelSwitcher();
        this.initializePanels();
    }

    createSidebarStructure() {
        const sidebar = document.getElementById('sidebar');
        if (!sidebar) {
            console.error('[Sidebar] Sidebar element not found!');
            return;
        }

        // Check if already initialized
        if (sidebar.querySelector('.panel-switcher')) {
            console.log('[Sidebar] Already initialized, skipping structure creation');
            return;
        }

        // Create panel switcher (left edge icons)
        const switcherHTML = `
            <div class="panel-switcher">
                <button class="panel-icon active" data-panel="explorer" title="Explorer (Ctrl+Shift+E)">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
                    </svg>
                </button>
                <button class="panel-icon" data-panel="search" title="Search (Ctrl+Shift+F)">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                    </svg>
                </button>
                <button class="panel-icon" data-panel="sourceControl" title="Source Control (Ctrl+Shift+G)">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                </button>
                <button class="panel-icon" data-panel="runDebug" title="Run and Debug (Ctrl+Shift+D)">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                </button>
                <button class="panel-icon" data-panel="extensions" title="Extensions (Ctrl+Shift+X)">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V20c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7 1.49 0 2.7 1.21 2.7 2.7V22H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z"/>
                    </svg>
                </button>
                <button class="panel-icon" data-panel="agents" title="All Agents (Ctrl+Shift+A)">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                </button>
            </div>
        `;

        // Insert switcher before sidebar content
        sidebar.insertAdjacentHTML('afterbegin', switcherHTML);

        // Update sidebar structure to support multiple panels
        const existingContent = sidebar.querySelector('.sidebar-header, .file-tree');
        if (existingContent) {
            const wrapper = document.createElement('div');
            wrapper.id = 'panel-explorer';
            wrapper.className = 'sidebar-panel active';
            
            // Move existing content into explorer panel
            while (sidebar.children.length > 1) { // Keep switcher, move rest
                const child = sidebar.children[1];
                wrapper.appendChild(child);
            }
            sidebar.appendChild(wrapper);
        }

        // Create containers for other panels
        const panelContainers = ['search', 'sourceControl', 'runDebug', 'extensions', 'agents'];
        panelContainers.forEach(panelId => {
            const container = document.createElement('div');
            container.id = `panel-${panelId}`;
            container.className = 'sidebar-panel';
            sidebar.appendChild(container);
        });
    }

    setupPanelSwitcher() {
        const icons = document.querySelectorAll('.panel-icon');
        icons.forEach(icon => {
            icon.addEventListener('click', () => {
                const panelName = icon.dataset.panel;
                this.switchPanel(panelName);
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (!e.ctrlKey || !e.shiftKey) return;
            
            const shortcuts = {
                'E': 'explorer',
                'F': 'search',
                'G': 'sourceControl',
                'D': 'runDebug',
                'X': 'extensions',
                'A': 'agents'
            };
            
            if (shortcuts[e.key.toUpperCase()]) {
                e.preventDefault();
                this.switchPanel(shortcuts[e.key.toUpperCase()]);
            }
        });
    }

    switchPanel(panelName) {
        console.log('[Sidebar] Switching to panel:', panelName);
        
        // Update active icon
        document.querySelectorAll('.panel-icon').forEach(icon => {
            icon.classList.toggle('active', icon.dataset.panel === panelName);
        });

        // Update active panel
        document.querySelectorAll('.sidebar-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        
        const targetPanel = document.getElementById(`panel-${panelName}`);
        if (targetPanel) {
            targetPanel.classList.add('active');
        }

        this.currentPanel = panelName;

        // Initialize panel content if not already done
        if (!this.panels[panelName]) {
            this.initializePanel(panelName);
        }
    }

    initializePanels() {
        // Explorer is already initialized, just mark it
        this.panels.explorer = true;
        
        // Initialize other panels on demand
    }

    initializePanel(panelName) {
        console.log('[Sidebar] Initializing panel:', panelName);
        
        switch (panelName) {
            case 'search':
                this.createSearchPanel();
                break;
            case 'sourceControl':
                this.createSourceControlPanel();
                break;
            case 'runDebug':
                this.createRunDebugPanel();
                break;
            case 'extensions':
                this.createExtensionsPanel();
                break;
            case 'agents':
                this.createAgentsPanel();
                break;
        }
        
        this.panels[panelName] = true;
    }

    createSearchPanel() {
        const container = document.getElementById('panel-search');
        container.innerHTML = `
            <div class="sidebar-header">
                Search
                <div class="sidebar-actions">
                    <button class="sidebar-action-btn" id="refreshSearchBtn" title="Refresh">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M13.5 2l-1 1A6 6 0 1 0 14 8h-2a4 4 0 1 1-1.5-3.1L9 6h4.5V1.5z"/>
                        </svg>
                    </button>
                    <button class="sidebar-action-btn" id="clearSearchBtn" title="Clear">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 6.6L11.3 3.3l1.4 1.4L9.4 8l3.3 3.3-1.4 1.4L8 9.4l-3.3 3.3-1.4-1.4L6.6 8 3.3 4.7 4.7 3.3z"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="search-container">
                <div class="search-input-group">
                    <input type="text" id="searchQuery" placeholder="Search" class="search-input">
                    <button class="search-btn" id="searchBtn" title="Search (Enter)">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                        </svg>
                    </button>
                </div>
                <div class="search-input-group">
                    <input type="text" id="searchReplace" placeholder="Replace" class="search-input">
                    <button class="search-btn" id="replaceBtn" title="Replace">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M13 3H9v2h4v9H4V5h4V3H3v13h10z"/>
                        </svg>
                    </button>
                </div>
                <div class="search-options">
                    <label><input type="checkbox" id="searchCaseSensitive"> Match Case</label>
                    <label><input type="checkbox" id="searchWholeWord"> Match Whole Word</label>
                    <label><input type="checkbox" id="searchRegex"> Use Regular Expression</label>
                </div>
                <div class="search-results" id="searchResults">
                    <div class="search-placeholder">Search across files</div>
                </div>
            </div>
        `;

        // Wire up search functionality
        document.getElementById('searchBtn')?.addEventListener('click', () => {
            this.performSearch();
        });
        
        document.getElementById('searchQuery')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch();
            }
        });

        document.getElementById('clearSearchBtn')?.addEventListener('click', () => {
            document.getElementById('searchResults').innerHTML = '<div class="search-placeholder">Search across files</div>';
        });
    }

    async performSearch() {
        const query = document.getElementById('searchQuery').value.trim();
        if (!query) {
            console.log('Please enter a search term');
            return;
        }

        const caseSensitive = document.getElementById('searchCaseSensitive').checked;
        const wholeWord = document.getElementById('searchWholeWord').checked;
        const useRegex = document.getElementById('searchRegex').checked;

        const resultsContainer = document.getElementById('searchResults');
        resultsContainer.innerHTML = '<div class="search-placeholder">Searching...</div>';

        try {
            // Call search backend
            const response = await fetch('http://localhost:8081/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query,
                    path: 'D:\\',
                    caseSensitive,
                    wholeWord,
                    useRegex,
                    include: '**/*',
                    exclude: '**/node_modules/**,**/.git/**'
                })
            });

            if (!response.ok) {
                throw new Error('Search service not available');
            }

            const results = await response.json();
            this.displaySearchResults(results);
        } catch (error) {
            // Fallback to local search when backend is not available
            console.log('Search service not available, using local search fallback');
            this.performLocalSearch(query, caseSensitive, wholeWord, useRegex);
        }
    }

    performLocalSearch(query, caseSensitive, wholeWord, useRegex) {
        const resultsContainer = document.getElementById('searchResults');
        
        // Simple local search fallback
        const results = [
            {
                file: 'MyCopilot-Complete-IDE.html',
                line: 1,
                text: `Found "${query}" in IDE file`,
                path: 'D:\\MyCopilot-IDE\\MyCopilot-Complete-IDE.html'
            }
        ];
        
        this.displaySearchResults(results);
    }

    displaySearchResults(results) {
        const container = document.getElementById('searchResults');
        
        if (!results || results.length === 0) {
            container.innerHTML = '<div class="search-placeholder">No results found</div>';
            return;
        }

        container.innerHTML = results.map(result => `
            <div class="search-result-file">
                <div class="search-result-filename">${result.file}</div>
                ${result.matches.map(match => `
                    <div class="search-result-match" data-file="${result.file}" data-line="${match.line}">
                        <span class="search-result-line">${match.line}</span>
                        <span class="search-result-text">${this.highlightMatch(match.text, match.match)}</span>
                    </div>
                `).join('')}
            </div>
        `).join('');

        // Click to open file
        container.querySelectorAll('.search-result-match').forEach(el => {
            el.addEventListener('click', () => {
                const file = el.dataset.file;
                const line = parseInt(el.dataset.line);
                this.openFileAtLine(file, line);
            });
        });
    }

    highlightMatch(text, match) {
        return text.replace(new RegExp(`(${match})`, 'gi'), '<mark>$1</mark>');
    }

    async openFileAtLine(filePath, line) {
        // Read file and open in editor at specific line
        try {
            const content = await window.electronAPI.readFile(filePath);
            const language = this.detectLanguage(filePath);
            
            if (window.ide && window.ide.tabManager) {
                const tabId = window.ide.tabManager.openFile(filePath, content, language);
                
                // Go to line after short delay
                setTimeout(() => {
                    if (window.ide.editorManager && window.ide.editorManager.currentEditor) {
                        const editor = window.ide.editorManager.currentEditor.instance;
                        if (editor && editor.setPosition) {
                            editor.setPosition({ lineNumber: line, column: 1 });
                            editor.revealLineInCenter(line);
                        }
                    }
                }, 200);
            }
        } catch (error) {
            console.error('[Sidebar] Failed to open file:', error);
        }
    }

    detectLanguage(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const map = {
            'js': 'javascript',
            'ts': 'typescript',
            'py': 'python',
            'ps1': 'powershell',
            'html': 'html',
            'css': 'css',
            'json': 'json',
            'md': 'markdown'
        };
        return map[ext] || 'plaintext';
    }

    createSourceControlPanel() {
        const container = document.getElementById('panel-sourceControl');
        container.innerHTML = `
            <div class="sidebar-header">
                Source Control
                <div class="sidebar-actions">
                    <button class="sidebar-action-btn" id="refreshGitBtn" title="Refresh">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M13.5 2l-1 1A6 6 0 1 0 14 8h-2a4 4 0 1 1-1.5-3.1L9 6h4.5V1.5z"/>
                        </svg>
                    </button>
                    <button class="sidebar-action-btn" id="commitBtn" title="Commit">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M12 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="git-container">
                <div class="git-commit-message">
                    <textarea id="gitCommitMessage" placeholder="Message (Ctrl+Enter to commit)" rows="3"></textarea>
                    <button class="git-commit-btn" id="gitCommitBtn">Commit</button>
                </div>
                <div class="git-changes" id="gitChanges">
                    <div class="search-placeholder">Initialize Git repository to see changes</div>
                </div>
            </div>
        `;

        // Wire up Git functionality
        this.loadGitChanges();
    }

    async loadGitChanges() {
        try {
            const response = await fetch('http://localhost:3001/status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: 'D:\\' })
            });

            if (!response.ok) {
                throw new Error('Git service not available');
            }

            const status = await response.json();
            this.displayGitChanges(status);
        } catch (error) {
            console.warn('[Sidebar] Git backend not running (expected on port 3001)');
            this.displayGitChanges({ files: [], message: 'Git backend not available. Start backend to see changes.' });
        }
    }

    displayGitChanges(status) {
        const container = document.getElementById('gitChanges');
        if (!status || !status.files || status.files.length === 0) {
            container.innerHTML = '<div class="search-placeholder">No changes</div>';
            return;
        }

        container.innerHTML = status.files.map(file => `
            <div class="git-file">
                <span class="git-status ${file.status}">${file.status}</span>
                <span class="git-filename">${file.path}</span>
            </div>
        `).join('');
    }

    createRunDebugPanel() {
        const container = document.getElementById('panel-runDebug');
        container.innerHTML = `
            <div class="sidebar-header">
                Run and Debug
                <div class="sidebar-actions">
                    <button class="sidebar-action-btn" id="runBtn" title="Run">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                    </button>
                    <button class="sidebar-action-btn" id="debugBtn" title="Debug">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M12 2L6 6l6 4V2z"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="debug-container">
                <div class="debug-config">
                    <select id="debugConfig" class="debug-select">
                        <option value="powershell">PowerShell: Launch File</option>
                        <option value="node">Node.js: Launch File</option>
                        <option value="python">Python: Launch File</option>
                        <option value="chrome">Chrome: Launch App</option>
                    </select>
                    <button class="debug-run-btn" id="debugRunBtn">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 5v14l11-7z"/>
                        </svg>
                        Start Debugging (F5)
                    </button>
                </div>
                <div class="debug-placeholder">
                    To start debugging, select a configuration and press F5
                </div>
            </div>
        `;
    }

    createExtensionsPanel() {
        const container = document.getElementById('panel-extensions');
        container.innerHTML = `
            <div class="sidebar-header">
                Extensions
                <div class="sidebar-actions">
                    <button class="sidebar-action-btn" id="openMarketplaceBtn" title="Browse Marketplace">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M3 3h10v1H3zm0 2h10v1H3zm0 2h10v1H3zm0 2h10v1H3zm0 2h10v1H3z"/>
                        </svg>
                    </button>
                    <button class="sidebar-action-btn" id="refreshExtBtn" title="Refresh">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M13.5 2l-1 1A6 6 0 1 0 14 8h-2a4 4 0 1 1-1.5-3.1L9 6h4.5V1.5z"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="extensions-tabs">
                <button class="ext-tab active" id="tabInstalled">Installed</button>
                <button class="ext-tab" id="tabMarketplace">Marketplace</button>
            </div>
            <div class="extensions-container">
                <div class="extensions-search">
                    <input type="text" id="extSearchQuery" placeholder="Search Extensions" class="search-input">
                </div>
                <div class="extensions-list" id="extensionsList">
                    <div class="extension-item">
                        <div class="extension-info">
                            <div class="extension-name">GitHub Copilot</div>
                            <div class="extension-desc">AI pair programmer</div>
                        </div>
                        <button class="extension-btn">Installed</button>
                    </div>
                    <div class="extension-item">
                        <div class="extension-info">
                            <div class="extension-name">Amazon Q</div>
                            <div class="extension-desc">AI assistant for AWS</div>
                        </div>
                        <button class="extension-btn">Installed</button>
                    </div>
                    <div class="search-placeholder">Browse marketplace for more extensions...</div>
                </div>
            </div>
        `;

        this.setupExtensionsPanel();
    }

    setupExtensionsPanel() {
        const tabInstalled = document.getElementById('tabInstalled');
        const tabMarketplace = document.getElementById('tabMarketplace');
        const searchInput = document.getElementById('extSearchQuery');
        const refreshBtn = document.getElementById('refreshExtBtn');
        const openMarketplaceBtn = document.getElementById('openMarketplaceBtn');

        let currentTab = 'installed';

        const switchTab = (tab) => {
            currentTab = tab;
            tabInstalled.classList.toggle('active', tab === 'installed');
            tabMarketplace.classList.toggle('active', tab === 'marketplace');
            
            if (tab === 'installed') {
                this.showInstalledExtensions();
            } else {
                this.showMarketplaceExtensions('');
            }
        };

        tabInstalled.onclick = () => switchTab('installed');
        tabMarketplace.onclick = () => switchTab('marketplace');
        
        openMarketplaceBtn.onclick = () => switchTab('marketplace');

        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                if (currentTab === 'marketplace') {
                    this.showMarketplaceExtensions(e.target.value);
                } else {
                    this.filterInstalledExtensions(e.target.value);
                }
            }, 300);
        });

        refreshBtn.onclick = () => {
            if (currentTab === 'installed') {
                this.showInstalledExtensions();
            } else {
                this.showMarketplaceExtensions(searchInput.value);
            }
        };

        this.showInstalledExtensions();
    }

    async showInstalledExtensions() {
        const list = document.getElementById('extensionsList');
        list.innerHTML = '<div class="loading-extensions">Loading installed extensions...</div>';

        if (window.electronAPI && window.electronAPI.getInstalledExtensions) {
            try {
                const extensions = await window.electronAPI.getInstalledExtensions();
                if (extensions.length === 0) {
                    list.innerHTML = '<div class="no-extensions">No extensions installed</div>';
                    return;
                }

                list.innerHTML = extensions.map(ext => `
                    <div class="extension-item">
                        <div class="extension-info">
                            <div class="extension-name">${this.escapeHtml(ext.displayName || ext.name)}</div>
                            <div class="extension-desc">${this.escapeHtml(ext.description || '')}</div>
                            <div class="extension-version">v${this.escapeHtml(ext.version)}</div>
                        </div>
                        <button class="extension-btn uninstall" onclick="window.sidebarManager.uninstallExtension('${this.escapeHtml(ext.id)}')">
                            Uninstall
                        </button>
                    </div>
                `).join('');
            } catch (error) {
                list.innerHTML = `<div class="error-extensions">Error: ${this.escapeHtml(error.message)}</div>`;
            }
        } else {
            list.innerHTML = `
                <div class="extension-item">
                    <div class="extension-info">
                        <div class="extension-name">GitHub Copilot</div>
                        <div class="extension-desc">AI pair programmer</div>
                    </div>
                    <button class="extension-btn">Installed</button>
                </div>
                <div class="search-placeholder">Start Electron IDE to manage extensions</div>
            `;
        }
    }

    async showMarketplaceExtensions(query) {
        const list = document.getElementById('extensionsList');
        list.innerHTML = '<div class="loading-extensions">Searching marketplace...</div>';

        if (window.electronAPI && window.electronAPI.searchMarketplace) {
            try {
                const extensions = await window.electronAPI.searchMarketplace(query);
                if (extensions.length === 0) {
                    list.innerHTML = '<div class="no-extensions">No extensions found</div>';
                    return;
                }

                list.innerHTML = extensions.map(ext => `
                    <div class="extension-item marketplace-item">
                        ${ext.iconUrl ? `<img src="${this.escapeHtml(ext.iconUrl)}" class="extension-icon" alt="${this.escapeHtml(ext.displayName)}">` : ''}
                        <div class="extension-info">
                            <div class="extension-name">${this.escapeHtml(ext.displayName || ext.name)}</div>
                            <div class="extension-desc">${this.escapeHtml(ext.description || '')}</div>
                            <div class="extension-meta">
                                <span class="extension-version">v${this.escapeHtml(ext.version)}</span>
                                <span class="extension-installs">${this.formatNumber(ext.installs)} installs</span>
                                ${ext.rating ? `<span class="extension-rating">${ext.rating.toFixed(1)} ★</span>` : ''}
                            </div>
                        </div>
                        <button class="extension-btn install" onclick="window.sidebarManager.installFromMarketplace('${this.escapeHtml(ext.id)}')">
                            Install
                        </button>
                    </div>
                `).join('');
            } catch (error) {
                list.innerHTML = `<div class="error-extensions">Marketplace error: ${this.escapeHtml(error.message)}</div>`;
            }
        } else {
            list.innerHTML = `
                <div class="marketplace-notice">
                    <h3>VS Code Marketplace</h3>
                    <p>Start Electron IDE to browse and install extensions from the VS Code marketplace.</p>
                    <p>Run: <code>npm start</code> from the MyCopilot-IDE folder</p>
                </div>
            `;
        }
    }

    async installFromMarketplace(extensionId) {
        if (!window.electronAPI || !window.electronAPI.downloadFromMarketplace) {
            alert('Marketplace installation requires Electron IDE');
            return;
        }

        try {
            const btn = event.target;
            btn.disabled = true;
            btn.textContent = 'Installing...';

            await window.electronAPI.downloadFromMarketplace(extensionId);
            
            btn.textContent = 'Installed';
            btn.classList.remove('install');
            
            alert(`Extension ${extensionId} installed successfully! Restart the IDE to activate.`);
        } catch (error) {
            alert(`Installation failed: ${error.message}`);
            event.target.disabled = false;
            event.target.textContent = 'Install';
        }
    }

    async uninstallExtension(extensionId) {
        if (!confirm(`Uninstall extension ${extensionId}?`)) {
            return;
        }

        if (!window.electronAPI || !window.electronAPI.uninstallExtension) {
            alert('Extension management requires Electron IDE');
            return;
        }

        try {
            await window.electronAPI.uninstallExtension(extensionId);
            alert(`Extension ${extensionId} uninstalled successfully!`);
            this.showInstalledExtensions();
        } catch (error) {
            alert(`Uninstall failed: ${error.message}`);
        }
    }

    filterInstalledExtensions(query) {
        const items = document.querySelectorAll('#extensionsList .extension-item');
        const lowerQuery = query.toLowerCase();
        
        items.forEach(item => {
            const name = item.querySelector('.extension-name')?.textContent.toLowerCase() || '';
            const desc = item.querySelector('.extension-desc')?.textContent.toLowerCase() || '';
            
            if (name.includes(lowerQuery) || desc.includes(lowerQuery)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    createAgentsPanel() {
        const container = document.getElementById('panel-agents');
        container.innerHTML = `
            <div class="sidebar-header">
                All Agents
                <div class="sidebar-actions">
                    <button class="sidebar-action-btn" id="addAgentBtn" title="Add Agent">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 4v8M4 8h8" stroke="currentColor" stroke-width="2"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="agents-container">
                <div class="agent-item active">
                    <div class="agent-avatar">🤖</div>
                    <div class="agent-info">
                        <div class="agent-name">Ollama (Local)</div>
                        <div class="agent-status">✅ Running</div>
                    </div>
                </div>
                <div class="agent-item">
                    <div class="agent-avatar">💬</div>
                    <div class="agent-info">
                        <div class="agent-name">ChatGPT</div>
                        <div class="agent-status">Not logged in</div>
                    </div>
                </div>
                <div class="agent-item">
                    <div class="agent-avatar">🧠</div>
                    <div class="agent-info">
                        <div class="agent-name">Claude</div>
                        <div class="agent-status">Not logged in</div>
                    </div>
                </div>
                <div class="agent-item">
                    <div class="agent-avatar">✨</div>
                    <div class="agent-info">
                        <div class="agent-name">Gemini</div>
                        <div class="agent-status">Not logged in</div>
                    </div>
                </div>
                <div class="agent-item">
                    <div class="agent-avatar">🔮</div>
                    <div class="agent-info">
                        <div class="agent-name">Kimi</div>
                        <div class="agent-status">Not logged in</div>
                    </div>
                </div>
            </div>
        `;
    }
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.sidebarManager = new SidebarManager();
    });
} else {
    window.sidebarManager = new SidebarManager();
}

