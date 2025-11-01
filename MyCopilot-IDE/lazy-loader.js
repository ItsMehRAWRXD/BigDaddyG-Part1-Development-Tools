/**
 * Lazy Loader - Loads scripts and resources on demand
 */

class LazyLoader {
    constructor() {
        this.loadedScripts = new Set();
        this.loadedStyles = new Set();
        this.loadingPromises = new Map();
    }

    async loadScript(src) {
        if (this.loadedScripts.has(src)) {
            return Promise.resolve();
        }

        if (this.loadingPromises.has(src)) {
            return this.loadingPromises.get(src);
        }

        const promise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = () => {
                this.loadedScripts.add(src);
                this.loadingPromises.delete(src);
                resolve();
            };
            script.onerror = () => {
                this.loadingPromises.delete(src);
                reject(new Error(`Failed to load script: ${src}`));
            };
            document.head.appendChild(script);
        });

        this.loadingPromises.set(src, promise);
        return promise;
    }

    async loadStyle(href) {
        if (this.loadedStyles.has(href)) {
            return Promise.resolve();
        }

        if (this.loadingPromises.has(href)) {
            return this.loadingPromises.get(href);
        }

        const promise = new Promise((resolve, reject) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.onload = () => {
                this.loadedStyles.add(href);
                this.loadingPromises.delete(href);
                resolve();
            };
            link.onerror = () => {
                this.loadingPromises.delete(href);
                reject(new Error(`Failed to load style: ${href}`));
            };
            document.head.appendChild(link);
        });

        this.loadingPromises.set(href, promise);
        return promise;
    }

    async loadMultiple(resources) {
        const promises = resources.map(resource => {
            if (resource.endsWith('.css')) {
                return this.loadStyle(resource);
            } else {
                return this.loadScript(resource);
            }
        });

        return Promise.all(promises);
    }

    async preloadModules(modules) {
        // Alias for loadMultiple to maintain compatibility
        return this.loadMultiple(modules);
    }

    async loadModule(moduleName) {
        // Module registry for known modules
        const moduleRegistry = {
            'keyboard-shortcuts': 'keyboard-shortcuts.js',
            'terminal-manager': 'terminal-manager.js',
            'file-system-explorer': 'file-system-explorer.js',
            'settings-panel': 'settings-panel.js',
            'ai-pane-menu': 'ai-pane-menu.js',
            'build-tasks': 'build-tasks.js',
            'output-console': 'output-console.js',
            'performance-monitor': 'performance-monitor.js'
        };

        const modulePath = moduleRegistry[moduleName];
        if (!modulePath) {
            console.log(`[LazyLoader] ❌ Unknown module: ${moduleName}`);
            return Promise.reject(new Error(`Unknown module: ${moduleName}`));
        }

        console.log(`[LazyLoader] Loading module: ${moduleName} from ${modulePath}`);
        return this.loadScript(modulePath);
    }
}

// Create global instance
window.lazyLoader = new LazyLoader();

console.log('[LazyLoader] Initialized');