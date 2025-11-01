/**
 * Browser IFrame Bypass & Smart Loading
 * Handles X-Frame-Options blocks and loads content via alternative methods
 */

class BrowserIFrameBypass {
    constructor() {
        this.blockedSites = new Set();
        this.bypassMethods = {
            'youtube.com': 'embedPlayer',
            'youtu.be': 'embedPlayer',
            'twitter.com': 'embedTweet',
            'x.com': 'embedTweet',
            'facebook.com': 'externalWindow',
            'instagram.com': 'embedPost',
            'tiktok.com': 'embedVideo',
            'reddit.com': 'proxy',
            'linkedin.com': 'externalWindow'
        };
        
        this.init();
    }

    init() {
        console.log('[IFrameBypass] Initializing iframe bypass system...');
        this.setupGlobalErrorHandler();
    }

    setupGlobalErrorHandler() {
        // Listen for iframe load errors
        window.addEventListener('error', (e) => {
            if (e.target && e.target.tagName === 'IFRAME') {
                this.handleIFrameError(e.target);
            }
        }, true);
    }

    async attemptLoad(url, frameElement) {
        console.log(`[IFrameBypass] Attempting to load: ${url}`);
        
        try {
            const urlObj = new URL(url);
            const domain = this.extractDomain(urlObj.hostname);
            
            // Check if we know this site blocks iframes
            if (this.isKnownBlocked(domain)) {
                return await this.applyBypass(url, domain, frameElement);
            }
            
            // Try normal load first
            frameElement.src = url;
            
            // Monitor for blocking
            const loadSuccess = await this.monitorIFrameLoad(frameElement, 5000);
            
            if (!loadSuccess) {
                console.log(`[IFrameBypass] Normal load failed, applying bypass...`);
                this.blockedSites.add(domain);
                return await this.applyBypass(url, domain, frameElement);
            }
            
            return true;
        } catch (error) {
            console.error('[IFrameBypass] Load error:', error);
            return false;
        }
    }

