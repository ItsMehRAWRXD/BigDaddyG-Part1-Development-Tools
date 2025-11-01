/**
 * Service Worker for MyCopilot++ IDE
 * Full offline PWA capability with smart caching
 */

const CACHE_NAME = 'mycopilot-ide-v1.0.0';
const RUNTIME_CACHE = 'mycopilot-runtime';

// Files to cache immediately on install
const CORE_FILES = [
    './',
    './MyCopilot-Complete-IDE.html',
    './ide-core.js',
    './editor-modules.js',
    './tab-manager.js',
    './file-system-explorer.js',
    './terminal-manager.js',
    './lazy-loader.js',
    './monaco-lazy-languages.js',
    './monaco-cache-loader.js',
    './ide-startup-animation.js',
    './ide-startup-animation.css',
    './critical-features.css',
    './file-system-explorer.css',
    './ide-version-selector.css',
    './chameleon-text.css',
    './emoji-support.css'
];

// Files to lazy cache (cache on first request)
const LAZY_CACHE_PATTERNS = [
    /\.js$/,
    /\.css$/,
    /\.woff2$/,
    /\.woff$/,
    /\.ttf$/,
    /\.png$/,
    /\.jpg$/,
    /\.svg$/
];

// Network-first patterns (always try network, fallback to cache)
const NETWORK_FIRST_PATTERNS = [
    /\/api\//,
    /localhost:3000/,
    /localhost:8080/,
    /localhost:11434/
];

// Install event - cache core files
self.addEventListener('install', (event) => {
    console.log('[ServiceWorker] Installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[ServiceWorker] Caching core files');
                return cache.addAll(CORE_FILES);
            })
            .then(() => {
                console.log('[ServiceWorker] Core files cached');
                return self.skipWaiting(); // Activate immediately
            })
            .catch((error) => {
                console.error('[ServiceWorker] Cache failed:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[ServiceWorker] Activating...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((name) => name !== CACHE_NAME && name !== RUNTIME_CACHE)
                        .map((name) => {
                            console.log('[ServiceWorker] Deleting old cache:', name);
                            return caches.delete(name);
                        })
                );
            })
            .then(() => {
                console.log('[ServiceWorker] Activated');
                return self.clients.claim(); // Take control immediately
            })
    );
});

// Fetch event - smart caching strategy
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }

    // Skip chrome-extension and webpack-internal requests
    if (url.protocol === 'chrome-extension:' || url.href.includes('webpack-internal:')) {
        return;
    }

    // Network-first strategy for API calls
    if (NETWORK_FIRST_PATTERNS.some(pattern => pattern.test(url.href))) {
        event.respondWith(networkFirst(request));
        return;
    }

    // Cache-first strategy for static assets
    if (LAZY_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname))) {
        event.respondWith(cacheFirst(request));
        return;
    }

    // Stale-while-revalidate for HTML
    if (request.headers.get('accept').includes('text/html')) {
        event.respondWith(staleWhileRevalidate(request));
        return;
    }

    // Default: network only
    event.respondWith(fetch(request));
});

/**
 * Cache-first strategy: Serve from cache, fallback to network
 */
async function cacheFirst(request) {
    const cache = await caches.open(RUNTIME_CACHE);
    const cached = await cache.match(request);
    
    if (cached) {
        console.log('[ServiceWorker] Cache hit:', request.url);
        return cached;
    }

    try {
        console.log('[ServiceWorker] Cache miss, fetching:', request.url);
        const response = await fetch(request);
        
        // Cache successful responses
        if (response.ok) {
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        console.error('[ServiceWorker] Fetch failed:', error);
        
        // Return offline page or placeholder
        return new Response('Offline - Resource not available', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({
                'Content-Type': 'text/plain'
            })
        });
    }
}

/**
 * Network-first strategy: Try network, fallback to cache
 */
async function networkFirst(request) {
    const cache = await caches.open(RUNTIME_CACHE);
    
    try {
        const response = await fetch(request);
        
        // Cache successful responses
        if (response.ok) {
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        console.warn('[ServiceWorker] Network failed, trying cache:', request.url);
        const cached = await cache.match(request);
        
        if (cached) {
            return cached;
        }
        
        throw error;
    }
}

/**
 * Stale-while-revalidate: Serve from cache, update in background
 */
async function staleWhileRevalidate(request) {
    const cache = await caches.open(RUNTIME_CACHE);
    const cached = await cache.match(request);
    
    const fetchPromise = fetch(request).then((response) => {
        if (response.ok) {
            cache.put(request, response.clone());
        }
        return response;
    });

    // Return cached immediately, update in background
    return cached || fetchPromise;
}

// Message event - handle commands from main thread
self.addEventListener('message', (event) => {
    if (event.data.type === 'CLEAR_CACHE') {
        console.log('[ServiceWorker] Clearing caches...');
        event.waitUntil(
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((name) => caches.delete(name))
                );
            })
        );
    }
    
    if (event.data.type === 'GET_CACHE_SIZE') {
        console.log('[ServiceWorker] Calculating cache size...');
        event.waitUntil(
            caches.keys().then(async (cacheNames) => {
                let totalSize = 0;
                for (const name of cacheNames) {
                    const cache = await caches.open(name);
                    const keys = await cache.keys();
                    totalSize += keys.length;
                }
                event.ports[0].postMessage({ size: totalSize });
            })
        );
    }
});

console.log('[ServiceWorker] Script loaded');

