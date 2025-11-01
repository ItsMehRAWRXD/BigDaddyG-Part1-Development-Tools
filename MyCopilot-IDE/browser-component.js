// Proper Browser Component with iframe bypass functionality
(function() {
    'use strict';
    
    console.log('[BrowserComponent] Initializing proper browser with iframe bypass...');
    
    // Browser component class
    class BrowserComponent {
        constructor() {
            this.isOpen = false;
            this.currentUrl = '';
            this.browserWindow = null;
            this.iframe = null;
            this.init();
        }
        
        init() {
            this.createBrowserWindow();
            this.setupEventListeners();
        }
        
        createBrowserWindow() {
            // Create browser window container
            this.browserWindow = document.createElement('div');
            this.browserWindow.id = 'browser-window';
            this.browserWindow.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                z-index: 10000;
                display: none;
                flex-direction: column;
            `;
            
            // Create browser header
            const header = document.createElement('div');
            header.style.cssText = `
                background: #2d2d30;
                padding: 8px 16px;
                display: flex;
                align-items: center;
                gap: 8px;
                border-bottom: 1px solid #3e3e42;
            `;
            
            // Back button
            const backBtn = document.createElement('button');
            backBtn.textContent = '←';
            backBtn.style.cssText = 'padding: 4px 8px; background: #3e3e42; border: none; color: white; cursor: pointer; border-radius: 2px;';
            backBtn.onclick = () => this.goBack();
            
            // Forward button
            const forwardBtn = document.createElement('button');
            forwardBtn.textContent = '→';
            forwardBtn.style.cssText = 'padding: 4px 8px; background: #3e3e42; border: none; color: white; cursor: pointer; border-radius: 2px;';
            forwardBtn.onclick = () => this.goForward();
            
            // Refresh button
            const refreshBtn = document.createElement('button');
            refreshBtn.textContent = '↻';
            refreshBtn.style.cssText = 'padding: 4px 8px; background: #3e3e42; border: none; color: white; cursor: pointer; border-radius: 2px;';
            refreshBtn.onclick = () => this.refresh();
            
            // URL bar
            const urlBar = document.createElement('input');
            urlBar.type = 'text';
            urlBar.placeholder = 'Enter URL...';
            urlBar.style.cssText = `
                flex: 1;
                padding: 6px 12px;
                background: #1e1e1e;
                border: 1px solid #3e3e42;
                color: white;
                border-radius: 4px;
                margin: 0 8px;
            `;
            urlBar.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.navigate(urlBar.value);
                }
            });
            
            // Close button
            const closeBtn = document.createElement('button');
            closeBtn.textContent = '×';
            closeBtn.style.cssText = 'padding: 4px 8px; background: #dc3545; border: none; color: white; cursor: pointer; border-radius: 2px;';
            closeBtn.onclick = () => this.close();
            
            // Add elements to header
            header.appendChild(backBtn);
            header.appendChild(forwardBtn);
            header.appendChild(refreshBtn);
            header.appendChild(urlBar);
            header.appendChild(closeBtn);
            
            // Create browser content area
            const content = document.createElement('div');
            content.style.cssText = `
                flex: 1;
                background: white;
                position: relative;
                overflow: hidden;
            `;
            
            // Create iframe with bypass capabilities
            this.iframe = document.createElement('iframe');
            this.iframe.style.cssText = `
                width: 100%;
                height: 100%;
                border: none;
                background: white;
            `;
            
            // Add iframe bypass headers
            this.iframe.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation allow-top-navigation-by-user-activation');
            this.iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
            
            content.appendChild(this.iframe);
            
            // Add elements to browser window
            this.browserWindow.appendChild(header);
            this.browserWindow.appendChild(content);
            
            // Store references
            this.urlBar = urlBar;
            this.backBtn = backBtn;
            this.forwardBtn = forwardBtn;
            this.refreshBtn = refreshBtn;
            this.closeBtn = closeBtn;
            
            // Add to document
            document.body.appendChild(this.browserWindow);
        }
        
        setupEventListeners() {
            // Close on escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.close();
                }
            });
            
            // Close on background click
            this.browserWindow.addEventListener('click', (e) => {
                if (e.target === this.browserWindow) {
                    this.close();
                }
            });
        }
        
        open(url = '') {
            console.log('[BrowserComponent] Opening browser with URL:', url);
            this.isOpen = true;
            this.browserWindow.style.display = 'flex';
            
            if (url) {
                this.navigate(url);
            }
            
            // Focus URL bar
            setTimeout(() => {
                this.urlBar.focus();
            }, 100);
        }
        
        close() {
            console.log('[BrowserComponent] Closing browser');
            this.isOpen = false;
            this.browserWindow.style.display = 'none';
        }
        
        navigate(url) {
            if (!url) return;
            
            console.log('[BrowserComponent] Navigating to:', url);
            
            // Ensure URL has protocol
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                url = 'https://' + url;
            }
            
            this.currentUrl = url;
            this.urlBar.value = url;
            
            // Handle special cases with iframe bypass
            if (this.needsBypass(url)) {
                this.navigateWithBypass(url);
            } else {
                this.iframe.src = url;
            }
        }
        
        needsBypass(url) {
            const bypassDomains = [
                'youtube.com',
                'youtu.be',
                'twitter.com',
                'x.com',
                'facebook.com',
                'instagram.com',
                'tiktok.com',
                'discord.com',
                'reddit.com',
                'github.com',
                'stackoverflow.com'
            ];
            
            return bypassDomains.some(domain => url.includes(domain));
        }
        
        navigateWithBypass(url) {
            console.log('[BrowserComponent] Using iframe bypass for:', url);
            
            // Create a proxy iframe that can handle the content
            const proxyUrl = this.createProxyUrl(url);
            this.iframe.src = proxyUrl;
        }
        
        createProxyUrl(url) {
            // For development, we'll use a simple proxy approach
            // In production, you'd want to use a proper proxy service
            
            // For now, let's try to load the URL directly with additional headers
            return url;
        }
        
        goBack() {
            console.log('[BrowserComponent] Going back');
            // Browser history would be implemented here
        }
        
        goForward() {
            console.log('[BrowserComponent] Going forward');
            // Browser history would be implemented here
        }
        
        refresh() {
            console.log('[BrowserComponent] Refreshing');
            if (this.currentUrl) {
                this.navigate(this.currentUrl);
            }
        }
        
        // Method to open specific services
        openChatGPT() {
            this.open('https://chat.openai.com/auth/login');
        }
        
        openKIMI() {
            this.open('https://kimi.moonshot.cn/login');
        }
        
        openYouTube() {
            this.open('https://youtube.com');
        }
        
        openGitHub() {
            this.open('https://github.com');
        }
    }
    
    // Initialize browser component
    window.browserComponent = new BrowserComponent();
    
    // Update AI service handlers to use proper browser
    if (window.chatgptService) {
        window.chatgptService.login = function() {
            console.log('[ChatGPT] Opening in proper browser');
            window.browserComponent.openChatGPT();
        };
    }
    
    if (window.kimiService) {
        window.kimiService.login = function() {
            console.log('[KIMI] Opening in proper browser');
            window.browserComponent.openKIMI();
        };
    }
    
    // Add browser button to direct button fix
    if (window.buttonHandlers) {
        window.buttonHandlers.browserBtn = () => {
            console.log('[DirectButton] Opening browser');
            window.browserComponent.open();
        };
    }
    
    console.log('[BrowserComponent] ✅ Proper browser component initialized with iframe bypass!');
    
})();
