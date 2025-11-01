/**
 * Compiler Panel - Integrated compilation system for MyCopilot++ IDE
 * Supports all 3 compiler tiers and 50+ languages
 */

class CompilerPanel {
    constructor() {
        this.compilerTiers = {
            native: { name: 'Native PE', available: true, languages: ['C', 'Rust', 'Go'] },
            universal: { name: 'Universal Compiler', available: true, languages: ['All 50+'] },
            omega: { name: 'Omega Enhanced', available: true, languages: ['All 50+ with optimizations'] }
        };
        
        this.supportedLanguages = [
            'C', 'C++', 'C#', 'Rust', 'Go', 'Python', 'JavaScript', 'TypeScript', 
            'Java', 'Kotlin', 'Swift', 'Objective-C', 'Ruby', 'PHP', 'Perl', 'Lua',
            'R', 'Julia', 'Scala', 'Clojure', 'Haskell', 'Elixir', 'Erlang', 'F#',
            'OCaml', 'Dart', 'Zig', 'Nim', 'Crystal', 'V', 'Odin', 'D', 'Pascal',
            'Fortran', 'COBOL', 'Ada', 'Lisp', 'Scheme', 'Racket', 'Prolog',
            'SQL', 'Shell', 'PowerShell', 'Batch', 'Assembly', 'WebAssembly'
        ];
        
        this.targetPlatforms = [
            { value: 'win64', label: 'Windows 64-bit', formats: ['PE', 'EXE'] },
            { value: 'linux', label: 'Linux 64-bit', formats: ['ELF'] },
            { value: 'macos', label: 'macOS (Intel)', formats: ['Mach-O'] },
            { value: 'android', label: 'Android', formats: ['APK'] },
            { value: 'ios', label: 'iOS', formats: ['IPA'] },
            { value: 'wasm', label: 'WebAssembly', formats: ['WASM'] }
        ];
        
        this.init();
    }
    
    async init() {
        console.log('[CompilerPanel] Initializing...');
        this.createPanel();
        this.bindEvents();
        await this.loadCompilers();
        console.log('[CompilerPanel] Ready');
    }
    
    async loadCompilers() {
        try {
            // Check if running in Electron environment
            if (window.electronAPI && window.electronAPI.invoke) {
                const compilers = await window.electronAPI.invoke('list-compilers');
                if (compilers && compilers.Languages) {
                    this.supportedLanguages = compilers.Languages;
                    console.log(`[CompilerPanel] Loaded ${compilers.Languages.length} languages`);
                }
            } else {
                // Browser fallback - use mock compilers
                this.supportedLanguages = [
                    { name: 'JavaScript', extensions: ['.js', '.mjs', '.jsx'], command: 'node' },
                    { name: 'TypeScript', extensions: ['.ts', '.tsx'], command: 'tsc' },
                    { name: 'Python', extensions: ['.py'], command: 'python' },
                    { name: 'C++', extensions: ['.cpp', '.cxx', '.cc'], command: 'g++' },
                    { name: 'C#', extensions: ['.cs'], command: 'dotnet' },
                    { name: 'Rust', extensions: ['.rs'], command: 'cargo' },
                    { name: 'Go', extensions: ['.go'], command: 'go' }
                ];
                console.log(`[CompilerPanel] Using mock compilers (${this.supportedLanguages.length} languages)`);
            }
        } catch (error) {
            console.error('[CompilerPanel] Failed to load compilers:', error);
            // Fallback to basic languages
            this.supportedLanguages = [
                { name: 'JavaScript', extensions: ['.js'], command: 'node' },
                { name: 'Python', extensions: ['.py'], command: 'python' }
            ];
        }
    }
    
