/**
 * Performance Optimization System for MyCopilot-IDE
 * Lazy loading, virtualization, and performance monitoring
 */

class PerformanceOptimizationSystem {
    constructor() {
        this.lazyLoaders = new Map();
        this.virtualizers = new Map();
        this.performanceMonitor = null;
        this.memoryManager = null;
        this.cacheManager = null;
        this.debounceTimers = new Map();
        this.metrics = new Map(); // Initialize metrics map
        
        this.initializeSystem();
    }

    initializeSystem() {
        console.log('[PERFORMANCE OPTIMIZATION] Initializing system...');
        
        // Initialize performance monitoring
        this.initializePerformanceMonitoring();
        
        // Initialize memory management
        this.initializeMemoryManagement();
        
        // Initialize cache management
        this.initializeCacheManagement();
        
        // Setup performance observers
        this.setupPerformanceObservers();
        
        console.log('[PERFORMANCE OPTIMIZATION] System initialized');
    }

    initializePerformanceMonitoring() {
        this.performanceMonitor = {
            metrics: new Map(),
            observers: new Set(),
            startTime: Date.now(),
            
            // Performance timing
            startTiming: (name) => {
                performance.mark(`${name}-start`);
            },
            
            endTiming: (name) => {
                performance.mark(`${name}-end`);
                performance.measure(name, `${name}-start`, `${name}-end`);
                
                const measure = performance.getEntriesByName(name)[0];
                this.metrics.set(name, measure.duration);
                
                return measure.duration;
            },
            
            // Memory usage tracking
            getMemoryUsage: () => {
                if (performance.memory) {
                    return {
                        used: performance.memory.usedJSHeapSize,
                        total: performance.memory.totalJSHeapSize,
                        limit: performance.memory.jsHeapSizeLimit
                    };
                }
                return null;
            },
            
            // Frame rate monitoring
            startFrameRateMonitoring: () => {
                let frameCount = 0;
                let lastTime = performance.now();
                
                const measureFrameRate = () => {
                    frameCount++;
                    const currentTime = performance.now();
                    
                    if (currentTime - lastTime >= 1000) {
                        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
                        this.metrics.set('fps', fps);
                        
                        frameCount = 0;
                        lastTime = currentTime;
                    }
                    
                    requestAnimationFrame(measureFrameRate);
                };
                
                requestAnimationFrame(measureFrameRate);
            }
        };
        
        // Start frame rate monitoring
        this.performanceMonitor.startFrameRateMonitoring();
    }

    initializeMemoryManagement() {
        this.memoryManager = {
            allocatedObjects: new WeakMap(),
            objectCount: 0,
            memoryThreshold: 100 * 1024 * 1024, // 100MB
            
            // Track object allocation
            trackAllocation: (obj, name) => {
                this.allocatedObjects.set(obj, {
                    name: name,
                    timestamp: Date.now(),
                    size: this.estimateObjectSize(obj)
                });
                this.objectCount++;
                
                // Check memory threshold
                this.checkMemoryThreshold();
            },
            
            // Estimate object size
            estimateObjectSize: (obj) => {
                const jsonString = JSON.stringify(obj);
                return new Blob([jsonString]).size;
            },
            
            // Check memory threshold
            checkMemoryThreshold: () => {
                const memoryUsage = this.performanceMonitor.getMemoryUsage();
                if (memoryUsage && memoryUsage.used > this.memoryThreshold) {
                    this.triggerGarbageCollection();
                }
            },
            
            // Trigger garbage collection
            triggerGarbageCollection: () => {
                console.log('[MEMORY MANAGER] Triggering garbage collection');
                
                // Clear unused caches
                this.cacheManager.clearUnused();
                
                // Clear debounce timers
                this.clearDebounceTimers();
                
                // Force garbage collection if available
                if (window.gc) {
                    window.gc();
                }
            },
            
            // Clear debounce timers
            clearDebounceTimers: () => {
                for (const [key, timer] of this.debounceTimers) {
                    clearTimeout(timer);
                }
                this.debounceTimers.clear();
            }
        };
    }

