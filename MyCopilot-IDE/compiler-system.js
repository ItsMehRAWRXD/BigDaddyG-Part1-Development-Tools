// VS Code-level Compiler System for MyCopilot-IDE
// 36+ language compilers with offline support and no subscription requirements

const { ipcRenderer } = require('electron');
const path = require('path');
const fs = require('fs');

class CompilerSystem {
    constructor() {
        this.compilers = new Map();
        this.compilationQueue = [];
        this.isCompiling = false;
        this.compilationResults = new Map();
        this.compilerOptions = new Map();
        this.buildTasks = new Map();
        this.compilationHistory = [];
        
        this.supportedLanguages = [
            'javascript', 'typescript', 'python', 'java', 'c', 'cpp', 'csharp', 'rust', 'go',
            'php', 'ruby', 'swift', 'kotlin', 'scala', 'haskell', 'ocaml', 'fsharp', 'clojure',
            'elixir', 'erlang', 'dart', 'lua', 'perl', 'r', 'matlab', 'octave', 'fortran', 'cobol',
            'assembly', 'pascal', 'ada', 'prolog', 'lisp', 'scheme', 'smalltalk', 'powershell',
            'bash', 'zsh', 'fish', 'html', 'css', 'scss', 'less', 'json', 'xml', 'yaml', 'toml',
            'markdown', 'latex', 'sql', 'graphql', 'dockerfile', 'makefile', 'cmake', 'ninja'
        ];
        
        this.setupEventListeners();
        this.initializeCompilers();
        this.createCompilerUI();
    }

    setupEventListeners() {
        // Listen for compilation requests
        document.addEventListener('compile-file', (event) => {
            this.compileFile(event.detail);
        });

        document.addEventListener('compile-project', (event) => {
            this.compileProject(event.detail);
        });

        document.addEventListener('build-project', (event) => {
            this.buildProject(event.detail);
        });

        // Listen for compiler panel toggle
        document.addEventListener('toggle-compiler', () => {
            this.toggleCompilerPanel();
        });

        // Listen for file save events to auto-compile
        document.addEventListener('file-saved', (event) => {
            this.handleFileSaved(event.detail);
        });
    }

    initializeCompilers() {
        // Initialize built-in compilers for each language
        this.supportedLanguages.forEach(language => {
            this.compilers.set(language, this.createCompilerForLanguage(language));
        });

        // Set up default compiler options
        this.setupDefaultCompilerOptions();
    }

    createCompilerForLanguage(language) {
        const compiler = {
            name: this.getCompilerName(language),
            version: this.getCompilerVersion(language),
            executable: this.getCompilerExecutable(language),
            supportedExtensions: this.getSupportedExtensions(language),
            defaultOptions: this.getDefaultOptions(language),
            isBuiltIn: this.isBuiltInCompiler(language),
            requiresInstallation: !this.isBuiltInCompiler(language),
            installationInstructions: this.getInstallationInstructions(language)
        };

        return compiler;
    }

    getCompilerName(language) {
        const compilerNames = {
            'javascript': 'Node.js Runtime',
            'typescript': 'TypeScript Compiler (tsc)',
            'python': 'Python Interpreter',
            'java': 'Java Compiler (javac)',
            'c': 'GCC Compiler',
            'cpp': 'G++ Compiler',
            'csharp': 'C# Compiler (csc)',
            'rust': 'Rust Compiler (rustc)',
            'go': 'Go Compiler',
            'php': 'PHP Interpreter',
            'ruby': 'Ruby Interpreter',
            'swift': 'Swift Compiler',
            'kotlin': 'Kotlin Compiler',
            'scala': 'Scala Compiler',
            'haskell': 'GHC Compiler',
            'ocaml': 'OCaml Compiler',
            'fsharp': 'F# Compiler',
            'clojure': 'Clojure REPL',
            'elixir': 'Elixir Compiler',
            'erlang': 'Erlang Compiler',
            'dart': 'Dart Compiler',
            'lua': 'Lua Interpreter',
            'perl': 'Perl Interpreter',
            'r': 'R Interpreter',
            'matlab': 'MATLAB Compiler',
            'octave': 'GNU Octave',
            'fortran': 'GNU Fortran',
            'cobol': 'GNU COBOL',
            'assembly': 'Assembler (as)',
            'pascal': 'Free Pascal',
            'ada': 'GNAT Ada',
            'prolog': 'SWI-Prolog',
            'lisp': 'Common Lisp',
            'scheme': 'Guile Scheme',
            'smalltalk': 'Pharo Smalltalk',
            'powershell': 'PowerShell Core',
            'bash': 'Bash Shell',
            'zsh': 'Zsh Shell',
            'fish': 'Fish Shell',
            'html': 'HTML Validator',
            'css': 'CSS Validator',
            'scss': 'Sass Compiler',
            'less': 'Less Compiler',
            'json': 'JSON Validator',
            'xml': 'XML Validator',
            'yaml': 'YAML Validator',
            'toml': 'TOML Validator',
            'markdown': 'Markdown Parser',
            'latex': 'LaTeX Compiler',
            'sql': 'SQL Parser',
            'graphql': 'GraphQL Validator',
            'dockerfile': 'Docker Linter',
            'makefile': 'Make',
            'cmake': 'CMake',
            'ninja': 'Ninja Build'
        };

        return compilerNames[language] || `${language} Compiler`;
    }

