const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const fs = require('fs');

class UnifiedIDESystem {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.wss = new WebSocket.Server({ server: this.server });
        this.port = process.env.PORT || 3000;
        this.aiRouters = new Map();
        this.activeProjects = new Map();
        this.setupMiddleware();
        this.setupRoutes();
        this.setupWebSocket();
        this.initializeAIRouters();
    }

    setupMiddleware() {
        this.app.use(express.json());
        this.app.use(express.static(path.join(__dirname, 'web')));
        this.app.use('/api', this.createAPIRouter());
    }

    createAPIRouter() {
        const router = express.Router();
        
        router.post('/compile', this.handleCompile.bind(this));
        router.post('/ai/chat', this.handleAIChat.bind(this));
        router.get('/projects', this.handleGetProjects.bind(this));
        router.post('/projects', this.handleCreateProject.bind(this));
        router.get('/languages', this.handleGetLanguages.bind(this));
        
        return router;
    }

    setupRoutes() {
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'web', 'index.html'));
        });
    }

    setupWebSocket() {
        this.wss.on('connection', (ws) => {
            ws.on('message', (message) => {
                const data = JSON.parse(message);
                this.handleWebSocketMessage(ws, data);
            });
        });
    }

    initializeAIRouters() {
        this.aiRouters.set('amazonq', require('./ai-copilot-platform/amazonq-full-api.js'));
        this.aiRouters.set('local', require('./ai-copilot-platform/local-ai.js'));
        this.aiRouters.set('multi', require('./ai-copilot-platform/multi-ai-router.js'));
    }

    async handleCompile(req, res) {
        const { language, code, projectId } = req.body;
        
        try {
            const result = await this.compileCode(language, code, projectId);
            res.json({ success: true, result });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    async handleAIChat(req, res) {
        const { message, provider = 'multi' } = req.body;
        
        try {
            const router = this.aiRouters.get(provider);
            const response = await router.processMessage(message);
            res.json({ success: true, response });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    async handleGetProjects(req, res) {
        res.json({ projects: Array.from(this.activeProjects.values()) });
    }

    async handleCreateProject(req, res) {
        const { name, language, template } = req.body;
        const projectId = Date.now().toString();
        
        const project = {
            id: projectId,
            name,
            language,
            template,
            created: new Date(),
            files: this.createProjectTemplate(language, template)
        };
        
        this.activeProjects.set(projectId, project);
        res.json({ success: true, project });
    }

    async handleGetLanguages(req, res) {
        res.json({
            languages: [
                { id: 'python', name: 'Python', extensions: ['.py'] },
                { id: 'javascript', name: 'JavaScript', extensions: ['.js', '.mjs'] },
                { id: 'typescript', name: 'TypeScript', extensions: ['.ts'] },
                { id: 'java', name: 'Java', extensions: ['.java'] },
                { id: 'cpp', name: 'C++', extensions: ['.cpp', '.hpp'] },
                { id: 'rust', name: 'Rust', extensions: ['.rs'] },
                { id: 'go', name: 'Go', extensions: ['.go'] },
                { id: 'html', name: 'HTML', extensions: ['.html'] },
                { id: 'css', name: 'CSS', extensions: ['.css'] }
            ]
        });
    }

    handleWebSocketMessage(ws, data) {
        switch (data.type) {
            case 'code_change':
                this.broadcastCodeChange(data);
                break;
            case 'ai_request':
                this.handleAIRequest(ws, data);
                break;
            case 'compile_request':
                this.handleCompileRequest(ws, data);
                break;
        }
    }

    broadcastCodeChange(data) {
        this.wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(data));
            }
        });
    }

    async handleAIRequest(ws, data) {
        try {
            const router = this.aiRouters.get(data.provider || 'multi');
            const response = await router.processMessage(data.message);
            ws.send(JSON.stringify({ type: 'ai_response', response }));
        } catch (error) {
            ws.send(JSON.stringify({ type: 'error', error: error.message }));
        }
    }

    async handleCompileRequest(ws, data) {
        try {
            const result = await this.compileCode(data.language, data.code, data.projectId);
            ws.send(JSON.stringify({ type: 'compile_result', result }));
        } catch (error) {
            ws.send(JSON.stringify({ type: 'compile_error', error: error.message }));
        }
    }

    async compileCode(language, code, projectId) {
        const compilers = {
            python: () => this.runPython(code),
            javascript: () => this.runJavaScript(code),
            java: () => this.compileJava(code),
            cpp: () => this.compileCpp(code),
            rust: () => this.compileRust(code),
            go: () => this.compileGo(code)
        };

        const compiler = compilers[language];
        if (!compiler) {
            throw new Error(`Unsupported language: ${language}`);
        }

        return await compiler();
    }

    createProjectTemplate(language, template) {
        const templates = {
            python: {
                'main.py': 'print("Hello, World!")',
                'requirements.txt': ''
            },
            javascript: {
                'index.js': 'console.log("Hello, World!");',
                'package.json': JSON.stringify({ name: 'project', version: '1.0.0' }, null, 2)
            },
            java: {
                'Main.java': 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}'
            },
            cpp: {
                'main.cpp': '#include <iostream>\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}'
            }
        };

        return templates[language] || { 'main.txt': 'Hello, World!' };
    }

    async runPython(code) {
        const { spawn } = require('child_process');
        return new Promise((resolve, reject) => {
            const python = spawn('python', ['-c', code]);
            let output = '';
            let error = '';

            python.stdout.on('data', (data) => output += data.toString());
            python.stderr.on('data', (data) => error += data.toString());
            python.on('close', (code) => {
                if (code === 0) resolve({ output, exitCode: code });
                else reject(new Error(error || `Exit code: ${code}`));
            });
        });
    }

    async runJavaScript(code) {
        try {
            const result = eval(code);
            return { output: String(result), exitCode: 0 };
        } catch (error) {
            throw new Error(error.message);
        }
    }

    start() {
        this.server.listen(this.port, () => {
            console.log(`Unified IDE System running on port ${this.port}`);
            console.log(`Web interface: http://localhost:${this.port}`);
            console.log(`API endpoint: http://localhost:${this.port}/api`);
        });
    }
}

module.exports = UnifiedIDESystem;

if (require.main === module) {
    const ide = new UnifiedIDESystem();
    ide.start();
}