/**
 * Built-in Web Browser Panel
 * Full-featured browser for docs, tutorials, Stack Overflow, etc.
 */

class BrowserPanel {
    constructor() {
        this.currentUrl = 'about:blank';
        this.history = [];
        this.historyIndex = -1;
        this.bookmarks = this.loadBookmarks();
        this.browserEngine = 'electron'; // electron, java, or powershell
        this.tabs = [];
        this.activeTabIndex = 0;
        
        this.init();
    }

    init() {
        console.log('[Browser] Initializing web browser panel...');
        this.createBrowserPanel();
        this.setupEventListeners();
        this.loadDefaultPage();
    }

    createBrowserPanel() {
        const panel = document.createElement('div');
        panel.className = 'browser-panel';
        panel.id = 'browserPanel';
        
        panel.innerHTML = `
            <div class="browser-header">
                <div class="browser-controls">
                    <button class="browser-btn" id="browserBack" title="Back (Alt+Left)">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 12L4 8l4-4v3h8v2H8v3z"/>
                        </svg>
                    </button>
                    <button class="browser-btn" id="browserForward" title="Forward (Alt+Right)">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 4l4 4-4 4V9H0V7h8V4z"/>
                        </svg>
                    </button>
                    <button class="browser-btn" id="browserRefresh" title="Refresh (F5)">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M13.5 2l-1 1A6 6 0 1 0 14 8h-2a4 4 0 1 1-1.5-3.1L9 6h4.5V1.5z"/>
                        </svg>
                    </button>
                    <button class="browser-btn" id="browserHome" title="Home">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 1l8 7h-2v7H9v-5H7v5H2V8H0l8-7z"/>
                        </svg>
                    </button>
                </div>
                
                <div class="browser-url-bar">
                    <div class="url-security-indicator" id="urlSecurityIndicator">
                        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 1L3 3v4c0 3.5 2 6 5 8 3-2 5-4.5 5-8V3l-5-2z"/>
                        </svg>
                    </div>
                    <input type="text" class="url-input" id="browserUrlInput" placeholder="Enter URL or search...">
                    <button class="browser-btn go-btn" id="browserGo" title="Navigate">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 2L14 8l-6 6V9H2V7h6V2z"/>
                        </svg>
                    </button>
                </div>
                
                <div class="browser-actions">
                    <button class="browser-btn" id="browserBookmark" title="Bookmark this page">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M3 2h10v14l-5-3-5 3V2z"/>
                        </svg>
                    </button>
                    <button class="browser-btn" id="browserDevTools" title="Developer Tools">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M5 3l3 3-3 3-1-1 2-2-2-2 1-1zm4 8h4v1H9v-1z"/>
                        </svg>
                    </button>
                    <button class="browser-btn" id="browserMenu" title="Browser Menu">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M2 4h12v1H2V4zm0 4h12v1H2V8zm0 4h12v1H2v-1z"/>
                        </svg>
                    </button>
                    <button class="browser-close" id="browserCloseBtn" title="Close Browser">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                            <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                        </svg>
                    </button>
                </div>
            </div>
            
            <div class="browser-tabs" id="browserTabs">
                <div class="browser-tab active" data-tab-id="0">
                    <span class="tab-icon">🌐</span>
                    <span class="tab-title">New Tab</span>
                    <button class="tab-close">×</button>
                </div>
                <button class="new-tab-btn" id="browserNewTab" title="New Tab (Ctrl+T)">+</button>
            </div>
            
            <div class="browser-bookmarks" id="browserBookmarks"></div>
            
            <div class="browser-viewport" id="browserViewport">
                <div class="browser-loading" id="browserLoading">
                    <div class="loading-spinner"></div>
                    <div class="loading-text">Loading...</div>
                </div>
                <iframe class="browser-frame" id="browserFrame0" sandbox="allow-same-origin allow-scripts allow-popups allow-forms" src="about:blank"></iframe>
            </div>
            
            <div class="browser-status" id="browserStatus">
                <span class="status-text" id="browserStatusText">Ready</span>
                <span class="page-zoom" id="browserZoom">100%</span>
            </div>
            
            <div class="browser-menu-dropdown" id="browserMenuDropdown">
                <div class="menu-section">
                    <div class="menu-label">Quick Access</div>
                    <button class="menu-item" data-action="docs">
                        <span>📚</span> Developer Docs
                    </button>
                    <button class="menu-item" data-action="stackoverflow">
                        <span>💬</span> Stack Overflow
                    </button>
                    <button class="menu-item" data-action="github">
                        <span>🐙</span> GitHub
                    </button>
                    <button class="menu-item" data-action="mdn">
                        <span>🔍</span> MDN Web Docs
                    </button>
                </div>
                <div class="menu-separator"></div>
                <div class="menu-section">
                    <button class="menu-item" data-action="print">
                        <span>🖨️</span> Print
                    </button>
                    <button class="menu-item" data-action="find">
                        <span>🔍</span> Find in Page (Ctrl+F)
                    </button>
                    <button class="menu-item" data-action="screenshot">
                        <span>📸</span> Take Screenshot
                    </button>
                </div>
                <div class="menu-separator"></div>
                <div class="menu-section">
                    <button class="menu-item" data-action="settings">
                        <span>⚙️</span> Browser Settings
                    </button>
                    <button class="menu-item" data-action="history">
                        <span>🕐</span> History
                    </button>
                    <button class="menu-item" data-action="downloads">
                        <span>📥</span> Downloads
                    </button>
                </div>
            </div>
        `;
        
        // Insert before status bar
        const statusBar = document.querySelector('.status-bar');
        statusBar.parentElement.insertBefore(panel, statusBar);
    }

