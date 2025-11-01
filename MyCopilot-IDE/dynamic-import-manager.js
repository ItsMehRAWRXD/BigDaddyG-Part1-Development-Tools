/**
 * Dynamic Import Manager
 * ES6 dynamic imports for ultimate lazy loading
 */

class DynamicImportManager {
    constructor() {
        this.importCache = new Map();
        this.importPromises = new Map();
        this.stats = {
            totalImports: 0,
            cachedHits: 0,
            networkFetches: 0,
            failedImports: 0
        };
    }

    /**
     * Dynamically import a module using ES6 import()
     */
    async import(modulePath) {
        console.log(`[DynamicImport] Importing: ${modulePath}`);
        
        // Check cache first
        if (this.importCache.has(modulePath)) {
            console.log(`[DynamicImport] ✅ Cache hit: ${modulePath}`);
            this.stats.cachedHits++;
            return this.importCache.get(modulePath);
        }

        // Check if already importing
        if (this.importPromises.has(modulePath)) {
            console.log(`[DynamicImport] ⏳ Already importing: ${modulePath}`);
            return await this.importPromises.get(modulePath);
        }

        // Start new import
        this.stats.totalImports++;
        const importPromise = this._performImport(modulePath);
        this.importPromises.set(modulePath, importPromise);

        try {
            const module = await importPromise;
            this.importCache.set(modulePath, module);
            this.importPromises.delete(modulePath);
            this.stats.networkFetches++;
            console.log(`[DynamicImport] ✅ Imported: ${modulePath}`);
            return module;
        } catch (error) {
            this.importPromises.delete(modulePath);
            this.stats.failedImports++;
            console.error(`[DynamicImport] ❌ Failed: ${modulePath}`, error);
            throw error;
        }
    }

    /**
     * Perform the actual import
     */
    async _performImport(modulePath) {
        try {
            // Use native ES6 dynamic import
            const module = await import(`./${modulePath}`);
            return module;
        } catch (error) {
            // Fallback: try script injection
            console.warn(`[DynamicImport] ES6 import failed, using script injection`);
            return await this._scriptInjection(modulePath);
        }
    }

    /**
     * Fallback: Script injection method
     */
    _scriptInjection(modulePath) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = modulePath;
            script.async = true;
            
            script.onload = () => {
                console.log(`[DynamicImport] Script loaded: ${modulePath}`);
                // Return a mock module object
                resolve({ default: window });
            };
            
            script.onerror = (error) => {
                console.error(`[DynamicImport] Script failed: ${modulePath}`);
                reject(error);
            };
            
            document.head.appendChild(script);
        });
    }

    /**
     * Preload multiple modules in parallel
     */
    async preloadModules(modulePaths) {
        console.log(`[DynamicImport] Preloading ${modulePaths.length} modules...`);
        const promises = modulePaths.map(path => this.import(path));
        const results = await Promise.allSettled(promises);
        
        const successful = results.filter(r => r.status === 'fulfilled').length;
        console.log(`[DynamicImport] ✅ Preloaded ${successful}/${modulePaths.length} modules`);
        
        return results;
    }

    /**
     * Import with retry logic
     */
    async importWithRetry(modulePath, maxRetries = 3, delay = 1000) {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await this.import(modulePath);
            } catch (error) {
                if (attempt === maxRetries) {
                    throw error;
                }
                console.warn(`[DynamicImport] Retry ${attempt}/${maxRetries} for ${modulePath}`);
                await new Promise(resolve => setTimeout(resolve, delay * attempt));
            }
        }
    }

    /**
     * Clear cache
     */
    clearCache() {
        this.importCache.clear();
        console.log('[DynamicImport] Cache cleared');
    }

    /**
     * Get statistics
     */
    getStats() {
        return {
            ...this.stats,
            cacheSize: this.importCache.size,
            pendingImports: this.importPromises.size,
            cacheHitRate: this.stats.totalImports > 0 
                ? ((this.stats.cachedHits / this.stats.totalImports) * 100).toFixed(2) + '%'
                : '0%'
        };
    }

    /**
     * Prefetch module (load but don't execute)
     */
    prefetchModule(modulePath) {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = modulePath;
        document.head.appendChild(link);
        console.log(`[DynamicImport] Prefetching: ${modulePath}`);
    }

    /**
     * Preload module (high priority)
     */
    preloadModule(modulePath) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'script';
        link.href = modulePath;
        document.head.appendChild(link);
        console.log(`[DynamicImport] Preloading: ${modulePath}`);
    }
}

// Create global instance
window.dynamicImportManager = new DynamicImportManager();

console.log('[DynamicImport] 🚀 Dynamic Import Manager initialized');

