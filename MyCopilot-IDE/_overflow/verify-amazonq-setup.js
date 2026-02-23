#!/usr/bin/env node

/**
 * Amazon Q Local Emulation - Setup Verification Script
 * Automatically tests all components of your local Amazon Q setup
 */

const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');
const http = require('http');

class AmazonQVerifier {
    constructor() {
        this.results = {
            dependencies: false,
            files: false,
            proxy: false,
            electron: false,
            integration: false,
            overall: false
        };
        this.errors = [];
        this.warnings = [];
    }

    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const prefix = {
            info: '✅',
            warn: '⚠️',
            error: '❌',
            test: '🧪'
        }[type] || 'ℹ️';
        
        console.log(`[${timestamp}] ${prefix} ${message}`);
        
        if (type === 'error') this.errors.push(message);
        if (type === 'warn') this.warnings.push(message);
    }

    async checkDependencies() {
        this.log('Checking npm dependencies...', 'test');
        
        try {
            const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
            const requiredDeps = ['express', 'cors', 'electron', 'puppeteer-extra'];
            
            for (const dep of requiredDeps) {
                if (!packageJson.dependencies[dep] && !packageJson.devDependencies[dep]) {
                    this.log(`Missing dependency: ${dep}`, 'error');
                    return false;
                }
            }
            
            // Check if node_modules exists
            if (!fs.existsSync('node_modules')) {
                this.log('node_modules not found - run npm install', 'error');
                return false;
            }
            
            this.log('All dependencies found', 'info');
            this.results.dependencies = true;
            return true;
        } catch (error) {
            this.log(`Dependency check failed: ${error.message}`, 'error');
            return false;
        }
    }

    async checkRequiredFiles() {
        this.log('Checking required files...', 'test');
        
        const requiredFiles = [
            'multi-ai-keyless-proxy.js',
            'amazonq-auto-approve-fix.js',
            'amazonq-ai-proxy-integration.js',
            'complete-amazonq-integration.js',
            'electron-main.js',
            'package.json'
        ];
        
        let allFound = true;
        
        for (const file of requiredFiles) {
            if (fs.existsSync(file)) {
                this.log(`Found: ${file}`, 'info');
            } else {
                this.log(`Missing: ${file}`, 'error');
                allFound = false;
            }
        }
        
        // Check for HTML files
        const htmlFiles = ['index.html', 'MyCopilot-Complete-IDE.html'];
        let htmlFound = false;
        
        for (const file of htmlFiles) {
            if (fs.existsSync(file)) {
                this.log(`Found HTML: ${file}`, 'info');
                htmlFound = true;
                break;
            }
        }
        
        if (!htmlFound) {
            this.log('No main HTML file found', 'warn');
        }
        
        this.results.files = allFound;
        return allFound;
    }

    async testProxyServer() {
        this.log('Testing multi-AI proxy server...', 'test');
        
        return new Promise((resolve) => {
            // First check if proxy is already running
            this.checkProxyStatus().then(running => {
                if (running) {
                    this.log('Proxy server is already running', 'info');
                    this.results.proxy = true;
                    resolve(true);
                } else {
                    this.log('Starting proxy server for test...', 'info');
                    this.startProxyForTest().then(resolve);
                }
            });
        });
    }

    async checkProxyStatus() {
        return new Promise((resolve) => {
            const req = http.get('http://localhost:3003/status', (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const status = JSON.parse(data);
                        this.log(`Proxy status: ${JSON.stringify(status)}`, 'info');
                        resolve(true);
                    } catch (e) {
                        resolve(false);
                    }
                });
            });
            
            req.on('error', () => resolve(false));
            req.setTimeout(5000, () => {
                req.destroy();
                resolve(false);
            });
        });
    }

    async startProxyForTest() {
        return new Promise((resolve) => {
            const proxy = spawn('node', ['multi-ai-keyless-proxy.js'], {
                stdio: ['ignore', 'pipe', 'pipe']
            });
            
            let started = false;
            
            proxy.stdout.on('data', (data) => {
                const output = data.toString();
                if (output.includes('Multi-AI proxy on :3003') && !started) {
                    started = true;
                    this.log('Proxy server started successfully', 'info');
                    
                    // Test the status endpoint
                    setTimeout(() => {
                        this.checkProxyStatus().then(working => {
                            proxy.kill();
                            this.results.proxy = working;
                            resolve(working);
                        });
                    }, 2000);
                }
            });
            
            proxy.stderr.on('data', (data) => {
                this.log(`Proxy error: ${data.toString()}`, 'error');
            });
            
            proxy.on('error', (error) => {
                this.log(`Failed to start proxy: ${error.message}`, 'error');
                resolve(false);
            });
            
            // Timeout after 10 seconds
            setTimeout(() => {
                if (!started) {
                    proxy.kill();
                    this.log('Proxy startup timeout', 'error');
                    resolve(false);
                }
            }, 10000);
        });
    }

    async testElectronApp() {
        this.log('Testing Electron app startup...', 'test');
        
        return new Promise((resolve) => {
            // Check if main file exists and is valid
            const mainFile = 'electron-main.js';
            if (!fs.existsSync(mainFile)) {
                this.log('electron-main.js not found', 'error');
                resolve(false);
                return;
            }
            
            // Try to parse the main file for basic syntax
            try {
                const content = fs.readFileSync(mainFile, 'utf8');
                if (!content.includes('BrowserWindow') || !content.includes('app.whenReady')) {
                    this.log('electron-main.js appears invalid', 'warn');
                }
            } catch (error) {
                this.log(`Error reading electron-main.js: ${error.message}`, 'error');
                resolve(false);
                return;
            }
            
            // Test electron startup (dry run)
            const electron = spawn('npx', ['electron', '--version'], {
                stdio: ['ignore', 'pipe', 'pipe']
            });
            
            electron.stdout.on('data', (data) => {
                const version = data.toString().trim();
                this.log(`Electron version: ${version}`, 'info');
                this.results.electron = true;
                resolve(true);
            });
            
            electron.on('error', (error) => {
                this.log(`Electron test failed: ${error.message}`, 'error');
                resolve(false);
            });
            
            setTimeout(() => {
                electron.kill();
                if (!this.results.electron) {
                    this.log('Electron test timeout', 'error');
                    resolve(false);
                }
            }, 5000);
        });
    }

    async testIntegrationScripts() {
        this.log('Testing integration scripts...', 'test');
        
        try {
            // Test Amazon Q auto-approve script
            const autoApproveContent = fs.readFileSync('amazonq-auto-approve-fix.js', 'utf8');
            if (!autoApproveContent.includes('AmazonQAutoApprove') || 
                !autoApproveContent.includes('enableAutoApprove')) {
                this.log('amazonq-auto-approve-fix.js appears incomplete', 'warn');
            } else {
                this.log('Amazon Q auto-approve script looks good', 'info');
            }
            
            // Test AI proxy integration
            const proxyIntegrationContent = fs.readFileSync('amazonq-ai-proxy-integration.js', 'utf8');
            if (!proxyIntegrationContent.includes('AmazonQAIProxy') || 
                !proxyIntegrationContent.includes('localhost:3003')) {
                this.log('amazonq-ai-proxy-integration.js appears incomplete', 'warn');
            } else {
                this.log('AI proxy integration script looks good', 'info');
            }
            
            this.results.integration = true;
            return true;
        } catch (error) {
            this.log(`Integration script test failed: ${error.message}`, 'error');
            return false;
        }
    }

    async createProfileDirectories() {
        this.log('Creating browser profile directories...', 'test');
        
        const profileDir = 'profiles';
        const services = ['gemini', 'chatgpt', 'claude', 'kimi'];
        
        try {
            if (!fs.existsSync(profileDir)) {
                fs.mkdirSync(profileDir);
            }
            
            for (const service of services) {
                const serviceDir = path.join(profileDir, service);
                if (!fs.existsSync(serviceDir)) {
                    fs.mkdirSync(serviceDir, { recursive: true });
                    this.log(`Created profile directory: ${serviceDir}`, 'info');
                }
            }
            
            return true;
        } catch (error) {
            this.log(`Failed to create profile directories: ${error.message}`, 'error');
            return false;
        }
    }

    async generateFixScript() {
        this.log('Generating fix script...', 'test');
        
        const fixes = [];
        
        if (!this.results.dependencies) {
            fixes.push('npm install');
            fixes.push('npx playwright install');
        }
        
        if (!this.results.proxy) {
            fixes.push('# Start the multi-AI proxy in a separate terminal:');
            fixes.push('node multi-ai-keyless-proxy.js');
        }
        
        if (!this.results.electron) {
            fixes.push('# Install or update Electron:');
            fixes.push('npm install electron@latest');
        }
        
        const fixScript = `#!/bin/bash
# Amazon Q Setup Fix Script
# Generated: ${new Date().toISOString()}

echo "🔧 Fixing Amazon Q Local Emulation Setup..."

${fixes.join('\n')}

echo "✅ Fix script completed!"
echo "Now run: npm start"
`;
        
        fs.writeFileSync('fix-amazonq-setup.sh', fixScript);
        this.log('Fix script saved as: fix-amazonq-setup.sh', 'info');
    }

    async generateReport() {
        const overallSuccess = Object.values(this.results).every(r => r === true);
        this.results.overall = overallSuccess;
        
        console.log('\n' + '='.repeat(60));
        console.log('🔍 AMAZON Q SETUP VERIFICATION REPORT');
        console.log('='.repeat(60));
        
        console.log('\n📋 Test Results:');
        for (const [test, result] of Object.entries(this.results)) {
            const status = result ? '✅ PASS' : '❌ FAIL';
            console.log(`  ${test.padEnd(15)}: ${status}`);
        }
        
        if (this.warnings.length > 0) {
            console.log('\n⚠️  Warnings:');
            this.warnings.forEach(warning => console.log(`  - ${warning}`));
        }
        
        if (this.errors.length > 0) {
            console.log('\n❌ Errors:');
            this.errors.forEach(error => console.log(`  - ${error}`));
        }
        
        console.log('\n🎯 Overall Status:', overallSuccess ? '✅ READY' : '❌ NEEDS FIXES');
        
        if (!overallSuccess) {
            console.log('\n🔧 Next Steps:');
            console.log('  1. Run the generated fix script: bash fix-amazonq-setup.sh');
            console.log('  2. Check the troubleshooting guide: AMAZON-Q-TROUBLESHOOTING-GUIDE.md');
            console.log('  3. Re-run this verification: node verify-amazonq-setup.js');
        } else {
            console.log('\n🚀 Your Amazon Q emulation is ready!');
            console.log('  Start with: npm start');
            console.log('  Then open: http://localhost:3003/status');
        }
        
        console.log('\n' + '='.repeat(60));
        
        // Save detailed report
        const report = {
            timestamp: new Date().toISOString(),
            results: this.results,
            errors: this.errors,
            warnings: this.warnings,
            overallSuccess
        };
        
        fs.writeFileSync('amazonq-verification-report.json', JSON.stringify(report, null, 2));
        this.log('Detailed report saved as: amazonq-verification-report.json', 'info');
    }

    async run() {
        console.log('🚀 Starting Amazon Q Local Emulation Verification...\n');
        
        await this.checkDependencies();
        await this.checkRequiredFiles();
        await this.createProfileDirectories();
        await this.testProxyServer();
        await this.testElectronApp();
        await this.testIntegrationScripts();
        
        await this.generateFixScript();
        await this.generateReport();
    }
}

// Run the verification
if (require.main === module) {
    const verifier = new AmazonQVerifier();
    verifier.run().catch(error => {
        console.error('❌ Verification failed:', error);
        process.exit(1);
    });
}

module.exports = AmazonQVerifier;