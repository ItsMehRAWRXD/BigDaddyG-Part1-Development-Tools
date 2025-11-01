// Comprehensive Test System for Agentic AI
class AgenticAITestSystem {
    constructor() {
        this.testResults = [];
        this.testSuite = [];
        this.isRunning = false;
        this.currentTest = null;
        this.testTimeout = 10000; // 10 seconds per test
        
        this.initializeTestSuite();
    }

    initializeTestSuite() {
        console.log('[AI-TEST] Initializing comprehensive test suite...');
        
        // Model Connection Tests
        this.testSuite.push({
            name: 'Model Connection Tests',
            tests: [
                { name: 'Test Ollama Connection', fn: () => this.testOllamaConnection() },
                { name: 'Test Custom Model Connection', fn: () => this.testCustomModelConnection() },
                { name: 'Test Local Inference Engine', fn: () => this.testLocalInferenceEngine() },
                { name: 'Test Fallback System', fn: () => this.testFallbackSystem() }
            ]
        });

        // AI Capability Tests
        this.testSuite.push({
            name: 'AI Capability Tests',
            tests: [
                { name: 'Test Code Completion', fn: () => this.testCodeCompletion() },
                { name: 'Test Debugging', fn: () => this.testDebugging() },
                { name: 'Test Refactoring', fn: () => this.testRefactoring() },
                { name: 'Test Code Generation', fn: () => this.testCodeGeneration() },
                { name: 'Test Explanation', fn: () => this.testExplanation() }
            ]
        });

        // Autonomous Coding Tests
        this.testSuite.push({
            name: 'Autonomous Coding Tests',
            tests: [
                { name: 'Test Autonomous Task Processing', fn: () => this.testAutonomousTaskProcessing() },
                { name: 'Test Learning Database', fn: () => this.testLearningDatabase() },
                { name: 'Test Code Pattern Recognition', fn: () => this.testCodePatternRecognition() },
                { name: 'Test Context Management', fn: () => this.testContextManagement() }
            ]
        });

        // Integration Tests
        this.testSuite.push({
            name: 'Integration Tests',
            tests: [
                { name: 'Test IDE Integration', fn: () => this.testIDEIntegration() },
                { name: 'Test Plugin System Integration', fn: () => this.testPluginSystemIntegration() },
                { name: 'Test OpenGL System Integration', fn: () => this.testOpenGLSystemIntegration() },
                { name: 'Test File System Integration', fn: () => this.testFileSystemIntegration() }
            ]
        });

        // Performance Tests
        this.testSuite.push({
            name: 'Performance Tests',
            tests: [
                { name: 'Test Response Time', fn: () => this.testResponseTime() },
                { name: 'Test Memory Usage', fn: () => this.testMemoryUsage() },
                { name: 'Test Concurrent Requests', fn: () => this.testConcurrentRequests() },
                { name: 'Test Large Code Processing', fn: () => this.testLargeCodeProcessing() }
            ]
        });

        console.log(`[AI-TEST] Initialized ${this.testSuite.length} test suites with ${this.getTotalTestCount()} tests`);
    }

    getTotalTestCount() {
        return this.testSuite.reduce((total, suite) => total + suite.tests.length, 0);
    }

    async runAllTests() {
        console.log('[AI-TEST] Starting comprehensive test suite...');
        this.isRunning = true;
        this.testResults = [];
        
        const startTime = Date.now();
        let totalTests = 0;
        let passedTests = 0;
        let failedTests = 0;

        for (const suite of this.testSuite) {
            console.log(`[AI-TEST] Running test suite: ${suite.name}`);
            
            for (const test of suite.tests) {
                totalTests++;
                this.currentTest = test;
                
                try {
                    const result = await this.runTest(test);
                    this.testResults.push(result);
                    
                    if (result.passed) {
                        passedTests++;
                        console.log(`[AI-TEST] ✅ ${test.name} - PASSED`);
                    } else {
                        failedTests++;
                        console.log(`[AI-TEST] ❌ ${test.name} - FAILED: ${result.error}`);
                    }
                } catch (error) {
                    failedTests++;
                    const result = {
                        suite: suite.name,
                        test: test.name,
                        passed: false,
                        error: error.message,
                        duration: 0
                    };
                    this.testResults.push(result);
                    console.log(`[AI-TEST] ❌ ${test.name} - ERROR: ${error.message}`);
                }
            }
        }

        const endTime = Date.now();
        const totalDuration = endTime - startTime;

        const summary = {
            totalTests,
            passedTests,
            failedTests,
            successRate: (passedTests / totalTests) * 100,
            totalDuration,
            testResults: this.testResults
        };

        this.isRunning = false;
        this.currentTest = null;

        console.log('[AI-TEST] Test suite completed');
        console.log(`[AI-TEST] Results: ${passedTests}/${totalTests} tests passed (${summary.successRate.toFixed(1)}%)`);
        console.log(`[AI-TEST] Duration: ${totalDuration}ms`);

        return summary;
    }

