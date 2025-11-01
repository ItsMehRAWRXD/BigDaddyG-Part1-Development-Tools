/**
 * Monaco Cache Loader
 * Caches Monaco Editor to IndexedDB for instant loading
 */

class MonacoCacheLoader {
    constructor() {
        this.dbName = 'MyCopilotIDECache';
        this.dbVersion = 1;
        this.storeName = 'monacoFiles';
        this.db = null;
        this.monacoVersion = '0.45.0'; // Track version for cache invalidation
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    db.createObjectStore(this.storeName, { keyPath: 'url' });
                }
            };
        });
    }

    async cacheFile(url, content) {
        if (!this.db) await this.init();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.put({ 
                url, 
                content, 
                version: this.monacoVersion,
                cachedAt: Date.now() 
            });

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async getFile(url) {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            const request = store.get(url);

            request.onsuccess = () => {
                const result = request.result;
                // Validate cache version
                if (result && result.version === this.monacoVersion) {
                    resolve(result.content);
                } else {
                    resolve(null); // Cache miss or outdated
                }
            };
            request.onerror = () => reject(request.error);
        });
    }

    async clearCache() {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.clear();

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async getCacheSize() {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            const request = store.count();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Load Monaco with caching strategy
     * 1. Check IndexedDB cache
     * 2. If cache miss, load from CDN and cache
     * 3. Return immediately with cached version if available
     */
    async loadMonaco() {
        const baseUrl = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs';
        const loaderUrl = `${baseUrl}/loader.js`;

        console.log('[MonacoCache] Loading Monaco Editor...');

        // Try to get cached loader
        const cachedLoader = await this.getFile(loaderUrl);

        if (cachedLoader) {
            console.log('[MonacoCache] ✅ Loader found in cache!');
            return this.loadFromCache(cachedLoader, baseUrl);
        } else {
            console.log('[MonacoCache] Cache miss, loading from CDN...');
            return this.loadFromCDN(loaderUrl, baseUrl);
        }
    }

    async loadFromCache(loaderContent, baseUrl) {
        try {
            // Create script element with cached content
            const script = document.createElement('script');
            script.textContent = loaderContent;
            document.head.appendChild(script);

            // Wait for require to be available
            await new Promise(resolve => {
                const check = setInterval(() => {
                    if (window.require) {
                        clearInterval(check);
                        resolve();
                    }
                }, 10);
            });

            require.config({ paths: { vs: baseUrl } });
            
            return new Promise((resolve, reject) => {
                require(['vs/editor/editor.main'], () => {
                    console.log('[MonacoCache] ✅ Monaco loaded from cache!');
                    resolve();
                }, (error) => {
                    console.warn('[MonacoCache] Monaco failed to load from cache, using fallback editor:', error);
                    this.enableFallbackEditor();
                    resolve(); // Resolve instead of reject to prevent cascading errors
                });
            });
        } catch (error) {
            console.warn('[MonacoCache] Cache loading failed, using fallback editor:', error);
            this.enableFallbackEditor();
            return Promise.resolve();
        }
    }

    async loadFromCDN(loaderUrl, baseUrl) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = loaderUrl;
            script.async = true;

            script.onload = async () => {
                console.log('[MonacoCache] Loader loaded from CDN');

                // Cache the loader content
                try {
                    const response = await fetch(loaderUrl);
                    const content = await response.text();
                    await this.cacheFile(loaderUrl, content);
                    console.log('[MonacoCache] Cached loader for next time');
                } catch (error) {
                    console.warn('[MonacoCache] Failed to cache loader:', error);
                }

                require.config({ paths: { vs: baseUrl } });
                
                require(['vs/editor/editor.main'], () => {
                    console.log('[MonacoCache] ✅ Monaco loaded from CDN!');
                    resolve();
                }, (error) => {
                    console.warn('[MonacoCache] Monaco failed to load, using fallback editor:', error);
                    this.enableFallbackEditor();
                    resolve(); // Resolve instead of reject to prevent cascading errors
                });
            };

            script.onerror = (error) => {
                console.warn('[MonacoCache] CDN loader failed, using fallback editor:', error);
                this.enableFallbackEditor();
                resolve(); // Resolve instead of reject to prevent cascading errors
            };
            
            document.head.appendChild(script);
        });
    }

    enableFallbackEditor() {
        console.log('[MonacoCache] Enabling fallback textarea editor');
        
        // Find the editor container
        const editorContainer = document.getElementById('editor') || 
                               document.querySelector('.editor-container') ||
                               document.querySelector('#editor-container');
        
        if (editorContainer) {
            // Create a simple textarea editor
            const textarea = document.createElement('textarea');
            textarea.id = 'fallback-editor';
            textarea.style.width = '100%';
            textarea.style.height = '100%';
            textarea.style.border = 'none';
            textarea.style.outline = 'none';
            textarea.style.fontFamily = 'Consolas, Monaco, monospace';
            textarea.style.fontSize = '14px';
            textarea.style.padding = '10px';
            textarea.style.backgroundColor = '#1e1e1e';
            textarea.style.color = '#d4d4d4';
            textarea.style.resize = 'none';
            textarea.placeholder = 'Monaco Editor unavailable - using fallback editor';
            
            // Clear container and add textarea
            editorContainer.innerHTML = '';
            editorContainer.appendChild(textarea);
            
            // Update status bar
            const statusEditorName = document.getElementById('statusEditorName');
            if (statusEditorName) {
                statusEditorName.textContent = 'Fallback';
            }
            
            console.log('[MonacoCache] Fallback editor enabled');
        }
    }
}

// Export for use in other modules
window.MonacoCacheLoader = MonacoCacheLoader;

