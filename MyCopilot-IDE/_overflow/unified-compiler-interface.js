/**
 * Unified Compiler Interface for MyCopilot-IDE
 * Integrates built-in compilers with main IDE system
 * Provides seamless offline compilation and execution
 */

const { BuiltinCompilerSystem } = require('./builtin-compiler-system.js');
const { BuiltinRuntimeSystem } = require('./builtin-runtime-system.js');
const fs = require('fs').promises;
const path = require('path');

class UnifiedCompilerInterface {
    constructor() {
        this.builtinCompilerSystem = new BuiltinCompilerSystem();
        this.builtinRuntimeSystem = new BuiltinRuntimeSystem();
        this.compilerCache = new Map();
        this.executionHistory = [];
        this.compilerStatus = new Map();
        this.initializeInterface();
    }

    initializeInterface() {
        // Initialize compiler status for all supported languages
        const supportedLanguages = this.builtinCompilerSystem.getSupportedLanguages();
        
        for (const language of supportedLanguages) {
            this.compilerStatus.set(language, {
                available: true,
                builtin: true,
                lastUsed: null,
                compilationCount: 0,
                errorCount: 0,
                successRate: 100
            });
        }

        console.log(`[UNIFIED COMPILER] Initialized with ${supportedLanguages.length} built-in compilers`);
        console.log(`[UNIFIED COMPILER] Supported languages: ${supportedLanguages.join(', ')}`);
    }

    // === Main Compiler Interface ===
    async compileFile(filePath, options = {}) {
        const startTime = Date.now();
        const language = this.detectLanguage(filePath);
        
        if (!language) {
            return this.createErrorResponse(`Unsupported file type: ${path.extname(filePath)}`);
        }

        try {
            console.log(`[COMPILE] Starting compilation of ${filePath} (${language})`);
            
            // Check cache first
            const cacheKey = this.getCacheKey(filePath, options);
            if (options.useCache && this.compilerCache.has(cacheKey)) {
                const cached = this.compilerCache.get(cacheKey);
                console.log(`[COMPILE] Using cached result for ${filePath}`);
                return cached;
            }

            // Update compiler status
            this.updateCompilerStatus(language, 'compiling');

            // Compile using built-in compiler
            const result = await this.builtinCompilerSystem.compileFile(filePath, options);
            
            // Update status based on result
            if (result.success) {
                this.updateCompilerStatus(language, 'success');
                console.log(`[COMPILE] Successfully compiled ${filePath} in ${Date.now() - startTime}ms`);
            } else {
                this.updateCompilerStatus(language, 'error');
                console.error(`[COMPILE] Failed to compile ${filePath}: ${result.error}`);
            }

            // Cache result
            if (options.cache !== false) {
                this.compilerCache.set(cacheKey, result);
            }

            // Add to execution history
            this.addToHistory('compile', filePath, result, Date.now() - startTime);

            return this.enhanceResult(result, filePath, language, Date.now() - startTime);

        } catch (error) {
            const errorResult = this.createErrorResponse(error.message);
            this.updateCompilerStatus(language, 'error');
            this.addToHistory('compile', filePath, errorResult, Date.now() - startTime);
            return errorResult;
        }
    }

    async runFile(filePath, options = {}) {
        const startTime = Date.now();
        const language = this.detectLanguage(filePath);
        
        if (!language) {
            return this.createErrorResponse(`Unsupported file type: ${path.extname(filePath)}`);
        }

        try {
            console.log(`[RUN] Starting execution of ${filePath} (${language})`);
            
            // Update compiler status
            this.updateCompilerStatus(language, 'running');

            // Run using built-in runtime
            const result = await this.builtinRuntimeSystem.executeFile(filePath, {
                ...options,
                startTime: startTime
            });
            
            // Update status based on result
            if (result.success) {
                this.updateCompilerStatus(language, 'success');
                console.log(`[RUN] Successfully executed ${filePath} in ${Date.now() - startTime}ms`);
            } else {
                this.updateCompilerStatus(language, 'error');
                console.error(`[RUN] Failed to execute ${filePath}: ${result.error}`);
            }

            // Add to execution history
            this.addToHistory('run', filePath, result, Date.now() - startTime);

            return this.enhanceResult(result, filePath, language, Date.now() - startTime);

        } catch (error) {
            const errorResult = this.createErrorResponse(error.message);
            this.updateCompilerStatus(language, 'error');
            this.addToHistory('run', filePath, errorResult, Date.now() - startTime);
            return errorResult;
        }
    }

    async compileAndRun(filePath, options = {}) {
        console.log(`[COMPILE&RUN] Starting compile and run for ${filePath}`);
        
        // First compile
        const compileResult = await this.compileFile(filePath, options);
        
        if (!compileResult.success) {
            return compileResult;
        }

        // Then run
        const runResult = await this.runFile(filePath, {
            ...options,
            skipCompilation: true // Already compiled
        });

        return {
            success: runResult.success,
            compileResult: compileResult,
            runResult: runResult,
            totalTime: (compileResult.executionTime || 0) + (runResult.executionTime || 0),
            language: this.detectLanguage(filePath)
        };
    }