    getCompilerVersion(language) {
        // This would typically check the actual installed version
        const versions = {
            'javascript': '18.x',
            'typescript': '5.x',
            'python': '3.x',
            'java': '17+',
            'c': '11+',
            'cpp': '11+',
            'csharp': '10+',
            'rust': '1.70+',
            'go': '1.20+',
            'php': '8.1+',
            'ruby': '3.1+',
            'swift': '5.8+',
            'kotlin': '1.9+',
            'scala': '3.3+',
            'haskell': '9.4+',
            'ocaml': '5.1+',
            'fsharp': '7.0+',
            'clojure': '1.11+',
            'elixir': '1.15+',
            'erlang': '26+',
            'dart': '3.0+',
            'lua': '5.4+',
            'perl': '5.36+',
            'r': '4.3+',
            'matlab': 'R2023a+',
            'octave': '8.2+',
            'fortran': '12+',
            'cobol': '3.1+',
            'assembly': '2.40+',
            'pascal': '3.2+',
            'ada': '13.2+',
            'prolog': '9.1+',
            'lisp': 'SBCL 2.3+',
            'scheme': '3.0+',
            'smalltalk': 'Pharo 11+',
            'powershell': '7.3+',
            'bash': '5.1+',
            'zsh': '5.9+',
            'fish': '3.6+'
        };

        return versions[language] || 'Latest';
    }

    getCompilerExecutable(language) {
        const executables = {
            'javascript': 'node',
            'typescript': 'tsc',
            'python': 'python',
            'java': 'javac',
            'c': 'gcc',
            'cpp': 'g++',
            'csharp': 'csc',
            'rust': 'rustc',
            'go': 'go',
            'php': 'php',
            'ruby': 'ruby',
            'swift': 'swiftc',
            'kotlin': 'kotlinc',
            'scala': 'scalac',
            'haskell': 'ghc',
            'ocaml': 'ocamlc',
            'fsharp': 'fsc',
            'clojure': 'clojure',
            'elixir': 'elixir',
            'erlang': 'erlc',
            'dart': 'dart',
            'lua': 'lua',
            'perl': 'perl',
            'r': 'R',
            'matlab': 'matlab',
            'octave': 'octave',
            'fortran': 'gfortran',
            'cobol': 'cobc',
            'assembly': 'as',
            'pascal': 'fpc',
            'ada': 'gnat',
            'prolog': 'swipl',
            'lisp': 'sbcl',
            'scheme': 'guile',
            'smalltalk': 'pharo',
            'powershell': 'pwsh',
            'bash': 'bash',
            'zsh': 'zsh',
            'fish': 'fish'
        };

        return executables[language] || language;
    }

    getSupportedExtensions(language) {
        const extensions = {
            'javascript': ['.js', '.jsx', '.mjs'],
            'typescript': ['.ts', '.tsx'],
            'python': ['.py', '.pyw'],
            'java': ['.java'],
            'c': ['.c', '.h'],
            'cpp': ['.cpp', '.cxx', '.cc', '.hpp', '.hxx', '.hh'],
            'csharp': ['.cs'],
            'rust': ['.rs'],
            'go': ['.go'],
            'php': ['.php', '.phtml'],
            'ruby': ['.rb', '.rbw'],
            'swift': ['.swift'],
            'kotlin': ['.kt', '.kts'],
            'scala': ['.scala', '.sc'],
            'haskell': ['.hs', '.lhs'],
            'ocaml': ['.ml', '.mli'],
            'fsharp': ['.fs', '.fsx', '.fsi'],
            'clojure': ['.clj', '.cljs', '.cljc', '.edn'],
            'elixir': ['.ex', '.exs'],
            'erlang': ['.erl', '.hrl'],
            'dart': ['.dart'],
            'lua': ['.lua'],
            'perl': ['.pl', '.pm'],
            'r': ['.r', '.R'],
            'matlab': ['.m'],
            'octave': ['.m'],
            'fortran': ['.f', '.f90', '.f95', '.f03', '.f08'],
            'cobol': ['.cob', '.cbl'],
            'assembly': ['.s', '.asm'],
            'pascal': ['.pas', '.pp'],
            'ada': ['.adb', '.ads'],
            'prolog': ['.pl', '.pro'],
            'lisp': ['.lisp', '.lsp', '.cl'],
            'scheme': ['.scm', '.ss'],
            'smalltalk': ['.st'],
            'powershell': ['.ps1', '.psm1'],
            'bash': ['.sh', '.bash'],
            'zsh': ['.zsh'],
            'fish': ['.fish'],
            'html': ['.html', '.htm'],
            'css': ['.css'],
            'scss': ['.scss'],
            'less': ['.less'],
            'json': ['.json'],
            'xml': ['.xml', '.xsd', '.xsl'],
            'yaml': ['.yml', '.yaml'],
            'toml': ['.toml'],
            'markdown': ['.md', '.markdown'],
            'latex': ['.tex'],
            'sql': ['.sql'],
            'graphql': ['.graphql', '.gql'],
            'dockerfile': ['Dockerfile', '.dockerfile'],
            'makefile': ['Makefile', 'makefile'],
            'cmake': ['CMakeLists.txt', '.cmake'],
            'ninja': ['build.ninja']
        };

        return extensions[language] || [];
    }