    initializeCacheManagement() {
        this.cacheManager = {
            caches: new Map(),
            maxCacheSize: 50 * 1024 * 1024, // 50MB
            currentCacheSize: 0,
            
            // Create cache
            createCache: (name, options = {}) => {
                const cache = {
                    name: name,
                    data: new Map(),
                    maxSize: options.maxSize || 100,
                    ttl: options.ttl || 300000, // 5 minutes
                    accessCount: 0,
                    lastAccess: Date.now()
                };
                
                this.caches.set(name, cache);
                return cache;
            },
            
            // Get from cache
            get: (cacheName, key) => {
                const cache = this.caches.get(cacheName);
                if (!cache) return null;
                
                const item = cache.data.get(key);
                if (!item) return null;
                
                // Check TTL
                if (Date.now() - item.timestamp > cache.ttl) {
                    cache.data.delete(key);
                    return null;
                }
                
                // Update access info
                item.accessCount++;
                item.lastAccess = Date.now();
                cache.lastAccess = Date.now();
                cache.accessCount++;
                
                return item.value;
            },
            
            // Set cache item
            set: (cacheName, key, value) => {
                const cache = this.caches.get(cacheName);
                if (!cache) return false;
                
                // Check cache size limit
                if (cache.data.size >= cache.maxSize) {
                    this.evictLeastUsed(cache);
                }
                
                const item = {
                    value: value,
                    timestamp: Date.now(),
                    accessCount: 0,
                    lastAccess: Date.now(),
                    size: this.estimateObjectSize(value)
                };
                
                cache.data.set(key, item);
                cache.lastAccess = Date.now();
                this.currentCacheSize += item.size;
                
                // Check total cache size
                if (this.currentCacheSize > this.maxCacheSize) {
                    this.clearLeastUsedCaches();
                }
                
                return true;
            },
            
            // Evict least used item
            evictLeastUsed: (cache) => {
                let leastUsedKey = null;
                let leastUsedCount = Infinity;
                let leastUsedTime = Infinity;
                
                for (const [key, item] of cache.data) {
                    if (item.accessCount < leastUsedCount || 
                        (item.accessCount === leastUsedCount && item.lastAccess < leastUsedTime)) {
                        leastUsedKey = key;
                        leastUsedCount = item.accessCount;
                        leastUsedTime = item.lastAccess;
                    }
                }
                
                if (leastUsedKey) {
                    const item = cache.data.get(leastUsedKey);
                    cache.data.delete(leastUsedKey);
                    this.currentCacheSize -= item.size;
                }
            },
            
            // Clear least used caches
            clearLeastUsedCaches: () => {
                const sortedCaches = Array.from(this.caches.values())
                    .sort((a, b) => a.lastAccess - b.lastAccess);
                
                // Clear oldest 25% of caches
                const cachesToClear = Math.ceil(sortedCaches.length * 0.25);
                for (let i = 0; i < cachesToClear; i++) {
                    const cache = sortedCaches[i];
                    cache.data.clear();
                    this.caches.delete(cache.name);
                }
            },
            
            // Clear unused caches
            clearUnused: () => {
                const now = Date.now();
                const unusedThreshold = 600000; // 10 minutes
                
                for (const [name, cache] of this.caches) {
                    if (now - cache.lastAccess > unusedThreshold) {
                        cache.data.clear();
                        this.caches.delete(name);
                    }
                }
            }
        };
    }

