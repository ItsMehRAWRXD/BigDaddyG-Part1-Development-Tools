const http = require('http');
const { exec, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const PORT = 3030;
const MAX_OUTPUT_SIZE = 1024 * 1024; // 1MB max output

// Store session state
const sessions = {};

const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    if (req.method === 'GET' && req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', message: 'Terminal backend running' }));
        return;
    }
    
    if (req.method === 'POST' && req.url === '/execute') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', async () => {
            try {
                const { command, shell, cwd } = JSON.parse(body);
                
                console.log(`[EXEC] Shell: ${shell}, CWD: ${cwd}, Command: ${command}`);
                
                // Execute command
                const result = await executeCommand(command, shell, cwd);
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result));
                
            } catch (error) {
                console.error('[ERROR]', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    error: error.message,
                    stdout: '',
                    stderr: error.message,
                    exitCode: 1
                }));
            }
        });
        
        return;
    }
    
    res.writeHead(404);
    res.end('Not Found');
});

async function executeCommand(command, shell = 'powershell', cwd = process.cwd()) {
    return new Promise((resolve, reject) => {
        // Determine shell executable
        let shellExec, shellArgs;
        
        if (shell === 'powershell') {
            shellExec = 'powershell.exe';
            shellArgs = ['-NoProfile', '-Command', command];
        } else if (shell === 'cmd') {
            shellExec = 'cmd.exe';
            shellArgs = ['/c', command];
        } else if (shell === 'bash') {
            shellExec = 'bash';
            shellArgs = ['-c', command];
        } else {
            // Default to powershell
            shellExec = 'powershell.exe';
            shellArgs = ['-NoProfile', '-Command', command];
        }
        
        // Validate and normalize working directory
        let workingDir = cwd;
        try {
            if (fs.existsSync(workingDir)) {
                workingDir = path.resolve(workingDir);
            } else {
                workingDir = process.cwd();
            }
        } catch (e) {
            workingDir = process.cwd();
        }
        
        const childProcess = spawn(shellExec, shellArgs, {
            cwd: workingDir,
            shell: false,
            windowsHide: true,
            timeout: 30000 // 30 second timeout
        });
        
        let stdout = '';
        let stderr = '';
        
        childProcess.stdout.on('data', (data) => {
            const chunk = data.toString();
            if (stdout.length + chunk.length < MAX_OUTPUT_SIZE) {
                stdout += chunk;
            }
        });
        
        childProcess.stderr.on('data', (data) => {
            const chunk = data.toString();
            if (stderr.length + chunk.length < MAX_OUTPUT_SIZE) {
                stderr += chunk;
            }
        });
        
        childProcess.on('close', (exitCode) => {
            // Get current working directory (might have changed)
            let newCwd = workingDir;
            
            // If command was cd, update the working directory
            if (command.trim().toLowerCase().startsWith('cd ')) {
                const cdPath = command.substring(3).trim().replace(/['"]/g, '');
                try {
                    const testPath = path.resolve(workingDir, cdPath);
                    if (fs.existsSync(testPath) && fs.statSync(testPath).isDirectory()) {
                        newCwd = testPath;
                    }
                } catch (e) {
                    // Keep original cwd
                }
            }
            
            resolve({
                stdout: stdout.trim(),
                stderr: stderr.trim(),
                exitCode: exitCode || 0,
                cwd: newCwd
            });
        });
        
        childProcess.on('error', (error) => {
            reject(error);
        });
    });
}

server.listen(PORT, () => {
    console.log(`[SUCCESS] Terminal backend server running on http://localhost:${PORT}`);
    console.log(`[INFO] Ready to execute commands from MyCopilot++ IDE`);
    console.log(`[INFO] Supported shells: PowerShell, CMD, Bash`);
    console.log(`[INFO] Press Ctrl+C to stop`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n[INFO] Shutting down terminal backend...');
    server.close(() => {
        console.log('[SUCCESS] Terminal backend stopped');
        process.exit(0);
    });
});

