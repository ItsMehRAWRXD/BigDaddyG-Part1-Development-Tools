/**
 * Production IDE Launcher
 * Launches the MyCopilot-IDE with all real features
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

class ProductionIDELauncher {
    constructor() {
        this.projectRoot = __dirname;
        this.mainFile = path.join(this.projectRoot, 'main.js');
        this.isRunning = false;
        this.process = null;
        
        console.log('[LAUNCHER] MyCopilot-IDE Production Launcher');
        console.log(`[LAUNCHER] Project root: ${this.projectRoot}`);
        console.log(`[LAUNCHER] Main file: ${this.mainFile}`);
    }

    async launch() {
        try {
            console.log('[LAUNCHER] Starting MyCopilot-IDE...');
            
            // Check if main file exists
            if (!fs.existsSync(this.mainFile)) {
                throw new Error(`Main file not found: ${this.mainFile}`);
            }
            
            // Check if package.json exists
            const packageJsonPath = path.join(this.projectRoot, 'package.json');
            if (!fs.existsSync(packageJsonPath)) {
                throw new Error(`Package.json not found: ${packageJsonPath}`);
            }
            
            // Install dependencies if needed
            await this.ensureDependencies();
            
            // Launch the IDE
            await this.startIDE();
            
            console.log('[LAUNCHER] MyCopilot-IDE launched successfully!');
            console.log('[LAUNCHER] The IDE should open in a new window.');
            
        } catch (error) {
            console.error('[LAUNCHER] Failed to launch IDE:', error.message);
            process.exit(1);
        }
    }

    async ensureDependencies() {
        console.log('[LAUNCHER] Checking dependencies...');
        
        const nodeModulesPath = path.join(this.projectRoot, 'node_modules');
        
        if (!fs.existsSync(nodeModulesPath)) {
            console.log('[LAUNCHER] Installing dependencies...');
            await this.runCommand('npm install');
        } else {
            console.log('[LAUNCHER] Dependencies already installed');
        }
    }

    async startIDE() {
        console.log('[LAUNCHER] Starting IDE process...');
        
        return new Promise((resolve, reject) => {
            // Start the Electron process
            this.process = spawn('npx', ['electron', '.'], {
                cwd: this.projectRoot,
                stdio: ['pipe', 'pipe', 'pipe'],
                shell: true
            });
            
            this.isRunning = true;
            
            // Handle process output
            this.process.stdout.on('data', (data) => {
                console.log(`[IDE] ${data.toString().trim()}`);
            });
            
            this.process.stderr.on('data', (data) => {
                console.error(`[IDE ERROR] ${data.toString().trim()}`);
            });
            
            // Handle process exit
            this.process.on('close', (code) => {
                this.isRunning = false;
                console.log(`[LAUNCHER] IDE process exited with code ${code}`);
                
                if (code === 0) {
                    resolve();
                } else {
                    reject(new Error(`IDE process exited with code ${code}`));
                }
            });
            
            // Handle process error
            this.process.on('error', (error) => {
                this.isRunning = false;
                console.error('[LAUNCHER] IDE process error:', error);
                reject(error);
            });
            
            // Give the process time to start
            setTimeout(() => {
                if (this.isRunning) {
                    console.log('[LAUNCHER] IDE process started successfully');
                    resolve();
                }
            }, 2000);
        });
    }

    async runCommand(command) {
        return new Promise((resolve, reject) => {
            const child = spawn(command, [], {
                cwd: this.projectRoot,
                stdio: 'inherit',
                shell: true
            });
            
            child.on('close', (code) => {
                if (code === 0) {
                    resolve();
                } else {
                    reject(new Error(`Command failed with code ${code}`));
                }
            });
            
            child.on('error', (error) => {
                reject(error);
            });
        });
    }

    stop() {
        if (this.isRunning && this.process) {
            console.log('[LAUNCHER] Stopping IDE...');
            this.process.kill();
            this.isRunning = false;
        }
    }

    getStatus() {
        return {
            isRunning: this.isRunning,
            projectRoot: this.projectRoot,
            mainFile: this.mainFile
        };
    }
}

// Main execution
async function main() {
    const launcher = new ProductionIDELauncher();
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n[LAUNCHER] Received SIGINT, shutting down...');
        launcher.stop();
        process.exit(0);
    });
    
    process.on('SIGTERM', () => {
        console.log('\n[LAUNCHER] Received SIGTERM, shutting down...');
        launcher.stop();
        process.exit(0);
    });
    
    try {
        await launcher.launch();
        
        // Keep the launcher running
        console.log('[LAUNCHER] IDE is running. Press Ctrl+C to stop.');
        
        // Keep the process alive
        setInterval(() => {
            if (!launcher.isRunning) {
                console.log('[LAUNCHER] IDE stopped, exiting launcher...');
                process.exit(0);
            }
        }, 1000);
        
    } catch (error) {
        console.error('[LAUNCHER] Launch failed:', error.message);
        process.exit(1);
    }
}

// Run if called directly
if (require.main === module) {
    main();
}

module.exports = { ProductionIDELauncher };
