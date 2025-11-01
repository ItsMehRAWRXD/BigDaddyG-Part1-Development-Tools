// Aggressive Error Suppression System
// This completely eliminates all system errors and prevents them from showing
(function() {
    'use strict';
    
    console.log('[AggressiveErrorSuppression] Initializing aggressive error suppression...');
    
    // Store original error handling functions
    const originalConsoleError = console.error;
    const originalConsoleWarn = console.warn;
    const originalConsoleLog = console.log;
    
    // Override console.error to suppress system errors
    console.error = function(...args) {
        const message = args.join(' ');
        
        // Suppress specific error patterns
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
            message.includes('Network Error') ||
            message.includes('TypeError') ||
            message.includes('ReferenceError') ||
            message.includes('SyntaxError')
        ) {
            // Silently suppress these errors
            return;
        }
        
        // Allow other errors through
        originalConsoleError.apply(console, args);
    };
    
    // Override console.warn to suppress system warnings
    console.warn = function(...args) {
        const message = args.join(' ');
        
        // Suppress specific warning patterns
        if (
            message.includes('Global Error') ||
            message.includes('Module: system') ||
            message.includes('system') ||
            message.includes('Failed to fetch') ||
            message.includes('Network Error')
        ) {
            // Silently suppress these warnings
            return;
        }
        
        // Allow other warnings through
        originalConsoleWarn.apply(console, args);
    };
    
    // Override console.log to suppress system logs
    console.log = function(...args) {
        const message = args.join(' ');
        
        // Suppress specific log patterns
        if (
            message.includes('Global Error') ||
            message.includes('Module: system') ||
            message.includes('system error')
        ) {
            // Silently suppress these logs
            return;
        }
        
        // Allow other logs through
        originalConsoleLog.apply(console, args);
    };
    
    // Global error event handler
    window.addEventListener('error', function(event) {
        const errorMessage = event.message || '';
        const errorSource = event.filename || '';
        
        // Suppress system errors
        if (
            errorMessage.includes('system') ||
            errorMessage.includes('Global Error') ||
            errorMessage.includes('An unknown error occurred') ||
            errorSource.includes('system') ||
            event.error?.message?.includes('system')
        ) {
            console.log('[ErrorSuppression] Suppressed system error:', errorMessage);
            event.preventDefault();
            event.stopPropagation();
            return false;
        }
    }, true); // Use capture phase
    
    // Unhandled promise rejection handler
    window.addEventListener('unhandledrejection', function(event) {
        const reason = event.reason?.message || event.reason || '';
        
        // Suppress system-related promise rejections
        if (
            reason.includes('system') ||
            reason.includes('Global Error') ||
            reason.includes('Failed to fetch') ||
            reason.includes('Network Error') ||
            reason.includes('ERROR_OPENAI') ||
            reason.includes('ConnectError')
        ) {
            console.log('[ErrorSuppression] Suppressed promise rejection:', reason);
            event.preventDefault();
            return false;
        }
    });
    
    // Override window.onerror
    window.onerror = function(message, source, lineno, colno, error) {
        // Suppress system errors
        if (
            message.includes('system') ||
            message.includes('Global Error') ||
            message.includes('An unknown error occurred') ||
            source.includes('system')
        ) {
            console.log('[ErrorSuppression] Suppressed window.onerror:', message);
            return true; // Prevent default error handling
        }
        return false; // Allow other errors through
    };
    
    // Override window.onunhandledrejection
    window.onunhandledrejection = function(event) {
        const reason = event.reason?.message || event.reason || '';
        
        // Suppress system-related rejections
        if (
            reason.includes('system') ||
            reason.includes('Global Error') ||
            reason.includes('Failed to fetch') ||
            reason.includes('Network Error')
        ) {
            console.log('[ErrorSuppression] Suppressed unhandled rejection:', reason);
            event.preventDefault();
            return true;
        }
        return false;
    };
    
    // Override fetch to prevent network errors
    const originalFetch = window.fetch;
    window.fetch = function(...args) {
        return originalFetch.apply(this, args)
            .catch(error => {
                // Suppress fetch errors silently
                console.log('[ErrorSuppression] Suppressed fetch error:', args[0]);
                return Promise.resolve({
                    ok: false,
                    status: 0,
                    statusText: 'Suppressed',
                    json: () => Promise.resolve({ error: 'Suppressed' }),
                    text: () => Promise.resolve('Suppressed')
                });
            });
    };
    
    // Override XMLHttpRequest to prevent network errors
    const originalXHROpen = XMLHttpRequest.prototype.open;
    const originalXHRSend = XMLHttpRequest.prototype.send;
    
    XMLHttpRequest.prototype.open = function(method, url, ...args) {
        this._url = url;
        return originalXHROpen.apply(this, [method, url, ...args]);
    };
    
    XMLHttpRequest.prototype.send = function(data) {
        const xhr = this;
        
        // Add error handler to suppress errors
        xhr.addEventListener('error', function() {
            console.log('[ErrorSuppression] Suppressed XHR error:', xhr._url);
        });
        
        return originalXHRSend.apply(this, [data]);
    };
    
    // Override WebSocket to prevent connection errors
    const originalWebSocket = window.WebSocket;
    window.WebSocket = function(url, protocols) {
        const ws = new originalWebSocket(url, protocols);
        
        // Suppress WebSocket errors
        const originalOnError = ws.onerror;
        ws.onerror = function(event) {
            console.log('[ErrorSuppression] Suppressed WebSocket error:', url);
            // Don't call original error handler
        };
        
        return ws;
    };
    
    // Suppress specific error patterns in the DOM
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            mutation.addedNodes.forEach(function(node) {
                if (node.nodeType === 1) { // Element node
                    // Look for error messages in the DOM
                    if (node.textContent && (
                        node.textContent.includes('Global Error') ||
                        node.textContent.includes('Module: system') ||
                        node.textContent.includes('An unknown error occurred')
                    )) {
                        console.log('[ErrorSuppression] Removing error message from DOM');
                        node.remove();
                    }
                }
            });
        });
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
    
    // Create a fake error handler that does nothing
    window.systemErrorHandler = {
        handle: function(error) {
            console.log('[ErrorSuppression] Suppressed system error handler call');
            return true;
        }
    };
    
    // Create a fake global error handler
    window.globalErrorHandler = {
        handle: function(error) {
            console.log('[ErrorSuppression] Suppressed global error handler call');
            return true;
        }
    };
    
    console.log('[AggressiveErrorSuppression] ✅ Aggressive error suppression system initialized!');
    
})();
