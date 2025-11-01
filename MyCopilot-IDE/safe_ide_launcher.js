#!/usr/bin/env node

/**
 * SAFE IDE LAUNCHER - VSCode/Cursor Replacement
 * Professional IDE with proper controls and transparency
 */

const fs = require('fs');
const path = require('path');

class SafeIDELauncher {
    constructor() {
        this.config = this.loadConfig();
        this.workspaces = [];
        
        console.log('🚀 MyCopilot IDE Starting...');
        console.log('Workspace indexing: ' + (this.config.autoIndex ? 'ENABLED' : 'DISABLED'));
        console.log('Network features: ' + (this.config.networkEnabled ? 'ENABLED' : 'DISABLED'));
    }

    loadConfig() {
        const configPath = path.join(__dirname, 'ide_config.json');
        if (fs.existsSync(configPath)) {
            return JSON.parse(fs.readFileSync(configPath, 'utf8'));
        }
        return {
            autoIndex: false, // User must enable
            networkEnabled: false,
            maxScanDepth: 3,
            excludeDirs: ['node_modules', '.git', 'dist', 'build']
        };
    }

    async indexWorkspace(workspacePath) {
        if (!this.config.autoIndex) {
            console.log('⚠️  Indexing disabled. Enable in ide_config.json');
            return;
        }
        
        console.log(`📁 Indexing workspace: ${workspacePath}`);
        const files = await this.scanDirectory(workspacePath, 0);
        console.log(`✅ Indexed ${files.length} files`);
        return files;
    }

    async scanDirectory(dir, depth) {
        if (depth > this.config.maxScanDepth) return [];
        
        const files = [];
        try {
            const items = fs.readdirSync(dir);
            for (const item of items) {
                if (this.config.excludeDirs.includes(item)) continue;
                
                const fullPath = path.join(dir, item);
                const stat = fs.statSync(fullPath);
                
                if (stat.isFile()) {
                    files.push(fullPath);
                } else if (stat.isDirectory()) {
                    files.push(...await this.scanDirectory(fullPath, depth + 1));
                }
            }
        } catch (error) {
            // Skip inaccessible directories
        }
        return files;
    }

    async start() {
        console.log('\n✅ MyCopilot IDE Ready');
        console.log('Configure settings in: ide_config.json');
    }
}

if (require.main === module) {
    const ide = new SafeIDELauncher();
    ide.start();
}

module.exports = { SafeIDELauncher };
