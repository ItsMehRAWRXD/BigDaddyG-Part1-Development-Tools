/**
 * PWA Manager
 * Handles service worker registration and PWA features
 */

class PWAManager {
    constructor() {
        this.registration = null;
        this.updateAvailable = false;
    }

    /**
     * Initialize PWA features
     */
    async init() {
        // Detect if running in Electron
        const isElectron = !!(typeof window !== 'undefined' && window.process && window.process.type) ||
                          !!(typeof window !== 'undefined' && window.electronAPI) ||
                          !!(typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('electron'));

        if (isElectron) {
            console.log('[PWA] ✅ Running in Electron - PWA features disabled (native app mode)');
            return false;
        }

        if (!('serviceWorker' in navigator)) {
            console.warn('[PWA] Service Workers not supported');
            return false;
        }

        try {
            // Register service worker
            this.registration = await navigator.serviceWorker.register('./service-worker.js', {
                scope: './'
            });

            console.log('[PWA] ✅ Service Worker registered:', this.registration.scope);

            // Check for updates
            this.registration.addEventListener('updatefound', () => {
                this.handleUpdate();
            });

            // Listen for controller change (new SW activated)
            navigator.serviceWorker.addEventListener('controllerchange', () => {
                console.log('[PWA] New service worker activated');
                this.showUpdateNotification();
            });

            // Check if update is waiting
            if (this.registration.waiting) {
                this.updateAvailable = true;
                this.showUpdateNotification();
            }

            return true;
        } catch (error) {
            console.error('[PWA] Service Worker registration failed:', error);
            return false;
        }
    }

    /**
     * Handle service worker update
     */
    handleUpdate() {
        const newWorker = this.registration.installing;
        console.log('[PWA] New service worker installing...');

        newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New version available
                this.updateAvailable = true;
                console.log('[PWA] 🎉 Update available!');
                this.showUpdateNotification();
            }
        });
    }

    /**
     * Show update notification
     */
    showUpdateNotification() {
        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification('IDE update available! Reload to update.');
        } else {
            console.log('[PWA] Update available, reload to update');
        }

        // Show banner
        const banner = document.createElement('div');
        banner.id = 'updateBanner';
        banner.style.cssText = `
            position: fixed;
            top: 30px;
            right: 20px;
            background: #007acc;
            color: white;
            padding: 15px 20px;
            border-radius: 6px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 999999;
            display: flex;
            gap: 15px;
            align-items: center;
            animation: slideIn 0.3s ease;
        `;

        banner.innerHTML = `
            <div>
                <div style="font-weight: 600; margin-bottom: 5px;">🎉 Update Available!</div>
                <div style="font-size: 12px; opacity: 0.9;">A new version of the IDE is ready.</div>
            </div>
            <button onclick="window.pwaManager.reloadSafely()" style="
                padding: 8px 16px;
                background: white;
                color: #007acc;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-weight: 600;
                font-size: 13px;
            ">
                Reload Now
            </button>
            <button onclick="this.closest('#updateBanner').remove()" style="
                padding: 8px 12px;
                background: transparent;
                color: white;
                border: 1px solid rgba(255,255,255,0.5);
                border-radius: 4px;
                cursor: pointer;
                font-size: 13px;
            ">
                Later
            </button>
        `;

        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        // Remove existing banner
        const existing = document.getElementById('updateBanner');
        if (existing) existing.remove();

        document.body.appendChild(banner);
    }

    /**
     * Skip waiting and activate new service worker
     */
    async skipWaiting() {
        if (this.registration && this.registration.waiting) {
            this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
    }

    /**
     * Safely reload the page
     * Prevents white screen by properly handling service worker updates
     */
    async reloadSafely() {
        try {
            // Skip waiting service worker
            await this.skipWaiting();
            
            // Wait a bit for activation
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Clear any stuck caches
            if ('caches' in window) {
                const cacheNames = await caches.keys();
                for (const name of cacheNames) {
                    if (name !== 'mycopilot-ide-v1.0.0') {
                        await caches.delete(name);
                    }
                }
            }
            
            // Unregister all service workers to prevent white screen
            if ('serviceWorker' in navigator) {
                const registrations = await navigator.serviceWorker.getRegistrations();
                for (const registration of registrations) {
                    await registration.unregister();
                }
            }
            
            // Wait a bit for cleanup
            await new Promise(resolve => setTimeout(resolve, 200));
            
            // Now reload safely
            location.reload(true); // Force reload from server
        } catch (error) {
            console.error('[PWA] Safe reload failed:', error);
            // Fallback to hard reload
            location.reload(true);
        }
    }

    /**
     * Clear all caches
     */
    async clearCache() {
        if (!('serviceWorker' in navigator)) return;

        try {
            const cacheNames = await caches.keys();
            await Promise.all(
                cacheNames.map(name => caches.delete(name))
            );
            console.log('[PWA] ✅ All caches cleared');
            return true;
        } catch (error) {
            console.error('[PWA] Failed to clear caches:', error);
            return false;
        }
    }

    /**
     * Get cache statistics
     */
    async getCacheStats() {
        if (!('serviceWorker' in navigator)) return null;

        try {
            const cacheNames = await caches.keys();
            let totalSize = 0;
            const details = [];

            for (const name of cacheNames) {
                const cache = await caches.open(name);
                const keys = await cache.keys();
                totalSize += keys.length;
                details.push({ name, files: keys.length });
            }

            return {
                caches: cacheNames.length,
                totalFiles: totalSize,
                details
            };
        } catch (error) {
            console.error('[PWA] Failed to get cache stats:', error);
            return null;
        }
    }

    /**
     * Check if app is installed as PWA
     */
    isInstalled() {
        return window.matchMedia('(display-mode: standalone)').matches ||
               window.navigator.standalone === true;
    }

    /**
     * Request persistent storage
     */
    async requestPersistentStorage() {
        if (navigator.storage && navigator.storage.persist) {
            const granted = await navigator.storage.persist();
            console.log(`[PWA] Persistent storage ${granted ? 'granted' : 'denied'}`);
            return granted;
        }
        return false;
    }

    /**
     * Get storage estimate
     */
    async getStorageEstimate() {
        if (navigator.storage && navigator.storage.estimate) {
            const estimate = await navigator.storage.estimate();
            return {
                usage: estimate.usage,
                quota: estimate.quota,
                usagePercent: (estimate.usage / estimate.quota * 100).toFixed(2)
            };
        }
        return null;
    }
}

// Create global instance
window.pwaManager = new PWAManager();

console.log('[PWA] Manager initialized');