    setupPerformanceObservers() {
        // Observe performance entries
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    this.handlePerformanceEntry(entry);
                }
            });
            
            observer.observe({ entryTypes: ['measure', 'navigation', 'resource'] });
        }
        
        // Observe memory pressure
        if ('memory' in performance) {
            setInterval(() => {
                const memoryUsage = this.performanceMonitor.getMemoryUsage();
                if (memoryUsage) {
                    const usagePercent = (memoryUsage.used / memoryUsage.limit) * 100;
                    if (usagePercent > 80) {
                        this.memoryManager.triggerGarbageCollection();
                    }
                }
            }, 30000); // Check every 30 seconds
        }
    }

    handlePerformanceEntry(entry) {
        switch (entry.entryType) {
            case 'measure':
                this.performanceMonitor.metrics.set(entry.name, entry.duration);
                break;
            case 'navigation':
                this.performanceMonitor.metrics.set('pageLoad', entry.loadEventEnd - entry.loadEventStart);
                break;
            case 'resource':
                if (entry.duration > 1000) { // Resources taking more than 1 second
                    console.warn(`[PERFORMANCE] Slow resource: ${entry.name} took ${entry.duration}ms`);
                }
                break;
        }
    }

    // === Lazy Loading System ===
    createLazyLoader(name, loaderFunction, options = {}) {
        const lazyLoader = {
            name: name,
            loader: loaderFunction,
            loaded: false,
            loading: false,
            data: null,
            error: null,
            options: {
                cache: true,
                retryCount: 3,
                timeout: 30000,
                ...options
            },
            
            // Load data
            load: async () => {
                if (this.loaded && this.data) {
                    return this.data;
                }
                
                if (this.loading) {
                    // Wait for current loading to complete
                    while (this.loading) {
                        await new Promise(resolve => setTimeout(resolve, 100));
                    }
                    return this.data;
                }
                
                this.loading = true;
                this.error = null;
                
                try {
                    this.performanceMonitor.startTiming(`lazy-load-${name}`);
                    
                    const data = await this.loader();
                    
                    this.data = data;
                    this.loaded = true;
                    
                    this.performanceMonitor.endTiming(`lazy-load-${name}`);
                    
                    // Cache if enabled
                    if (this.options.cache) {
                        this.cacheManager.set('lazy-loaders', name, {
                            data: data,
                            timestamp: Date.now()
                        });
                    }
                    
                    return data;
                    
                } catch (error) {
                    this.error = error;
                    console.error(`[LAZY LOADER] Failed to load ${name}:`, error);
                    throw error;
                    
                } finally {
                    this.loading = false;
                }
            },
            
            // Preload data
            preload: async () => {
                if (!this.loaded && !this.loading) {
                    // Load in background
                    this.load().catch(console.error);
                }
            },
            
            // Clear cache
            clear: () => {
                this.data = null;
                this.loaded = false;
                this.error = null;
                
                if (this.options.cache) {
                    this.cacheManager.caches.get('lazy-loaders')?.data.delete(name);
                }
            }
        };
        
        this.lazyLoaders.set(name, lazyLoader);
        return lazyLoader;
    }

    // === Virtualization System ===
    createVirtualizer(name, container, itemHeight, options = {}) {
        const virtualizer = {
            name: name,
            container: container,
            itemHeight: itemHeight,
            options: {
                overscan: 5,
                ...options
            },
            
            // Data
            data: [],
            visibleStart: 0,
            visibleEnd: 0,
            scrollTop: 0,
            
            // DOM elements
            viewport: null,
            content: null,
            items: new Map(),
            
            // Initialize
            init: () => {
                this.setupVirtualizerDOM();
                this.setupEventListeners();
                this.updateVisibleRange();
            },
            
            // Setup DOM structure
            setupVirtualizerDOM: () => {
                // Create viewport
                this.viewport = document.createElement('div');
                this.viewport.className = 'virtual-viewport';
                this.viewport.style.height = '100%';
                this.viewport.style.overflow = 'auto';
                this.viewport.style.position = 'relative';
                
                // Create content container
                this.content = document.createElement('div');
                this.content.className = 'virtual-content';
                this.content.style.position = 'relative';
                
                // Set total height
                this.updateTotalHeight();
                
                this.viewport.appendChild(this.content);
                this.container.appendChild(this.viewport);
            },
            
            // Setup event listeners
            setupEventListeners: () => {
                this.viewport.addEventListener('scroll', () => {
                    this.handleScroll();
                });
                
                // Resize observer
                if ('ResizeObserver' in window) {
                    const resizeObserver = new ResizeObserver(() => {
                        this.updateVisibleRange();
                    });
                    resizeObserver.observe(this.container);
                }
            },
            
            // Handle scroll
            handleScroll: () => {
                this.scrollTop = this.viewport.scrollTop;
                this.updateVisibleRange();
            },
            
            // Update visible range
            updateVisibleRange: () => {
                const containerHeight = this.viewport.clientHeight;
                const visibleStart = Math.floor(this.scrollTop / this.itemHeight);
                const visibleEnd = Math.min(
                    visibleStart + Math.ceil(containerHeight / this.itemHeight) + this.options.overscan,
                    this.data.length
                );
                
                if (visibleStart !== this.visibleStart || visibleEnd !== this.visibleEnd) {
                    this.visibleStart = Math.max(0, visibleStart - this.options.overscan);
                    this.visibleEnd = visibleEnd;
                    this.renderVisibleItems();
                }
            },
            
            // Render visible items
            renderVisibleItems: () => {
                // Remove items outside visible range
                for (const [index, itemElement] of this.items) {
                    if (index < this.visibleStart || index >= this.visibleEnd) {
                        itemElement.remove();
                        this.items.delete(index);
                    }
                }
                
                // Add items in visible range
                for (let i = this.visibleStart; i < this.visibleEnd; i++) {
                    if (!this.items.has(i) && this.data[i]) {
                        const itemElement = this.createItemElement(i, this.data[i]);
                        this.items.set(i, itemElement);
                        this.content.appendChild(itemElement);
                    }
                }
                
                // Update content offset
                this.content.style.transform = `translateY(${this.visibleStart * this.itemHeight}px)`;
            },
            
            // Create item element
            createItemElement: (index, data) => {
                const item = document.createElement('div');
                item.className = 'virtual-item';
                item.style.height = `${this.itemHeight}px`;
                item.style.position = 'absolute';
                item.style.top = `${index * this.itemHeight}px`;
                item.style.width = '100%';
                
                // Render item content (this would be customized per use case)
                item.innerHTML = this.renderItemContent(data, index);
                
                return item;
            },
            
            // Render item content (override in specific implementations)
            renderItemContent: (data, index) => {
                return `<div class="item-content">Item ${index}: ${JSON.stringify(data)}</div>`;
            },
            
            // Set data
            setData: (data) => {
                this.data = data;
                this.updateTotalHeight();
                this.updateVisibleRange();
            },
            
            // Update total height
            updateTotalHeight: () => {
                const totalHeight = this.data.length * this.itemHeight;
                this.content.style.height = `${totalHeight}px`;
            }
        };
        
        this.virtualizers.set(name, virtualizer);
        return virtualizer;
    }

    // === Debouncing System ===
    debounce(name, func, delay) {
        return (...args) => {
            // Clear existing timer
            if (this.debounceTimers.has(name)) {
                clearTimeout(this.debounceTimers.get(name));
            }
            
            // Set new timer
            const timer = setTimeout(() => {
                func.apply(this, args);
                this.debounceTimers.delete(name);
            }, delay);
            
            this.debounceTimers.set(name, timer);
        };
    }

    // === Throttling System ===
    throttle(name, func, limit) {
        let inThrottle;
        
        return (...args) => {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                
                setTimeout(() => {
                    inThrottle = false;
                }, limit);
            }
        };
    }

    // === Performance Utilities ===
    measureAsync = async (name, asyncFunction) => {
        this.performanceMonitor.startTiming(name);
        try {
            const result = await asyncFunction();
            return result;
        } finally {
            this.performanceMonitor.endTiming(name);
        }
    };

    measureSync = (name, syncFunction) => {
        this.performanceMonitor.startTiming(name);
        try {
            const result = syncFunction();
            return result;
        } finally {
            this.performanceMonitor.endTiming(name);
        }
    };

    // === Public API ===
    getPerformanceMetrics() {
        return {
            metrics: Object.fromEntries(this.performanceMonitor.metrics),
            memoryUsage: this.performanceMonitor.getMemoryUsage(),
            cacheSize: this.cacheManager.currentCacheSize,
            cacheCount: this.cacheManager.caches.size,
            objectCount: this.memoryManager.objectCount
        };
    }

    getLazyLoader(name) {
        return this.lazyLoaders.get(name);
    }

    getVirtualizer(name) {
        return this.virtualizers.get(name);
    }

    clearAllCaches() {
        this.cacheManager.caches.clear();
        this.cacheManager.currentCacheSize = 0;
    }

    optimizeMemory() {
        this.memoryManager.triggerGarbageCollection();
    }
}

// Create global instance
const performanceOptimization = new PerformanceOptimizationSystem();

// Export for use in the main IDE
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PerformanceOptimizationSystem, performanceOptimization };
}

// Make available globally for the IDE
if (typeof window !== 'undefined') {
    window.PerformanceOptimizationSystem = PerformanceOptimizationSystem;
    window.performanceOptimization = performanceOptimization;
}

console.log('[PERFORMANCE OPTIMIZATION SYSTEM] Loaded successfully');