    async monitorIFrameLoad(frame, timeout) {
        return new Promise((resolve) => {
            let resolved = false;
            
            const onLoad = () => {
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timer);
                    
                    // Check if iframe is actually loaded with content
                    try {
                        const doc = frame.contentDocument || frame.contentWindow.document;
                        if (doc && doc.body && doc.body.innerHTML.length > 0) {
                            resolve(true);
                        } else {
                            resolve(false);
                        }
                    } catch (e) {
                        // Cross-origin - assume loaded if no error
                        resolve(true);
                    }
                }
            };
            
            const onError = () => {
                if (!resolved) {
                    resolved = true;
                    clearTimeout(timer);
                    resolve(false);
                }
            };
            
            const timer = setTimeout(() => {
                if (!resolved) {
                    resolved = true;
                    frame.removeEventListener('load', onLoad);
                    frame.removeEventListener('error', onError);
                    resolve(false);
                }
            }, timeout);
            
            frame.addEventListener('load', onLoad, { once: true });
            frame.addEventListener('error', onError, { once: true });
        });
    }

    async applyBypass(url, domain, frameElement) {
        const method = this.bypassMethods[domain] || 'proxy';
        
        console.log(`[IFrameBypass] Applying ${method} bypass for ${domain}`);
        
        switch (method) {
            case 'embedPlayer':
                return this.loadYouTubeEmbed(url, frameElement);
            
            case 'embedTweet':
                return this.loadTwitterEmbed(url, frameElement);
            
            case 'embedPost':
                return this.loadInstagramEmbed(url, frameElement);
            
            case 'embedVideo':
                return this.loadTikTokEmbed(url, frameElement);
            
            case 'proxy':
                return this.loadViaProxy(url, frameElement);
            
            case 'externalWindow':
                return this.openExternalWindow(url, frameElement);
            
            default:
                return this.showBypassOptions(url, frameElement);
        }
    }

    loadYouTubeEmbed(url, frameElement) {
        console.log('[IFrameBypass] Loading YouTube embed...');
        
        // Extract video ID
        const videoId = this.extractYouTubeVideoId(url);
        
        if (videoId) {
            // Use YouTube embed URL which doesn't have X-Frame-Options
            const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1`;
            
            // Create custom player wrapper
            const wrapper = this.createPlayerWrapper(frameElement);
            wrapper.innerHTML = `
                <iframe 
                    class="youtube-embed" 
                    src="${embedUrl}"
                    frameborder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowfullscreen
                    style="width: 100%; height: 100%;"
                ></iframe>
            `;
            
            this.showNotification('✅ YouTube video loaded successfully!');
            return true;
        } else {
            return this.showBypassOptions(url, frameElement);
        }
    }

    extractYouTubeVideoId(url) {
        try {
            const urlObj = new URL(url);
            
            // Standard youtube.com/watch?v=ID
            if (urlObj.searchParams.has('v')) {
                return urlObj.searchParams.get('v');
            }
            
            // Short youtu.be/ID
            if (urlObj.hostname.includes('youtu.be')) {
                return urlObj.pathname.slice(1).split('?')[0];
            }
            
            // Embed youtube.com/embed/ID
            if (urlObj.pathname.includes('/embed/')) {
                return urlObj.pathname.split('/embed/')[1].split('?')[0];
            }
            
            return null;
        } catch (e) {
            return null;
        }
    }

    loadTwitterEmbed(url, frameElement) {
        console.log('[IFrameBypass] Loading Twitter embed...');
        
        const tweetId = this.extractTweetId(url);
        
        if (tweetId) {
            const wrapper = this.createPlayerWrapper(frameElement);
            wrapper.innerHTML = `
                <blockquote class="twitter-tweet" data-theme="dark">
                    <a href="${url}">Loading tweet...</a>
                </blockquote>
            `;
            
            // Load Twitter widget script
            this.loadTwitterWidget();
            
            return true;
        }
        
        return this.showBypassOptions(url, frameElement);
    }

    extractTweetId(url) {
        try {
            const match = url.match(/status\/(\d+)/);
            return match ? match[1] : null;
        } catch (e) {
            return null;
        }
    }

    loadTwitterWidget() {
        if (!document.getElementById('twitter-wjs')) {
            const script = document.createElement('script');
            script.id = 'twitter-wjs';
            script.src = 'https://platform.twitter.com/widgets.js';
            script.async = true;
            document.head.appendChild(script);
        }
    }

    loadInstagramEmbed(url, frameElement) {
        console.log('[IFrameBypass] Instagram requires external window');
        return this.showBypassOptions(url, frameElement);
    }

    loadTikTokEmbed(url, frameElement) {
        console.log('[IFrameBypass] TikTok requires external window');
        return this.showBypassOptions(url, frameElement);
    }

    loadViaProxy(url, frameElement) {
        console.log('[IFrameBypass] Attempting proxy load...');
        
        // For Reddit and similar - try different subdomain
        const urlObj = new URL(url);
        
        if (urlObj.hostname.includes('reddit.com')) {
            // Use old.reddit.com which sometimes allows embedding
            urlObj.hostname = 'old.reddit.com';
            frameElement.src = urlObj.toString();
            
            return this.monitorIFrameLoad(frameElement, 3000).then(success => {
                if (!success) {
                    return this.showBypassOptions(url, frameElement);
                }
                return true;
            });
        }
        
        return this.showBypassOptions(url, frameElement);
    }

    openExternalWindow(url, frameElement) {
        if (window.electronAPI && window.electronAPI.openExternal) {
            window.electronAPI.openExternal(url);
            this.showInlineMessage(frameElement, `
                <div class="external-window-notice">
                    <div class="notice-icon">🚀</div>
                    <h3>Opened in External Browser</h3>
                    <p>This site doesn't allow embedding, so it was opened in your default browser.</p>
                    <button onclick="window.browserPanel.refresh()">Try Again</button>
                </div>
            `);
            return true;
        } else {
            window.open(url, '_blank');
            return this.showBypassOptions(url, frameElement);
        }
    }

    showBypassOptions(url, frameElement) {
        console.log('[IFrameBypass] Showing bypass options...');
        
        const domain = new URL(url).hostname;
        
        this.showInlineMessage(frameElement, `
            <div class="bypass-options">
                <div class="bypass-icon">🚫</div>
                <h3>Unable to Embed Content</h3>
                <p><strong>${domain}</strong> prevents embedding in iframes.</p>
                
                <div class="bypass-choices">
                    <button class="bypass-btn primary" onclick="browserIFrameBypass.openInElectron('${url}')">
                        <span>🪟</span>
                        <div>
                            <strong>Open in New Window</strong>
                            <small>Electron window (recommended)</small>
                        </div>
                    </button>
                    
                    <button class="bypass-btn" onclick="browserIFrameBypass.openInSystemBrowser('${url}')">
                        <span>🌐</span>
                        <div>
                            <strong>Open in Browser</strong>
                            <small>Your default browser</small>
                        </div>
                    </button>
                    
                    <button class="bypass-btn" onclick="browserIFrameBypass.copyUrl('${url}')">
                        <span>📋</span>
                        <div>
                            <strong>Copy URL</strong>
                            <small>Open manually</small>
                        </div>
                    </button>
                </div>
                
                <div class="bypass-info">
                    💡 <strong>Tip:</strong> Some sites work better in external windows
                </div>
            </div>
        `);
        
        return false;
    }

    createPlayerWrapper(frameElement) {
        const wrapper = document.createElement('div');
        wrapper.className = 'embed-wrapper';
        wrapper.style.cssText = 'width: 100%; height: 100%; position: absolute; top: 0; left: 0;';
        
        frameElement.style.display = 'none';
        frameElement.parentElement.insertBefore(wrapper, frameElement);
        
        return wrapper;
    }

    showInlineMessage(frameElement, html) {
        const container = frameElement.parentElement;
        
        // Hide iframe
        frameElement.style.display = 'none';
        
        // Create message overlay
        let overlay = container.querySelector('.iframe-message-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'iframe-message-overlay';
            container.appendChild(overlay);
        }
        
        overlay.innerHTML = html;
        overlay.style.display = 'flex';
    }

    openInElectron(url) {
        console.log('[IFrameBypass] Opening in Electron window...');
        
        if (window.electronAPI && window.electronAPI.openWindow) {
            window.electronAPI.openWindow(url);
            this.showNotification('✅ Opened in new window!');
        } else {
            this.openInSystemBrowser(url);
        }
    }

    openInSystemBrowser(url) {
        console.log('[IFrameBypass] Opening in system browser...');
        
        if (window.electronAPI && window.electronAPI.openExternal) {
            window.electronAPI.openExternal(url);
        } else {
            window.open(url, '_blank');
        }
        
        this.showNotification('✅ Opened in external browser!');
    }

    copyUrl(url) {
        navigator.clipboard.writeText(url).then(() => {
            this.showNotification('📋 URL copied to clipboard!');
        }).catch(() => {
            // Fallback for older browsers
            const input = document.createElement('textarea');
            input.value = url;
            document.body.appendChild(input);
            input.select();
            document.execCommand('copy');
            document.body.removeChild(input);
            this.showNotification('📋 URL copied to clipboard!');
        });
    }

    showNotification(message) {
        const toast = document.createElement('div');
        toast.className = 'bypass-toast';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    handleIFrameError(frameElement) {
        console.log('[IFrameBypass] IFrame error detected');
        
        const url = frameElement.src;
        if (url && url !== 'about:blank') {
            this.showBypassOptions(url, frameElement);
        }
    }

    isKnownBlocked(domain) {
        return this.blockedSites.has(domain) || this.bypassMethods.hasOwnProperty(domain);
    }

    extractDomain(hostname) {
        // Extract base domain (e.g., youtube.com from www.youtube.com)
        const parts = hostname.split('.');
        if (parts.length >= 2) {
            return parts.slice(-2).join('.');
        }
        return hostname;
    }
}

// Create global instance
window.browserIFrameBypass = new BrowserIFrameBypass();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BrowserIFrameBypass;
}

