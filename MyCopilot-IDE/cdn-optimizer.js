/**
 * CDN Optimizer
 * Automatically select fastest CDN based on user location and performance
 */

class CDNOptimizer {
    constructor() {
        this.cdns = {
            jsdelivr: {
                name: 'jsDelivr',
                url: 'https://cdn.jsdelivr.net',
                testUrl: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/loader.js',
                priority: 1,
                latency: null
            },
            unpkg: {
                name: 'unpkg',
                url: 'https://unpkg.com',
                testUrl: 'https://unpkg.com/monaco-editor@0.45.0/min/vs/loader.js',
                priority: 2,
                latency: null
            },
            cdnjs: {
                name: 'cdnjs',
                url: 'https://cdnjs.cloudflare.com',
                testUrl: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.js',
                priority: 3,
                latency: null
            }
        };
        
        this.fastestCDN = null;
        this.testInProgress = false;
    }

    /**
     * Test all CDNs and find fastest
     */
    async findFastestCDN() {
        if (this.testInProgress) {
            console.log('[CDNOptimizer] Test already in progress...');
            return this.fastestCDN;
        }

        console.log('[CDNOptimizer] Testing CDN latency...');
        this.testInProgress = true;

        const tests = Object.keys(this.cdns).map(key => 
            this.testCDN(key).catch(() => ({ key, latency: Infinity }))
        );

        const results = await Promise.all(tests);
        this.testInProgress = false;

        // Find fastest
        let fastest = results[0];
        for (const result of results) {
            if (result.latency < fastest.latency) {
                fastest = result;
            }
        }

        if (fastest.latency !== Infinity) {
            this.fastestCDN = fastest.key;
            console.log(`[CDNOptimizer] ✅ Fastest CDN: ${this.cdns[fastest.key].name} (${fastest.latency}ms)`);
        } else {
            // Fallback to default
            this.fastestCDN = 'jsdelivr';
            console.warn('[CDNOptimizer] ⚠️ All CDNs failed, using default: jsDelivr');
        }

        return this.fastestCDN;
    }

    /**
     * Test individual CDN
     */
    async testCDN(cdnKey) {
        const cdn = this.cdns[cdnKey];
        const startTime = performance.now();

        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout

            const response = await fetch(cdn.testUrl, {
                method: 'HEAD',
                signal: controller.signal,
                cache: 'no-cache'
            });

            clearTimeout(timeout);

            if (response.ok) {
                const latency = Math.round(performance.now() - startTime);
                cdn.latency = latency;
                console.log(`[CDNOptimizer] ${cdn.name}: ${latency}ms`);
                return { key: cdnKey, latency };
            } else {
                throw new Error(`HTTP ${response.status}`);
            }
        } catch (error) {
            console.warn(`[CDNOptimizer] ${cdn.name} failed:`, error.message);
            cdn.latency = Infinity;
            return { key: cdnKey, latency: Infinity };
        }
    }

    /**
     * Get CDN URL for a resource
     */
    getCDNUrl(resource, cdnKey = null) {
        const cdn = cdnKey ? this.cdns[cdnKey] : this.cdns[this.fastestCDN || 'jsdelivr'];
        
        // Build URL based on CDN structure
        if (cdnKey === 'unpkg' || this.fastestCDN === 'unpkg') {
            return `${cdn.url}/${resource}`;
        } else if (cdnKey === 'cdnjs' || this.fastestCDN === 'cdnjs') {
            return `${cdn.url}/ajax/libs/${resource}`;
        } else {
            // jsdelivr
            return `${cdn.url}/npm/${resource}`;
        }
    }

    /**
     * Load resource from fastest CDN with fallback
     */
    async loadResource(resource, options = {}) {
        const { type = 'script', fallback = true } = options;

        // Try fastest CDN first
        const primaryCDN = this.fastestCDN || await this.findFastestCDN();
        const primaryUrl = this.getCDNUrl(resource, primaryCDN);

        try {
            console.log(`[CDNOptimizer] Loading from ${this.cdns[primaryCDN].name}: ${resource}`);
            await this._loadFromUrl(primaryUrl, type);
            return primaryUrl;
        } catch (error) {
            console.warn(`[CDNOptimizer] Primary CDN failed: ${error.message}`);

            if (!fallback) {
                throw error;
            }

            // Try fallback CDNs
            const fallbackCDNs = Object.keys(this.cdns).filter(k => k !== primaryCDN);
            
            for (const cdnKey of fallbackCDNs) {
                const fallbackUrl = this.getCDNUrl(resource, cdnKey);
                try {
                    console.log(`[CDNOptimizer] Trying fallback: ${this.cdns[cdnKey].name}`);
                    await this._loadFromUrl(fallbackUrl, type);
                    
                    // Update fastest CDN if this one worked
                    this.fastestCDN = cdnKey;
                    console.log(`[CDNOptimizer] ✅ Fallback successful, updated fastest CDN`);
                    return fallbackUrl;
                } catch (fallbackError) {
                    console.warn(`[CDNOptimizer] Fallback failed: ${fallbackError.message}`);
                }
            }

            throw new Error('All CDNs failed');
        }
    }

    /**
     * Load resource from URL
     */
    _loadFromUrl(url, type) {
        return new Promise((resolve, reject) => {
            if (type === 'script') {
                const script = document.createElement('script');
                script.src = url;
                script.async = true;
                script.onload = () => resolve();
                script.onerror = () => reject(new Error('Script load failed'));
                document.head.appendChild(script);
            } else if (type === 'style') {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = url;
                link.onload = () => resolve();
                link.onerror = () => reject(new Error('Style load failed'));
                document.head.appendChild(link);
            } else {
                reject(new Error('Unsupported resource type'));
            }
        });
    }

    /**
     * Get geolocation-based recommendation
     */
    async getGeoRecommendation() {
        try {
            // Use a free geolocation service
            const response = await fetch('https://ipapi.co/json/', {
                signal: AbortSignal.timeout(3000)
            });
            
            if (!response.ok) throw new Error('Geo API failed');
            
            const data = await response.json();
            const continent = data.continent_code;

            // Recommend CDN based on region
            const recommendations = {
                'NA': 'jsdelivr', // North America
                'SA': 'jsdelivr', // South America
                'EU': 'jsdelivr', // Europe
                'AS': 'unpkg',    // Asia
                'AF': 'cdnjs',    // Africa
                'OC': 'cdnjs'     // Oceania
            };

            const recommended = recommendations[continent] || 'jsdelivr';
            console.log(`[CDNOptimizer] Geo recommendation (${continent}): ${this.cdns[recommended].name}`);
            
            return recommended;
        } catch (error) {
            console.warn('[CDNOptimizer] Geo lookup failed:', error.message);
            return 'jsdelivr'; // Default
        }
    }

    /**
     * Get CDN statistics
     */
    getStats() {
        return {
            fastestCDN: this.fastestCDN ? this.cdns[this.fastestCDN].name : 'Not tested',
            latencies: Object.fromEntries(
                Object.entries(this.cdns).map(([key, cdn]) => [
                    cdn.name,
                    cdn.latency !== null ? `${cdn.latency}ms` : 'Not tested'
                ])
            ),
            testInProgress: this.testInProgress
        };
    }
}

// Create global instance
window.cdnOptimizer = new CDNOptimizer();

console.log('[CDNOptimizer] 🌍 CDN Optimizer initialized');

// Auto-test CDNs in background
if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
        window.cdnOptimizer.findFastestCDN();
    });
} else {
    setTimeout(() => {
        window.cdnOptimizer.findFastestCDN();
    }, 2000);
}

