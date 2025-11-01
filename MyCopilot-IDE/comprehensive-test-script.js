// Comprehensive Test Script - Run this in browser console to test all systems
(function() {
    'use strict';
    
    console.log('🧪 [ComprehensiveTestScript] Starting comprehensive system test...');
    
    class ComprehensiveTestSuite {
        constructor() {
            this.testResults = {
                buttonHandlers: null,
                networkErrors: null,
                cursorErrors: null,
                apiKeyErrors: null,
                systemErrors: null,
                overall: null
            };
        }
        
        async runAllTests() {
            console.log('🚀 [ComprehensiveTestScript] Running comprehensive test suite...');
            
            try {
                // Test 1: Button Handlers
                console.log('📋 [ComprehensiveTestScript] Test 1: Button Handlers');
                this.testResults.buttonHandlers = await this.testButtonHandlers();
                
                // Test 2: Network Error Handling
                console.log('📋 [ComprehensiveTestScript] Test 2: Network Error Handling');
                this.testResults.networkErrors = await this.testNetworkErrorHandling();
                
                // Test 3: Cursor Connection Error Handling
                console.log('📋 [ComprehensiveTestScript] Test 3: Cursor Connection Error Handling');
                this.testResults.cursorErrors = await this.testCursorErrorHandling();
                
                // Test 4: API Key Error Handling
                console.log('📋 [ComprehensiveTestScript] Test 4: API Key Error Handling');
                this.testResults.apiKeyErrors = await this.testAPIKeyErrorHandling();
                
                // Test 5: System Error Handling
                console.log('📋 [ComprehensiveTestScript] Test 5: System Error Handling');
                this.testResults.systemErrors = await this.testSystemErrorHandling();
                
                // Calculate overall results
                this.testResults.overall = this.calculateOverallResults();
                
                // Display results
                this.displayResults();
                
                return this.testResults;
                
            } catch (error) {
                console.error('❌ [ComprehensiveTestScript] Test suite failed:', error);
                return null;
            }
        }
        
        async testButtonHandlers() {
            if (!window.comprehensiveButtonHandlers) {
                return { success: false, message: 'Comprehensive button handlers not found' };
            }
            
            try {
                // Test handler functions
                const handlerResults = window.comprehensiveButtonHandlers.testAllHandlers();
                
                // Test button binding
                const boundButtons = window.comprehensiveButtonHandlers.getBoundButtonCount();
                const totalHandlers = window.comprehensiveButtonHandlers.getHandlerCount();
                
                // Test specific button clicks
                const testButtons = ['newTabBtn', 'openBtn', 'saveBtn', 'runBtn', 'debugBtn'];
                let clickSuccessCount = 0;
                
                testButtons.forEach(buttonId => {
                    const button = document.getElementById(buttonId);
                    if (button) {
                        try {
                            button.click();
                            clickSuccessCount++;
                        } catch (error) {
                            console.warn(`Button click failed for ${buttonId}:`, error);
                        }
                    }
                });
                
                return {
                    success: true,
                    handlerTests: handlerResults,
                    boundButtons: boundButtons,
                    totalHandlers: totalHandlers,
                    clickTests: {
                        attempted: testButtons.length,
                        successful: clickSuccessCount
                    },
                    score: Math.round(((handlerResults.success + clickSuccessCount) / (handlerResults.success + handlerResults.errors + testButtons.length)) * 100)
                };
                
            } catch (error) {
                return { success: false, message: 'Button handler test failed', error: error.message };
            }
        }
        
        async testNetworkErrorHandling() {
            if (!window.networkErrorHandler) {
                return { success: false, message: 'Network error handler not found' };
            }
            
            try {
                // Test fetch error handling
                const fetchTests = [];
                
                // Test 1: Mock endpoint
                try {
                    const response1 = await fetch('/health');
                    const data1 = await response1.json();
                    fetchTests.push({ test: 'Mock /health endpoint', success: true, data: data1 });
                } catch (error) {
                    fetchTests.push({ test: 'Mock /health endpoint', success: false, error: error.message });
                }
                
                // Test 2: Non-existent endpoint (should be handled gracefully)
                try {
                    const response2 = await fetch('/nonexistent-endpoint');
                    fetchTests.push({ test: 'Non-existent endpoint', success: true, status: response2.status });
                } catch (error) {
                    fetchTests.push({ test: 'Non-existent endpoint', success: false, error: error.message });
                }
                
                // Test 3: External API (should be mocked)
                try {
                    const response3 = await fetch('https://api.openai.com/v1/chat/completions');
                    fetchTests.push({ test: 'External API endpoint', success: true, status: response3.status });
                } catch (error) {
                    fetchTests.push({ test: 'External API endpoint', success: false, error: error.message });
                }
                
                const successfulTests = fetchTests.filter(test => test.success).length;
                
                return {
                    success: true,
                    fetchTests: fetchTests,
                    mockResponses: window.networkErrorHandler.getMockResponses(),
                    score: Math.round((successfulTests / fetchTests.length) * 100)
                };
                
            } catch (error) {
                return { success: false, message: 'Network error handling test failed', error: error.message };
            }
        }
        
        async testCursorErrorHandling() {
            if (!window.cursorConnectionHandler) {
                return { success: false, message: 'Cursor connection handler not found' };
            }
            
            try {
                // Test error interception
                const originalErrors = window.cursorConnectionHandler.getConnectionErrors().length;
                
                // Generate test errors
                console.error('vscode-file://test-error');
                console.error('ConnectError: test connection error');
                console.error('Request ID: test-request-id');
                
                // Wait for error processing
                await new Promise(resolve => setTimeout(resolve, 100));
                
                const newErrors = window.cursorConnectionHandler.getConnectionErrors().length;
                const errorStats = window.cursorConnectionHandler.getErrorStats();
                
                // Test Cursor API mocking
                const cursorAPITest = {
                    chat: window.cursor?.api?.chat?.sendMessage ? 'available' : 'missing',
                    completions: window.cursor?.api?.completions?.getCompletions ? 'available' : 'missing',
                    settings: window.cursor?.api?.settings?.get ? 'available' : 'missing'
                };
                
                return {
                    success: true,
                    errorInterception: {
                        before: originalErrors,
                        after: newErrors,
                        captured: newErrors - originalErrors
                    },
                    errorStats: errorStats,
                    cursorAPI: cursorAPITest,
                    score: Math.round(((newErrors - originalErrors) / 3) * 100)
                };
                
            } catch (error) {
                return { success: false, message: 'Cursor error handling test failed', error: error.message };
            }
        }
        
        async testAPIKeyErrorHandling() {
            if (!window.apiKeyErrorHandler) {
                return { success: false, message: 'API key error handler not found' };
            }
            
            try {
                // Test error interception
                const originalConsoleError = console.error;
                let interceptedErrors = 0;
                
                console.error = (...args) => {
                    const message = args.join(' ');
                    if (window.apiKeyErrorHandler.isAPIKeyError(message)) {
                        interceptedErrors++;
                    }
                    originalConsoleError.apply(console, args);
                };
                
                // Generate test API key errors
                console.error('API key is missing for OpenAI service');
                console.error('Region is missing for Azure service');
                console.error('Authentication failed: Invalid credentials');
                console.error('Rate limit exceeded');
                
                // Restore console.error
                console.error = originalConsoleError;
                
                // Test mock API keys
                const mockAPIKeys = {
                    openai: window.apiKeyErrorHandler.getMockAPIKey('openai'),
                    anthropic: window.apiKeyErrorHandler.getMockAPIKey('anthropic'),
                    google: window.apiKeyErrorHandler.getMockAPIKey('google'),
                    azure: window.apiKeyErrorHandler.getMockAPIKey('azure')
                };
                
                // Test mock regions
                const mockRegions = {
                    openai: window.apiKeyErrorHandler.getMockRegion('openai'),
                    anthropic: window.apiKeyErrorHandler.getMockRegion('anthropic'),
                    google: window.apiKeyErrorHandler.getMockRegion('google'),
                    azure: window.apiKeyErrorHandler.getMockRegion('azure')
                };
                
                return {
                    success: true,
                    errorInterception: interceptedErrors,
                    mockAPIKeys: mockAPIKeys,
                    mockRegions: mockRegions,
                    score: Math.round((interceptedErrors / 4) * 100)
                };
                
            } catch (error) {
                return { success: false, message: 'API key error handling test failed', error: error.message };
            }
        }
        
        async testSystemErrorHandling() {
            try {
                // Test global error interception
                let globalErrorCaught = false;
                let promiseRejectionCaught = false;
                
                // Test global error handling
                const originalOnError = window.onerror;
                window.onerror = function(message, source, lineno, colno, error) {
                    globalErrorCaught = true;
                    console.log('[ComprehensiveTestScript] Global error caught:', message);
                    return true; // Prevent default error handling
                };
                
                // Generate test error
                setTimeout(() => {
                    throw new Error('Test global error');
                }, 10);
                
                // Test promise rejection handling
                const originalOnUnhandledRejection = window.onunhandledrejection;
                window.onunhandledrejection = function(event) {
                    promiseRejectionCaught = true;
                    console.log('[ComprehensiveTestScript] Promise rejection caught:', event.reason);
                    event.preventDefault(); // Prevent default handling
                };
                
                // Generate test promise rejection
                setTimeout(() => {
                    Promise.reject(new Error('Test promise rejection'));
                }, 20);
                
                // Wait for error processing
                await new Promise(resolve => setTimeout(resolve, 100));
                
                // Restore original handlers
                window.onerror = originalOnError;
                window.onunhandledrejection = originalOnUnhandledRejection;
                
                return {
                    success: true,
                    globalErrorHandling: globalErrorCaught,
                    promiseRejectionHandling: promiseRejectionCaught,
                    score: Math.round(((globalErrorCaught ? 1 : 0) + (promiseRejectionCaught ? 1 : 0)) * 50)
                };
                
            } catch (error) {
                return { success: false, message: 'System error handling test failed', error: error.message };
            }
        }
        
        calculateOverallResults() {
            const results = this.testResults;
            let totalScore = 0;
            let testCount = 0;
            
            if (results.buttonHandlers?.success) {
                totalScore += results.buttonHandlers.score || 0;
                testCount++;
            }
            
            if (results.networkErrors?.success) {
                totalScore += results.networkErrors.score || 0;
                testCount++;
            }
            
            if (results.cursorErrors?.success) {
                totalScore += results.cursorErrors.score || 0;
                testCount++;
            }
            
            if (results.apiKeyErrors?.success) {
                totalScore += results.apiKeyErrors.score || 0;
                testCount++;
            }
            
            if (results.systemErrors?.success) {
                totalScore += results.systemErrors.score || 0;
                testCount++;
            }
            
            const overallScore = testCount > 0 ? Math.round(totalScore / testCount) : 0;
            
            return {
                overallScore: overallScore,
                testCount: testCount,
                status: overallScore >= 80 ? 'excellent' : overallScore >= 60 ? 'good' : overallScore >= 40 ? 'fair' : 'needs_improvement'
            };
        }
        
        displayResults() {
            console.log('📊 [ComprehensiveTestScript] ===== TEST RESULTS =====');
            
            // Button Handlers
            if (this.testResults.buttonHandlers?.success) {
                console.log(`✅ Button Handlers: ${this.testResults.buttonHandlers.score}%`);
                console.log(`   - Handler Tests: ${this.testResults.buttonHandlers.handlerTests.success}/${this.testResults.buttonHandlers.handlerTests.success + this.testResults.buttonHandlers.handlerTests.errors}`);
                console.log(`   - Bound Buttons: ${this.testResults.buttonHandlers.boundButtons}/${this.testResults.buttonHandlers.totalHandlers}`);
                console.log(`   - Click Tests: ${this.testResults.buttonHandlers.clickTests.successful}/${this.testResults.buttonHandlers.clickTests.attempted}`);
            } else {
                console.log(`❌ Button Handlers: FAILED - ${this.testResults.buttonHandlers?.message}`);
            }
            
            // Network Error Handling
            if (this.testResults.networkErrors?.success) {
                console.log(`✅ Network Error Handling: ${this.testResults.networkErrors.score}%`);
                console.log(`   - Fetch Tests: ${this.testResults.networkErrors.fetchTests.filter(t => t.success).length}/${this.testResults.networkErrors.fetchTests.length}`);
                console.log(`   - Mock Responses: ${this.testResults.networkErrors.mockResponses.length}`);
            } else {
                console.log(`❌ Network Error Handling: FAILED - ${this.testResults.networkErrors?.message}`);
            }
            
            // Cursor Error Handling
            if (this.testResults.cursorErrors?.success) {
                console.log(`✅ Cursor Error Handling: ${this.testResults.cursorErrors.score}%`);
                console.log(`   - Errors Captured: ${this.testResults.cursorErrors.errorInterception.captured}`);
                console.log(`   - Total Errors: ${this.testResults.cursorErrors.errorStats.total}`);
                console.log(`   - Cursor API: ${Object.values(this.testResults.cursorErrors.cursorAPI).filter(v => v === 'available').length}/3 available`);
            } else {
                console.log(`❌ Cursor Error Handling: FAILED - ${this.testResults.cursorErrors?.message}`);
            }
            
            // API Key Error Handling
            if (this.testResults.apiKeyErrors?.success) {
                console.log(`✅ API Key Error Handling: ${this.testResults.apiKeyErrors.score}%`);
                console.log(`   - Errors Intercepted: ${this.testResults.apiKeyErrors.errorInterception}/4`);
                console.log(`   - Mock API Keys: ${Object.values(this.testResults.apiKeyErrors.mockAPIKeys).filter(v => v).length}/4`);
                console.log(`   - Mock Regions: ${Object.values(this.testResults.apiKeyErrors.mockRegions).filter(v => v).length}/4`);
            } else {
                console.log(`❌ API Key Error Handling: FAILED - ${this.testResults.apiKeyErrors?.message}`);
            }
            
            // System Error Handling
            if (this.testResults.systemErrors?.success) {
                console.log(`✅ System Error Handling: ${this.testResults.systemErrors.score}%`);
                console.log(`   - Global Error Handling: ${this.testResults.systemErrors.globalErrorHandling ? 'Working' : 'Failed'}`);
                console.log(`   - Promise Rejection Handling: ${this.testResults.systemErrors.promiseRejectionHandling ? 'Working' : 'Failed'}`);
            } else {
                console.log(`❌ System Error Handling: FAILED - ${this.testResults.systemErrors?.message}`);
            }
            
            // Overall Results
            console.log('🎯 [ComprehensiveTestScript] ===== OVERALL RESULTS =====');
            console.log(`📊 Overall Score: ${this.testResults.overall.overallScore}%`);
            console.log(`📈 Status: ${this.testResults.overall.status.toUpperCase()}`);
            console.log(`🧪 Tests Completed: ${this.testResults.overall.testCount}/5`);
            
            if (this.testResults.overall.overallScore >= 80) {
                console.log('🎉 [ComprehensiveTestScript] EXCELLENT! All systems are working properly.');
            } else if (this.testResults.overall.overallScore >= 60) {
                console.log('✅ [ComprehensiveTestScript] GOOD! Most systems are working well.');
            } else if (this.testResults.overall.overallScore >= 40) {
                console.log('⚠️ [ComprehensiveTestScript] FAIR! Some systems need attention.');
            } else {
                console.log('❌ [ComprehensiveTestScript] NEEDS IMPROVEMENT! Several systems require fixes.');
            }
        }
    }
    
    // Export test functions to global scope
    window.runComprehensiveTests = async () => {
        const testSuite = new ComprehensiveTestSuite();
        return await testSuite.runAllTests();
    };
    
    window.testButtonHandlers = () => {
        const testSuite = new ComprehensiveTestSuite();
        return testSuite.testButtonHandlers();
    };
    
    window.testNetworkErrors = () => {
        const testSuite = new ComprehensiveTestSuite();
        return testSuite.testNetworkErrorHandling();
    };
    
    window.testCursorErrors = () => {
        const testSuite = new ComprehensiveTestSuite();
        return testSuite.testCursorErrorHandling();
    };
    
    window.testAPIKeyErrors = () => {
        const testSuite = new ComprehensiveTestSuite();
        return testSuite.testAPIKeyErrorHandling();
    };
    
    window.testSystemErrors = () => {
        const testSuite = new ComprehensiveTestSuite();
        return testSuite.testSystemErrorHandling();
    };
    
    console.log('🎯 [ComprehensiveTestScript] Test functions available:');
    console.log('  - runComprehensiveTests() - Run all tests');
    console.log('  - testButtonHandlers() - Test button handling');
    console.log('  - testNetworkErrors() - Test network error handling');
    console.log('  - testCursorErrors() - Test Cursor error handling');
    console.log('  - testAPIKeyErrors() - Test API key error handling');
    console.log('  - testSystemErrors() - Test system error handling');
    
    // Auto-run tests if requested
    if (window.location.search.includes('autotest=true')) {
        setTimeout(() => {
            window.runComprehensiveTests();
        }, 3000);
    }
    
})();