    // === Language Detection ===
    detectLanguage(filePath) {
        return this.builtinCompilerSystem.detectLanguage(path.extname(filePath));
    }

    getSupportedLanguages() {
        return this.builtinCompilerSystem.getSupportedLanguages();
    }

    getLanguageInfo(language) {
        const compilerInfo = this.builtinCompilerSystem.getCompilerInfo(language);
        const runtimeInfo = this.builtinRuntimeSystem.getRuntimeInfo(language);
        const status = this.compilerStatus.get(language);
        
        return {
            language,
            compiler: compilerInfo,
            runtime: runtimeInfo,
            status: status,
            builtin: true,
            offline: true
        };
    }

    // === Project Compilation ===
    async compileProject(projectPath, options = {}) {
        console.log(`[PROJECT] Starting project compilation: ${projectPath}`);
        
        const results = [];
        const files = await this.getProjectFiles(projectPath);
        
        for (const file of files) {
            const result = await this.compileFile(file, options);
            results.push({
                file: file,
                result: result
            });
        }

        const successCount = results.filter(r => r.result.success).length;
        const totalCount = results.length;

        return {
            success: successCount === totalCount,
            results: results,
            summary: {
                totalFiles: totalCount,
                successful: successCount,
                failed: totalCount - successCount,
                successRate: (successCount / totalCount) * 100
            }
        };
    }

    async getProjectFiles(projectPath) {
        const files = [];
        
        try {
            const entries = await fs.readdir(projectPath, { withFileTypes: true });
            
            for (const entry of entries) {
                const fullPath = path.join(projectPath, entry.name);
                
                if (entry.isDirectory() && !this.shouldSkipDirectory(entry.name)) {
                    const subFiles = await this.getProjectFiles(fullPath);
                    files.push(...subFiles);
                } else if (entry.isFile() && this.isCompilableFile(entry.name)) {
                    files.push(fullPath);
                }
            }
        } catch (error) {
            console.error(`[PROJECT] Error reading project directory: ${error.message}`);
        }
        
        return files;
    }

    shouldSkipDirectory(dirName) {
        const skipDirs = ['node_modules', '.git', '.vscode', 'dist', 'build', '.next', '.nuxt'];
        return skipDirs.includes(dirName) || dirName.startsWith('.');
    }

    isCompilableFile(fileName) {
        const supportedLanguages = this.getSupportedLanguages();
        const extension = path.extname(fileName);
        
        for (const language of supportedLanguages) {
            const compiler = this.builtinCompilerSystem.getCompilerInfo(language);
            if (compiler && compiler.extensions.includes(extension)) {
                return true;
            }
        }
        
        return false;
    }

    // === Code Evaluation ===
    async evaluateCode(code, language, context = {}) {
        console.log(`[EVALUATE] Evaluating ${language} code`);
        
        try {
            const result = this.builtinRuntimeSystem.evaluateCode(code, language, context);
            
            this.addToHistory('evaluate', `inline-${language}`, result, 0);
            
            return {
                success: result.success,
                result: result.result,
                variables: result.variables || context,
                language: language,
                timestamp: Date.now()
            };
        } catch (error) {
            return this.createErrorResponse(error.message);
        }
    }

    // === Debugging Support ===
    async debugFile(filePath, breakpoints = []) {
        const language = this.detectLanguage(filePath);
        
        if (!language) {
            return this.createErrorResponse(`Unsupported file type: ${path.extname(filePath)}`);
        }

        try {
            const debugResult = this.builtinRuntimeSystem.debugFile(filePath, breakpoints);
            
            return {
                success: true,
                language: language,
                breakpoints: breakpoints,
                debugInfo: debugResult,
                timestamp: Date.now()
            };
        } catch (error) {
            return this.createErrorResponse(error.message);
        }
    }

    // === Utility Methods ===
    updateCompilerStatus(language, action) {
        if (!this.compilerStatus.has(language)) {
            this.compilerStatus.set(language, {
                available: true,
                builtin: true,
                lastUsed: null,
                compilationCount: 0,
                errorCount: 0,
                successRate: 100
            });
        }

        const status = this.compilerStatus.get(language);
        status.lastUsed = Date.now();

        switch (action) {
            case 'compiling':
            case 'running':
                // Status updated during operation
                break;
            case 'success':
                status.compilationCount++;
                status.successRate = ((status.compilationCount - status.errorCount) / status.compilationCount) * 100;
                break;
            case 'error':
                status.errorCount++;
                status.compilationCount++;
                status.successRate = ((status.compilationCount - status.errorCount) / status.compilationCount) * 100;
                break;
        }
    }

    addToHistory(action, filePath, result, executionTime) {
        const historyEntry = {
            id: Date.now() + Math.random(),
            action: action,
            filePath: filePath,
            success: result.success,
            executionTime: executionTime,
            timestamp: Date.now(),
            language: this.detectLanguage(filePath),
            error: result.error || null
        };

        this.executionHistory.unshift(historyEntry);
        
        // Keep only last 100 entries
        if (this.executionHistory.length > 100) {
            this.executionHistory = this.executionHistory.slice(0, 100);
        }
    }