    detectLanguageFromFile(filePath) {
        if (!filePath) return null;
        
        const extensionMap = {
            '.rs': 'Rust',
            '.c': 'C',
            '.cpp': 'C++',
            '.cc': 'C++',
            '.cxx': 'C++',
            '.h': 'C',
            '.hpp': 'C++',
            '.go': 'Go',
            '.py': 'Python',
            '.js': 'JavaScript',
            '.ts': 'TypeScript',
            '.java': 'Java',
            '.cs': 'C#',
            '.fs': 'F#',
            '.swift': 'Swift',
            '.kt': 'Kotlin',
            '.rb': 'Ruby',
            '.php': 'PHP',
            '.pl': 'Perl',
            '.lua': 'Lua',
            '.r': 'R',
            '.jl': 'Julia',
            '.scala': 'Scala',
            '.clj': 'Clojure',
            '.hs': 'Haskell',
            '.ml': 'OCaml',
            '.ex': 'Elixir',
            '.erl': 'Erlang',
            '.dart': 'Dart',
            '.zig': 'Zig',
            '.nim': 'Nim',
            '.cr': 'Crystal',
            '.v': 'V',
            '.d': 'D',
            '.pas': 'Pascal',
            '.f90': 'Fortran',
            '.cob': 'COBOL',
            '.ada': 'Ada',
            '.lisp': 'Lisp',
            '.scm': 'Scheme',
            '.rkt': 'Racket',
            '.asm': 'Assembly',
            '.wasm': 'WebAssembly'
        };
        
        const ext = filePath.substring(filePath.lastIndexOf('.')).toLowerCase();
        return extensionMap[ext] || null;
    }
    
    updateLanguageFromCurrentFile() {
        try {
            const activeTab = window.ide?.tabManager?.getActiveTab();
            if (activeTab && activeTab.path) {
                const detectedLang = this.detectLanguageFromFile(activeTab.path);
                if (detectedLang) {
                    const langSelect = document.getElementById('compilerLanguage');
                    if (langSelect) {
                        langSelect.value = detectedLang;
                        console.log(`[CompilerPanel] Auto-detected language: ${detectedLang}`);
                        this.log(`Auto-detected language: ${detectedLang} from ${activeTab.path}`);
                    }
                }
            }
        } catch (error) {
            console.error('[CompilerPanel] Failed to detect language:', error);
        }
    }
    
    createPanel() {
        const panel = document.createElement('div');
        panel.id = 'compilerPanel';
        panel.className = 'compiler-panel';
        panel.style.display = 'none';
        
        panel.innerHTML = `
            <div class="compiler-header">
                <h3>Omega Universal Compiler</h3>
                <button class="close-btn" onclick="window.compilerPanel.close()">✖</button>
            </div>
            
            <div class="compiler-content">
                <div class="compiler-tier-selector">
                    <label>Compiler Tier:</label>
                    <select id="compilerTier">
                        <option value="native">Tier 1: Native PE (Pure PowerShell)</option>
                        <option value="universal" selected>Tier 2: Universal Compiler (50+ langs)</option>
                        <option value="omega">Tier 3: Omega Enhanced (Production)</option>
                    </select>
                </div>
                
                <div class="compiler-options">
                    <div class="option-group">
                        <label>Language:</label>
                        <select id="compilerLanguage">
                            <option value="auto">Auto-Detect</option>
                            ${this.supportedLanguages.map(lang => 
                                `<option value="${lang.toLowerCase()}">${lang}</option>`
                            ).join('')}
                        </select>
                    </div>
                    
                    <div class="option-group">
                        <label>Target Platform:</label>
                        <select id="compilerTarget">
                            ${this.targetPlatforms.map(platform => 
                                `<option value="${platform.value}">${platform.label} (${platform.formats.join('/')})</option>`
                            ).join('')}
                        </select>
                    </div>
                    
                    <div class="option-group">
                        <label>Optimization:</label>
                        <select id="compilerOptimization">
                            <option value="none">None (Debug)</option>
                            <option value="o1">O1 (Basic)</option>
                            <option value="o2" selected>O2 (Recommended)</option>
                            <option value="o3">O3 (Aggressive)</option>
                            <option value="os">Os (Size)</option>
                        </select>
                    </div>
                    
                    <div class="option-group">
                        <label>Output Path:</label>
                        <input type="text" id="compilerOutput" placeholder="output.exe" value="output.exe" />
                        <button onclick="window.compilerPanel.browseOutput()">Browse...</button>
                    </div>
                </div>
                
                <div class="compiler-advanced">
                    <button class="toggle-advanced" onclick="this.nextElementSibling.classList.toggle('show')">
                        Advanced Options ▼
                    </button>
                    <div class="advanced-options">
                        <label><input type="checkbox" id="compilerDebugSymbols"> Generate Debug Symbols (PDB/DWARF)</label>
                        <label><input type="checkbox" id="compilerStaticLink" checked> Static Linking</label>
                        <label><input type="checkbox" id="compilerStripSymbols"> Strip Symbols (Smaller Size)</label>
                        <label><input type="checkbox" id="compilerMultiFile"> Multi-File Compilation</label>
                        <label><input type="checkbox" id="compilerCrossCompile"> Enable Cross-Compilation</label>
                    </div>
                </div>
                
                <div class="compiler-actions">
                    <button class="compile-btn" onclick="window.compilerPanel.compile()">
                        🚀 Compile
                    </button>
                    <button class="compile-run-btn" onclick="window.compilerPanel.compileAndRun()">
                        ▶️ Compile & Run
                    </button>
                    <button class="benchmark-btn" onclick="window.compilerPanel.benchmark()">
                        ⏱️ Benchmark
                    </button>
                </div>
                
                <div class="compiler-output">
                    <h4>Output:</h4>
                    <pre id="compilerOutputLog"></pre>
                </div>
                
                <div class="compiler-stats">
                    <div class="stat"><span class="label">Languages:</span> <span id="statLanguages">50+</span></div>
                    <div class="stat"><span class="label">Platforms:</span> <span id="statPlatforms">6</span></div>
                    <div class="stat"><span class="label">Last Compile:</span> <span id="statLastCompile">-</span></div>
                    <div class="stat"><span class="label">Build Time:</span> <span id="statBuildTime">-</span></div>
                </div>
            </div>
        `;
        
        document.body.appendChild(panel);
    }
    
