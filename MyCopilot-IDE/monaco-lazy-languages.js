/**
 * Monaco Language Lazy Loader
 * Load language support only when needed
 */

class MonacoLanguageLazyLoader {
    constructor() {
        this.loadedLanguages = new Set();
        this.loadingPromises = new Map();
        
        // Core languages (always loaded)
        this.coreLanguages = ['javascript', 'typescript', 'json', 'html', 'css'];
        
        // Language to Monaco module mapping
        this.languageModules = {
            // Web Languages
            'javascript': 'vs/basic-languages/javascript/javascript',
            'typescript': 'vs/basic-languages/typescript/typescript',
            'html': 'vs/basic-languages/html/html',
            'css': 'vs/basic-languages/css/css',
            'json': 'vs/language/json/jsonMode',
            
            // Systems Languages
            'cpp': 'vs/basic-languages/cpp/cpp',
            'c': 'vs/basic-languages/cpp/cpp',
            'csharp': 'vs/basic-languages/csharp/csharp',
            'go': 'vs/basic-languages/go/go',
            'rust': 'vs/basic-languages/rust/rust',
            'java': 'vs/basic-languages/java/java',
            
            // Scripting Languages
            'python': 'vs/basic-languages/python/python',
            'ruby': 'vs/basic-languages/ruby/ruby',
            'php': 'vs/basic-languages/php/php',
            'perl': 'vs/basic-languages/perl/perl',
            'lua': 'vs/basic-languages/lua/lua',
            
            // Shell Scripts
            'powershell': 'vs/basic-languages/powershell/powershell',
            'shell': 'vs/basic-languages/shell/shell',
            'bash': 'vs/basic-languages/shell/shell',
            
            // Data & Config
            'yaml': 'vs/basic-languages/yaml/yaml',
            'xml': 'vs/basic-languages/xml/xml',
            'markdown': 'vs/basic-languages/markdown/markdown',
            'ini': 'vs/basic-languages/ini/ini',
            'toml': 'vs/basic-languages/ini/ini',
            
            // Other Languages
            'sql': 'vs/basic-languages/sql/sql',
            'swift': 'vs/basic-languages/swift/swift',
            'kotlin': 'vs/basic-languages/kotlin/kotlin',
            'dart': 'vs/basic-languages/dart/dart',
            'r': 'vs/basic-languages/r/r'
        };
    }

    /**
     * Load language support on-demand
     */
    async loadLanguage(language) {
        // Normalize language name
        language = language.toLowerCase();
        
        // Already loaded
        if (this.loadedLanguages.has(language)) {
            console.log(`[MonacoLangLoader] ✅ Language already loaded: ${language}`);
            return true;
        }

        // Core language (already loaded with Monaco)
        if (this.coreLanguages.includes(language)) {
            this.loadedLanguages.add(language);
            console.log(`[MonacoLangLoader] ✅ Core language: ${language}`);
            return true;
        }

        // Currently loading
        if (this.loadingPromises.has(language)) {
            console.log(`[MonacoLangLoader] ⏳ Language loading: ${language}`);
            return await this.loadingPromises.get(language);
        }

        // Get module path
        const modulePath = this.languageModules[language];
        if (!modulePath) {
            console.warn(`[MonacoLangLoader] ⚠️ Unknown language: ${language}, using plaintext`);
            return false;
        }

        // Wait for Monaco to be ready
        if (!window.monaco) {
            console.warn(`[MonacoLangLoader] ⚠️ Monaco not ready yet`);
            await this._waitForMonaco();
        }

        // Start loading
        console.log(`[MonacoLangLoader] 📦 Loading language: ${language}`);
        const loadPromise = this._loadMonacoModule(modulePath, language);
        this.loadingPromises.set(language, loadPromise);

        try {
            await loadPromise;
            this.loadedLanguages.add(language);
            this.loadingPromises.delete(language);
            console.log(`[MonacoLangLoader] ✅ Language loaded: ${language}`);
            return true;
        } catch (error) {
            this.loadingPromises.delete(language);
            console.error(`[MonacoLangLoader] ❌ Failed to load language: ${language}`, error);
            return false;
        }
    }

    /**
     * Load Monaco module using AMD loader
     */
    _loadMonacoModule(modulePath, language) {
        return new Promise((resolve, reject) => {
            if (!window.require) {
                reject(new Error('AMD loader not available'));
                return;
            }

            try {
                window.require([modulePath], (module) => {
                    console.log(`[MonacoLangLoader] Module loaded: ${modulePath}`);
                    
                    // Register language if not already registered
                    const languages = monaco.languages.getLanguages();
                    const isRegistered = languages.some(l => l.id === language);
                    
                    if (!isRegistered && module.language) {
                        monaco.languages.register({ id: language });
                        monaco.languages.setMonarchTokensProvider(language, module.language);
                        console.log(`[MonacoLangLoader] Language registered: ${language}`);
                    }
                    
                    resolve();
                }, (error) => {
                    console.error(`[MonacoLangLoader] AMD load error:`, error);
                    reject(error);
                });
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Wait for Monaco to be ready
     */
    _waitForMonaco() {
        return new Promise((resolve) => {
            const check = () => {
                if (window.monaco) {
                    resolve();
                } else {
                    setTimeout(check, 100);
                }
            };
            check();
        });
    }

    /**
     * Preload common languages in background
     */
    preloadCommonLanguages() {
        const common = ['python', 'java', 'cpp', 'csharp', 'go', 'rust', 'php', 'ruby'];
        
        console.log(`[MonacoLangLoader] 🔄 Preloading ${common.length} common languages...`);
        
        // Use idle callback for low priority
        if ('requestIdleCallback' in window) {
            common.forEach(lang => {
                requestIdleCallback(() => this.loadLanguage(lang));
            });
        } else {
            setTimeout(() => {
                common.forEach(lang => this.loadLanguage(lang));
            }, 3000);
        }
    }

    /**
     * Get statistics
     */
    getStats() {
        return {
            totalLanguages: Object.keys(this.languageModules).length,
            loadedLanguages: this.loadedLanguages.size,
            loadingLanguages: this.loadingPromises.size,
            supportedLanguages: Object.keys(this.languageModules)
        };
    }
}

// Create global instance
window.monacoLanguageLoader = new MonacoLanguageLazyLoader();

console.log('[MonacoLangLoader] 🚀 Language lazy loader initialized');
console.log('[MonacoLangLoader] Supported languages:', Object.keys(window.monacoLanguageLoader.languageModules).length);

