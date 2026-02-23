const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { spawn } = require('child_process');

const app = express();
const PORT = 3000;
const WORKSPACE = path.join(__dirname, 'test-workspace');

app.use(express.json());
app.use(express.static(__dirname));

fs.mkdir(WORKSPACE, { recursive: true }).catch(() => {});

app.get('/', (req, res) => {
    res.send(`<!DOCTYPE html>
<html>
<head>
    <title>Test IDE with Ollama</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { display: flex; height: 100vh; font-family: monospace; background: #1e1e1e; color: #d4d4d4; }
        #sidebar { width: 250px; background: #252526; padding: 10px; overflow-y: auto; }
        #main { flex: 1; display: flex; flex-direction: column; }
        #toolbar { background: #2d2d2d; padding: 10px; display: flex; gap: 10px; }
        #editor { flex: 1; background: #1e1e1e; color: #d4d4d4; padding: 10px; font-size: 14px; border: none; resize: none; }
        #ai-panel { height: 200px; background: #252526; border-top: 1px solid #3e3e42; padding: 10px; overflow-y: auto; }
        button { background: #0e639c; color: #fff; border: none; padding: 8px 16px; cursor: pointer; border-radius: 3px; }
        button:hover { background: #1177bb; }
        .file { padding: 5px; cursor: pointer; border-radius: 3px; }
        .file:hover { background: #2a2d2e; }
        #ai-input { width: 100%; background: #3c3c3c; color: #fff; border: 1px solid #555; padding: 8px; margin-bottom: 10px; }
        .status { padding: 5px 10px; background: #007acc; border-radius: 3px; font-size: 12px; }
    </style>
</head>
<body>
    <div id="sidebar">
        <h3>Files</h3>
        <div id="file-tree"></div>
        <button onclick="newFile()">New File</button>
    </div>
    <div id="main">
        <div id="toolbar">
            <button onclick="save()">Save</button>
            <button onclick="compile()">Compile</button>
            <button onclick="run()">Run</button>
            <button onclick="askOllama()">Ask Ollama</button>
            <span class="status" id="status">Ready</span>
        </div>
        <textarea id="editor" placeholder="Write code here..."></textarea>
        <div id="ai-panel">
            <input id="ai-input" placeholder="Ask Ollama anything..." onkeypress="if(event.key==='Enter') askOllama()">
            <div id="ai-response"></div>
        </div>
    </div>
    <script>
        let currentFile = null;

        async function loadFiles() {
            const res = await fetch('/api/files');
            const files = await res.json();
            document.getElementById('file-tree').innerHTML = files.map(f => 
                '<div class="file" onclick="openFile(\\'' + f + '\\')">' + f + '</div>'
            ).join('');
        }

        async function openFile(name) {
            const res = await fetch('/api/file/' + name);
            const content = await res.text();
            document.getElementById('editor').value = content;
            currentFile = name;
            document.getElementById('status').textContent = 'Loaded: ' + name;
        }

        async function save() {
            if (!currentFile) {
                currentFile = prompt('File name:');
                if (!currentFile) return;
            }
            await fetch('/api/file/' + currentFile, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain' },
                body: document.getElementById('editor').value
            });
            document.getElementById('status').textContent = 'Saved: ' + currentFile;
            loadFiles();
        }

        async function compile() {
            const code = document.getElementById('editor').value;
            document.getElementById('status').textContent = 'Compiling...';
            const res = await fetch('/api/compile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, file: currentFile })
            });
            const result = await res.json();
            document.getElementById('ai-response').innerHTML = '<pre>' + result.output + '</pre>';
            document.getElementById('status').textContent = result.success ? 'Compiled!' : 'Compile failed';
        }

        async function run() {
            document.getElementById('status').textContent = 'Running...';
            const res = await fetch('/api/run', { method: 'POST' });
            const result = await res.json();
            document.getElementById('ai-response').innerHTML = '<pre>' + result.output + '</pre>';
            document.getElementById('status').textContent = 'Done';
        }

        async function askOllama() {
            const question = document.getElementById('ai-input').value;
            const code = document.getElementById('editor').value;
            document.getElementById('status').textContent = 'Asking Ollama...';
            document.getElementById('ai-response').innerHTML = '<div>Thinking...</div>';
            
            const res = await fetch('/api/ollama', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: question, code })
            });
            const result = await res.json();
            document.getElementById('ai-response').innerHTML = '<pre>' + result.response + '</pre>';
            document.getElementById('status').textContent = 'Ollama responded';
        }

        function newFile() {
            const name = prompt('File name:');
            if (name) {
                currentFile = name;
                document.getElementById('editor').value = '';
                document.getElementById('status').textContent = 'New: ' + name;
            }
        }

        loadFiles();
    </script>
</body>
</html>`);
});

app.get('/api/files', async (req, res) => {
    try {
        const files = await fs.readdir(WORKSPACE);
        res.json(files);
    } catch {
        res.json([]);
    }
});

app.get('/api/file/:name', async (req, res) => {
    try {
        const content = await fs.readFile(path.join(WORKSPACE, req.params.name), 'utf8');
        res.send(content);
    } catch {
        res.status(404).send('File not found');
    }
});

app.post('/api/file/:name', async (req, res) => {
    await fs.writeFile(path.join(WORKSPACE, req.params.name), req.body);
    res.json({ success: true });
});

app.post('/api/compile', async (req, res) => {
    const { code, file } = req.body;
    const ext = path.extname(file || 'temp.c');
    const sourceFile = path.join(WORKSPACE, 'temp' + ext);
    const outputFile = path.join(WORKSPACE, 'temp.exe');
    
    await fs.writeFile(sourceFile, code);
    
    let compiler = 'gcc';
    if (ext === '.cpp') compiler = 'g++';
    if (ext === '.py') {
        res.json({ output: 'Python files run directly', success: true });
        return;
    }
    
    const proc = spawn(compiler, [sourceFile, '-o', outputFile]);
    let output = '';
    proc.stdout.on('data', d => output += d);
    proc.stderr.on('data', d => output += d);
    proc.on('close', code => res.json({ output: output || 'Compiled successfully', success: code === 0 }));
});

app.post('/api/run', async (req, res) => {
    const exe = path.join(WORKSPACE, 'temp.exe');
    const proc = spawn(exe);
    let output = '';
    proc.stdout.on('data', d => output += d);
    proc.stderr.on('data', d => output += d);
    proc.on('close', () => res.json({ output: output || 'Program executed' }));
});

app.post('/api/ollama', async (req, res) => {
    const { prompt, code } = req.body;
    const fullPrompt = code ? `Code:\n${'```'}\n${code}\n${'```'}\n\nQuestion: ${prompt}` : prompt;
    
    try {
        const response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'codellama:7b',
                prompt: fullPrompt,
                stream: false
            })
        });
        
        const data = await response.json();
        res.json({ response: data.response || 'No response from Ollama' });
    } catch (error) {
        res.json({ response: `Ollama error: ${error.message}. Is Ollama running? (ollama serve)` });
    }
});

app.listen(PORT, () => {
    console.log(`
========================================
Test IDE with Ollama Running!
========================================

URL: http://localhost:${PORT}
Workspace: ${WORKSPACE}

Features:
- File browser
- Code editor
- Compile & Run
- Ollama integration (codellama:7b)

Make sure Ollama is running:
  ollama serve

Then ask it questions about your code!
========================================
`);
});
