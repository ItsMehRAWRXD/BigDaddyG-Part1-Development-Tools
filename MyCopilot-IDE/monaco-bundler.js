/**
 * Monaco Editor Local Bundler
 * Downloads and bundles Monaco Editor locally for complete offline functionality
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

class MonacoBundler {
    constructor() {
        this.monacoVersion = '0.44.0';
        this.baseUrl = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor';
        this.localPath = './monaco-local';
        this.files = [
            'min/vs/loader.min.js',
            'min/vs/editor/editor.main.js',
            'min/vs/editor/editor.main.css',
            'min/vs/editor/editor.main.nls.js',
            'min/vs/basic-languages/javascript/javascript.js',
            'min/vs/basic-languages/python/python.js',
            'min/vs/basic-languages/html/html.js',
            'min/vs/basic-languages/css/css.js',
            'min/vs/basic-languages/json/json.js',
            'min/vs/basic-languages/typescript/typescript.js',
            'min/vs/language/css/cssWorker.js',
            'min/vs/language/html/htmlWorker.js',
            'min/vs/language/json/jsonWorker.js',
            'min/vs/language/typescript/tsWorker.js',
            'min/vs/base/worker/workerMain.js'
        ];
    }

    async downloadFile(url, localPath) {
        return new Promise((resolve, reject) => {
            const file = fs.createWriteStream(localPath);
            
            https.get(url, (response) => {
                if (response.statusCode === 200) {
                    response.pipe(file);
                    file.on('finish', () => {
                        file.close();
                        console.log(`[MONACO-BUNDLER] Downloaded: ${path.basename(localPath)}`);
                        resolve();
                    });
                } else {
                    reject(new Error(`Failed to download ${url}: ${response.statusCode}`));
                }
            }).on('error', (err) => {
                fs.unlink(localPath, () => {}); // Delete partial file
                reject(err);
            });
        });
    }

    async createDirectory(dirPath) {
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
            console.log(`[MONACO-BUNDLER] Created directory: ${dirPath}`);
        }
    }

    async bundleMonaco() {
        console.log('[MONACO-BUNDLER] Starting Monaco Editor local bundling...');
        
        try {
            // Create local directory structure
            await this.createDirectory(this.localPath);
            await this.createDirectory(path.join(this.localPath, 'min'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'editor'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'basic-languages'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'basic-languages', 'javascript'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'basic-languages', 'python'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'basic-languages', 'html'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'basic-languages', 'css'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'basic-languages', 'json'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'basic-languages', 'typescript'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'language'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'language', 'css'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'language', 'html'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'language', 'json'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'language', 'typescript'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'base'));
            await this.createDirectory(path.join(this.localPath, 'min', 'vs', 'base', 'worker'));

            // Download all Monaco files
            for (const file of this.files) {
                const url = `${this.baseUrl}/${this.monacoVersion}/${file}`;
                const localPath = path.join(this.localPath, file);
                
                await this.downloadFile(url, localPath);
                
                // Add small delay to avoid overwhelming the CDN
                await new Promise(resolve => setTimeout(resolve, 100));
            }

            // Create local loader configuration
            await this.createLocalConfig();

            console.log('[MONACO-BUNDLER] Monaco Editor bundled successfully!');
            console.log(`[MONACO-BUNDLER] Local path: ${path.resolve(this.localPath)}`);
            
            return true;
            
        } catch (error) {
            console.error('[MONACO-BUNDLER] Bundling failed:', error);
            return false;
        }
    }

    async createLocalConfig() {
        const configContent = `// Monaco Editor Local Configuration
// Generated by Monaco Bundler

window.MonacoConfig = {
    version: '${this.monacoVersion}',
    localPath: './monaco-local',
    offline: true
};

// Override require.config for local Monaco
if (typeof require !== 'undefined') {
    require.config({
        paths: {
            'vs': './monaco-local/min/vs'
        }
    });
}

console.log('[MONACO-LOCAL] Local Monaco Editor configuration loaded');
`;

        const configPath = path.join(this.localPath, 'monaco-config.js');
        fs.writeFileSync(configPath, configContent);
        console.log('[MONACO-BUNDLER] Created local configuration file');
    }

    async createOfflineHTML() {
        const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MyCopilot++ IDE - OFFLINE EDITION</title>
    
    <!-- Local Monaco Editor -->
    <script src="./monaco-local/monaco-config.js"></script>
    <script src="./monaco-local/min/vs/loader.min.js"></script>
    
    <!-- Embedded AI System -->
    <script src="embedded-ai-system.js"></script>
    <script src="model-loader.js"></script>
    
    <style>
        /* Same styles as production IDE */
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #1e1e1e; color: #ffffff; overflow: auto; height: 100vh; }
        .container { display: flex; height: 100vh; }
        .sidebar { width: 300px; background: rgba(37, 37, 38, 0.95); border-right: 1px solid #3e3e42; padding: 20px; }
        .editor-area { flex: 1; display: flex; flex-direction: column; }
        .editor { flex: 1; background: #1e1e1e; }
        .status { height: 30px; background: rgba(45, 45, 48, 0.95); border-top: 1px solid #3e3e42; padding: 5px 10px; font-size: 12px; }
        .ai-panel { width: 300px; background: rgba(37, 37, 38, 0.95); border-left: 1px solid #3e3e42; padding: 20px; }
        .ai-input { width: 100%; padding: 8px; background: rgba(62, 62, 66, 0.8); border: 1px solid #3e3e42; color: #ffffff; border-radius: 4px; }
        .ai-response { margin-top: 10px; padding: 10px; background: rgba(62, 62, 66, 0.5); border-radius: 4px; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="sidebar">
            <h3>File Explorer</h3>
            <div id="file-list"></div>
        </div>
        
        <div class="editor-area">
            <div id="monaco-editor" class="editor"></div>
            <div class="status">
                <span>MyCopilot++ IDE - OFFLINE EDITION | Monaco Editor: Local | AI: Embedded</span>
            </div>
        </div>
        
        <div class="ai-panel">
            <h3>AI Assistant</h3>
            <input type="text" class="ai-input" id="ai-input" placeholder="Ask AI anything...">
            <div class="ai-response" id="ai-response">Ready for offline coding assistance!</div>
        </div>
    </div>

    <script>
        // Initialize offline IDE
        let monacoEditor = null;
        let files = {
            'main.js': 'console.log("Hello from offline IDE!");',
            'index.html': '<!DOCTYPE html>\\n<html>\\n<head><title>My App</title></head>\\n<body><h1>Hello World!</h1></body>\\n</html>',
            'style.css': 'body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }'
        };

        // Initialize Monaco Editor
        require(['vs/editor/editor.main'], function () {
            monacoEditor = monaco.editor.create(document.getElementById('monaco-editor'), {
                value: files['main.js'],
                language: 'javascript',
                theme: 'vs-dark',
                automaticLayout: true,
                fontSize: 14,
                lineNumbers: 'on',
                wordWrap: 'on'
            });

            console.log('[OFFLINE-IDE] Monaco Editor initialized from local files');
        });

        // Initialize AI system
        document.getElementById('ai-input').addEventListener('keypress', async (e) => {
            if (e.key === 'Enter') {
                const query = e.target.value;
                if (query.trim()) {
                    const responseDiv = document.getElementById('ai-response');
                    responseDiv.innerHTML = 'Processing...';
                    
                    if (window.embeddedAI && window.embeddedAI.isInitialized) {
                        const result = await window.embeddedAI.generateResponse(query);
                        responseDiv.innerHTML = result.response || 'AI response received';
                    } else {
                        responseDiv.innerHTML = 'AI system loading...';
                    }
                    
                    e.target.value = '';
                }
            }
        });

        // Update file list
        const fileList = document.getElementById('file-list');
        Object.keys(files).forEach(filename => {
            const div = document.createElement('div');
            div.textContent = filename;
            div.style.cursor = 'pointer';
            div.style.padding = '5px';
            div.style.borderRadius = '3px';
            div.onclick = () => {
                if (monacoEditor) {
                    monacoEditor.setValue(files[filename]);
                    monacoEditor.setModel(monaco.editor.createModel(files[filename], getLanguage(filename)));
                }
            };
            fileList.appendChild(div);
        });

        function getLanguage(filename) {
            const ext = filename.split('.').pop();
            const langMap = { 'js': 'javascript', 'html': 'html', 'css': 'css', 'py': 'python', 'json': 'json' };
            return langMap[ext] || 'plaintext';
        }

        console.log('[OFFLINE-IDE] Offline IDE initialized successfully');
    </script>
</body>
</html>`;

        const htmlPath = path.join(this.localPath, 'offline-ide.html');
        fs.writeFileSync(htmlPath, htmlContent);
        console.log('[MONACO-BUNDLER] Created offline IDE HTML file');
    }
}

// Run the bundler if called directly
if (require.main === module) {
    const bundler = new MonacoBundler();
    bundler.bundleMonaco().then(success => {
        if (success) {
            bundler.createOfflineHTML();
            console.log('[MONACO-BUNDLER] Complete offline IDE ready!');
        }
    });
}

module.exports = MonacoBundler;