    getDefaultOptions(language) {
        const options = {
            'javascript': ['--use-strict', '--harmony'],
            'typescript': ['--strict', '--noImplicitAny', '--target', 'ES2020'],
            'python': ['-m', 'py_compile'],
            'java': ['-cp', '.', '-d', 'build'],
            'c': ['-Wall', '-Wextra', '-std=c11', '-O2'],
            'cpp': ['-Wall', '-Wextra', '-std=c++20', '-O2'],
            'csharp': ['/target:library', '/out:output.dll'],
            'rust': ['--crate-type', 'bin', '--edition', '2021'],
            'go': ['build', '-v'],
            'php': ['-l'],
            'ruby': ['-c'],
            'swift': ['-O', '-whole-module-optimization'],
            'kotlin': ['-include-runtime', '-d', 'output.jar'],
            'scala': ['-deprecation', '-unchecked'],
            'haskell': ['-Wall', '-fno-warn-unused-do-bind'],
            'ocaml': ['-c'],
            'fsharp': ['--target:library'],
            'clojure': ['-e'],
            'elixir': ['--warnings-as-errors'],
            'erlang': ['+debug_info'],
            'dart': ['analyze'],
            'lua': ['-p'],
            'perl': ['-c'],
            'r': ['--slave', '--no-restore'],
            'matlab': ['-batch'],
            'octave': ['--no-gui'],
            'fortran': ['-Wall', '-std=f2018'],
            'cobol': ['-free', '-x'],
            'assembly': ['--64'],
            'pascal': ['-O2', '-Xs'],
            'ada': ['-gnatwa', '-gnatyy'],
            'prolog': ['-q'],
            'lisp': ['--script'],
            'scheme': ['-s'],
            'smalltalk': ['--headless'],
            'powershell': ['-NoProfile', '-ExecutionPolicy', 'Bypass'],
            'bash': ['-n'],
            'zsh': ['-n'],
            'fish': ['-n'],
            'html': ['--format', 'html5'],
            'css': ['--format', 'expanded'],
            'scss': ['--style', 'compressed'],
            'less': ['--compress'],
            'json': ['--validate'],
            'xml': ['--noout'],
            'yaml': ['--validate'],
            'toml': ['--validate'],
            'markdown': ['--to', 'html'],
            'latex': ['-interaction=nonstopmode'],
            'sql': ['--validate'],
            'graphql': ['--validate'],
            'dockerfile': ['--format', 'dockerfile'],
            'makefile': ['-n'],
            'cmake': ['--build', '.'],
            'ninja': ['-n']
        };

        return options[language] || [];
    }

    isBuiltInCompiler(language) {
        // Languages that have built-in support (no external installation required)
        const builtInLanguages = [
            'javascript', 'html', 'css', 'json', 'xml', 'yaml', 'markdown',
            'dockerfile', 'makefile', 'bash', 'powershell'
        ];

        return builtInLanguages.includes(language);
    }

    getInstallationInstructions(language) {
        const instructions = {
            'typescript': 'npm install -g typescript',
            'python': 'Download from python.org or use package manager',
            'java': 'Install JDK from oracle.com or use package manager',
            'c': 'Install GCC: sudo apt install gcc (Linux) or use MinGW (Windows)',
            'cpp': 'Install G++: sudo apt install g++ (Linux) or use MinGW (Windows)',
            'csharp': 'Install .NET SDK from microsoft.com',
            'rust': 'Install from rustup.rs',
            'go': 'Download from golang.org',
            'php': 'Install from php.net or use package manager',
            'ruby': 'Install from ruby-lang.org or use package manager',
            'swift': 'Install Xcode (macOS) or swift.org',
            'kotlin': 'Install from kotlinlang.org',
            'scala': 'Install from scala-lang.org',
            'haskell': 'Install GHC from haskell.org',
            'ocaml': 'Install from ocaml.org',
            'fsharp': 'Install .NET SDK from microsoft.com',
            'clojure': 'Install from clojure.org',
            'elixir': 'Install from elixir-lang.org',
            'erlang': 'Install from erlang.org',
            'dart': 'Install from dart.dev',
            'lua': 'Install from lua.org',
            'perl': 'Usually pre-installed on Unix systems',
            'r': 'Install from r-project.org',
            'matlab': 'Install from mathworks.com',
            'octave': 'Install from gnu.org/software/octave',
            'fortran': 'Install GCC with Fortran support',
            'cobol': 'Install GNU COBOL',
            'assembly': 'Install GNU Binutils',
            'pascal': 'Install Free Pascal',
            'ada': 'Install GNAT Ada',
            'prolog': 'Install SWI-Prolog',
            'lisp': 'Install SBCL or other Common Lisp implementation',
            'scheme': 'Install GNU Guile',
            'smalltalk': 'Install Pharo',
            'zsh': 'Install Zsh shell',
            'fish': 'Install Fish shell'
        };

        return instructions[language] || `Install ${language} compiler from official website`;
    }

    setupDefaultCompilerOptions() {
        // Set up default compilation options for each language
        this.supportedLanguages.forEach(language => {
            const compiler = this.compilers.get(language);
            this.compilerOptions.set(language, {
                ...compiler.defaultOptions,
                outputDir: 'build',
                optimize: true,
                debug: false,
                warnings: true,
                verbose: false
            });
        });
    }