    bindEvents() {
        // Tier selection changes available options
        document.getElementById('compilerTier')?.addEventListener('change', (e) => {
            this.updateTierOptions(e.target.value);
        });
        
        // Language auto-detection
        document.getElementById('compilerLanguage')?.addEventListener('change', (e) => {
            if (e.target.value === 'auto') {
                this.detectLanguageFromFile();
            }
        });
    }
    
    updateTierOptions(tier) {
        const langSelect = document.getElementById('compilerLanguage');
        const optimizationSelect = document.getElementById('compilerOptimization');
        
        switch(tier) {
            case 'native':
                // Native PE - limited options
                optimizationSelect.value = 'none';
                optimizationSelect.disabled = true;
                break;
            case 'universal':
                optimizationSelect.disabled = false;
                break;
            case 'omega':
                optimizationSelect.disabled = false;
                break;
        }
        
        this.log(`Compiler tier changed to: ${this.compilerTiers[tier].name}`);
    }
    
    async compile() {
        const tier = document.getElementById('compilerTier').value;
        const language = document.getElementById('compilerLanguage').value;
        const target = document.getElementById('compilerTarget').value;
        const optimization = document.getElementById('compilerOptimization').value;
        const outputPath = document.getElementById('compilerOutput').value;
        
        this.log(`Starting compilation...`);
        this.log(`Tier: ${tier}, Language: ${language}, Target: ${target}`);
        
        const startTime = Date.now();
        
        try {
            // Get current file content
            const content = window.ide?.editorManager?.getValue() || '';
            if (!content.trim()) {
                throw new Error('No code to compile');
            }
            
            const activeTab = window.ide?.tabManager?.getActiveTab();
            const filePath = activeTab?.path || 'temp.code';
            
            // Compile based on tier
            let result;
            switch(tier) {
                case 'native':
                    result = await this.compileNativePE(content, outputPath);
                    break;
                case 'universal':
                    result = await this.compileUniversal(content, language, target, outputPath);
                    break;
                case 'omega':
                    result = await this.compileOmega(filePath, outputPath, optimization);
                    break;
            }
            
            const buildTime = Date.now() - startTime;
            
            if (result.success) {
                this.log(`✅ Compilation successful! (${buildTime}ms)`);
                this.log(`Output: ${result.outputPath}`);
                
                document.getElementById('statLastCompile').textContent = new Date().toLocaleTimeString();
                document.getElementById('statBuildTime').textContent = `${buildTime}ms`;
                
                window.ide?.showNotification(`Compiled successfully in ${buildTime}ms`);
            } else {
                this.log(`❌ Compilation failed: ${result.error}`);
                window.ide?.showNotification(`Compilation failed: ${result.error}`);
            }
        } catch (error) {
            this.log(`❌ Error: ${error.message}`);
            console.error('[CompilerPanel] Compilation error:', error);
            window.ide?.showNotification(`Compilation error: ${error.message}`);
        }
    }
    
    async compileNativePE(content, outputPath) {
        this.log('Using Native PE compiler (Tier 1)...');
        
        // Call PowerShell Native PE generator
        const script = `
            Import-Module .\\Modules\\NativePE.psm1 -Force
            New-NativePE -OutputPath "${outputPath}" -ExitCode 0
        `;
        
        const result = await window.electronAPI.executePowerShell(script);
        
        return {
            success: result.exitCode === 0,
            outputPath: outputPath,
            error: result.error
        };
    }
    
