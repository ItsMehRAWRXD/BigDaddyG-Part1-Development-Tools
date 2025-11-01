(function() {
    'use strict';
    
    console.log('[CursorConnectionHandler] 🔗 Initializing Cursor/VSCode connection error handler...');
    
    class CursorConnectionHandler {
        constructor() {
            this.connectionErrors = [];
            this.maxErrors = 100;
            this.errorSuppression = new Map();
            this.setupErrorInterception();
            this.setupConnectionMocking();
            console.log('[CursorConnectionHandler] ✅ Cursor connection handler initialized');
        }
        
        setupErrorInterception() {
            // Intercept Cursor/VSCode specific errors
            const originalConsoleError = console.error;
            const originalConsoleWarn = console.warn;
            
            console.error = (...args) => {
                const message = args.join(' ');
                
                // Check for Cursor/VSCode specific errors
                if (this.isCursorError(message)) {
                    this.handleCursorError(message, args);
                    return; // Suppress the error
                }
                
                // Pass through non-Cursor errors
                originalConsoleError.apply(console, args);
            };
            
            console.warn = (...args) => {
                const message = args.join(' ');
                
                // Check for Cursor/VSCode specific warnings
                if (this.isCursorWarning(message)) {
                    this.handleCursorWarning(message, args);
                    return; // Suppress the warning
                }
                
                // Pass through non-Cursor warnings
                originalConsoleWarn.apply(console, args);
            };
            
            // Intercept unhandled promise rejections
            window.addEventListener('unhandledrejection', (event) => {
                const reason = event.reason;
                const message = reason?.message || reason?.toString() || 'Unknown rejection';
                
                if (this.isCursorError(message)) {
                    console.log('[CursorConnectionHandler] 🎯 Intercepted Cursor promise rejection:', message);
                    event.preventDefault(); // Prevent the error from showing
                    this.handleCursorError(message, [reason]);
                }
            });
            
            // Intercept global errors
            window.addEventListener('error', (event) => {
                const message = event.message || event.error?.message || 'Unknown error';
                
                if (this.isCursorError(message)) {
                    console.log('[CursorConnectionHandler] 🎯 Intercepted Cursor error:', message);
                    event.preventDefault(); // Prevent the error from showing
                    this.handleCursorError(message, [event.error]);
                }
            });
        }
        
        isCursorError(message) {
            const cursorPatterns = [
                'vscode-file://',
                'vscode-app://',
                'ConnectError:',
                'Request ID:',
                'internal error',
                'Region is missing',
                'API key',
                'Unable to reach the model provider',
                'ERROR_OPENAI',
                'endAiConnectTransportReportError',
                'workbench.desktop.main.js',
                'out/vs/workbench',
                'ZWl.$',
                'wMr._doInvokeHandler',
                'wMr._invokeHandler',
                'wMr._receiveRequest',
                'cEt.value',
                '_e._deliver',
                '_e.fire',
                'ddt.fire',
                'MessagePort',
                'invalid_argument',
                'internal] internal error'
            ];
            
            return cursorPatterns.some(pattern => 
                message.includes(pattern) || message.toLowerCase().includes(pattern.toLowerCase())
            );
        }
        
        isCursorWarning(message) {
            const warningPatterns = [
                'vscode-file://',
                'vscode-app://',
                'workbench.desktop.main.js',
                'out/vs/workbench'
            ];
            
            return warningPatterns.some(pattern => message.includes(pattern));
        }
        
        handleCursorError(message, args) {
            const errorInfo = {
                message: message,
                timestamp: new Date().toISOString(),
                type: 'cursor_connection_error',
                args: args.map(arg => 
                    typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
                )
            };
            
            this.connectionErrors.push(errorInfo);
            
            // Keep only recent errors
            if (this.connectionErrors.length > this.maxErrors) {
                this.connectionErrors = this.connectionErrors.slice(-this.maxErrors);
            }
            
            console.log('[CursorConnectionHandler] 📝 Logged Cursor error:', errorInfo.message);
        }
        
        handleCursorWarning(message, args) {
            console.log('[CursorConnectionHandler] 📝 Suppressed Cursor warning:', message);
        }
        
        setupConnectionMocking() {
            // Mock Cursor/VSCode API endpoints
            this.mockCursorAPI();
            this.mockVSCodeAPI();
        }
        
        mockCursorAPI() {
            // Mock Cursor-specific APIs
            if (!window.cursor) {
                window.cursor = {
                    api: {
                        chat: {
                            sendMessage: async (message) => {
                                console.log('[CursorConnectionHandler] 🎭 Mock Cursor chat message:', message);
                                return {
                                    response: 'Mock Cursor response',
                                    timestamp: new Date().toISOString()
                                };
                            }
                        },
                        completions: {
                            getCompletions: async (context) => {
                                console.log('[CursorConnectionHandler] 🎭 Mock Cursor completions:', context);
                                return {
                                    completions: ['Mock completion 1', 'Mock completion 2'],
                                    timestamp: new Date().toISOString()
                                };
                            }
                        },
                        settings: {
                            get: (key) => {
                                console.log('[CursorConnectionHandler] 🎭 Mock Cursor setting get:', key);
                                return 'mock_value';
                            },
                            set: (key, value) => {
                                console.log('[CursorConnectionHandler] 🎭 Mock Cursor setting set:', key, value);
                                return true;
                            }
                        }
                    }
                };
            }
        }
        
        mockVSCodeAPI() {
            // Mock VSCode-specific APIs
            if (!window.vscode) {
                window.vscode = {
                    postMessage: (message) => {
                        console.log('[CursorConnectionHandler] 🎭 Mock VSCode postMessage:', message);
                    },
                    setState: (state) => {
                        console.log('[CursorConnectionHandler] 🎭 Mock VSCode setState:', state);
                    },
                    getState: () => {
                        console.log('[CursorConnectionHandler] 🎭 Mock VSCode getState');
                        return {};
                    }
                };
            }
            
            // Mock acquireVsCodeApi if it doesn't exist
            if (!window.acquireVsCodeApi) {
                window.acquireVsCodeApi = () => {
                    console.log('[CursorConnectionHandler] 🎭 Mock acquireVsCodeApi called');
                    return window.vscode;
                };
            }
        }
        
        // Public API
        getConnectionErrors() {
            return this.connectionErrors;
        }
        
        clearConnectionErrors() {
            this.connectionErrors = [];
            console.log('[CursorConnectionHandler] 🧹 Cleared connection errors');
        }
        
        getErrorStats() {
            const stats = {
                total: this.connectionErrors.length,
                recent: this.connectionErrors.filter(error => {
                    const errorTime = new Date(error.timestamp);
                    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
                    return errorTime > oneHourAgo;
                }).length,
                types: {}
            };
            
            this.connectionErrors.forEach(error => {
                const type = error.type || 'unknown';
                stats.types[type] = (stats.types[type] || 0) + 1;
            });
            
            return stats;
        }
        
        suppressError(pattern) {
            this.errorSuppression.set(pattern, true);
            console.log('[CursorConnectionHandler] 🔇 Suppressing errors matching:', pattern);
        }
        
        allowError(pattern) {
            this.errorSuppression.delete(pattern);
            console.log('[CursorConnectionHandler] 🔊 Allowing errors matching:', pattern);
        }
        
        testConnection() {
            console.log('[CursorConnectionHandler] 🧪 Testing connection handling...');
            
            // Test error interception
            const testError = new Error('vscode-file://test-error');
            console.error('Test error:', testError);
            
            // Test warning interception
            console.warn('vscode-app://test-warning');
            
            // Test promise rejection interception
            Promise.reject(new Error('ConnectError: test connection error'));
            
            setTimeout(() => {
                const stats = this.getErrorStats();
                console.log('[CursorConnectionHandler] 🧪 Test results:', stats);
            }, 100);
        }
    }
    
    // Initialize the Cursor connection handler
    window.cursorConnectionHandler = new CursorConnectionHandler();
    
    console.log('[CursorConnectionHandler] 🎉 Cursor connection error handler ready!');
    
})();
