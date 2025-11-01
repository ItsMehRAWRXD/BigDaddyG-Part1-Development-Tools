/**
 * Lazy Image Loader
 * Load images on-demand using Intersection Observer
 */

class LazyImageLoader {
    constructor(options = {}) {
        this.options = {
            root: null,
            rootMargin: '50px', // Load 50px before entering viewport
            threshold: 0.01,
            ...options
        };

        this.observer = null;
        this.images = new Set();
        this.stats = {
            total: 0,
            loaded: 0,
            failed: 0,
            cached: 0
        };

        this.init();
    }

    /**
     * Initialize Intersection Observer
     */
    init() {
        if (!('IntersectionObserver' in window)) {
            console.warn('[LazyImage] IntersectionObserver not supported, loading all images');
            this.loadAllImages();
            return;
        }

        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadImage(entry.target);
                }
            });
        }, this.options);

        console.log('[LazyImage] 🖼️ Lazy Image Loader initialized');
    }

    /**
     * Observe an image for lazy loading
     */
    observe(img) {
        if (!(img instanceof HTMLImageElement)) {
            console.warn('[LazyImage] Not an image element');
            return;
        }

        // Skip if already loaded or no data-src
        if (img.complete || !img.dataset.src) {
            return;
        }

        this.images.add(img);
        this.stats.total++;

        // Add loading class
        img.classList.add('lazy-loading');

        // Observe
        if (this.observer) {
            this.observer.observe(img);
        } else {
            // Fallback: load immediately
            this.loadImage(img);
        }
    }

    /**
     * Load an image
     */
    async loadImage(img) {
        if (img.dataset.loaded === 'true') {
            return; // Already loaded
        }

        const src = img.dataset.src;
        const srcset = img.dataset.srcset;
        const sizes = img.dataset.sizes;

        console.log(`[LazyImage] Loading: ${src}`);

        try {
            // Create new image to preload
            const tempImg = new Image();
            
            // Set up load handlers
            await new Promise((resolve, reject) => {
                tempImg.onload = resolve;
                tempImg.onerror = reject;
                
                // Set attributes
                if (srcset) tempImg.srcset = srcset;
                if (sizes) tempImg.sizes = sizes;
                tempImg.src = src;
            });

            // Image loaded successfully, apply to actual element
            if (srcset) img.srcset = srcset;
            if (sizes) img.sizes = sizes;
            img.src = src;

            // Mark as loaded
            img.dataset.loaded = 'true';
            img.classList.remove('lazy-loading');
            img.classList.add('lazy-loaded');

            this.stats.loaded++;
            console.log(`[LazyImage] ✅ Loaded: ${src}`);

            // Stop observing
            if (this.observer) {
                this.observer.unobserve(img);
            }

            // Dispatch event
            img.dispatchEvent(new CustomEvent('lazyloaded'));

        } catch (error) {
            console.error(`[LazyImage] ❌ Failed to load: ${src}`, error);
            img.classList.remove('lazy-loading');
            img.classList.add('lazy-error');
            this.stats.failed++;

            // Show placeholder or error image
            if (img.dataset.fallback) {
                img.src = img.dataset.fallback;
            }

            // Dispatch error event
            img.dispatchEvent(new CustomEvent('lazyerror', { detail: { error } }));
        }
    }

    /**
     * Observe all images with data-src attribute
     */
    observeAll(container = document) {
        const images = container.querySelectorAll('img[data-src]');
        console.log(`[LazyImage] Found ${images.length} lazy images`);
        
        images.forEach(img => this.observe(img));
        
        return images.length;
    }

    /**
     * Load all images immediately (fallback)
     */
    loadAllImages() {
        const images = document.querySelectorAll('img[data-src]');
        images.forEach(img => {
            if (img.dataset.src) {
                img.src = img.dataset.src;
            }
            if (img.dataset.srcset) {
                img.srcset = img.dataset.srcset;
            }
        });
    }

    /**
     * Force load all observed images
     */
    loadAll() {
        console.log('[LazyImage] Force loading all images...');
        this.images.forEach(img => this.loadImage(img));
    }

    /**
     * Stop observing
     */
    disconnect() {
        if (this.observer) {
            this.observer.disconnect();
            console.log('[LazyImage] Observer disconnected');
        }
    }

    /**
     * Get statistics
     */
    getStats() {
        return {
            ...this.stats,
            pending: this.stats.total - this.stats.loaded - this.stats.failed,
            loadRate: this.stats.total > 0 
                ? ((this.stats.loaded / this.stats.total) * 100).toFixed(2) + '%'
                : '0%'
        };
    }

    /**
     * Reset statistics
     */
    resetStats() {
        this.stats = {
            total: 0,
            loaded: 0,
            failed: 0,
            cached: 0
        };
    }
}

// Create global instance
window.lazyImageLoader = new LazyImageLoader();

// Auto-observe images on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.lazyImageLoader.observeAll();
    });
} else {
    window.lazyImageLoader.observeAll();
}

// Observe images added dynamically
if ('MutationObserver' in window) {
    const mutationObserver = new MutationObserver((mutations) => {
        mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === 1) { // Element node
                    if (node.tagName === 'IMG' && node.dataset.src) {
                        window.lazyImageLoader.observe(node);
                    }
                    // Check children
                    const images = node.querySelectorAll?.('img[data-src]');
                    images?.forEach(img => window.lazyImageLoader.observe(img));
                }
            });
        });
    });

    mutationObserver.observe(document.body, {
        childList: true,
        subtree: true
    });
}

console.log('[LazyImage] 🖼️ Lazy Image Loader ready');