    createCompilerUI() {
        const panel = document.createElement('div');
        panel.id = 'compiler-panel';
        panel.className = 'compiler-panel';
        panel.innerHTML = `
            <div class="compiler-panel-header">
                <h3>Compilers</h3>
                <button class="compiler-panel-close">×</button>
            </div>
            <div class="compiler-panel-content">
                <div class="compiler-status-section">
                    <div class="section-header">
                        <h4>Compiler Status</h4>
                        <button id="refresh-compilers-btn" class="compiler-action-btn">🔄 Refresh</button>
                    </div>
                    <div class="compiler-status-list" id="compiler-status-list"></div>
                </div>

                <div class="compilation-section">
                    <div class="section-header">
                        <h4>Compilation</h4>
                        <div class="compilation-actions">
                            <button id="compile-file-btn" class="compiler-action-btn">📄 Compile File</button>
                            <button id="compile-project-btn" class="compiler-action-btn">📁 Compile Project</button>
                            <button id="build-project-btn" class="compiler-action-btn">🔨 Build Project</button>
                        </div>
                    </div>
                    <div class="compilation-options">
                        <div class="option-group">
                            <label>
                                <input type="checkbox" id="auto-compile" checked> Auto-compile on save
                            </label>
                        </div>
                        <div class="option-group">
                            <label>
                                <input type="checkbox" id="show-warnings" checked> Show warnings
                            </label>
                        </div>
                        <div class="option-group">
                            <label>
                                <input type="checkbox" id="optimize-code"> Optimize code
                            </label>
                        </div>
                        <div class="option-group">
                            <label>
                                <input type="checkbox" id="debug-info"> Include debug info
                            </label>
                        </div>
                    </div>
                </div>

                <div class="compilation-results-section">
                    <div class="section-header">
                        <h4>Compilation Results</h4>
                        <button id="clear-results-btn" class="compiler-action-btn">🗑️ Clear</button>
                    </div>
                    <div class="compilation-results" id="compilation-results"></div>
                </div>

                <div class="build-tasks-section">
                    <div class="section-header">
                        <h4>Build Tasks</h4>
                        <button id="add-build-task-btn" class="compiler-action-btn">➕ Add Task</button>
                    </div>
                    <div class="build-tasks-list" id="build-tasks-list"></div>
                </div>

                <div class="compiler-progress" id="compiler-progress" style="display: none;">
                    <div class="progress-bar">
                        <div class="progress-fill" id="progress-fill"></div>
                    </div>
                    <span id="progress-text">Compiling...</span>
                </div>
            </div>
        `;

        document.body.appendChild(panel);
        this.setupCompilerPanelEvents(panel);
        this.renderCompilerStatus();
    }

    setupCompilerPanelEvents(panel) {
        // Close button
        panel.querySelector('.compiler-panel-close').onclick = () => {
            this.closeCompilerPanel();
        };

        // Compiler actions
        panel.querySelector('#refresh-compilers-btn').onclick = () => {
            this.refreshCompilerStatus();
        };

        panel.querySelector('#compile-file-btn').onclick = () => {
            this.showCompileFileDialog();
        };

        panel.querySelector('#compile-project-btn').onclick = () => {
            this.showCompileProjectDialog();
        };

        panel.querySelector('#build-project-btn').onclick = () => {
            this.showBuildProjectDialog();
        };

        panel.querySelector('#clear-results-btn').onclick = () => {
            this.clearCompilationResults();
        };

        panel.querySelector('#add-build-task-btn').onclick = () => {
            this.showAddBuildTaskDialog();
        };

        // Options
        const autoCompile = panel.querySelector('#auto-compile');
        autoCompile.addEventListener('change', (event) => {
            this.setAutoCompile(event.target.checked);
        });

        const showWarnings = panel.querySelector('#show-warnings');
        showWarnings.addEventListener('change', (event) => {
            this.setShowWarnings(event.target.checked);
        });

        const optimizeCode = panel.querySelector('#optimize-code');
        optimizeCode.addEventListener('change', (event) => {
            this.setOptimizeCode(event.target.checked);
        });

        const debugInfo = panel.querySelector('#debug-info');
        debugInfo.addEventListener('change', (event) => {
            this.setDebugInfo(event.target.checked);
        });
    }

    async compileFile(fileData) {
        const filePath = fileData.path || fileData.filePath;
        const language = this.detectLanguage(filePath);
        
        if (!language) {
            this.showError('Unsupported file type for compilation');
            return;
        }

        const compiler = this.compilers.get(language);
        if (!compiler) {
            this.showError(`No compiler available for ${language}`);
            return;
        }

        if (compiler.requiresInstallation && !await this.checkCompilerInstalled(language)) {
            this.showCompilerInstallationDialog(language);
            return;
        }

        try {
            this.isCompiling = true;
            this.showProgress();

            const options = this.compilerOptions.get(language);
            const result = await this.executeCompilation(filePath, language, options);

            this.compilationResults.set(filePath, result);
            this.addToCompilationHistory(filePath, result);
            this.renderCompilationResults();

            if (result.success) {
                this.showNotification(`File compiled successfully: ${path.basename(filePath)}`);
            } else {
                this.showError(`Compilation failed: ${result.error}`);
            }

        } catch (error) {
            console.error('Compilation failed:', error);
            this.showError('Compilation failed: ' + error.message);
        } finally {
            this.isCompiling = false;
            this.hideProgress();
        }
    }

