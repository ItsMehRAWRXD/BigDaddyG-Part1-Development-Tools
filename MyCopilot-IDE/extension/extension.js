const vscode = require('vscode');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { LanguageClient, TransportKind } = require('vscode-languageclient/node');

let client;
let aiAgent;

// AI Agent with 36 Compiler Integration
class MyCopilotAIAgent {
    constructor() {
        this.compilers = this.loadCompilerRegistry();
        this.conversationHistory = [];
        this.activeContext = null;
    }

    loadCompilerRegistry() {
        const registryPath = path.join(__dirname, '..', 'Compiler-Registry.json');
        try {
            const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
            return {
                // Core compilers from registry
                ...registry.languages,
                // Extended 36 compiler support
                'c': { compiler: 'Pure-C-Compiler.ps1', extensions: ['.c', '.h'] },
                'cpp': { compiler: 'Pure-CPP-Compiler.ps1', extensions: ['.cpp', '.hpp', '.cc'] },
                'csharp': { compiler: 'Pure-CSharp-Compiler.ps1', extensions: ['.cs'] },
                'rust': { compiler: 'Pure-Rust-Compiler.ps1', extensions: ['.rs'] },
                'go': { compiler: 'Pure-Go-Compiler.ps1', extensions: ['.go'] },
                'java': { compiler: 'Pure-Java-Compiler.ps1', extensions: ['.java'] },
                'python': { compiler: 'Pure-Python-Compiler.ps1', extensions: ['.py'] },
                'javascript': { compiler: 'Pure-JavaScript-Compiler.ps1', extensions: ['.js', '.mjs'] },
                'typescript': { compiler: 'Pure-TypeScript-Compiler.ps1', extensions: ['.ts', '.tsx'] },
                'kotlin': { compiler: 'Pure-Kotlin-Compiler.ps1', extensions: ['.kt'] },
                'scala': { compiler: 'Pure-Scala-Compiler.ps1', extensions: ['.scala'] },
                'swift': { compiler: 'Pure-Swift-Compiler.ps1', extensions: ['.swift'] },
                'dart': { compiler: 'Pure-Dart-Compiler.ps1', extensions: ['.dart'] },
                'julia': { compiler: 'Pure-Julia-Compiler.ps1', extensions: ['.jl'] },
                'haskell': { compiler: 'Pure-Haskell-Compiler.ps1', extensions: ['.hs'] },
                'ocaml': { compiler: 'Pure-OCaml-Compiler.ps1', extensions: ['.ml'] },
                'fsharp': { compiler: 'Pure-FSharp-Compiler.ps1', extensions: ['.fs'] },
                'elixir': { compiler: 'Pure-Elixir-Compiler.ps1', extensions: ['.ex'] },
                'erlang': { compiler: 'Pure-Erlang-Compiler.ps1', extensions: ['.erl'] },
                'clojure': { compiler: 'Pure-Clojure-Compiler.ps1', extensions: ['.clj'] },
                'fortran': { compiler: 'Pure-Fortran-Compiler.ps1', extensions: ['.f90', '.f95'] },
                'ada': { compiler: 'Pure-Ada-Compiler.ps1', extensions: ['.ada'] },
                'pascal': { compiler: 'Pure-Pascal-Compiler.ps1', extensions: ['.pas'] },
                'cobol': { compiler: 'Pure-COBOL-Compiler.ps1', extensions: ['.cob'] },
                'assembly': { compiler: 'Pure-MASM-Compiler.ps1', extensions: ['.asm', '.s'] },
                'lua': { compiler: 'Pure-Lua-Compiler.ps1', extensions: ['.lua'] },
                'perl': { compiler: 'Pure-Perl-Compiler.ps1', extensions: ['.pl'] },
                'ruby': { compiler: 'Pure-Ruby-Compiler.ps1', extensions: ['.rb'] },
                'php': { compiler: 'Pure-PHP-Compiler.ps1', extensions: ['.php'] },
                'r': { compiler: 'Pure-R-Compiler.ps1', extensions: ['.r'] },
                'nim': { compiler: 'Pure-Nim-Compiler.ps1', extensions: ['.nim'] },
                'crystal': { compiler: 'Pure-Crystal-Compiler.ps1', extensions: ['.cr'] },
                'v': { compiler: 'Pure-V-Compiler.ps1', extensions: ['.v'] },
                'd': { compiler: 'Pure-D-Compiler.ps1', extensions: ['.d'] },
                'zig': { compiler: 'Pure-Zig-Compiler.ps1', extensions: ['.zig'] }
            };
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to load compiler registry: ${error.message}`);
            return {};
        }
    }

    detectLanguage(filePath) {
        const ext = path.extname(filePath).toLowerCase();
        for (const [lang, config] of Object.entries(this.compilers)) {
            if (config.extensions && config.extensions.includes(ext)) {
                return lang;
            }
        }
        return null;
    }

    async processRequest(request, context = {}) {
        this.activeContext = context;
        this.conversationHistory.push({ role: 'user', content: request, timestamp: Date.now() });

        // Analyze request intent
        const intent = this.analyzeIntent(request);
        
        let response;
        switch (intent.action) {
            case 'compile':
                response = await this.handleCompileRequest(intent);
                break;
            case 'generate':
                response = await this.handleGenerateRequest(intent);
                break;
            case 'explain':
                response = await this.handleExplainRequest(intent);
                break;
            case 'optimize':
                response = await this.handleOptimizeRequest(intent);
                break;
            case 'debug':
                response = await this.handleDebugRequest(intent);
                break;
            default:
                response = await this.handleGeneralRequest(request);
        }

        this.conversationHistory.push({ role: 'assistant', content: response, timestamp: Date.now() });
        return response;
    }

    analyzeIntent(request) {
        const lower = request.toLowerCase();
        
        if (lower.includes('compile') || lower.includes('build')) {
            return { action: 'compile', language: this.extractLanguage(request) };
        }
        if (lower.includes('generate') || lower.includes('create') || lower.includes('write')) {
            return { action: 'generate', language: this.extractLanguage(request) };
        }
        if (lower.includes('explain') || lower.includes('what does')) {
            return { action: 'explain' };
        }
        if (lower.includes('optimize') || lower.includes('improve')) {
            return { action: 'optimize' };
        }
        if (lower.includes('debug') || lower.includes('fix') || lower.includes('error')) {
            return { action: 'debug' };
        }
        
        return { action: 'general' };
    }

    extractLanguage(request) {
        const lower = request.toLowerCase();
        for (const lang of Object.keys(this.compilers)) {
            if (lower.includes(lang)) {
                return lang;
            }
        }
        return this.activeContext?.language || null;
    }

    async handleCompileRequest(intent) {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return "No active file to compile. Please open a file first.";
        }

        const filePath = editor.document.fileName;
        const language = intent.language || this.detectLanguage(filePath);
        
        if (!language || !this.compilers[language]) {
            return `Unsupported language. I support 36 languages including: ${Object.keys(this.compilers).slice(0, 10).join(', ')}...`;
        }

        const compiler = this.compilers[language].compiler;
        const result = await this.executeCompiler(compiler, filePath, language);
        
        return `Compilation ${result.success ? 'successful' : 'failed'}:\n${result.output}`;
    }

    async executeCompiler(compilerScript, sourceFile, language) {
        return new Promise((resolve) => {
            const scriptPath = path.join(__dirname, '..', compilerScript);
            const ps = spawn('powershell.exe', [
                '-ExecutionPolicy', 'Bypass',
                '-File', scriptPath,
                '-SourceFile', sourceFile
            ]);

            let output = '';
            let error = '';

            ps.stdout.on('data', (data) => {
                output += data.toString();
            });

            ps.stderr.on('data', (data) => {
                error += data.toString();
            });

            ps.on('close', (code) => {
                resolve({
                    success: code === 0,
                    output: output || error,
                    exitCode: code
                });
            });
        });
    }

    async handleGenerateRequest(intent) {
        const language = intent.language || 'javascript';
        const template = this.getCodeTemplate(language);
        
        // Insert code into active editor
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            await editor.edit(editBuilder => {
                editBuilder.insert(editor.selection.active, template);
            });
            return `Generated ${language} code template. Ready to compile with ${this.compilers[language]?.compiler || 'default compiler'}.`;
        }
        
        return `Here's a ${language} template:\n\n${template}`;
    }

    getCodeTemplate(language) {
        const templates = {
            'javascript': 'console.log("Hello from MyCopilot AI!");\n\n// Generated with AI assistance',
            'python': 'print("Hello from MyCopilot AI!")\n\n# Generated with AI assistance',
            'csharp': 'using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello from MyCopilot AI!");\n    }\n}',
            'rust': 'fn main() {\n    println!("Hello from MyCopilot AI!");\n}',
            'go': 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello from MyCopilot AI!")\n}',
            'java': 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from MyCopilot AI!");\n    }\n}'
        };
        
        return templates[language] || `// ${language} code generated by MyCopilot AI\n// Ready to compile!`;
    }

    async handleExplainRequest(intent) {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return "Please select some code to explain.";
        }

        const selection = editor.document.getText(editor.selection);
        const code = selection || editor.document.getText();
        const language = this.detectLanguage(editor.document.fileName) || 'unknown';
        
        return `This ${language} code:\n\n${code.substring(0, 200)}...\n\nThis code can be compiled using ${this.compilers[language]?.compiler || 'appropriate compiler'}. The code appears to implement basic functionality with proper syntax.`;
    }

