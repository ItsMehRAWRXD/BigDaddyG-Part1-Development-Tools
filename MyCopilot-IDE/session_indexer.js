const fs = require('fs');
const path = require('path');

class SessionIndexer {
    constructor() {
        this.projectRoot = 'D:\\';
        this.indexFile = path.join(this.projectRoot, 'SESSION_INDEX.json');
    }

    scanProject() {
        const index = {
            timestamp: new Date().toISOString(),
            coreFiles: [],
            ideFiles: [],
            serverFiles: [],
            webFiles: [],
            aiFiles: [],
            configFiles: []
        };

        this.scanDirectory(this.projectRoot, index);
        this.saveIndex(index);
        return index;
    }

    scanDirectory(dir, index, depth = 0) {
        if (depth > 3) return;
        
        try {
            const items = fs.readdirSync(dir);
            
            for (const item of items) {
                if (item.startsWith('.') || item === 'node_modules' || item === 'temp') continue;
                
                const fullPath = path.join(dir, item);
                const stat = fs.statSync(fullPath);
                
                if (stat.isDirectory()) {
                    this.scanDirectory(fullPath, index, depth + 1);
                } else {
                    this.categorizeFile(fullPath, index);
                }
            }
        } catch (err) {
            // Skip inaccessible directories
        }
    }

    categorizeFile(filePath, index) {
        const ext = path.extname(filePath).toLowerCase();
        const basename = path.basename(filePath).toLowerCase();
        
        if (basename.includes('ide') || basename.includes('editor')) {
            index.ideFiles.push(filePath);
        } else if (basename.includes('server') || basename.includes('api')) {
            index.serverFiles.push(filePath);
        } else if (ext === '.html' || ext === '.css' || ext === '.js') {
            index.webFiles.push(filePath);
        } else if (basename.includes('ai') || basename.includes('copilot')) {
            index.aiFiles.push(filePath);
        } else if (ext === '.json' || ext === '.config' || ext === '.env') {
            index.configFiles.push(filePath);
        } else {
            index.coreFiles.push(filePath);
        }
    }

    saveIndex(index) {
        const summary = {
            timestamp: index.timestamp,
            counts: {
                coreFiles: index.coreFiles.length,
                ideFiles: index.ideFiles.length,
                serverFiles: index.serverFiles.length,
                webFiles: index.webFiles.length,
                aiFiles: index.aiFiles.length,
                configFiles: index.configFiles.length
            }
        };
        fs.writeFileSync(path.join(this.projectRoot, 'SESSION_SUMMARY.json'), JSON.stringify(summary, null, 2));
        fs.writeFileSync(this.indexFile, JSON.stringify(index, null, 2));
        console.log(`Session indexed: ${Object.values(index).flat().length - 1} files found`);
        console.log('Use SESSION_SUMMARY.json for quick overview');
    }

    getExisting() {
        try {
            return JSON.parse(fs.readFileSync(this.indexFile, 'utf8'));
        } catch {
            return this.scanProject();
        }
    }
}

if (require.main === module) {
    const indexer = new SessionIndexer();
    indexer.scanProject();
}

module.exports = SessionIndexer;