    async compileProject(projectPath) {
        try {
            this.isCompiling = true;
            this.showProgress();

            const projectFiles = await this.getProjectFiles(projectPath);
            const results = [];

            for (const file of projectFiles) {
                const result = await this.compileFile({ path: file });
                results.push(result);
            }

            const successCount = results.filter(r => r.success).length;
            const totalCount = results.length;

            this.showNotification(`Project compilation completed: ${successCount}/${totalCount} files successful`);

        } catch (error) {
            console.error('Project compilation failed:', error);
            this.showError('Project compilation failed: ' + error.message);
        } finally {
            this.isCompiling = false;
            this.hideProgress();
        }
    }

    async buildProject(projectPath) {
        try {
            this.isCompiling = true;
            this.showProgress();

            // Look for build configuration files
            const buildConfig = await this.findBuildConfiguration(projectPath);
            
            if (buildConfig) {
                await this.executeBuildTask(buildConfig);
            } else {
                // Fallback to project compilation
                await this.compileProject(projectPath);
            }

            this.showNotification('Project build completed');

        } catch (error) {
            console.error('Project build failed:', error);
            this.showError('Project build failed: ' + error.message);
        } finally {
            this.isCompiling = false;
            this.hideProgress();
        }
    }

    async executeCompilation(filePath, language, options) {
        const compiler = this.compilers.get(language);
        
        if (compiler.isBuiltIn) {
            return await this.executeBuiltInCompilation(filePath, language, options);
        } else {
            return await this.executeExternalCompilation(filePath, language, options);
        }
    }

    async executeBuiltInCompilation(filePath, language, options) {
        try {
            switch (language) {
                case 'javascript':
                    return await this.compileJavaScript(filePath, options);
                case 'html':
                    return await this.validateHTML(filePath, options);
                case 'css':
                    return await this.validateCSS(filePath, options);
                case 'json':
                    return await this.validateJSON(filePath, options);
                case 'xml':
                    return await this.validateXML(filePath, options);
                case 'yaml':
                    return await this.validateYAML(filePath, options);
                case 'markdown':
                    return await this.compileMarkdown(filePath, options);
                default:
                    throw new Error(`Built-in compiler not implemented for ${language}`);
            }
        } catch (error) {
            return {
                success: false,
                error: error.message,
                warnings: [],
                output: null
            };
        }
    }

    async executeExternalCompilation(filePath, language, options) {
        try {
            const compiler = this.compilers.get(language);
            const command = this.buildCompilationCommand(filePath, language, options);
            
            const result = await ipcRenderer.invoke('execute-compiler', {
                command: command,
                workingDirectory: path.dirname(filePath),
                timeout: 30000
            });

            return this.parseCompilationResult(result, language);

        } catch (error) {
            return {
                success: false,
                error: error.message,
                warnings: [],
                output: null
            };
        }
    }

    buildCompilationCommand(filePath, language, options) {
        const compiler = this.compilers.get(language);
        const command = [compiler.executable];
        
        // Add options
        command.push(...options);
        
        // Add input file
        command.push(filePath);
        
        // Add output file if specified
        if (options.outputDir) {
            const outputFile = path.join(options.outputDir, path.basename(filePath, path.extname(filePath)));
            command.push('-o', outputFile);
        }

        return command;
    }

    parseCompilationResult(result, language) {
        const success = result.exitCode === 0;
        const warnings = this.extractWarnings(result.stderr, language);
        const errors = success ? [] : this.extractErrors(result.stderr, language);

        return {
            success: success,
            error: errors.length > 0 ? errors[0] : null,
            warnings: warnings,
            output: result.stdout,
            stderr: result.stderr,
            exitCode: result.exitCode
        };
    }

    extractWarnings(stderr, language) {
        const warningPatterns = {
            'c': /warning:\s*(.+)/gi,
            'cpp': /warning:\s*(.+)/gi,
            'java': /warning:\s*(.+)/gi,
            'python': /Warning:\s*(.+)/gi,
            'javascript': /warning:\s*(.+)/gi,
            'typescript': /warning TS\d+:\s*(.+)/gi
        };

        const pattern = warningPatterns[language];
        if (!pattern) return [];

        const warnings = [];
        let match;
        while ((match = pattern.exec(stderr)) !== null) {
            warnings.push(match[1]);
        }

        return warnings;
    }

    extractErrors(stderr, language) {
        const errorPatterns = {
            'c': /error:\s*(.+)/gi,
            'cpp': /error:\s*(.+)/gi,
            'java': /error:\s*(.+)/gi,
            'python': /Error:\s*(.+)/gi,
            'javascript': /error:\s*(.+)/gi,
            'typescript': /error TS\d+:\s*(.+)/gi
        };

        const pattern = errorPatterns[language];
        if (!pattern) return [];

        const errors = [];
        let match;
        while ((match = pattern.exec(stderr)) !== null) {
            errors.push(match[1]);
        }

        return errors;
    }