    getCacheKey(filePath, options) {
        const key = `${filePath}-${JSON.stringify(options)}`;
        return Buffer.from(key).toString('base64');
    }

    enhanceResult(result, filePath, language, executionTime) {
        return {
            ...result,
            filePath: filePath,
            language: language,
            executionTime: executionTime,
            timestamp: Date.now(),
            builtin: true,
            offline: true
        };
    }

    createErrorResponse(message) {
        return {
            success: false,
            error: message,
            timestamp: Date.now(),
            builtin: true,
            offline: true
        };
    }

    // === Statistics and Monitoring ===
    getCompilerStatistics() {
        const stats = {
            totalLanguages: this.getSupportedLanguages().length,
            totalCompilations: 0,
            totalErrors: 0,
            averageSuccessRate: 0,
            languageStats: {},
            recentHistory: this.executionHistory.slice(0, 10)
        };

        let totalSuccessRate = 0;
        let languagesWithStats = 0;

        for (const [language, status] of this.compilerStatus) {
            stats.totalCompilations += status.compilationCount;
            stats.totalErrors += status.errorCount;
            stats.languageStats[language] = status;
            
            if (status.compilationCount > 0) {
                totalSuccessRate += status.successRate;
                languagesWithStats++;
            }
        }

        stats.averageSuccessRate = languagesWithStats > 0 ? totalSuccessRate / languagesWithStats : 100;

        return stats;
    }

    getExecutionHistory(limit = 50) {
        return this.executionHistory.slice(0, limit);
    }

    clearCache() {
        this.compilerCache.clear();
        console.log('[CACHE] Cleared compiler cache');
    }

    clearHistory() {
        this.executionHistory = [];
        console.log('[HISTORY] Cleared execution history');
    }

    // === IDE Integration Methods ===
    getCompilerPanelData() {
        const languages = this.getSupportedLanguages();
        const languageData = languages.map(lang => this.getLanguageInfo(lang));
        
        return {
            languages: languageData,
            statistics: this.getCompilerStatistics(),
            recentHistory: this.getExecutionHistory(10),
            cacheSize: this.compilerCache.size,
            totalSupportedLanguages: languages.length
        };
    }

    async quickCompile(filePath) {
        // Quick compilation with minimal options
        return await this.compileFile(filePath, {
            optimize: false,
            warnings: false,
            cache: true
        });
    }

    async quickRun(filePath) {
        // Quick execution with minimal options
        return await this.runFile(filePath, {
            timeout: 5000,
            cache: true
        });
    }

    // === Advanced Features ===
    async batchCompile(files, options = {}) {
        console.log(`[BATCH] Starting batch compilation of ${files.length} files`);
        
        const results = [];
        const concurrency = options.concurrency || 3;
        
        // Process files in batches to avoid overwhelming the system
        for (let i = 0; i < files.length; i += concurrency) {
            const batch = files.slice(i, i + concurrency);
            const batchPromises = batch.map(file => this.compileFile(file, options));
            
            try {
                const batchResults = await Promise.all(batchPromises);
                results.push(...batchResults.map((result, index) => ({
                    file: batch[index],
                    result: result
                })));
            } catch (error) {
                console.error(`[BATCH] Error in batch ${Math.floor(i / concurrency) + 1}: ${error.message}`);
            }
        }

        return {
            success: results.every(r => r.result.success),
            results: results,
            totalFiles: files.length,
            successful: results.filter(r => r.result.success).length,
            failed: results.filter(r => !r.result.success).length
        };
    }

    // === Plugin System ===
    registerCustomCompiler(language, compiler) {
        this.builtinCompilerSystem.compilers.set(language, {
            ...compiler,
            builtin: false,
            custom: true
        });
        
        this.compilerStatus.set(language, {
            available: true,
            builtin: false,
            custom: true,
            lastUsed: null,
            compilationCount: 0,
            errorCount: 0,
            successRate: 100
        });
        
        console.log(`[PLUGIN] Registered custom compiler for ${language}`);
    }

    unregisterCustomCompiler(language) {
        if (this.builtinCompilerSystem.compilers.has(language)) {
            const compiler = this.builtinCompilerSystem.compilers.get(language);
            if (compiler.custom) {
                this.builtinCompilerSystem.compilers.delete(language);
                this.compilerStatus.delete(language);
                console.log(`[PLUGIN] Unregistered custom compiler for ${language}`);
            }
        }
    }
}

// Export for use in the main IDE
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UnifiedCompilerInterface;
}

// Make available globally for the IDE
if (typeof window !== 'undefined') {
    window.UnifiedCompilerInterface = UnifiedCompilerInterface;
    window.unifiedCompilerInterface = new UnifiedCompilerInterface();
}

console.log('[UNIFIED COMPILER INTERFACE] Loaded successfully');