    setupEventListeners() {
        // Navigation controls
        document.getElementById('browserBack')?.addEventListener('click', () => this.goBack());
        document.getElementById('browserForward')?.addEventListener('click', () => this.goForward());
        document.getElementById('browserRefresh')?.addEventListener('click', () => this.refresh());
        document.getElementById('browserHome')?.addEventListener('click', () => this.goHome());
        
        // URL input
        const urlInput = document.getElementById('browserUrlInput');
        urlInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.navigate(urlInput.value);
            }
        });
        
        document.getElementById('browserGo')?.addEventListener('click', () => {
            this.navigate(urlInput.value);
        });
        
        // Bookmark
        document.getElementById('browserBookmark')?.addEventListener('click', () => this.bookmarkCurrentPage());
        
        // Dev tools
        document.getElementById('browserDevTools')?.addEventListener('click', () => this.openDevTools());
        
        // Menu
        document.getElementById('browserMenu')?.addEventListener('click', () => this.toggleMenu());
        
        // Close button
        document.getElementById('browserCloseBtn')?.addEventListener('click', () => this.closeBrowser());
        
        // New tab
        document.getElementById('browserNewTab')?.addEventListener('click', () => this.newTab());
        
        // Menu items
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                this.handleMenuAction(action);
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (document.getElementById('browserPanel').classList.contains('show')) {
                this.handleKeyboardShortcut(e);
            }
        });
    }

    navigate(url) {
        console.log(`[Browser] Navigating to: ${url}`);
        
        // Clean URL
        let cleanUrl = url.trim();
        
        // If no protocol, add https://
        if (!cleanUrl.match(/^[a-z]+:\/\//i)) {
            // Check if it looks like a URL
            if (cleanUrl.includes('.') && !cleanUrl.includes(' ')) {
                cleanUrl = 'https://' + cleanUrl;
            } else {
                // Treat as search query
                cleanUrl = `https://www.google.com/search?q=${encodeURIComponent(cleanUrl)}`;
            }
        }
        
        this.currentUrl = cleanUrl;
        this.addToHistory(cleanUrl);
        
        // Update URL bar
        document.getElementById('browserUrlInput').value = cleanUrl;
        
        // Show loading
        this.showLoading();
        
        // Update security indicator
        this.updateSecurityIndicator(cleanUrl);
        
        // Load in iframe with bypass system
        const activeFrame = this.getActiveFrame();
        if (activeFrame && window.browserIFrameBypass) {
            // Use bypass system to intelligently load content
            window.browserIFrameBypass.attemptLoad(cleanUrl, activeFrame).then(success => {
                this.hideLoading();
                
                if (success) {
                    this.updateTabTitle();
                    this.updateStatus('Page loaded');
                } else {
                    this.updateStatus('Page blocked - see options');
                }
            }).catch(error => {
                console.error('[Browser] Navigation error:', error);
                this.hideLoading();
                this.showError('Failed to load page');
            });
        } else {
            // Fallback to direct loading if bypass not available
            try {
                activeFrame.src = cleanUrl;
                
                activeFrame.onload = () => {
                    this.hideLoading();
                    this.updateTabTitle();
                    this.updateStatus('Page loaded');
                };
                
                activeFrame.onerror = () => {
                    this.hideLoading();
                    this.showError('Failed to load page');
                };
            } catch (error) {
                console.error('[Browser] Navigation error:', error);
                this.hideLoading();
                this.showError('Cannot load this URL');
            }
        }
    }

    getActiveFrame() {
        return document.getElementById(`browserFrame${this.activeTabIndex}`);
    }

    goBack() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            const url = this.history[this.historyIndex];
            this.navigate(url);
        }
    }

    goForward() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            const url = this.history[this.historyIndex];
            this.navigate(url);
        }
    }

    refresh() {
        const activeFrame = this.getActiveFrame();
        if (activeFrame) {
            activeFrame.src = activeFrame.src;
        }
    }

    goHome() {
        const homepage = this.getHomepage();
        this.navigate(homepage);
    }

    getHomepage() {
        return localStorage.getItem('browserHomepage') || 'https://www.google.com';
    }

    addToHistory(url) {
        // Remove forward history if we're not at the end
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }
        
        this.history.push(url);
        this.historyIndex = this.history.length - 1;
        
        // Limit history to 100 items
        if (this.history.length > 100) {
            this.history.shift();
            this.historyIndex--;
        }
        
        this.saveHistory();
    }

    saveHistory() {
        try {
            localStorage.setItem('browserHistory', JSON.stringify(this.history));
        } catch (error) {
            console.error('[Browser] Failed to save history:', error);
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('browserHistory');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('[Browser] Failed to load history:', error);
            return [];
        }
    }

    bookmarkCurrentPage() {
        const url = this.currentUrl;
        const title = this.getCurrentPageTitle();
        
        const bookmark = {
            url,
            title,
            date: new Date().toISOString()
        };
        
        this.bookmarks.push(bookmark);
        this.saveBookmarks();
        this.renderBookmarks();
        
        this.showNotification('Bookmark added!');
    }

    saveBookmarks() {
        try {
            localStorage.setItem('browserBookmarks', JSON.stringify(this.bookmarks));
        } catch (error) {
            console.error('[Browser] Failed to save bookmarks:', error);
        }
    }

    loadBookmarks() {
        try {
            const saved = localStorage.getItem('browserBookmarks');
            return saved ? JSON.parse(saved) : this.getDefaultBookmarks();
        } catch (error) {
            console.error('[Browser] Failed to load bookmarks:', error);
            return this.getDefaultBookmarks();
        }
    }

    getDefaultBookmarks() {
        return [
            { url: 'https://developer.mozilla.org', title: 'MDN Web Docs', icon: '📚' },
            { url: 'https://stackoverflow.com', title: 'Stack Overflow', icon: '💬' },
            { url: 'https://github.com', title: 'GitHub', icon: '🐙' },
            { url: 'https://www.w3schools.com', title: 'W3Schools', icon: '🎓' },
            { url: 'https://css-tricks.com', title: 'CSS-Tricks', icon: '🎨' }
        ];
    }

    renderBookmarks() {
        const container = document.getElementById('browserBookmarks');
        if (!container) return;
        
        container.innerHTML = this.bookmarks.map((bookmark, index) => `
            <button class="bookmark-item" data-url="${bookmark.url}" title="${bookmark.title}">
                <span class="bookmark-icon">${bookmark.icon || '🔖'}</span>
                <span class="bookmark-title">${bookmark.title || new URL(bookmark.url).hostname}</span>
            </button>
        `).join('');
        
        // Add event listeners
        container.querySelectorAll('.bookmark-item').forEach(btn => {
            btn.addEventListener('click', () => {
                this.navigate(btn.dataset.url);
            });
        });
    }

    getCurrentPageTitle() {
        try {
            const activeFrame = this.getActiveFrame();
            return activeFrame?.contentDocument?.title || new URL(this.currentUrl).hostname;
        } catch (error) {
            return new URL(this.currentUrl).hostname;
        }
    }

    updateTabTitle() {
        const title = this.getCurrentPageTitle();
        const activeTab = document.querySelector('.browser-tab.active .tab-title');
        if (activeTab) {
            activeTab.textContent = title;
        }
    }

    updateSecurityIndicator(url) {
        const indicator = document.getElementById('urlSecurityIndicator');
        if (!indicator) return;
        
        if (url.startsWith('https://')) {
            indicator.classList.add('secure');
            indicator.title = 'Secure connection';
        } else {
            indicator.classList.remove('secure');
            indicator.title = 'Not secure';
        }
    }

    showLoading() {
        document.getElementById('browserLoading')?.classList.add('show');
    }

    hideLoading() {
        document.getElementById('browserLoading')?.classList.remove('show');
    }

    updateStatus(text) {
        const statusText = document.getElementById('browserStatusText');
        if (statusText) {
            statusText.textContent = text;
        }
    }

    showError(message) {
        this.updateStatus(message);
        this.hideLoading();
    }

    showNotification(message) {
        // Could integrate with IDE notification system
        console.log('[Browser]', message);
        this.updateStatus(message);
    }

    newTab() {
        const tabId = this.tabs.length;
        
        // Create new tab button
        const tabsContainer = document.getElementById('browserTabs');
        const newTabBtn = tabsContainer.querySelector('.new-tab-btn');
        
        const tab = document.createElement('div');
        tab.className = 'browser-tab';
        tab.dataset.tabId = tabId;
        tab.innerHTML = `
            <span class="tab-icon">🌐</span>
            <span class="tab-title">New Tab</span>
            <button class="tab-close">×</button>
        `;
        
        tabsContainer.insertBefore(tab, newTabBtn);
        
        // Create new iframe
        const viewport = document.getElementById('browserViewport');
        const iframe = document.createElement('iframe');
        iframe.className = 'browser-frame';
        iframe.id = `browserFrame${tabId}`;
        iframe.sandbox = 'allow-same-origin allow-scripts allow-popups allow-forms';
        iframe.src = 'about:blank';
        viewport.appendChild(iframe);
        
        this.tabs.push({ id: tabId, url: 'about:blank' });
        this.switchTab(tabId);
    }

    switchTab(tabId) {
        // Update active tab UI
        document.querySelectorAll('.browser-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tabId == tabId);
        });
        
        // Update active frame
        document.querySelectorAll('.browser-frame').forEach(frame => {
            frame.style.display = frame.id === `browserFrame${tabId}` ? 'block' : 'none';
        });
        
        this.activeTabIndex = tabId;
    }

    closeTab(tabId) {
        if (this.tabs.length <= 1) {
            // Don't close last tab
            return;
        }
        
        // Remove tab and frame
        document.querySelector(`[data-tab-id="${tabId}"]`)?.remove();
        document.getElementById(`browserFrame${tabId}`)?.remove();
        
        // Remove from array
        this.tabs = this.tabs.filter(t => t.id !== tabId);
        
        // Switch to another tab
        if (this.activeTabIndex === tabId) {
            this.switchTab(this.tabs[0].id);
        }
    }

    openDevTools() {
        if (window.electronAPI) {
            window.electronAPI.openDevTools();
        } else {
            this.showNotification('Developer tools not available in this mode');
        }
    }

    toggleMenu() {
        const menu = document.getElementById('browserMenuDropdown');
        menu?.classList.toggle('show');
    }

    handleMenuAction(action) {
        const actions = {
            'docs': () => this.navigate('https://developer.mozilla.org'),
            'stackoverflow': () => this.navigate('https://stackoverflow.com'),
            'github': () => this.navigate('https://github.com'),
            'mdn': () => this.navigate('https://developer.mozilla.org'),
            'print': () => this.printPage(),
            'find': () => this.findInPage(),
            'screenshot': () => this.takeScreenshot(),
            'settings': () => this.openSettings(),
            'history': () => this.showHistory(),
            'downloads': () => this.showDownloads()
        };
        
        if (actions[action]) {
            actions[action]();
        }
        
        this.toggleMenu();
    }

    printPage() {
        try {
            const activeFrame = this.getActiveFrame();
            activeFrame?.contentWindow?.print();
        } catch (error) {
            this.showError('Cannot print this page');
        }
    }

    findInPage() {
        // Implement find in page functionality
        this.showNotification('Find in page: Ctrl+F');
    }

    async takeScreenshot() {
        console.log('[Browser] Taking screenshot...');
        
        try {
            const activeFrame = this.getActiveFrame();
            
            // Try to capture using Electron's API if available
            if (window.electronAPI && window.electronAPI.captureScreenshot) {
                const screenshot = await window.electronAPI.captureScreenshot();
                this.showNotification('Screenshot saved!');
                return;
            }
            
            // Fallback: Try to use browser's built-in screenshot capability
            if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
                const stream = await navigator.mediaDevices.getDisplayMedia({
                    video: { mediaSource: 'window' }
                });
                
                const video = document.createElement('video');
                video.srcObject = stream;
                video.play();
                
                // Wait for video to be ready
                await new Promise(resolve => {
                    video.onloadedmetadata = resolve;
                });
                
                // Create canvas and capture frame
                const canvas = document.createElement('canvas');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(video, 0, 0);
                
                // Stop stream
                stream.getTracks().forEach(track => track.stop());
                
                // Convert to blob and download
                canvas.toBlob(blob => {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `screenshot-${Date.now()}.png`;
                    a.click();
                    URL.revokeObjectURL(url);
                    
                    this.showNotification('Screenshot saved!');
                });
            } else {
                // Last resort: Show modal with instructions
                this.showScreenshotModal();
            }
        } catch (error) {
            console.error('[Browser] Screenshot error:', error);
            this.showNotification('Screenshot canceled or failed');
        }
    }
    
    showScreenshotModal() {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        modal.innerHTML = `
            <div style="background: #1e1e1e; padding: 30px; border-radius: 8px; max-width: 500px; color: #d4d4d4;">
                <h2 style="margin: 0 0 20px; color: #fff;">Take Screenshot</h2>
                <p style="margin-bottom: 15px;">To take a screenshot of the browser:</p>
                <ol style="margin: 0 0 20px; padding-left: 20px;">
                    <li>Press <kbd>PrtScn</kbd> to capture entire screen</li>
                    <li>Press <kbd>Alt+PrtScn</kbd> to capture active window</li>
                    <li>Use Windows Snipping Tool (Win+Shift+S)</li>
                </ol>
                <button onclick="this.closest('[style*=fixed]').remove()" style="padding: 10px 20px; background: #0e639c; color: white; border: none; border-radius: 4px; cursor: pointer;">Close</button>
            </div>
        `;
        
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        document.body.appendChild(modal);
    }

    openSettings() {
        console.log('[Browser] Opening settings...');
        
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-center;
        `;
        
        const settings = this.loadSettings();
        
        modal.innerHTML = `
            <div style="background: #1e1e1e; padding: 0; border-radius: 8px; max-width: 600px; width: 90%; max-height: 80vh; overflow: hidden; display: flex; flex-direction: column; color: #d4d4d4;">
                <div style="padding: 20px; border-bottom: 1px solid #454545; display: flex; justify-content: space-between; align-items: center;">
                    <h2 style="margin: 0; color: #fff;">Browser Settings</h2>
                    <button onclick="this.closest('[style*=fixed]').remove()" style="background: none; border: none; color: #ccc; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                
                <div style="padding: 20px; overflow-y: auto; flex: 1;">
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600;">Home Page</label>
                        <input type="text" id="browserHomePage" value="${settings.homePage || 'about:blank'}" style="width: 100%; padding: 8px; background: #252526; border: 1px solid #454545; color: #d4d4d4; border-radius: 4px;">
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600;">Search Engine</label>
                        <select id="browserSearchEngine" style="width: 100%; padding: 8px; background: #252526; border: 1px solid #454545; color: #d4d4d4; border-radius: 4px;">
                            <option value="google" ${settings.searchEngine === 'google' ? 'selected' : ''}>Google</option>
                            <option value="bing" ${settings.searchEngine === 'bing' ? 'selected' : ''}>Bing</option>
                            <option value="duckduckgo" ${settings.searchEngine === 'duckduckgo' ? 'selected' : ''}>DuckDuckGo</option>
                        </select>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: flex; align-items: center; cursor: pointer;">
                            <input type="checkbox" id="browserJavaScript" ${settings.javascript !== false ? 'checked' : ''} style="margin-right: 10px;">
                            <span>Enable JavaScript</span>
                        </label>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: flex; align-items: center; cursor: pointer;">
                            <input type="checkbox" id="browserImages" ${settings.images !== false ? 'checked' : ''} style="margin-right: 10px;">
                            <span>Load Images</span>
                        </label>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: flex; align-items: center; cursor: pointer;">
                            <input type="checkbox" id="browserPopups" ${settings.popups === true ? 'checked' : ''} style="margin-right: 10px;">
                            <span>Allow Pop-ups</span>
                        </label>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <label style="display: block; margin-bottom: 8px; font-weight: 600;">Default Zoom Level</label>
                        <input type="range" id="browserZoom" min="50" max="200" value="${settings.zoom || 100}" style="width: 100%;">
                        <span id="zoomValue" style="display: block; text-align: center; margin-top: 8px;">${settings.zoom || 100}%</span>
                    </div>
                    
                    <div style="margin-bottom: 20px;">
                        <button onclick="browserPanel.clearBrowserData()" style="padding: 10px 20px; background: #d13438; color: white; border: none; border-radius: 4px; cursor: pointer; width: 100%;">
                            Clear Browsing Data
                        </button>
                    </div>
                </div>
                
                <div style="padding: 20px; border-top: 1px solid #454545; display: flex; justify-content: flex-end; gap: 10px;">
                    <button onclick="this.closest('[style*=fixed]').remove()" style="padding: 10px 20px; background: #3c3c3c; color: #ccc; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
                    <button onclick="browserPanel.saveSettings(); this.closest('[style*=fixed]').remove();" style="padding: 10px 20px; background: #0e639c; color: white; border: none; border-radius: 4px; cursor: pointer;">Save</button>
                </div>
            </div>
        `;
        
        // Add zoom slider listener
        setTimeout(() => {
            const zoomSlider = document.getElementById('browserZoom');
            const zoomValue = document.getElementById('zoomValue');
            if (zoomSlider && zoomValue) {
                zoomSlider.addEventListener('input', (e) => {
                    zoomValue.textContent = e.target.value + '%';
                });
            }
        }, 100);
        
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        document.body.appendChild(modal);
    }
    
    loadSettings() {
        try {
            const stored = localStorage.getItem('browserSettings');
            return stored ? JSON.parse(stored) : {};
        } catch {
            return {};
        }
    }
    
    saveSettings() {
        try {
            const settings = {
                homePage: document.getElementById('browserHomePage')?.value || 'about:blank',
                searchEngine: document.getElementById('browserSearchEngine')?.value || 'google',
                javascript: document.getElementById('browserJavaScript')?.checked !== false,
                images: document.getElementById('browserImages')?.checked !== false,
                popups: document.getElementById('browserPopups')?.checked === true,
                zoom: parseInt(document.getElementById('browserZoom')?.value || 100)
            };
            
            localStorage.setItem('browserSettings', JSON.stringify(settings));
            this.showNotification('Settings saved!');
            
            console.log('[Browser] Settings saved:', settings);
        } catch (error) {
            console.error('[Browser] Error saving settings:', error);
            this.showNotification('Failed to save settings');
        }
    }
    
    clearBrowserData() {
        if (confirm('Clear all browsing data (history, bookmarks, cookies)?')) {
            this.history = [];
            this.historyIndex = -1;
            this.bookmarks = [];
            this.saveBookmarks();
            localStorage.removeItem('browserHistory');
            localStorage.removeItem('browserSettings');
            this.showNotification('Browsing data cleared!');
            console.log('[Browser] Browsing data cleared');
        }
    }

    showHistory() {
        console.log('[Browser] Showing history...');
        
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        const historyList = this.history.map((url, index) => `
            <div style="padding: 12px; border-bottom: 1px solid #454545; display: flex; justify-content: space-between; align-items: center;">
                <a href="#" onclick="event.preventDefault(); browserPanel.navigate('${url}'); this.closest('[style*=fixed]').remove();" style="color: #4ec9b0; text-decoration: none; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    ${url}
                </a>
                <button onclick="browserPanel.removeFromHistory(${index}); this.parentElement.remove();" style="background: none; border: none; color: #f48771; cursor: pointer; margin-left: 10px;">✕</button>
            </div>
        `).join('');
        
        modal.innerHTML = `
            <div style="background: #1e1e1e; padding: 0; border-radius: 8px; max-width: 700px; width: 90%; max-height: 80vh; overflow: hidden; display: flex; flex-direction: column; color: #d4d4d4;">
                <div style="padding: 20px; border-bottom: 1px solid #454545; display: flex; justify-content: space-between; align-items: center;">
                    <h2 style="margin: 0; color: #fff;">Browser History</h2>
                    <button onclick="this.closest('[style*=fixed]').remove()" style="background: none; border: none; color: #ccc; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                
                <div style="overflow-y: auto; flex: 1;">
                    ${this.history.length > 0 ? historyList : '<div style="padding: 40px; text-align: center; color: #858585;">No browsing history</div>'}
                </div>
                
                <div style="padding: 20px; border-top: 1px solid #454545;">
                    <button onclick="if(confirm('Clear all history?')) { browserPanel.clearHistory(); this.closest('[style*=fixed]').remove(); }" style="padding: 10px 20px; background: #d13438; color: white; border: none; border-radius: 4px; cursor: pointer; width: 100%;">
                        Clear All History
                    </button>
                </div>
            </div>
        `;
        
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        document.body.appendChild(modal);
    }
    
    removeFromHistory(index) {
        this.history.splice(index, 1);
        this.saveHistory();
    }
    
    clearHistory() {
        this.history = [];
        this.historyIndex = -1;
        this.saveHistory();
        this.showNotification('History cleared!');
    }
    
    saveHistory() {
        try {
            localStorage.setItem('browserHistory', JSON.stringify(this.history));
        } catch (error) {
            console.error('[Browser] Error saving history:', error);
        }
    }

    showDownloads() {
        console.log('[Browser] Showing downloads...');
        
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        // Get downloads from localStorage
        const downloads = this.getDownloads();
        
        const downloadsList = downloads.map((download, index) => `
            <div style="padding: 15px; border-bottom: 1px solid #454545; display: flex; align-items: center; justify-content: space-between;">
                <div style="flex: 1;">
                    <div style="font-weight: 600; margin-bottom: 5px;">${download.name}</div>
                    <div style="font-size: 12px; color: #858585;">${download.url}</div>
                    <div style="font-size: 11px; color: #858585; margin-top: 3px;">
                        ${download.size || 'Unknown size'} • ${download.date || 'Unknown date'}
                    </div>
                </div>
                <div style="display: flex; gap: 10px;">
                    ${download.path ? `<button onclick="browserPanel.openDownload('${download.path}')" style="padding: 8px 15px; background: #0e639c; color: white; border: none; border-radius: 4px; cursor: pointer;">Open</button>` : ''}
                    <button onclick="browserPanel.removeDownload(${index}); this.parentElement.parentElement.remove();" style="padding: 8px 15px; background: #3c3c3c; color: #ccc; border: none; border-radius: 4px; cursor: pointer;">Remove</button>
                </div>
            </div>
        `).join('');
        
        modal.innerHTML = `
            <div style="background: #1e1e1e; padding: 0; border-radius: 8px; max-width: 800px; width: 90%; max-height: 80vh; overflow: hidden; display: flex; flex-direction: column; color: #d4d4d4;">
                <div style="padding: 20px; border-bottom: 1px solid #454545; display: flex; justify-content: space-between; align-items: center;">
                    <h2 style="margin: 0; color: #fff;">Downloads</h2>
                    <button onclick="this.closest('[style*=fixed]').remove()" style="background: none; border: none; color: #ccc; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                
                <div style="overflow-y: auto; flex: 1;">
                    ${downloads.length > 0 ? downloadsList : '<div style="padding: 40px; text-align: center; color: #858585;">No downloads yet</div>'}
                </div>
                
                <div style="padding: 20px; border-top: 1px solid #454545; text-align: center; color: #858585; font-size: 12px;">
                    Downloads are tracked from browser navigation and file downloads.
                </div>
            </div>
        `;
        
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        document.body.appendChild(modal);
    }
    
    getDownloads() {
        try {
            const stored = localStorage.getItem('browserDownloads');
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    }
    
    removeDownload(index) {
        try {
            const downloads = this.getDownloads();
            downloads.splice(index, 1);
            localStorage.setItem('browserDownloads', JSON.stringify(downloads));
            this.showNotification('Download removed');
        } catch (error) {
            console.error('[Browser] Error removing download:', error);
        }
    }
    
    openDownload(path) {
        if (window.electronAPI && window.electronAPI.openPath) {
            window.electronAPI.openPath(path);
        } else {
            this.showNotification('Cannot open file: Electron API not available');
        }
    }

    handleKeyboardShortcut(e) {
        const ctrl = e.ctrlKey || e.metaKey;
        
        if (ctrl && e.key === 't') {
            e.preventDefault();
            this.newTab();
        } else if (ctrl && e.key === 'w') {
            e.preventDefault();
            this.closeTab(this.activeTabIndex);
        } else if (ctrl && e.key === 'r') {
            e.preventDefault();
            this.refresh();
        } else if (ctrl && e.key === 'l') {
            e.preventDefault();
            document.getElementById('browserUrlInput')?.focus();
        } else if (e.altKey && e.key === 'ArrowLeft') {
            e.preventDefault();
            this.goBack();
        } else if (e.altKey && e.key === 'ArrowRight') {
            e.preventDefault();
            this.goForward();
        }
    }

    loadDefaultPage() {
        const startPage = `
            <html>
            <head>
                <style>
                    body {
                        margin: 0;
                        padding: 40px;
                        font-family: 'Segoe UI', sans-serif;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        min-height: 100vh;
                    }
                    h1 { font-size: 48px; margin-bottom: 20px; }
                    p { font-size: 18px; opacity: 0.9; margin-bottom: 40px; }
                    .shortcuts {
                        background: rgba(255,255,255,0.1);
                        padding: 30px;
                        border-radius: 12px;
                        backdrop-filter: blur(10px);
                    }
                    .shortcut-item {
                        display: flex;
                        justify-content: space-between;
                        padding: 12px 0;
                        border-bottom: 1px solid rgba(255,255,255,0.2);
                    }
                    .shortcut-item:last-child { border-bottom: none; }
                    .links {
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 20px;
                        margin-top: 40px;
                    }
                    .link-card {
                        background: rgba(255,255,255,0.1);
                        padding: 20px;
                        border-radius: 8px;
                        text-decoration: none;
                        color: white;
                        transition: transform 0.2s;
                    }
                    .link-card:hover {
                        transform: scale(1.05);
                        background: rgba(255,255,255,0.2);
                    }
                </style>
            </head>
            <body>
                <h1>🌐 MyCopilot++ Browser</h1>
                <p>Browse docs, tutorials, and more without leaving your IDE!</p>
                
                <div class="shortcuts">
                    <h3>Keyboard Shortcuts</h3>
                    <div class="shortcut-item">
                        <span>New Tab</span>
                        <kbd>Ctrl+T</kbd>
                    </div>
                    <div class="shortcut-item">
                        <span>Close Tab</span>
                        <kbd>Ctrl+W</kbd>
                    </div>
                    <div class="shortcut-item">
                        <span>Refresh</span>
                        <kbd>Ctrl+R</kbd>
                    </div>
                    <div class="shortcut-item">
                        <span>Focus URL Bar</span>
                        <kbd>Ctrl+L</kbd>
                    </div>
                    <div class="shortcut-item">
                        <span>Back</span>
                        <kbd>Alt+Left</kbd>
                    </div>
                    <div class="shortcut-item">
                        <span>Forward</span>
                        <kbd>Alt+Right</kbd>
                    </div>
                </div>
                
                <div class="links">
                    <a href="https://developer.mozilla.org" class="link-card">
                        <div style="font-size: 40px;">📚</div>
                        <div><strong>MDN Web Docs</strong></div>
                        <div style="opacity: 0.8; font-size: 14px;">Web development reference</div>
                    </a>
                    <a href="https://stackoverflow.com" class="link-card">
                        <div style="font-size: 40px;">💬</div>
                        <div><strong>Stack Overflow</strong></div>
                        <div style="opacity: 0.8; font-size: 14px;">Get coding help</div>
                    </a>
                    <a href="https://github.com" class="link-card">
                        <div style="font-size: 40px;">🐙</div>
                        <div><strong>GitHub</strong></div>
                        <div style="opacity: 0.8; font-size: 14px;">Explore repositories</div>
                    </a>
                </div>
            </body>
            </html>
        `;
        
        const activeFrame = this.getActiveFrame();
        if (activeFrame) {
            activeFrame.srcdoc = startPage;
        }
        
        this.renderBookmarks();
    }

    closeBrowser() {
        document.getElementById('browserPanel')?.classList.remove('show');
    }
}

// Create global instance
window.browserPanel = new BrowserPanel();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BrowserPanel;
}