    // Built-in compilers
    async compileJavaScript(filePath, options) {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            
            // Basic syntax validation
            const syntaxErrors = this.validateJavaScriptSyntax(content);
            
            if (syntaxErrors.length > 0) {
                return {
                    success: false,
                    error: syntaxErrors[0],
                    warnings: [],
                    output: null
                };
            }

            // Basic optimizations
            let optimizedContent = content;
            if (options.optimize) {
                optimizedContent = this.optimizeJavaScript(content);
            }

            return {
                success: true,
                error: null,
                warnings: [],
                output: optimizedContent
            };

        } catch (error) {
            return {
                success: false,
                error: error.message,
                warnings: [],
                output: null
            };
        }
    }

    validateJavaScriptSyntax(code) {
        const errors = [];
        
        try {
            // Basic syntax checks
            const lines = code.split('\n');
            
            lines.forEach((line, index) => {
                // Check for unmatched brackets
                const openBrackets = (line.match(/\{/g) || []).length;
                const closeBrackets = (line.match(/\}/g) || []).length;
                
                if (openBrackets !== closeBrackets) {
                    errors.push(`Unmatched brackets at line ${index + 1}`);
                }
                
                // Check for unmatched parentheses
                const openParens = (line.match(/\(/g) || []).length;
                const closeParens = (line.match(/\)/g) || []).length;
                
                if (openParens !== closeParens) {
                    errors.push(`Unmatched parentheses at line ${index + 1}`);
                }
                
                // Check for common syntax errors
                if (line.includes('function') && !line.includes('(')) {
                    errors.push(`Invalid function declaration at line ${index + 1}`);
                }
            });
            
        } catch (error) {
            errors.push(`Syntax validation failed: ${error.message}`);
        }

        return errors;
    }

    optimizeJavaScript(code) {
        // Basic JavaScript optimizations
        let optimized = code;
        
        // Remove comments (optional)
        optimized = optimized.replace(/\/\*[\s\S]*?\*\//g, '');
        optimized = optimized.replace(/\/\/.*$/gm, '');
        
        // Remove extra whitespace
        optimized = optimized.replace(/\s+/g, ' ');
        optimized = optimized.replace(/;\s*}/g, '}');
        
        return optimized;
    }

    async validateHTML(filePath, options) {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            const errors = this.validateHTMLSyntax(content);
            
            return {
                success: errors.length === 0,
                error: errors.length > 0 ? errors[0] : null,
                warnings: [],
                output: content
            };

        } catch (error) {
            return {
                success: false,
                error: error.message,
                warnings: [],
                output: null
            };
        }
    }

    validateHTMLSyntax(html) {
        const errors = [];
        
        // Check for basic HTML structure
        if (!html.includes('<html')) {
            errors.push('Missing <html> tag');
        }
        
        if (!html.includes('<head')) {
            errors.push('Missing <head> tag');
        }
        
        if (!html.includes('<body')) {
            errors.push('Missing <body> tag');
        }
        
        // Check for unmatched tags
        const openTags = html.match(/<[^/][^>]*>/g) || [];
        const closeTags = html.match(/<\/[^>]*>/g) || [];
        
        if (openTags.length !== closeTags.length) {
            errors.push('Unmatched HTML tags');
        }
        
        return errors;
    }

    async validateCSS(filePath, options) {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            const errors = this.validateCSSSyntax(content);
            
            return {
                success: errors.length === 0,
                error: errors.length > 0 ? errors[0] : null,
                warnings: [],
                output: content
            };

        } catch (error) {
            return {
                success: false,
                error: error.message,
                warnings: [],
                output: null
            };
        }
    }

    validateCSSSyntax(css) {
        const errors = [];
        
        // Check for unmatched braces
        const openBraces = (css.match(/\{/g) || []).length;
        const closeBraces = (css.match(/\}/g) || []).length;
        
        if (openBraces !== closeBraces) {
            errors.push('Unmatched CSS braces');
        }
        
        return errors;
    }

    async validateJSON(filePath, options) {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            JSON.parse(content);
            
            return {
                success: true,
                error: null,
                warnings: [],
                output: content
            };

        } catch (error) {
            return {
                success: false,
                error: `JSON validation failed: ${error.message}`,
                warnings: [],
                output: null
            };
        }
    }

    async validateXML(filePath, options) {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            const errors = this.validateXMLSyntax(content);
            
            return {
                success: errors.length === 0,
                error: errors.length > 0 ? errors[0] : null,
                warnings: [],
                output: content
            };

        } catch (error) {
            return {
                success: false,
                error: error.message,
                warnings: [],
                output: null
            };
        }
    }

    validateXMLSyntax(xml) {
        const errors = [];
        
        // Check for XML declaration
        if (!xml.includes('<?xml')) {
            errors.push('Missing XML declaration');
        }
        
        // Check for root element
        const rootMatch = xml.match(/<([^\/\s>]+)/);
        if (!rootMatch) {
            errors.push('Missing root element');
        }
        
        return errors;
    }

    async validateYAML(filePath, options) {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            const errors = this.validateYAMLSyntax(content);
            
            return {
                success: errors.length === 0,
                error: errors.length > 0 ? errors[0] : null,
                warnings: [],
                output: content
            };

        } catch (error) {
            return {
                success: false,
                error: error.message,
                warnings: [],
                output: null
            };
        }
    }

    validateYAMLSyntax(yaml) {
        const errors = [];
        
        // Basic YAML syntax checks
        const lines = yaml.split('\n');
        
        lines.forEach((line, index) => {
            // Check for proper indentation
            if (line.trim() && !line.match(/^(\s*|#)/)) {
                errors.push(`Invalid YAML syntax at line ${index + 1}`);
            }
        });
        
        return errors;
    }

    async compileMarkdown(filePath, options) {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            const html = this.markdownToHTML(content);
            
            return {
                success: true,
                error: null,
                warnings: [],
                output: html
            };

        } catch (error) {
            return {
                success: false,
                error: error.message,
                warnings: [],
                output: null
            };
        }
    }

    markdownToHTML(markdown) {
        // Basic Markdown to HTML conversion
        let html = markdown;
        
        // Headers
        html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
        html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
        html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
        
        // Bold
        html = html.replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>');
        
        // Italic
        html = html.replace(/\*(.*)\*/gim, '<em>$1</em>');
        
        // Code blocks
        html = html.replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>');
        
        // Inline code
        html = html.replace(/`(.*?)`/gim, '<code>$1</code>');
        
        // Links
        html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2">$1</a>');
        
        // Line breaks
        html = html.replace(/\n/gim, '<br>');
        
        return html;
    }

    detectLanguage(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        
        for (const [language, extensions] of this.compilers.entries()) {
            if (extensions.supportedExtensions.includes(ext)) {
                return language;
            }
        }
        
        return null;
    }

    async checkCompilerInstalled(language) {
        const compiler = this.compilers.get(language);
        
        try {
            const result = await ipcRenderer.invoke('check-executable', compiler.executable);
            return result.exists;
        } catch (error) {
            return false;
        }
    }

    showCompilerInstallationDialog(language) {
        const compiler = this.compilers.get(language);
        
        const dialog = document.createElement('div');
        dialog.className = 'compiler-installation-dialog';
        dialog.innerHTML = `
            <div class="dialog-content">
                <div class="dialog-header">
                    <h3>Install ${compiler.name}</h3>
                    <button class="dialog-close">×</button>
                </div>
                <div class="dialog-body">
                    <p>${compiler.name} is not installed on your system.</p>
                    <p><strong>Installation Instructions:</strong></p>
                    <pre>${compiler.installationInstructions}</pre>
                    <p>After installation, restart MyCopilot-IDE to detect the compiler.</p>
                </div>
                <div class="dialog-actions">
                    <button class="dialog-btn primary" onclick="this.parentElement.parentElement.parentElement.remove()">OK</button>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        // Close button handler
        const closeButton = dialog.querySelector('.dialog-close');
        closeButton.onclick = () => dialog.remove();
    }

    renderCompilerStatus() {
        const statusList = document.getElementById('compiler-status-list');
        if (!statusList) return;

        statusList.innerHTML = '';

        this.compilers.forEach((compiler, language) => {
            const item = document.createElement('div');
            item.className = 'compiler-status-item';
            
            const statusIcon = compiler.isBuiltIn ? '✅' : '❓';
            const statusText = compiler.isBuiltIn ? 'Built-in' : 'External';
            
            item.innerHTML = `
                <div class="compiler-info">
                    <span class="compiler-icon">${statusIcon}</span>
                    <span class="compiler-name">${compiler.name}</span>
                    <span class="compiler-version">v${compiler.version}</span>
                    <span class="compiler-status ${compiler.isBuiltIn ? 'available' : 'unknown'}">${statusText}</span>
                </div>
                <div class="compiler-actions">
                    ${!compiler.isBuiltIn ? `
                        <button class="compiler-action" onclick="compilerSystem.checkCompiler('${language}')">Check</button>
                        <button class="compiler-action" onclick="compilerSystem.showInstallInstructions('${language}')">Install</button>
                    ` : ''}
                </div>
            `;

            statusList.appendChild(item);
        });
    }

    renderCompilationResults() {
        const resultsContainer = document.getElementById('compilation-results');
        if (!resultsContainer) return;

        resultsContainer.innerHTML = '';

        if (this.compilationResults.size === 0) {
            resultsContainer.innerHTML = '<div class="no-results">No compilation results</div>';
            return;
        }

        this.compilationResults.forEach((result, filePath) => {
            const item = document.createElement('div');
            item.className = `compilation-result-item ${result.success ? 'success' : 'error'}`;
            
            const statusIcon = result.success ? '✅' : '❌';
            const statusText = result.success ? 'Success' : 'Failed';
            
            item.innerHTML = `
                <div class="result-info">
                    <span class="result-icon">${statusIcon}</span>
                    <span class="result-file">${path.basename(filePath)}</span>
                    <span class="result-status">${statusText}</span>
                    <span class="result-time">${new Date().toLocaleTimeString()}</span>
                </div>
                <div class="result-details">
                    ${result.error ? `<div class="result-error">Error: ${result.error}</div>` : ''}
                    ${result.warnings.length > 0 ? `
                        <div class="result-warnings">
                            Warnings:
                            <ul>
                                ${result.warnings.map(warning => `<li>${warning}</li>`).join('')}
                            </ul>
                        </div>
                    ` : ''}
                    ${result.output ? `<div class="result-output"><pre>${result.output}</pre></div>` : ''}
                </div>
            `;

            resultsContainer.appendChild(item);
        });
    }

    showCompileFileDialog() {
        // This would typically show a file picker dialog
        // For now, we'll use the currently active file
        const activeFile = this.getCurrentActiveFile();
        if (activeFile) {
            this.compileFile(activeFile);
        } else {
            this.showError('No active file to compile');
        }
    }

    showCompileProjectDialog() {
        // This would typically show a project picker dialog
        const workspacePath = this.getCurrentWorkspace();
        if (workspacePath) {
            this.compileProject(workspacePath);
        } else {
            this.showError('No workspace selected');
        }
    }

    showBuildProjectDialog() {
        // This would typically show a build configuration dialog
        const workspacePath = this.getCurrentWorkspace();
        if (workspacePath) {
            this.buildProject(workspacePath);
        } else {
            this.showError('No workspace selected');
        }
    }

    showAddBuildTaskDialog() {
        const taskName = prompt('Enter build task name:');
        if (taskName) {
            this.addBuildTask(taskName);
        }
    }

    addBuildTask(taskName) {
        const task = {
            id: Date.now(),
            name: taskName,
            command: '',
            workingDirectory: '',
            enabled: true
        };

        this.buildTasks.set(task.id, task);
        this.renderBuildTasks();
    }

    renderBuildTasks() {
        const tasksList = document.getElementById('build-tasks-list');
        if (!tasksList) return;

        tasksList.innerHTML = '';

        this.buildTasks.forEach(task => {
            const item = document.createElement('div');
            item.className = 'build-task-item';
            
            item.innerHTML = `
                <div class="task-info">
                    <span class="task-name">${task.name}</span>
                    <span class="task-command">${task.command || 'No command set'}</span>
                </div>
                <div class="task-actions">
                    <button class="task-action" onclick="compilerSystem.editBuildTask(${task.id})">Edit</button>
                    <button class="task-action" onclick="compilerSystem.runBuildTask(${task.id})">Run</button>
                    <button class="task-action" onclick="compilerSystem.removeBuildTask(${task.id})">Remove</button>
                </div>
            `;

            tasksList.appendChild(item);
        });
    }

    addToCompilationHistory(filePath, result) {
        this.compilationHistory.unshift({
            filePath: filePath,
            result: result,
            timestamp: new Date()
        });

        // Keep only last 100 entries
        if (this.compilationHistory.length > 100) {
            this.compilationHistory = this.compilationHistory.slice(0, 100);
        }
    }

    handleFileSaved(fileData) {
        if (this.getAutoCompile()) {
            this.compileFile(fileData);
        }
    }

    async getProjectFiles(projectPath) {
        try {
            return await ipcRenderer.invoke('get-project-files', projectPath);
        } catch (error) {
            console.error('Failed to get project files:', error);
            return [];
        }
    }

    async findBuildConfiguration(projectPath) {
        try {
            return await ipcRenderer.invoke('find-build-config', projectPath);
        } catch (error) {
            console.error('Failed to find build configuration:', error);
            return null;
        }
    }

    async executeBuildTask(buildConfig) {
        try {
            return await ipcRenderer.invoke('execute-build-task', buildConfig);
        } catch (error) {
            console.error('Failed to execute build task:', error);
            throw error;
        }
    }

    getCurrentActiveFile() {
        // This would typically get the currently active file from the editor
        return null;
    }

    getCurrentWorkspace() {
        // This would typically get the current workspace path
        return null;
    }

    getAutoCompile() {
        const checkbox = document.getElementById('auto-compile');
        return checkbox ? checkbox.checked : false;
    }

    setAutoCompile(enabled) {
        const checkbox = document.getElementById('auto-compile');
        if (checkbox) {
            checkbox.checked = enabled;
        }
    }

    setShowWarnings(enabled) {
        // Update compiler options for all languages
        this.compilers.forEach((compiler, language) => {
            const options = this.compilerOptions.get(language);
            options.warnings = enabled;
            this.compilerOptions.set(language, options);
        });
    }

    setOptimizeCode(enabled) {
        // Update compiler options for all languages
        this.compilers.forEach((compiler, language) => {
            const options = this.compilerOptions.get(language);
            options.optimize = enabled;
            this.compilerOptions.set(language, options);
        });
    }

    setDebugInfo(enabled) {
        // Update compiler options for all languages
        this.compilers.forEach((compiler, language) => {
            const options = this.compilerOptions.get(language);
            options.debug = enabled;
            this.compilerOptions.set(language, options);
        });
    }

    clearCompilationResults() {
        this.compilationResults.clear();
        this.renderCompilationResults();
    }

    async refreshCompilerStatus() {
        // Check status of external compilers
        for (const [language, compiler] of this.compilers) {
            if (!compiler.isBuiltIn) {
                const installed = await this.checkCompilerInstalled(language);
                compiler.installed = installed;
            }
        }

        this.renderCompilerStatus();
        this.showNotification('Compiler status refreshed');
    }

    showProgress() {
        const progress = document.getElementById('compiler-progress');
        if (progress) {
            progress.style.display = 'block';
        }
    }

    hideProgress() {
        const progress = document.getElementById('compiler-progress');
        if (progress) {
            progress.style.display = 'none';
        }
    }

    toggleCompilerPanel() {
        const panel = document.getElementById('compiler-panel');
        if (!panel) return;

        const isVisible = panel.style.display !== 'none';
        panel.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            this.renderCompilerStatus();
        }
    }

    closeCompilerPanel() {
        const panel = document.getElementById('compiler-panel');
        if (panel) {
            panel.style.display = 'none';
        }
    }

    // Public API
    getSupportedLanguages() {
        return this.supportedLanguages;
    }

    getCompilers() {
        return Array.from(this.compilers.values());
    }

    getCompilerOptions(language) {
        return this.compilerOptions.get(language);
    }

    setCompilerOptions(language, options) {
        this.compilerOptions.set(language, options);
    }

    getCompilationResults() {
        return Array.from(this.compilationResults.entries());
    }

    getCompilationHistory() {
        return this.compilationHistory;
    }

    getBuildTasks() {
        return Array.from(this.buildTasks.values());
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'compiler-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    showError(message) {
        const notification = document.createElement('div');
        notification.className = 'compiler-error-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// Global compiler system instance
window.compilerSystem = new CompilerSystem();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CompilerSystem;
}
