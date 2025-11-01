/**
 * Web Worker for Monaco Editor Loading
 * Loads Monaco in parallel while UI initializes
 */

self.onmessage = async function(e) {
    const { action, data } = e.data;

    switch (action) {
        case 'preload':
            try {
                console.log('[Worker] Preloading Monaco...');
                
                // Import scripts needed for Monaco
                const baseUrl = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs';
                const loaderUrl = `${baseUrl}/loader.js`;

                // Fetch Monaco loader
                const response = await fetch(loaderUrl);
                const content = await response.text();

                // Send back the content
                self.postMessage({
                    type: 'preload-complete',
                    content: content,
                    url: loaderUrl,
                    baseUrl: baseUrl
                });

                console.log('[Worker] Monaco preload complete!');
            } catch (error) {
                self.postMessage({
                    type: 'preload-error',
                    error: error.message
                });
            }
            break;

        case 'cache-check':
            // Check if cache is available
            self.postMessage({
                type: 'cache-available',
                available: typeof indexedDB !== 'undefined'
            });
            break;
    }
};

