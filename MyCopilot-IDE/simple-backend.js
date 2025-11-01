const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    const url = req.url;
    
    if (url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok' }));
    }
    else if (url === '/api/files/list') {
        try {
            const files = fs.readdirSync('D:\\').filter(name => {
                const ext = path.extname(name).toLowerCase();
                return ['.js', '.html', '.css', '.json', '.md', '.txt'].includes(ext);
            }).map(name => ({ name, path: `D:\\${name}` }));
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(files));
        } catch (e) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify([]));
        }
    }
    else if (url === '/api/files/read') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            const { path: filePath } = JSON.parse(body);
            try {
                const stats = fs.statSync(filePath);
                if (stats.isDirectory()) {
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ content: '// Directory' }));
                    return;
                }
                if (stats.size > 1000000) {
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ content: '// File too large' }));
                    return;
                }
                const content = fs.readFileSync(filePath, 'utf8');
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ content }));
            } catch (e) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ content: `// Error: ${e.message}` }));
            }
        });
    }
    else if (url === '/api/files/write') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            const { path: filePath, content } = JSON.parse(body);
            try {
                fs.writeFileSync(filePath, content);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: e.message }));
            }
        });
    }
    else if (url === '/api/ollama') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            const ollamaReq = http.request({
                hostname: 'localhost',
                port: 11434,
                path: '/api/generate',
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            }, (ollamaRes) => {
                let data = '';
                ollamaRes.on('data', chunk => data += chunk);
                ollamaRes.on('end', () => {
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(data);
                });
            });
            ollamaReq.on('error', () => {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Ollama offline' }));
            });
            ollamaReq.write(body);
            ollamaReq.end();
        });
    }
    else {
        res.writeHead(404);
        res.end('Not found');
    }
});

server.listen(8080, () => console.log('Backend running on :8080'));