    async compileUniversal(content, language, target, outputPath) {
        this.log('Using Universal Compiler (Tier 2)...');
        this.log(`Compiling ${language} code for ${target}...`);
        
        try {
            const result = await window.electronAPI.invoke('compile-code', {
                language: language,
                source: content,
                target: target,
                outputFile: outputPath
            });
            
            if (result.stdout) {
                this.log(result.stdout);
            }
            if (result.stderr) {
                this.log('Warnings/Info: ' + result.stderr);
            }
            
            return {
                success: result.success,
                outputPath: outputPath,
                error: result.error
            };
        } catch (error) {
            this.log(`Error: ${error.message}`);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    async compileOmega(inputPath, outputPath, optimization) {
        this.log('Using Omega Enhanced (Tier 3)...');
        
        const script = `
            Import-Module .\\Modules\\OmegaBuild-Universal-Enhanced.psm1 -Force
            Invoke-OmegaBuild -InputFile "${inputPath}" -OutputFile "${outputPath}" -Optimization ${optimization}
        `;
        
        const result = await window.electronAPI.executePowerShell(script);
        
        return {
            success: result.exitCode === 0,
            outputPath: outputPath,
            error: result.error
        };
    }
    
    async compileAndRun() {
        await this.compile();
        
        const outputPath = document.getElementById('compilerOutput').value;
        
        this.log(`\nRunning: ${outputPath}`);
        
        // Execute the compiled binary
        if (window.electronAPI && window.electronAPI.executeFile) {
            const result = await window.electronAPI.executeFile(outputPath);
            this.log(result.output || result.error || 'Execution complete');
        } else {
            this.log('Cannot run - Electron API not available');
        }
    }
    
    async benchmark() {
        this.log('Running benchmark across all tiers...\n');
        
        const content = window.ide?.editorManager?.getValue() || 'print("test")';
        const times = [];
        
        for (const tier of ['native', 'universal', 'omega']) {
            const start = Date.now();
            
            document.getElementById('compilerTier').value = tier;
            await this.compile();
            
            const elapsed = Date.now() - start;
            times.push({ tier, time: elapsed });
            
            this.log(`${tier}: ${elapsed}ms\n`);
        }
        
        this.log('\nBenchmark Results:');
        times.sort((a, b) => a.time - b.time);
        times.forEach((t, i) => {
            this.log(`${i + 1}. ${t.tier}: ${t.time}ms`);
        });
    }
    
    detectLanguageFromFile() {
        const activeTab = window.ide?.tabManager?.getActiveTab();
        if (activeTab && activeTab.language) {
            document.getElementById('compilerLanguage').value = activeTab.language;
            this.log(`Auto-detected language: ${activeTab.language}`);
        }
    }
    
    browseOutput() {
        if (window.electronAPI && window.electronAPI.showSaveDialog) {
            window.electronAPI.showSaveDialog({
                title: 'Save Compiled Output',
                defaultPath: 'output.exe',
                filters: [
                    { name: 'Executables', extensions: ['exe', 'elf', 'bin'] },
                    { name: 'All Files', extensions: ['*'] }
                ]
            }).then(result => {
                if (!result.canceled) {
                    document.getElementById('compilerOutput').value = result.filePath;
                }
            });
        }
    }
    
    log(message) {
        const logEl = document.getElementById('compilerOutputLog');
        if (logEl) {
            logEl.textContent += message + '\n';
            logEl.scrollTop = logEl.scrollHeight;
        }
        console.log(`[CompilerPanel] ${message}`);
    }
    
    clearLog() {
        const logEl = document.getElementById('compilerOutputLog');
        if (logEl) logEl.textContent = '';
    }
    
    toggle() {
        const panel = document.getElementById('compilerPanel');
        if (panel) {
            const isShowing = panel.style.display === 'block';
            panel.style.display = isShowing ? 'none' : 'block';
            
            if (!isShowing) {
                this.updateLanguageFromCurrentFile();
            }
        }
    }
    
    close() {
        document.getElementById('compilerPanel').style.display = 'none';
    }
}

// Initialize
if (typeof window !== 'undefined') {
    window.compilerPanel = new CompilerPanel();
    console.log('[CompilerPanel] Global instance created');
}
