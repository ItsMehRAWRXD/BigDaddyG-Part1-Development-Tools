#!/usr/bin/env node
/**
 * IDE Backend Server
 * Provides all required endpoints for the IDE
 */

const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const WS_PORT = 8080;

// Simple WebSocket implementation
const WebSocket = (() => {
  try {
    return require('ws');
  } catch (e) {
    console.warn('ws module not found, WebSocket features disabled');
    return null;
  }
})();

// Compiler scan results cache
let compilerCache = null;

// HTTP Server
const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  const url = new URL(req.url, `http://localhost:${PORT}`);
  
  console.log(`[${new Date().toISOString().substr(11,8)}] ${req.method} ${url.pathname}`);
  
  // Route: Health check
  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      uptime: process.uptime(),
      timestamp: Date.now()
    }));
    return;
  }
  
  // Route: Compiler scan
  if (url.pathname === '/api/compiler/scan') {
    if (!compilerCache) {
      compilerCache = await scanCompilers();
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(compilerCache));
    return;
  }
  
  // Route: Compile file
  if (url.pathname === '/api/compile' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const { language, code, filename } = JSON.parse(body);
        const result = await compileCode(language, code, filename);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }
  
  // Route: Start backend (for auto-fix)
  if (url.pathname === '/api/start' && req.method === 'POST') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'already running' }));
    return;
  }
  
  // Route: File operations
  if (url.pathname === '/api/file/read') {
    const filePath = url.searchParams.get('path');
    if (!filePath) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing path parameter' }));
      return;
    }
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(content);
    } catch (err) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }
  
  if (url.pathname === '/api/file/write' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const { path: filePath, content } = JSON.parse(body);
        fs.writeFileSync(filePath, content, 'utf8');
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }
  
  // Default 404
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

// Scan for available compilers
async function scanCompilers() {
  const compilers = [];
  const candidates = [
    { name: 'gcc', cmd: 'gcc', args: ['--version'], family: 'C/C++' },
    { name: 'clang', cmd: 'clang', args: ['--version'], family: 'C/C++' },
    { name: 'g++', cmd: 'g++', args: ['--version'], family: 'C/C++' },
    { name: 'rustc', cmd: 'rustc', args: ['--version'], family: 'Rust' },
    { name: 'go', cmd: 'go', args: ['version'], family: 'Go' },
    { name: 'javac', cmd: 'javac', args: ['-version'], family: 'Java' },
    { name: 'python', cmd: 'python', args: ['--version'], family: 'Python' },
    { name: 'node', cmd: 'node', args: ['--version'], family: 'JavaScript' },
    { name: 'tsc', cmd: 'tsc', args: ['--version'], family: 'TypeScript' },
    { name: 'dotnet', cmd: 'dotnet', args: ['--version'], family: 'C#' }
  ];
  
  for (const candidate of candidates) {
    try {
      const version = await getVersion(candidate.cmd, candidate.args);
      if (version) {
        compilers.push({
          name: candidate.name,
          path: candidate.cmd,
          version: version.trim(),
          family: candidate.family
        });
      }
    } catch (e) {
      // Compiler not available
    }
  }
  
  console.log(`[SCAN] Found ${compilers.length} compilers`);
  return compilers;
}

// Get compiler version
function getVersion(cmd, args) {
  return new Promise((resolve) => {
    const proc = spawn(cmd, args, { shell: true });
    let output = '';
    
    proc.stdout.on('data', data => output += data);
    proc.stderr.on('data', data => output += data);
    
    proc.on('close', code => {
      if (code === 0 || output) {
        resolve(output.split('\n')[0]);
      } else {
        resolve(null);
      }
    });
    
    proc.on('error', () => resolve(null));
    
    // Timeout after 2s
    setTimeout(() => {
      proc.kill();
      resolve(null);
    }, 2000);
  });
}

// Compile code
async function compileCode(language, code, filename) {
  const tempDir = path.join(process.cwd(), 'temp');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  const sourceFile = path.join(tempDir, filename || `temp.${language}`);
  fs.writeFileSync(sourceFile, code, 'utf8');
  
  const compileCommands = {
    c: ['gcc', [sourceFile, '-o', sourceFile + '.exe']],
    cpp: ['g++', [sourceFile, '-o', sourceFile + '.exe']],
    rs: ['rustc', [sourceFile, '-o', sourceFile + '.exe']],
    go: ['go', ['build', '-o', sourceFile + '.exe', sourceFile]],
    py: ['python', ['-m', 'py_compile', sourceFile]],
    js: ['node', ['-c', sourceFile]],
    java: ['javac', [sourceFile]],
    cs: ['csc', ['/out:' + sourceFile + '.exe', sourceFile]]
  };
  
  const [cmd, args] = compileCommands[language] || ['echo', ['Unknown language']];
  
  return new Promise((resolve) => {
    const proc = spawn(cmd, args, { shell: true });
    let output = '';
    let errors = '';
    
    proc.stdout.on('data', data => output += data);
    proc.stderr.on('data', data => errors += data);
    
    proc.on('close', code => {
      resolve({
        success: code === 0,
        output: output || errors,
        exitCode: code,
        sourceFile,
        language
      });
    });
    
    proc.on('error', err => {
      resolve({
        success: false,
        output: err.message,
        exitCode: 1,
        sourceFile,
        language
      });
    });
  });
}

// Start HTTP server
server.listen(PORT, () => {
  console.log('═══════════════════════════════════════');
  console.log('  IDE Backend Server');
  console.log('═══════════════════════════════════════');
  console.log(`  HTTP:  http://localhost:${PORT}`);
  if (WebSocket) {
    console.log(`  WS:    ws://localhost:${WS_PORT}`);
  }
  console.log('═══════════════════════════════════════');
  console.log('  Routes:`);
  console.log('    GET  /health                 - Health check');
  console.log('    GET  /api/compiler/scan      - List compilers');
  console.log('    POST /api/compile            - Compile code');
  console.log('    POST /api/start              - Start server');
  console.log('    GET  /api/file/read?path=    - Read file');
  console.log('    POST /api/file/write         - Write file');
  console.log('═══════════════════════════════════════');
  console.log('  [INFO] Press Ctrl+C to stop');
  console.log('═══════════════════════════════════════\n');
  
  // Scan compilers on startup
  scanCompilers().then(() => {
    console.log('[READY] Server ready for connections\n');
  });
});

// WebSocket server (if available)
if (WebSocket) {
  const wss = new WebSocket.Server({ server });
  
  wss.on('connection', (ws) => {
    console.log('[WS] Client connected');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        console.log('[WS] Received:', data.type || 'message');
        
        // Echo back for now
        ws.send(JSON.stringify({
          type: 'pong',
          timestamp: Date.now()
        }));
      } catch (e) {
        console.error('[WS] Error:', e.message);
      }
    });
    
    ws.on('close', () => {
      console.log('[WS] Client disconnected');
    });
  });
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[SHUTDOWN] Server stopping...');
  server.close(() => {
    console.log('[SHUTDOWN] Server stopped');
    process.exit(0);
  });
});