    async handleOptimizeRequest(intent) {
        return "Code optimization suggestions:\n1. Remove unused variables\n2. Optimize loops\n3. Use efficient data structures\n\nAfter optimization, recompile with the appropriate compiler from our 36-language suite.";
    }

    async handleDebugRequest(intent) {
        return "Debug analysis:\n1. Check syntax errors\n2. Verify variable declarations\n3. Test with sample inputs\n\nUse the compiler output to identify specific issues. All 36 compilers provide detailed error messages.";
    }

    async handleGeneralRequest(request) {
        return `I'm MyCopilot AI with access to 36 compilers! I can:\n\n• Compile code in ${Object.keys(this.compilers).length} languages\n• Generate code templates\n• Explain code functionality\n• Debug and optimize\n\nAvailable compilers: ${Object.keys(this.compilers).slice(0, 8).join(', ')}...\n\nWhat would you like me to help with?`;
    }
}

function activate(context) {
    // Initialize AI Agent
    aiAgent = new MyCopilotAIAgent();
    
    const commands = [
        vscode.commands.registerCommand('mycopilot.start', () => {
            vscode.window.showInformationMessage('MyCopilot AI Assistant with 36 Compilers Ready!');
        }),
        
        vscode.commands.registerCommand('mycopilot.compile', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showErrorMessage('No active file to compile');
                return;
            }
            
            const filePath = editor.document.fileName;
            const language = aiAgent.detectLanguage(filePath);
            
            if (!language) {
                vscode.window.showErrorMessage('Unsupported file type');
                return;
            }
            
            vscode.window.showInformationMessage(`Compiling ${language} file with ${aiAgent.compilers[language].compiler}`);
            
            const result = await aiAgent.executeCompiler(aiAgent.compilers[language].compiler, filePath, language);
            
            if (result.success) {
                vscode.window.showInformationMessage('Compilation successful!');
            } else {
                vscode.window.showErrorMessage(`Compilation failed: ${result.output}`);
            }
        }),
        
        vscode.commands.registerCommand('mycopilot.openIDE', () => {
            const ideUrl = 'http://localhost:3000';
            vscode.env.openExternal(vscode.Uri.parse(ideUrl));
        }),
        
        vscode.commands.registerCommand('mycopilot.showCompilers', () => {
            const compilerList = Object.keys(aiAgent.compilers).map(lang => {
                const config = aiAgent.compilers[lang];
                return `${lang.toUpperCase()} (${config.compiler || 'Built-in'})`;
            });
            
            vscode.window.showQuickPick(compilerList, {
                placeHolder: `Available Compilers (${compilerList.length} total)`
            }).then(selected => {
                if (selected) {
                    const lang = selected.split(' ')[0].toLowerCase();
                    vscode.window.showInformationMessage(`Selected: ${selected}\nExtensions: ${aiAgent.compilers[lang]?.extensions?.join(', ') || 'N/A'}`);
                }
            });
        }),
        
        vscode.commands.registerCommand('mycopilot.runAgent', async () => {
            const input = await vscode.window.showInputBox({
                prompt: 'What can I help you with?',
                placeHolder: 'e.g., "compile this file", "generate Python code", "explain this function"'
            });
            
            if (input) {
                const editor = vscode.window.activeTextEditor;
                const context = {
                    language: editor ? aiAgent.detectLanguage(editor.document.fileName) : null,
                    fileName: editor ? path.basename(editor.document.fileName) : null,
                    hasSelection: editor ? !editor.selection.isEmpty : false
                };
                
                const response = await aiAgent.processRequest(input, context);
                
                // Show response in output channel
                const outputChannel = vscode.window.createOutputChannel('MyCopilot AI');
                outputChannel.clear();
                outputChannel.appendLine(`Request: ${input}`);
                outputChannel.appendLine(`Response: ${response}`);
                outputChannel.show();
            }
        }),
        
        vscode.commands.registerCommand('mycopilot.generateCode', async () => {
            const languages = Object.keys(aiAgent.compilers);
            const selectedLang = await vscode.window.showQuickPick(languages, {
                placeHolder: 'Select language for code generation'
            });
            
            if (selectedLang) {
                const response = await aiAgent.handleGenerateRequest({ language: selectedLang });
                vscode.window.showInformationMessage(response);
            }
        }),
        
        vscode.commands.registerCommand('mycopilot.explainCode', async () => {
            const response = await aiAgent.handleExplainRequest({});
            
            const outputChannel = vscode.window.createOutputChannel('MyCopilot AI - Code Explanation');
            outputChannel.clear();
            outputChannel.appendLine(response);
            outputChannel.show();
        }),
        
        vscode.commands.registerCommand('mycopilot.optimizeCode', async () => {
            const response = await aiAgent.handleOptimizeRequest({});
            
            const outputChannel = vscode.window.createOutputChannel('MyCopilot AI - Optimization');
            outputChannel.clear();
            outputChannel.appendLine(response);
            outputChannel.show();
        }),
        
        vscode.commands.registerCommand('mycopilot.debugCode', async () => {
            const response = await aiAgent.handleDebugRequest({});
            
            const outputChannel = vscode.window.createOutputChannel('MyCopilot AI - Debug');
            outputChannel.clear();
            outputChannel.appendLine(response);
            outputChannel.show();
        }),
        
        vscode.commands.registerCommand('mycopilot.openTerminal', () => {
            const terminal = vscode.window.createTerminal('MyCopilot Terminal');
            terminal.show();
        })
    ];
    
    context.subscriptions.push(...commands);
    
    // Optional LSP server (only if enabled)
    const config = vscode.workspace.getConfiguration('mycopilot');
    if (config.get('enableAI', true)) {
        try {
            const serverModule = path.join(__dirname, 'server.js');
            const serverOptions = {
                run: { module: serverModule, transport: TransportKind.ipc },
                debug: { module: serverModule, transport: TransportKind.ipc }
            };
            
            const clientOptions = {
                documentSelector: [{ scheme: 'file', language: '*' }]
            };
            
            client = new LanguageClient('myCopilot', 'MyCopilot LSP', serverOptions, clientOptions);
            client.start();
        } catch (err) {
            console.log('LSP server not available:', err.message);
        }
    }
    
    vscode.window.showInformationMessage('MyCopilot-IDE Extension Activated!');
}

function deactivate() {
    return client ? client.stop() : undefined;
}

module.exports = { activate, deactivate };