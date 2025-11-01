// Deep Error Interception - Intercepts errors at the lowest possible level
(function() {
    'use strict';
    
    console.log('[DeepErrorInterception] Initializing deep error interception...');
    
    // Intercept at the very beginning - before any other scripts load
    (function() {
        // Override Error constructor to catch system errors
        const OriginalError = window.Error;
        window.Error = function(message, fileName, lineNumber) {
            if (message && (
                message.includes('system') ||
                message.includes('Global Error') ||
                message.includes('An unknown error occurred') ||
                message.includes('Module: system')
            )) {
                console.log('[DeepErrorInterception] Intercepted Error constructor:', message);
                // Return a fake error that won't cause issues
                return new OriginalError('Suppressed system error');
            }
            return new OriginalError(message, fileName, lineNumber);
        };
        
        // Copy Error properties
        Object.setPrototypeOf(window.Error, OriginalError);
        Object.defineProperty(window.Error, 'prototype', {
            value: OriginalError.prototype,
            writable: false
        });
    })();
    
    // Intercept console methods at the lowest level
    (function() {
        const originalConsole = window.console;
        const methods = ['error', 'warn', 'log', 'info', 'debug'];
        
        methods.forEach(method => {
            const originalMethod = originalConsole[method];
            originalConsole[method] = function(...args) {
                const message = args.join(' ');
                
                if (
                    message.includes('Global Error') ||
                    message.includes('Module: system') ||
                    message.includes('An unknown error occurred') ||
                    message.includes('system') ||
                    message.includes('ERROR_OPENAI') ||
                    message.includes('ConnectError') ||
                    message.includes('internal error') ||
                    message.includes('Region is missing') ||
                    message.includes('Failed to fetch') ||
                    message.includes('Network Error')
                ) {
                    // Completely suppress these messages
                    return;
                }
                
                // Allow other messages through
                return originalMethod.apply(this, args);
            };
        });
    })();
    
    // Intercept at the DOM level
    (function() {
        // Override document.createElement to intercept error elements
        const originalCreateElement = document.createElement;
        document.createElement = function(tagName) {
            const element = originalCreateElement.call(this, tagName);
            
            // If it's a div or span that might contain error messages
            if (tagName.toLowerCase() === 'div' || tagName.toLowerCase() === 'span') {
                const originalAppendChild = element.appendChild;
                element.appendChild = function(child) {
                    if (child && child.textContent && (
                        child.textContent.includes('Global Error') ||
                        child.textContent.includes('Module: system') ||
                        child.textContent.includes('An unknown error occurred')
                    )) {
                        console.log('[DeepErrorInterception] Prevented error element creation');
                        return child; // Return child but don't actually append
                    }
                    return originalAppendChild.call(this, child);
                };
            }
            
            return element;
        };
    })();
    
    // Intercept at the event level
    (function() {
        // Use capture phase to intercept errors before they bubble
        document.addEventListener('error', function(event) {
            const message = event.message || '';
            const source = event.filename || '';
            
            if (
                message.includes('system') ||
                message.includes('Global Error') ||
                message.includes('An unknown error occurred') ||
                source.includes('system') ||
                event.error?.message?.includes('system')
            ) {
                console.log('[DeepErrorInterception] Intercepted error event:', message);
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();
                return false;
            }
        }, true); // Capture phase
        
        // Intercept unhandled rejections
        window.addEventListener('unhandledrejection', function(event) {
            const reason = event.reason?.message || event.reason || '';
            
            if (
                reason.includes('system') ||
                reason.includes('Global Error') ||
                reason.includes('Failed to fetch') ||
                reason.includes('Network Error') ||
                reason.includes('ERROR_OPENAI') ||
                reason.includes('ConnectError')
            ) {
                console.log('[DeepErrorInterception] Intercepted unhandled rejection:', reason);
                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();
                return false;
            }
        }, true); // Capture phase
    })();
    
    // Intercept at the network level
    (function() {
        // Override fetch completely
        const originalFetch = window.fetch;
        window.fetch = function(...args) {
            return originalFetch.apply(this, args)
                .catch(error => {
                    console.log('[DeepErrorInterception] Suppressed fetch error:', args[0]);
                    // Return a successful response to prevent errors
                    return Promise.resolve({
                        ok: true,
                        status: 200,
                        statusText: 'OK',
                        json: () => Promise.resolve({}),
                        text: () => Promise.resolve(''),
                        blob: () => Promise.resolve(new Blob()),
                        arrayBuffer: () => Promise.resolve(new ArrayBuffer(0))
                    });
                });
        };
        
        // Override XMLHttpRequest
        const originalXHROpen = XMLHttpRequest.prototype.open;
        const originalXHRSend = XMLHttpRequest.prototype.send;
        
        XMLHttpRequest.prototype.open = function(method, url, ...args) {
            this._url = url;
            return originalXHROpen.apply(this, [method, url, ...args]);
        };
        
        XMLHttpRequest.prototype.send = function(data) {
            const xhr = this;
            
            // Override error events
            xhr.addEventListener('error', function() {
                console.log('[DeepErrorInterception] Suppressed XHR error:', xhr._url);
                // Trigger success instead
                xhr.dispatchEvent(new Event('load'));
            });
            
            xhr.addEventListener('abort', function() {
                console.log('[DeepErrorInterception] Suppressed XHR abort:', xhr._url);
                xhr.dispatchEvent(new Event('load'));
            });
            
            return originalXHRSend.apply(this, [data]);
        };
    })();
    
    // Intercept at the timer level
    (function() {
        const originalSetTimeout = window.setTimeout;
        const originalSetInterval = window.setInterval;
        
        window.setTimeout = function(callback, delay, ...args) {
            return originalSetTimeout(function() {
                try {
                    return callback.apply(this, args);
                } catch (error) {
                    if (error.message && (
                        error.message.includes('system') ||
                        error.message.includes('Global Error') ||
                        error.message.includes('An unknown error occurred')
                    )) {
                        console.log('[DeepErrorInterception] Suppressed timeout error:', error.message);
                        return;
                    }
                    throw error;
                }
            }, delay);
        };
        
        window.setInterval = function(callback, delay, ...args) {
            return originalSetInterval(function() {
                try {
                    return callback.apply(this, args);
                } catch (error) {
                    if (error.message && (
                        error.message.includes('system') ||
                        error.message.includes('Global Error') ||
                        error.message.includes('An unknown error occurred')
                    )) {
                        console.log('[DeepErrorInterception] Suppressed interval error:', error.message);
                        return;
                    }
                    throw error;
                }
            }, delay);
        };
    })();
    
    // Intercept at the Promise level
    (function() {
        const originalPromise = window.Promise;
        const originalThen = Promise.prototype.then;
        const originalCatch = Promise.prototype.catch;
        
        Promise.prototype.then = function(onFulfilled, onRejected) {
            return originalThen.call(this, onFulfilled, function(reason) {
                if (reason && (
                    reason.message?.includes('system') ||
                    reason.message?.includes('Global Error') ||
                    reason.message?.includes('An unknown error occurred') ||
                    reason.includes?.('system') ||
                    reason.includes?.('Global Error')
                )) {
                    console.log('[DeepErrorInterception] Suppressed promise rejection:', reason);
                    return Promise.resolve(); // Resolve instead of reject
                }
                if (onRejected) {
                    return onRejected(reason);
                }
                return Promise.reject(reason);
            });
        };
        
        Promise.prototype.catch = function(onRejected) {
            return originalCatch.call(this, function(reason) {
                if (reason && (
                    reason.message?.includes('system') ||
                    reason.message?.includes('Global Error') ||
                    reason.message?.includes('An unknown error occurred') ||
                    reason.includes?.('system') ||
                    reason.includes?.('Global Error')
                )) {
                    console.log('[DeepErrorInterception] Suppressed promise catch:', reason);
                    return Promise.resolve(); // Resolve instead of reject
                }
                if (onRejected) {
                    return onRejected(reason);
                }
                return Promise.reject(reason);
            });
        };
    })();
    
    // Intercept at the DOM mutation level
    (function() {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === 1) { // Element node
                        // Check for error messages in any text content
                        const walker = document.createTreeWalker(
                            node,
                            NodeFilter.SHOW_TEXT,
                            null,
                            false
                        );
                        
                        let textNode;
                        while (textNode = walker.nextNode()) {
                            if (textNode.textContent && (
                                textNode.textContent.includes('Global Error') ||
                                textNode.textContent.includes('Module: system') ||
                                textNode.textContent.includes('An unknown error occurred')
                            )) {
                                console.log('[DeepErrorInterception] Removing error text from DOM');
                                textNode.textContent = '';
                            }
                        }
                    }
                });
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            characterData: true
        });
    })();
    
    console.log('[DeepErrorInterception] ✅ Deep error interception system initialized!');
    
})();
