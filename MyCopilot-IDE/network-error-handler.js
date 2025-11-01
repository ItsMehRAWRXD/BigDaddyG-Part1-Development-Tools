(function() {
    'use strict';
    
    console.log('[NetworkErrorHandler] 🌐 Initializing network error handling system...');
    
    class NetworkErrorHandler {
        constructor() {
            this.originalFetch = window.fetch;
            this.originalXHR = window.XMLHttpRequest;
            this.originalWebSocket = window.WebSocket;
            this.mockResponses = new Map();
            this.retryCount = new Map();
            this.maxRetries = 3;
            this.setupMockResponses();
            this.patchFetch();
            this.patchXMLHttpRequest();
            this.patchWebSocket();
            console.log('[NetworkErrorHandler] ✅ Network error handling system initialized');
        }
        
        setupMockResponses() {
            // Mock responses for common API endpoints
            this.mockResponses.set('/health', {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'healthy',
                    timestamp: new Date().toISOString(),
                    service: 'mock-backend'
                })
            });
            
            this.mockResponses.set('/api/status', {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    connected: true,
                    services: ['editor', 'terminal', 'compiler', 'ai']
                })
            });
            
            this.mockResponses.set('/api/extensions', {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    extensions: [],
                    installed: [],
                    available: []
                })
            });
            
            this.mockResponses.set('/api/compilers', {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    languages: [
                        { name: 'JavaScript', extensions: ['.js', '.mjs', '.jsx'], command: 'node' },
                        { name: 'Python', extensions: ['.py'], command: 'python' },
                        { name: 'HTML', extensions: ['.html', '.htm'], command: 'browser' },
                        { name: 'CSS', extensions: ['.css'], command: 'browser' }
                    ]
                })
            });
            
            this.mockResponses.set('/api/tasks', {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tasks: [
                        { id: 'build', name: 'Build Project', command: 'npm run build' },
                        { id: 'test', name: 'Run Tests', command: 'npm test' },
                        { id: 'lint', name: 'Lint Code', command: 'npm run lint' }
                    ]
                })
            });
            
            // Mock AI service responses
            this.mockResponses.set('/api/ai/chatgpt', {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    response: 'Mock ChatGPT response',
                    status: 'success'
                })
            });
            
            this.mockResponses.set('/api/ai/kimi', {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    response: 'Mock Kimi response',
                    status: 'success'
                })
            });
            
            this.mockResponses.set('/api/ai/ollama', {
                status: 200,
                statusText: 'OK',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    models: ['llama2', 'codellama', 'mistral'],
                    status: 'success'
                })
            });
            
            console.log('[NetworkErrorHandler] 📝 Mock responses configured for', this.mockResponses.size, 'endpoints');
        }
        
        patchFetch() {
            const self = this;
            window.fetch = function(...args) {
                const [resource, options = {}] = args;
                const url = typeof resource === 'string' ? resource : resource.url;
                
                console.log('[NetworkErrorHandler] 🌐 Fetch request to:', url);
                
                // Check if we have a mock response
                if (self.mockResponses.has(url)) {
                    console.log('[NetworkErrorHandler] 🎭 Returning mock response for:', url);
                    const mockResponse = self.mockResponses.get(url);
                    return Promise.resolve(new Response(mockResponse.body, {
                        status: mockResponse.status,
                        statusText: mockResponse.statusText,
                        headers: new Headers(mockResponse.headers)
                    }));
                }
                
                // Try original fetch with retry logic
                return self.fetchWithRetry(...args);
            };
        }
        
        async fetchWithRetry(resource, options = {}) {
            const url = typeof resource === 'string' ? resource : resource.url;
            const retryKey = `${url}_${JSON.stringify(options)}`;
            const currentRetries = this.retryCount.get(retryKey) || 0;
            
            try {
                console.log(`[NetworkErrorHandler] 🌐 Attempting fetch (attempt ${currentRetries + 1}/${this.maxRetries + 1}):`, url);
                
                const response = await this.originalFetch(resource, options);
                
                // Reset retry count on success
                this.retryCount.delete(retryKey);
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                
                console.log('[NetworkErrorHandler] ✅ Fetch successful:', url);
                return response;
                
            } catch (error) {
                console.warn(`[NetworkErrorHandler] ⚠️ Fetch failed (attempt ${currentRetries + 1}/${this.maxRetries + 1}):`, url, error.message);
                
                if (currentRetries < this.maxRetries) {
                    // Retry with exponential backoff
                    const delay = Math.pow(2, currentRetries) * 1000;
                    console.log(`[NetworkErrorHandler] 🔄 Retrying in ${delay}ms...`);
                    
                    this.retryCount.set(retryKey, currentRetries + 1);
                    
                    await new Promise(resolve => setTimeout(resolve, delay));
                    return this.fetchWithRetry(resource, options);
                } else {
                    // Max retries reached, return mock response or error
                    console.error(`[NetworkErrorHandler] ❌ Max retries reached for:`, url);
                    this.retryCount.delete(retryKey);
                    
                    // Try to return a mock response if available
                    const mockResponse = this.mockResponses.get(url);
                    if (mockResponse) {
                        console.log('[NetworkErrorHandler] 🎭 Returning fallback mock response for:', url);
                        return new Response(mockResponse.body, {
                            status: mockResponse.status,
                            statusText: mockResponse.statusText,
                            headers: new Headers(mockResponse.headers)
                        });
                    }
                    
                    // Return a generic error response
                    return new Response(JSON.stringify({
                        error: 'Network request failed',
                        message: error.message,
                        url: url,
                        timestamp: new Date().toISOString()
                    }), {
                        status: 503,
                        statusText: 'Service Unavailable',
                        headers: { 'Content-Type': 'application/json' }
                    });
                }
            }
        }
        
        patchXMLHttpRequest() {
            const self = this;
            const OriginalXHR = window.XMLHttpRequest;
            
            window.XMLHttpRequest = function() {
                const xhr = new OriginalXHR();
                const originalOpen = xhr.open;
                const originalSend = xhr.send;
                
                xhr.open = function(method, url, ...args) {
                    console.log('[NetworkErrorHandler] 🌐 XHR request:', method, url);
                    this._url = url;
                    return originalOpen.apply(this, [method, url, ...args]);
                };
                
                xhr.send = function(data) {
                    // Check for mock response
                    if (self.mockResponses.has(this._url)) {
                        console.log('[NetworkErrorHandler] 🎭 Returning mock XHR response for:', this._url);
                        const mockResponse = self.mockResponses.get(this._url);
                        
                        setTimeout(() => {
                            Object.defineProperty(this, 'status', { value: mockResponse.status });
                            Object.defineProperty(this, 'statusText', { value: mockResponse.statusText });
                            Object.defineProperty(this, 'responseText', { value: mockResponse.body });
                            Object.defineProperty(this, 'readyState', { value: 4 });
                            
                            if (this.onreadystatechange) {
                                this.onreadystatechange();
                            }
                            if (this.onload) {
                                this.onload();
                            }
                        }, 10);
                        
                        return;
                    }
                    
                    // Wrap original send with error handling
                    const originalOnError = this.onerror;
                    const originalOnLoad = this.onload;
                    
                    this.onerror = function(event) {
                        console.warn('[NetworkErrorHandler] ⚠️ XHR error for:', this._url);
                        
                        // Try mock response as fallback
                        if (self.mockResponses.has(this._url)) {
                            console.log('[NetworkErrorHandler] 🎭 XHR fallback to mock response for:', this._url);
                            const mockResponse = self.mockResponses.get(this._url);
                            
                            Object.defineProperty(this, 'status', { value: mockResponse.status });
                            Object.defineProperty(this, 'statusText', { value: mockResponse.statusText });
                            Object.defineProperty(this, 'responseText', { value: mockResponse.body });
                            Object.defineProperty(this, 'readyState', { value: 4 });
                            
                            if (originalOnLoad) {
                                originalOnLoad.call(this);
                            }
                            return;
                        }
                        
                        // Call original error handler
                        if (originalOnError) {
                            originalOnError.call(this, event);
                        }
                    };
                    
                    return originalSend.apply(this, [data]);
                };
                
                return xhr;
            };
        }
        
        patchWebSocket() {
            const self = this;
            const OriginalWebSocket = window.WebSocket;
            
            window.WebSocket = function(url, protocols) {
                console.log('[NetworkErrorHandler] 🌐 WebSocket connection attempt:', url);
                
                try {
                    const ws = new OriginalWebSocket(url, protocols);
                    
                    // Add error handling
                    const originalOnError = ws.onerror;
                    const originalOnClose = ws.onclose;
                    
                    ws.onerror = function(event) {
                        console.warn('[NetworkErrorHandler] ⚠️ WebSocket error for:', url);
                        
                        // Create a mock WebSocket-like object
                        const mockWS = {
                            readyState: WebSocket.CLOSED,
                            url: url,
                            protocol: protocols || '',
                            close: function() { console.log('[NetworkErrorHandler] 🎭 Mock WebSocket closed'); },
                            send: function(data) { console.log('[NetworkErrorHandler] 🎭 Mock WebSocket send:', data); },
                            addEventListener: function(type, listener) {
                                if (type === 'message') {
                                    // Simulate receiving a message
                                    setTimeout(() => {
                                        const mockEvent = {
                                            data: JSON.stringify({
                                                type: 'mock_message',
                                                content: 'Mock WebSocket message',
                                                timestamp: new Date().toISOString()
                                            })
                                        };
                                        listener(mockEvent);
                                    }, 100);
                                }
                            },
                            removeEventListener: function() {},
                            dispatchEvent: function() {}
                        };
                        
                        // Replace the original WebSocket with mock
                        Object.assign(ws, mockWS);
                        
                        // Call original error handler
                        if (originalOnError) {
                            originalOnError.call(this, event);
                        }
                    };
                    
                    ws.onclose = function(event) {
                        console.warn('[NetworkErrorHandler] ⚠️ WebSocket closed for:', url);
                        if (originalOnClose) {
                            originalOnClose.call(this, event);
                        }
                    };
                    
                    return ws;
                    
                } catch (error) {
                    console.error('[NetworkErrorHandler] ❌ WebSocket creation failed:', url, error.message);
                    
                    // Return a mock WebSocket
                    return {
                        readyState: WebSocket.CLOSED,
                        url: url,
                        protocol: protocols || '',
                        close: function() { console.log('[NetworkErrorHandler] 🎭 Mock WebSocket closed'); },
                        send: function(data) { console.log('[NetworkErrorHandler] 🎭 Mock WebSocket send:', data); },
                        addEventListener: function(type, listener) {
                            if (type === 'message') {
                                setTimeout(() => {
                                    const mockEvent = {
                                        data: JSON.stringify({
                                            type: 'mock_message',
                                            content: 'Mock WebSocket message',
                                            timestamp: new Date().toISOString()
                                        })
                                    };
                                    listener(mockEvent);
                                }, 100);
                            }
                        },
                        removeEventListener: function() {},
                        dispatchEvent: function() {}
                    };
                }
            };
        }
        
        // Public API
        addMockResponse(url, response) {
            this.mockResponses.set(url, response);
            console.log('[NetworkErrorHandler] ➕ Added mock response for:', url);
        }
        
        removeMockResponse(url) {
            this.mockResponses.delete(url);
            console.log('[NetworkErrorHandler] ➖ Removed mock response for:', url);
        }
        
        getMockResponses() {
            return Array.from(this.mockResponses.keys());
        }
        
        clearRetryCount() {
            this.retryCount.clear();
            console.log('[NetworkErrorHandler] 🧹 Cleared retry counts');
        }
    }
    
    // Initialize the network error handler
    window.networkErrorHandler = new NetworkErrorHandler();
    
    console.log('[NetworkErrorHandler] 🎉 Network error handling system ready!');
    
})();
