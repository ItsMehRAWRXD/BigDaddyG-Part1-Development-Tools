/**
 * Comprehensive Error Handler
 * Provides user-friendly error messages and logging
 */

class ErrorHandler {
    constructor() {
        this.errors = [];
        this.maxErrors = 100;
        this.listeners = [];
        this.notificationTimeout = 5000; // 5 seconds
        
        this.init();
    }

    init() {
        console.log('[ErrorHandler] Initializing error handling system...');
        
        // Setup global error handlers
        this.setupGlobalHandlers();
        
        // Create notification system
        this.createNotificationContainer();
    }

    setupGlobalHandlers() {
        // Catch unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError(event.reason, 'Unhandled Promise Rejection', 'system');
            event.preventDefault();
        });

        // Catch global errors
        window.addEventListener('error', (event) => {
            this.handleError(event.error, 'Global Error', 'system');
        });

        console.log('[ErrorHandler] Global error handlers registered');
    }

    createNotificationContainer() {
        if (document.getElementById('errorNotifications')) return;

        const container = document.createElement('div');
        container.id = 'errorNotifications';
        container.className = 'error-notifications';
        container.innerHTML = `
            <style>
                .error-notifications {
                    position: fixed;
                    top: 60px;
                    right: 20px;
                    z-index: 10001;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    max-width: 400px;
                }

                .error-notification {
                    background: #252526;
                    border-left: 4px solid;
                    border-radius: 4px;
                    padding: 16px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
                    animation: slideIn 0.3s ease-out;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .error-notification.error {
                    border-color: #f48771;
                }

                .error-notification.warning {
                    border-color: #dcdcaa;
                }

                .error-notification.info {
                    border-color: #4ec9b0;
                }

                .error-notification.success {
                    border-color: #89d185;
                }

                .error-notification-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .error-notification-title {
                    font-size: 14px;
                    font-weight: 600;
                    color: #d4d4d4;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .error-notification-icon {
                    font-size: 16px;
                }

                .error-notification-close {
                    background: none;
                    border: none;
                    color: #858585;
                    cursor: pointer;
                    font-size: 18px;
                    padding: 0;
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 3px;
                }

                .error-notification-close:hover {
                    background: #3c3c3c;
                    color: #d4d4d4;
                }

                .error-notification-message {
                    font-size: 13px;
                    color: #ccc;
                    line-height: 1.4;
                }

                .error-notification-details {
                    font-size: 11px;
                    color: #858585;
                    font-family: 'Consolas', monospace;
                    background: #1e1e1e;
                    padding: 8px;
                    border-radius: 3px;
                    max-height: 100px;
                    overflow: auto;
                    white-space: pre-wrap;
                    word-break: break-word;
                }

                .error-notification-actions {
                    display: flex;
                    gap: 8px;
                    margin-top: 4px;
                }

                .error-notification-btn {
                    padding: 6px 12px;
                    background: #3c3c3c;
                    border: none;
                    color: #d4d4d4;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .error-notification-btn:hover {
                    background: #4e4e4e;
                }

                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }

                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }

                .error-notification.closing {
                    animation: slideOut 0.3s ease-out;
                }
            </style>
        `;
        document.body.appendChild(container);
    }

    handleError(error, title = 'Error', module = 'unknown', options = {}) {
        const errorEntry = {
            id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date(),
            title,
            module,
            message: this.extractErrorMessage(error),
            stack: this.extractStackTrace(error),
            error: error,
            severity: options.severity || 'error'
        };

        // Add to error log
        this.errors.push(errorEntry);
        if (this.errors.length > this.maxErrors) {
            this.errors.shift();
        }

        // Log to logger if available
        if (window.logger) {
            window.logger.error(module, errorEntry.message, error);
        }

        // Show notification unless explicitly disabled
        if (options.showNotification !== false) {
            this.showNotification(errorEntry);
        }

        // Emit to listeners
        this.emit(errorEntry);

        return errorEntry;
    }

    extractErrorMessage(error) {
        if (typeof error === 'string') {
            return error;
        }

        if (error instanceof Error) {
            return error.message || 'An unknown error occurred';
        }

        if (error && typeof error === 'object') {
            return error.message || error.error || JSON.stringify(error);
        }

        return 'An unknown error occurred';
    }

    extractStackTrace(error) {
        if (error instanceof Error && error.stack) {
            return error.stack;
        }
        return null;
    }

    showNotification(errorEntry) {
        const container = document.getElementById('errorNotifications');
        if (!container) {
            console.error('[ErrorHandler] Notification container not found');
            return;
        }

        const notification = document.createElement('div');
        notification.id = errorEntry.id;
        notification.className = `error-notification ${errorEntry.severity}`;
        
        const icon = this.getIconForSeverity(errorEntry.severity);
        
        notification.innerHTML = `
            <div class="error-notification-header">
                <div class="error-notification-title">
                    <span class="error-notification-icon">${icon}</span>
                    <span>${errorEntry.title}</span>
                </div>
                <button class="error-notification-close" onclick="window.errorHandler.closeNotification('${errorEntry.id}')">×</button>
            </div>
            <div class="error-notification-message">${this.escapeHtml(errorEntry.message)}</div>
            ${errorEntry.stack ? `
                <div class="error-notification-details">${this.escapeHtml(errorEntry.stack)}</div>
            ` : ''}
            <div class="error-notification-actions">
                <button class="error-notification-btn" onclick="window.errorHandler.copyError('${errorEntry.id}')">Copy Details</button>
                ${errorEntry.stack ? `
                    <button class="error-notification-btn" onclick="window.errorHandler.reportError('${errorEntry.id}')">Report Issue</button>
                ` : ''}
            </div>
        `;

        container.appendChild(notification);

        // Auto-dismiss after timeout (except for errors)
        if (errorEntry.severity !== 'error') {
            setTimeout(() => {
                this.closeNotification(errorEntry.id);
            }, this.notificationTimeout);
        }
    }

    getIconForSeverity(severity) {
        const icons = {
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️',
            success: '✅'
        };
        return icons[severity] || icons.info;
    }

    closeNotification(id) {
        const notification = document.getElementById(id);
        if (notification) {
            notification.classList.add('closing');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }

    copyError(id) {
        const error = this.errors.find(e => e.id === id);
        if (!error) return;

        const text = `
Error: ${error.title}
Module: ${error.module}
Message: ${error.message}
Timestamp: ${error.timestamp.toISOString()}
${error.stack ? `\nStack Trace:\n${error.stack}` : ''}
        `.trim();

        navigator.clipboard.writeText(text).then(() => {
            this.showSuccess('Error details copied to clipboard');
        }).catch(err => {
            console.error('[ErrorHandler] Failed to copy:', err);
        });
    }

    reportError(id) {
        const error = this.errors.find(e => e.id === id);
        if (!error) return;

        // TODO: Implement error reporting to a service
        this.showInfo('Error reporting coming soon!');
        console.log('[ErrorHandler] Report error:', error);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Convenience methods
    showError(message, title = 'Error', module = 'app') {
        return this.handleError(new Error(message), title, module, { severity: 'error' });
    }

    showWarning(message, title = 'Warning', module = 'app') {
        return this.handleError(message, title, module, { severity: 'warning' });
    }

    showInfo(message, title = 'Info', module = 'app') {
        return this.handleError(message, title, module, { severity: 'info' });
    }

    showSuccess(message, title = 'Success', module = 'app') {
        return this.handleError(message, title, module, { severity: 'success' });
    }

    // Wrap async functions with error handling
    wrapAsync(fn, context = null, errorTitle = 'Async Error') {
        return async (...args) => {
            try {
                return await fn.apply(context, args);
            } catch (error) {
                this.handleError(error, errorTitle, context?.constructor?.name || 'unknown');
                throw error; // Re-throw for caller to handle if needed
            }
        };
    }

    // Wrap sync functions with error handling
    wrapSync(fn, context = null, errorTitle = 'Error') {
        return (...args) => {
            try {
                return fn.apply(context, args);
            } catch (error) {
                this.handleError(error, errorTitle, context?.constructor?.name || 'unknown');
                throw error;
            }
        };
    }

    // Try-catch wrapper with user-friendly messages
    async tryAsync(fn, userMessage = 'Operation failed', options = {}) {
        try {
            return await fn();
        } catch (error) {
            if (options.silent !== true) {
                this.showError(userMessage, options.title || 'Error', options.module || 'app');
            }
            
            if (window.logger) {
                window.logger.error(options.module || 'app', userMessage, error);
            }

            if (options.rethrow) {
                throw error;
            }

            return options.fallback !== undefined ? options.fallback : null;
        }
    }

    // Event system
    on(callback) {
        this.listeners.push(callback);
    }

    off(callback) {
        this.listeners = this.listeners.filter(cb => cb !== callback);
    }

    emit(errorEntry) {
        this.listeners.forEach(callback => {
            try {
                callback(errorEntry);
            } catch (error) {
                console.error('[ErrorHandler] Error in listener:', error);
            }
        });
    }

    // Get error history
    getErrors(filter = {}) {
        let filtered = this.errors;

        if (filter.severity) {
            filtered = filtered.filter(e => e.severity === filter.severity);
        }

        if (filter.module) {
            filtered = filtered.filter(e => e.module === filter.module);
        }

        if (filter.since) {
            filtered = filtered.filter(e => e.timestamp >= filter.since);
        }

        return filtered;
    }

    // Clear error history
    clearErrors() {
        this.errors = [];
        if (window.logger) {
            window.logger.info('ErrorHandler', 'Error history cleared');
        }
    }
}

// Create global instance
window.errorHandler = new ErrorHandler();

// Provide shortcuts on window.ide if available
if (window.ide) {
    window.ide.showError = (msg) => window.errorHandler.showError(msg);
    window.ide.showWarning = (msg) => window.errorHandler.showWarning(msg);
    window.ide.showInfo = (msg) => window.errorHandler.showInfo(msg);
    window.ide.showSuccess = (msg) => window.errorHandler.showSuccess(msg);
    window.ide.showNotification = (msg) => window.errorHandler.showInfo(msg);
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
}

console.log('[ErrorHandler] Comprehensive error handling system ready');