    async runTest(test) {
        const startTime = Date.now();
        
        try {
            const result = await Promise.race([
                test.fn(),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Test timeout')), this.testTimeout)
                )
            ]);

            const duration = Date.now() - startTime;
            
            return {
                suite: this.getCurrentSuiteName(),
                test: test.name,
                passed: true,
                result: result,
                duration: duration
            };
        } catch (error) {
            const duration = Date.now() - startTime;
            
            return {
                suite: this.getCurrentSuiteName(),
                test: test.name,
                passed: false,
                error: error.message,
                duration: duration
            };
        }
    }

    getCurrentSuiteName() {
        for (const suite of this.testSuite) {
            if (suite.tests.includes(this.currentTest)) {
                return suite.name;
            }
        }
        return 'Unknown Suite';
    }

    // Model Connection Tests
    async testOllamaConnection() {
        if (!window.modelConnectionFix) {
            throw new Error('Model connection fix not available');
        }

        const status = window.modelConnectionFix.getConnectionStatus();
        
        if (status.status === 'ollama') {
            return { message: 'Ollama connection successful', endpoint: status.ollamaEndpoint };
        } else {
            throw new Error(`Ollama connection failed. Status: ${status.status}`);
        }
    }

    async testCustomModelConnection() {
        if (!window.modelConnectionFix) {
            throw new Error('Model connection fix not available');
        }

        const status = window.modelConnectionFix.getConnectionStatus();
        
        if (status.status === 'custom') {
            return { message: 'Custom model connection successful', path: status.customModelPath };
        } else {
            throw new Error(`Custom model connection failed. Status: ${status.status}`);
        }
    }

    async testLocalInferenceEngine() {
        if (!window.modelConnectionFix) {
            throw new Error('Model connection fix not available');
        }

        const testPrompt = 'Generate a simple JavaScript function';
        const result = await window.modelConnectionFix.runInference(testPrompt);
        
        if (result.success) {
            return { 
                message: 'Local inference engine working', 
                response: result.response.substring(0, 100) + '...',
                model: result.model
            };
        } else {
            throw new Error('Local inference engine failed');
        }
    }

    async testFallbackSystem() {
        if (!window.modelConnectionFix) {
            throw new Error('Model connection fix not available');
        }

        const testPrompt = 'Help me debug this code';
        const result = await window.modelConnectionFix.runInference(testPrompt);
        
        if (result.success) {
            return { 
                message: 'Fallback system working', 
                response: result.response.substring(0, 100) + '...'
            };
        } else {
            throw new Error('Fallback system failed');
        }
    }

    // AI Capability Tests
    async testCodeCompletion() {
        if (!window.agenticAI && !window.customModelSystem) {
            throw new Error('AI system not available');
        }

        const testPrompt = 'Complete this JavaScript function: function calculate';
        const aiSystem = window.agenticAI || window.customModelSystem;
        
        const result = await aiSystem.generateResponse(testPrompt, {
            currentFile: 'test.js',
            editorContent: 'function calculate',
            editorType: 'monaco'
        });

        if (result.success && result.response) {
            return { 
                message: 'Code completion working', 
                response: result.response.substring(0, 100) + '...'
            };
        } else {
            throw new Error('Code completion failed');
        }
    }

    async testDebugging() {
        if (!window.agenticAI && !window.customModelSystem) {
            throw new Error('AI system not available');
        }

        const testPrompt = 'Debug this code: function test() { var x = undefined; return x.value; }';
        const aiSystem = window.agenticAI || window.customModelSystem;
        
        const result = await aiSystem.generateResponse(testPrompt, {
            currentFile: 'test.js',
            editorContent: 'function test() { var x = undefined; return x.value; }',
            editorType: 'monaco'
        });

        if (result.success && result.response) {
            return { 
                message: 'Debugging working', 
                response: result.response.substring(0, 100) + '...'
            };
        } else {
            throw new Error('Debugging failed');
        }
    }

    async testRefactoring() {
        if (!window.agenticAI && !window.customModelSystem) {
            throw new Error('AI system not available');
        }

        const testPrompt = 'Refactor this code for better readability';
        const aiSystem = window.agenticAI || window.customModelSystem;
        
        const result = await aiSystem.generateResponse(testPrompt, {
            currentFile: 'test.js',
            editorContent: 'function longFunction() { /* lots of code */ }',
            editorType: 'monaco'
        });

        if (result.success && result.response) {
            return { 
                message: 'Refactoring working', 
                response: result.response.substring(0, 100) + '...'
            };
        } else {
            throw new Error('Refactoring failed');
        }
    }

    async testCodeGeneration() {
        if (!window.agenticAI && !window.customModelSystem) {
            throw new Error('AI system not available');
        }

        const testPrompt = 'Generate a Python class for a user management system';
        const aiSystem = window.agenticAI || window.customModelSystem;
        
        const result = await aiSystem.generateResponse(testPrompt, {
            currentFile: 'user_manager.py',
            editorContent: '',
            editorType: 'monaco'
        });

        if (result.success && result.response) {
            return { 
                message: 'Code generation working', 
                response: result.response.substring(0, 100) + '...'
            };
        } else {
            throw new Error('Code generation failed');
        }
    }

    async testExplanation() {
        if (!window.agenticAI && !window.customModelSystem) {
            throw new Error('AI system not available');
        }

        const testPrompt = 'Explain what this code does: function fibonacci(n) { return n <= 1 ? n : fibonacci(n-1) + fibonacci(n-2); }';
        const aiSystem = window.agenticAI || window.customModelSystem;
        
        const result = await aiSystem.generateResponse(testPrompt, {
            currentFile: 'fibonacci.js',
            editorContent: 'function fibonacci(n) { return n <= 1 ? n : fibonacci(n-1) + fibonacci(n-2); }',
            editorType: 'monaco'
        });

        if (result.success && result.response) {
            return { 
                message: 'Explanation working', 
                response: result.response.substring(0, 100) + '...'
            };
        } else {
            throw new Error('Explanation failed');
        }
    }

    // Autonomous Coding Tests
    async testAutonomousTaskProcessing() {
        if (!window.agenticAI && !window.customModelSystem) {
            throw new Error('AI system not available');
        }

        const aiSystem = window.agenticAI || window.customModelSystem;
        
        // Test autonomous mode
        if (aiSystem.enableAutonomousMode) {
            await aiSystem.enableAutonomousMode();
        }

        // Check if autonomous tasks can be processed
        if (aiSystem.autonomousTasks) {
            return { 
                message: 'Autonomous task processing available', 
                taskCount: aiSystem.autonomousTasks.length
            };
        } else {
            throw new Error('Autonomous task processing not available');
        }
    }

    async testLearningDatabase() {
        if (!window.agenticAI && !window.customModelSystem) {
            throw new Error('AI system not available');
        }

        const aiSystem = window.agenticAI || window.customModelSystem;
        
        if (aiSystem.learningDatabase) {
            return { 
                message: 'Learning database available', 
                size: aiSystem.learningDatabase.size || 0
            };
        } else {
            throw new Error('Learning database not available');
        }
    }

    async testCodePatternRecognition() {
        if (!window.agenticAI && !window.customModelSystem) {
            throw new Error('AI system not available');
        }

        const aiSystem = window.agenticAI || window.customModelSystem;
        
        if (aiSystem.codePatterns) {
            return { 
                message: 'Code pattern recognition available', 
                patternCount: aiSystem.codePatterns.size || 0
            };
        } else {
            throw new Error('Code pattern recognition not available');
        }
    }

    async testContextManagement() {
        if (!window.agenticAI && !window.customModelSystem) {
            throw new Error('AI system not available');
        }

        const aiSystem = window.agenticAI || window.customModelSystem;
        
        if (aiSystem.context || aiSystem.workspaceContext) {
            return { 
                message: 'Context management available', 
                contextKeys: Object.keys(aiSystem.context || aiSystem.workspaceContext || {}).length
            };
        } else {
            throw new Error('Context management not available');
        }
    }

    // Integration Tests
    async testIDEIntegration() {
        // Test if AI system is integrated with IDE
        if (window.files && window.currentFile !== null) {
            return { 
                message: 'IDE integration working', 
                fileCount: Object.keys(window.files).length,
                currentFile: window.currentFile
            };
        } else {
            throw new Error('IDE integration not working');
        }
    }

    async testPluginSystemIntegration() {
        if (window.pluginSystem) {
            const plugins = window.pluginSystem.getAllPlugins();
            return { 
                message: 'Plugin system integration working', 
                pluginCount: plugins.length
            };
        } else {
            throw new Error('Plugin system integration not working');
        }
    }

    async testOpenGLSystemIntegration() {
        // Test OpenGL system integration
        if (typeof compileOpenGL === 'function' && typeof runOpenGL === 'function') {
            return { 
                message: 'OpenGL system integration working', 
                functions: ['compileOpenGL', 'runOpenGL']
            };
        } else {
            throw new Error('OpenGL system integration not working');
        }
    }

    async testFileSystemIntegration() {
        // Test file system integration
        if (window.files && typeof openFile === 'function' && typeof saveFile === 'function') {
            return { 
                message: 'File system integration working', 
                fileCount: Object.keys(window.files).length
            };
        } else {
            throw new Error('File system integration not working');
        }
    }

    // Performance Tests
    async testResponseTime() {
        const startTime = Date.now();
        
        if (window.modelConnectionFix) {
            await window.modelConnectionFix.runInference('Test prompt');
        } else if (window.agenticAI) {
            await window.agenticAI.generateResponse('Test prompt');
        } else {
            throw new Error('No AI system available for testing');
        }
        
        const responseTime = Date.now() - startTime;
        
        if (responseTime < 5000) { // Less than 5 seconds
            return { 
                message: 'Response time acceptable', 
                responseTime: responseTime + 'ms'
            };
        } else {
            throw new Error(`Response time too slow: ${responseTime}ms`);
        }
    }

    async testMemoryUsage() {
        // Simple memory usage test
        const initialMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
        
        // Perform some operations
        for (let i = 0; i < 1000; i++) {
            if (window.modelConnectionFix) {
                await window.modelConnectionFix.runInference(`Test prompt ${i}`);
            }
        }
        
        const finalMemory = performance.memory ? performance.memory.usedJSHeapSize : 0;
        const memoryIncrease = finalMemory - initialMemory;
        
        if (memoryIncrease < 50 * 1024 * 1024) { // Less than 50MB increase
            return { 
                message: 'Memory usage acceptable', 
                memoryIncrease: Math.round(memoryIncrease / 1024 / 1024) + 'MB'
            };
        } else {
            throw new Error(`Memory usage too high: ${Math.round(memoryIncrease / 1024 / 1024)}MB increase`);
        }
    }

    async testConcurrentRequests() {
        const promises = [];
        
        // Create 5 concurrent requests
        for (let i = 0; i < 5; i++) {
            if (window.modelConnectionFix) {
                promises.push(window.modelConnectionFix.runInference(`Concurrent test ${i}`));
            } else if (window.agenticAI) {
                promises.push(window.agenticAI.generateResponse(`Concurrent test ${i}`));
            }
        }
        
        try {
            const results = await Promise.all(promises);
            const successCount = results.filter(r => r.success).length;
            
            if (successCount >= 4) { // At least 4 out of 5 should succeed
                return { 
                    message: 'Concurrent requests handling working', 
                    successRate: (successCount / results.length) * 100 + '%'
                };
            } else {
                throw new Error(`Concurrent requests failed: ${successCount}/${results.length} succeeded`);
            }
        } catch (error) {
            throw new Error(`Concurrent requests test failed: ${error.message}`);
        }
    }

    async testLargeCodeProcessing() {
        // Create a large code block
        const largeCode = `
        // Large JavaScript file for testing
        ${Array(100).fill(0).map((_, i) => `
        function function${i}() {
            const data${i} = {
                id: ${i},
                name: "Item ${i}",
                value: Math.random() * 1000,
                timestamp: new Date().getTime()
            };
            
            if (data${i}.value > 500) {
                return processHighValue(data${i});
            } else {
                return processLowValue(data${i});
            }
        }
        
        function processHighValue(data) {
            return {
                ...data,
                category: "high",
                processed: true
            };
        }
        
        function processLowValue(data) {
            return {
                ...data,
                category: "low",
                processed: true
            };
        }`).join('\n')}
        `;

        const startTime = Date.now();
        
        if (window.modelConnectionFix) {
            const result = await window.modelConnectionFix.runInference(`Analyze this large code file: ${largeCode.substring(0, 1000)}...`);
        } else if (window.agenticAI) {
            const result = await window.agenticAI.generateResponse(`Analyze this large code file: ${largeCode.substring(0, 1000)}...`);
        } else {
            throw new Error('No AI system available for testing');
        }
        
        const processingTime = Date.now() - startTime;
        
        if (processingTime < 10000) { // Less than 10 seconds
            return { 
                message: 'Large code processing working', 
                processingTime: processingTime + 'ms',
                codeSize: largeCode.length + ' characters'
            };
        } else {
            throw new Error(`Large code processing too slow: ${processingTime}ms`);
        }
    }

    // Utility methods
    getTestResults() {
        return this.testResults;
    }

    getTestSummary() {
        const total = this.testResults.length;
        const passed = this.testResults.filter(r => r.passed).length;
        const failed = total - passed;
        
        return {
            total,
            passed,
            failed,
            successRate: total > 0 ? (passed / total) * 100 : 0
        };
    }

    exportTestResults() {
        const summary = this.getTestSummary();
        const results = {
            timestamp: new Date().toISOString(),
            summary,
            testResults: this.testResults
        };
        
        return JSON.stringify(results, null, 2);
    }
}

// Initialize test system
window.agenticAITestSystem = new AgenticAITestSystem();

console.log('[AI-TEST] Agentic AI test system loaded');
