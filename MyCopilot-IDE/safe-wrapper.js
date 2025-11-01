/**
 * Safe Function Wrapper
 * Wraps functions with comprehensive error handling
 */

class SafeWrapper {
    static async safeAsync(fn, context, fallback = null, errorContext = 'Unknown') {
        try {
            return await fn.call(context);
        } catch (error) {
            console.error(`[SafeWrapper] Error in ${errorContext}:`, error);
            
            if (window.errorHandler) {
                window.errorHandler.handleError(error, errorContext, 'safe-wrapper');
            }
            
            if (typeof fallback === 'function') {
                try {
                    return await fallback.call(context, error);
                } catch (fallbackError) {
                    console.error(`[SafeWrapper] Fallback also failed in ${errorContext}:`, fallbackError);
                }
            }
            
            return fallback;
        }
    }

    static safe(fn, context, fallback = null, errorContext = 'Unknown') {
        try {
            return fn.call(context);
        } catch (error) {
            console.error(`[SafeWrapper] Error in ${errorContext}:`, error);
            
            if (window.errorHandler) {
                window.errorHandler.handleError(error, errorContext, 'safe-wrapper');
            }
            
            if (typeof fallback === 'function') {
                try {
                    return fallback.call(context, error);
                } catch (fallbackError) {
                    console.error(`[SafeWrapper] Fallback also failed in ${errorContext}:`, fallbackError);
                }
            }
            
            return fallback;
        }
    }

    static wrapMethod(obj, methodName, errorContext) {
        const original = obj[methodName];
        
        if (!original) {
            console.warn(`[SafeWrapper] Method ${methodName} not found on object`);
            return;
        }

        if (original.constructor.name === 'AsyncFunction') {
            obj[methodName] = async function(...args) {
                return await SafeWrapper.safeAsync(
                    () => original.apply(this, args),
                    this,
                    null,
                    `${errorContext}.${methodName}`
                );
            };
        } else {
            obj[methodName] = function(...args) {
                return SafeWrapper.safe(
                    () => original.apply(this, args),
                    this,
                    null,
                    `${errorContext}.${methodName}`
                );
            };
        }
    }

    static wrapClass(cls, errorContext) {
        const methods = Object.getOwnPropertyNames(cls.prototype).filter(
            name => name !== 'constructor' && typeof cls.prototype[name] === 'function'
        );

        methods.forEach(method => {
            SafeWrapper.wrapMethod(cls.prototype, method, errorContext);
        });
    }

    static createSafeEventListener(handler, context = 'Event Listener') {
        return function(event) {
            SafeWrapper.safe(
                () => handler.call(this, event),
                this,
                () => { console.log(`[SafeWrapper] Event handler recovered from error in ${context}`); },
                context
            );
        };
    }

    static createSafeAsyncEventListener(handler, context = 'Async Event Listener') {
        return async function(event) {
            await SafeWrapper.safeAsync(
                () => handler.call(this, event),
                this,
                () => { console.log(`[SafeWrapper] Async event handler recovered from error in ${context}`); },
                context
            );
        };
    }
}

// Global helper functions
window.safe = (fn, fallback, context) => SafeWrapper.safe(fn, window, fallback, context);
window.safeAsync = (fn, fallback, context) => SafeWrapper.safeAsync(fn, window, fallback, context);

console.log('[SafeWrapper] ✅ Safe wrapper utility ready');

