// Process Manager - Elegant start/stop for all IDE processes
const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

class ProcessManager {
    constructor() {
        this.processes = new Map();
        this.pidFile = path.join(__dirname, '.ide-processes.json');
        this.isShuttingDown = false;
        
        // Graceful shutdown on exit
        process.on('SIGINT', () => this.shutdown());
        process.on('SIGTERM', () => this.shutdown());
        process.on('exit', () => this.cleanup());
    }

    async start() {
        console.log('🚀 Starting IDE processes...');
        
        // Kill any existing processes first
        await this.killExistingProcesses();
        
        // Start backend server
        await this.startProcess('backend', 'node', ['server.js'], {
            cwd: __dirname,
            stdio: ['ignore', 'pipe', 'pipe']
        });

        // Wait for backend to be ready
        await this.waitForHealth('http://localhost:8080/health', 10000);
        
        console.log('✅ All processes started successfully');
        this.savePids();
    }

    async startProcess(name, command, args, options = {}) {
        if (this.processes.has(name)) {
            console.log(`⚠️ Process ${name} already running`);
            return;
        }

        const child = spawn(command, args, {
            detached: false,
            ...options
        });

        child.stdout?.on('data', (data) => {
            console.log(`[${name}] ${data.toString().trim()}`);
        });

        child.stderr?.on('data', (data) => {
            console.error(`[${name}] ${data.toString().trim()}`);
        });

        child.on('exit', (code) => {
            console.log(`[${name}] Process exited with code ${code}`);
            this.processes.delete(name);
        });

        this.processes.set(name, {
            process: child,
            pid: child.pid,
            command,
            args,
            options
        });

        console.log(`✅ Started ${name} (PID: ${child.pid})`);
        return child;
    }

    async waitForHealth(url, timeout = 5000) {
        const start = Date.now();
        while (Date.now() - start < timeout) {
            try {
                const response = await fetch(url);
                if (response.ok) {
                    console.log('✅ Backend health check passed');
                    return true;
                }
            } catch (e) {
                // Still starting up
            }
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        throw new Error(`Health check failed for ${url}`);
    }

    async killExistingProcesses() {
        // Kill by port
        await this.killProcessOnPort(8080);
        
        // Kill by saved PIDs
        await this.killSavedProcesses();
        
        // Kill by process name
        await this.killByName('node');
    }

    async killProcessOnPort(port) {
        try {
            if (process.platform === 'win32') {
                exec(`netstat -ano | findstr :${port}`, (error, stdout) => {
                    if (stdout) {
                        const lines = stdout.split('\n');
                        lines.forEach(line => {
                            const match = line.match(/\s+(\d+)$/);
                            if (match) {
                                const pid = match[1];
                                exec(`taskkill /F /PID ${pid}`, () => {});
                            }
                        });
                    }
                });
            } else {
                exec(`lsof -ti:${port} | xargs kill -9`, () => {});
            }
        } catch (e) {
            // Port not in use
        }
    }

    async killSavedProcesses() {
        try {
            if (fs.existsSync(this.pidFile)) {
                const pids = JSON.parse(fs.readFileSync(this.pidFile, 'utf8'));
                for (const pid of pids) {
                    try {
                        process.kill(pid, 'SIGTERM');
                        console.log(`🔪 Killed saved process ${pid}`);
                    } catch (e) {
                        // Process already dead
                    }
                }
                fs.unlinkSync(this.pidFile);
            }
        } catch (e) {
            // No saved processes
        }
    }

    async killByName(name) {
        try {
            if (process.platform === 'win32') {
                exec(`taskkill /F /IM ${name}.exe`, () => {});
            } else {
                exec(`pkill -f ${name}`, () => {});
            }
        } catch (e) {
            // No processes found
        }
    }

    savePids() {
        const pids = Array.from(this.processes.values()).map(p => p.pid);
        fs.writeFileSync(this.pidFile, JSON.stringify(pids));
    }

    async shutdown() {
        if (this.isShuttingDown) return;
        this.isShuttingDown = true;
        
        console.log('🛑 Shutting down IDE processes...');
        
        for (const [name, { process: child }] of this.processes) {
            try {
                console.log(`🔪 Stopping ${name}...`);
                child.kill('SIGTERM');
                
                // Force kill after 3 seconds
                setTimeout(() => {
                    if (!child.killed) {
                        child.kill('SIGKILL');
                    }
                }, 3000);
            } catch (e) {
                console.error(`Error stopping ${name}:`, e.message);
            }
        }
        
        this.cleanup();
        console.log('✅ All processes stopped');
        process.exit(0);
    }

    cleanup() {
        if (fs.existsSync(this.pidFile)) {
            fs.unlinkSync(this.pidFile);
        }
    }

    getStatus() {
        return {
            running: this.processes.size,
            processes: Array.from(this.processes.keys())
        };
    }
}

module.exports = ProcessManager;

// CLI usage
if (require.main === module) {
    const manager = new ProcessManager();
    
    const command = process.argv[2];
    
    switch (command) {
        case 'start':
            manager.start().catch(console.error);
            break;
        case 'stop':
            manager.shutdown();
            break;
        case 'restart':
            manager.shutdown();
            setTimeout(() => manager.start(), 2000);
            break;
        case 'status':
            console.log(manager.getStatus());
            break;
        default:
            console.log('Usage: node processManager.js [start|stop|restart|status]');
    }
}