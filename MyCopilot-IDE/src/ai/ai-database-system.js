/**
 * AI DATABASE SYSTEM
 * Self-managing database that the AI builds and maintains
 * Efficient storage and retrieval without scanning 656GB every time
 * Like DeepSeek and other AI models - builds its own knowledge base
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class AIDatabaseSystem {
    constructor() {
        console.log('[AI DB] Initializing self-managing AI database system...');
        
        this.dbPath = path.join(__dirname, '..', '..', 'ai-database');
        this.ensureDatabaseDirectory();
        
        this.database = {
            // Core knowledge base
            patterns: new Map(),
            functions: new Map(),
            classes: new Map(),
            projects: new Map(),
            languages: new Set(),
            
            // Efficient storage
            embeddings: new Map(),
            indexes: new Map(),
            cache: new Map(),
            
            // Metadata
            lastScan: null,
            totalFiles: 0,
            totalSize: 0,
            version: '1.0.0'
        };
        
        this.initializeDatabase();
    }
    
    ensureDatabaseDirectory() {
        if (!fs.existsSync(this.dbPath)) {
            fs.mkdirSync(this.dbPath, { recursive: true });
            console.log('[AI DB] Created database directory:', this.dbPath);
        }
    }
    
    async initializeDatabase() {
        console.log('[AI DB] Loading existing database...');
        
        try {
            // Load existing database if it exists
            await this.loadDatabase();
            
            // Check if we need to update the database
            const needsUpdate = await this.checkForUpdates();
            
            if (needsUpdate) {
                console.log('[AI DB] Database needs update, scanning for changes...');
                await this.updateDatabase();
            } else {
                console.log('[AI DB] Database is up to date');
            }
            
            console.log('[AI DB] ✅ Database initialized successfully');
            
        } catch (error) {
            console.error('[AI DB] Database initialization failed:', error);
            // Create fresh database
            await this.createFreshDatabase();
        }
    }
    
    async loadDatabase() {
        const dbFile = path.join(this.dbPath, 'ai-knowledge-base.json');
        
        if (fs.existsSync(dbFile)) {
            const data = fs.readFileSync(dbFile, 'utf8');
            const loaded = JSON.parse(data);
            
            // Restore Maps and Sets
            this.database.patterns = new Map(loaded.patterns || []);
            this.database.functions = new Map(loaded.functions || []);
            this.database.classes = new Map(loaded.classes || []);
            this.database.projects = new Map(loaded.projects || []);
            this.database.languages = new Set(loaded.languages || []);
            this.database.embeddings = new Map(loaded.embeddings || []);
            this.database.indexes = new Map(loaded.indexes || []);
            this.database.cache = new Map(loaded.cache || []);
            
            this.database.lastScan = loaded.lastScan;
            this.database.totalFiles = loaded.totalFiles || 0;
            this.database.totalSize = loaded.totalSize || 0;
            this.database.version = loaded.version || '1.0.0';
            
            console.log('[AI DB] Loaded database with', this.database.totalFiles, 'files');
        }
    }
    
    async saveDatabase() {
        const dbFile = path.join(this.dbPath, 'ai-knowledge-base.json');
        
        // Convert Maps and Sets to arrays for JSON serialization
        const serializable = {
            patterns: Array.from(this.database.patterns.entries()),
            functions: Array.from(this.database.functions.entries()),
            classes: Array.from(this.database.classes.entries()),
            projects: Array.from(this.database.projects.entries()),
            languages: Array.from(this.database.languages),
            embeddings: Array.from(this.database.embeddings.entries()),
            indexes: Array.from(this.database.indexes.entries()),
            cache: Array.from(this.database.cache.entries()),
            lastScan: this.database.lastScan,
            totalFiles: this.database.totalFiles,
            totalSize: this.database.totalSize,
            version: this.database.version
        };
        
        fs.writeFileSync(dbFile, JSON.stringify(serializable, null, 2));
        console.log('[AI DB] Database saved successfully');
    }
    
    async checkForUpdates() {
        // Check if files have been modified since last scan
        const lastScan = this.database.lastScan;
        if (!lastScan) return true;
        
        const lastScanTime = new Date(lastScan);
        const now = new Date();
        
        // Update if it's been more than 24 hours
        const hoursSinceLastScan = (now - lastScanTime) / (1000 * 60 * 60);
        return hoursSinceLastScan > 24;
    }
    
    async updateDatabase() {
        console.log('[AI DB] Updating database with incremental scan...');
        
        // Only scan files that have changed since last scan
        const changedFiles = await this.findChangedFiles();
        
        if (changedFiles.length > 0) {
            console.log('[AI DB] Found', changedFiles.length, 'changed files');
            
            for (const file of changedFiles) {
                await this.processFile(file);
            }
            
            // Update metadata
            this.database.lastScan = new Date().toISOString();
            this.database.totalFiles += changedFiles.length;
            
            // Save updated database
            await this.saveDatabase();
            
            console.log('[AI DB] ✅ Database updated successfully');
        } else {
            console.log('[AI DB] No changes detected');
        }
    }
    
    async findChangedFiles() {
        const changedFiles = [];
        const lastScan = this.database.lastScan ? new Date(this.database.lastScan) : new Date(0);
        
        // Scan D:\ drive for changed files
        const scanCommand = `
        $changedFiles = @()
        $lastScan = [DateTime]::Parse("${lastScan.toISOString()}")
        
        Get-ChildItem -Path "D:\\" -Recurse -File | Where-Object { 
            $_.Extension -match '\\.(js|ts|py|java|cpp|c|cs|rs|go|php|rb|swift|kt|scala|html|css|json|xml|yaml|yml|md|ps1|sh|bat|sql)$' -and
            $_.LastWriteTime -gt $lastScan
        } | ForEach-Object {
            $changedFiles += @{
                Path = $_.FullName
                Size = $_.Length
                Extension = $_.Extension
                LastModified = $_.LastWriteTime
            }
        }
        
        $changedFiles | ConvertTo-Json -Depth 3
        `;
        
        try {
            const result = await this.executePowerShell(scanCommand);
            const data = JSON.parse(result);
            
            if (Array.isArray(data)) {
                return data;
            }
            
        } catch (error) {
            console.warn('[AI DB] Could not scan for changed files:', error.message);
        }
        
        return [];
    }
    
    async createFreshDatabase() {
        console.log('[AI DB] Creating fresh database...');
        
        // Initial scan of key directories
        await this.scanKeyDirectories();
        
        // Save initial database
        this.database.lastScan = new Date().toISOString();
        await this.saveDatabase();
        
        console.log('[AI DB] ✅ Fresh database created');
    }
    
    async scanKeyDirectories() {
        const keyDirs = [
            'D:\\MyCopilot-IDE',
            'D:\\Projects',
            'D:\\Code',
            'D:\\Development',
            'D:\\Work'
        ];
        
        for (const dir of keyDirs) {
            if (fs.existsSync(dir)) {
                console.log('[AI DB] Scanning key directory:', dir);
                await this.scanDirectory(dir);
            }
        }
    }
    
    async scanDirectory(directory) {
        const scanCommand = `
        $files = @()
        
        Get-ChildItem -Path "${directory}" -Recurse -File | Where-Object { 
            $_.Extension -match '\\.(js|ts|py|java|cpp|c|cs|rs|go|php|rb|swift|kt|scala|html|css|json|xml|yaml|yml|md|ps1|sh|bat|sql)$' 
        } | ForEach-Object {
            try {
                $content = Get-Content -Path $_.FullName -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
                if ($content -and $content.Length -gt 50) {
                    $files += @{
                        Path = $_.FullName
                        Size = $_.Length
                        Extension = $_.Extension
                        Content = $content.Substring(0, [Math]::Min($content.Length, 5000))
                        LastModified = $_.LastWriteTime
                    }
                }
            } catch {
                # Skip files that can't be read
            }
        }
        
        $files | ConvertTo-Json -Depth 3
        `;
        
        try {
            const result = await this.executePowerShell(scanCommand);
            const data = JSON.parse(result);
            
            if (Array.isArray(data)) {
                for (const file of data) {
                    await this.processFile(file);
                }
            }
            
        } catch (error) {
            console.warn('[AI DB] Could not scan directory:', directory, error.message);
        }
    }
    
    async processFile(file) {
        try {
            const language = this.detectLanguage(file.Extension, file.Content);
            this.database.languages.add(language);
            
            // Extract patterns
            await this.extractFilePatterns(file, language);
            
            // Create embeddings for similarity search
            await this.createEmbeddings(file, language);
            
            // Update indexes
            await this.updateIndexes(file, language);
            
        } catch (error) {
            console.warn('[AI DB] Could not process file:', file.Path, error.message);
        }
    }
    
    async extractFilePatterns(file, language) {
        const content = file.Content;
        
        // Extract functions
        const functions = this.extractFunctions(content, language);
        for (const func of functions) {
            if (!this.database.functions.has(func)) {
                this.database.functions.set(func, []);
            }
            this.database.functions.get(func).push({
                file: file.Path,
                language: language,
                context: content.substring(0, 200)
            });
        }
        
        // Extract classes
        const classes = this.extractClasses(content, language);
        for (const cls of classes) {
            if (!this.database.classes.has(cls)) {
                this.database.classes.set(cls, []);
            }
            this.database.classes.get(cls).push({
                file: file.Path,
                language: language,
                context: content.substring(0, 200)
            });
        }
        
        // Extract patterns
        const patterns = this.extractPatterns(content, language);
        for (const pattern of patterns) {
            if (!this.database.patterns.has(pattern)) {
                this.database.patterns.set(pattern, []);
            }
            this.database.patterns.get(pattern).push({
                file: file.Path,
                language: language,
                context: content.substring(0, 200)
            });
        }
    }
    
    async createEmbeddings(file, language) {
        // Create simple embeddings for similarity search
        const content = file.Content;
        const words = content.toLowerCase().split(/\s+/);
        const wordCount = {};
        
        for (const word of words) {
            if (word.length > 2) {
                wordCount[word] = (wordCount[word] || 0) + 1;
            }
        }
        
        // Create embedding vector
        const embedding = this.createEmbeddingVector(wordCount);
        const fileHash = crypto.createHash('md5').update(file.Path).digest('hex');
        
        this.database.embeddings.set(fileHash, {
            path: file.Path,
            language: language,
            embedding: embedding,
            size: file.Size,
            lastModified: file.LastModified
        });
    }
    
    createEmbeddingVector(wordCount) {
        // Create a simple embedding vector
        const vector = new Array(100).fill(0);
        const words = Object.keys(wordCount);
        
        for (let i = 0; i < Math.min(words.length, 100); i++) {
            vector[i] = wordCount[words[i]] / words.length;
        }
        
        return vector;
    }
    
    async updateIndexes(file, language) {
        // Update language index
        if (!this.database.indexes.has('languages')) {
            this.database.indexes.set('languages', new Map());
        }
        
        const langIndex = this.database.indexes.get('languages');
        if (!langIndex.has(language)) {
            langIndex.set(language, []);
        }
        langIndex.get(language).push(file.Path);
        
        // Update extension index
        if (!this.database.indexes.has('extensions')) {
            this.database.indexes.set('extensions', new Map());
        }
        
        const extIndex = this.database.indexes.get('extensions');
        if (!extIndex.has(file.Extension)) {
            extIndex.set(file.Extension, []);
        }
        extIndex.get(file.Extension).push(file.Path);
    }
    
    // ===== QUERY METHODS =====
    
    async queryDatabase(query, options = {}) {
        console.log('[AI DB] Querying database:', query);
        
        const results = {
            patterns: [],
            functions: [],
            classes: [],
            similar: [],
            suggestions: []
        };
        
        // Search patterns
        results.patterns = await this.searchPatterns(query);
        
        // Search functions
        results.functions = await this.searchFunctions(query);
        
        // Search classes
        results.classes = await this.searchClasses(query);
        
        // Find similar code
        results.similar = await this.findSimilarCode(query);
        
        // Generate suggestions
        results.suggestions = await this.generateSuggestions(query, results);
        
        return results;
    }
    
    async searchPatterns(query) {
        const results = [];
        const queryWords = query.toLowerCase().split(/\s+/);
        
        for (const [pattern, occurrences] of this.database.patterns) {
            let score = 0;
            
            for (const word of queryWords) {
                if (pattern.toLowerCase().includes(word)) {
                    score++;
                }
            }
            
            if (score > 0) {
                results.push({
                    pattern: pattern,
                    score: score,
                    occurrences: occurrences.length,
                    examples: occurrences.slice(0, 3)
                });
            }
        }
        
        return results.sort((a, b) => b.score - a.score).slice(0, 10);
    }
    
    async searchFunctions(query) {
        const results = [];
        const queryWords = query.toLowerCase().split(/\s+/);
        
        for (const [funcName, occurrences] of this.database.functions) {
            let score = 0;
            
            for (const word of queryWords) {
                if (funcName.toLowerCase().includes(word)) {
                    score++;
                }
            }
            
            if (score > 0) {
                results.push({
                    name: funcName,
                    score: score,
                    occurrences: occurrences.length,
                    examples: occurrences.slice(0, 3)
                });
            }
        }
        
        return results.sort((a, b) => b.score - a.score).slice(0, 10);
    }
    
    async searchClasses(query) {
        const results = [];
        const queryWords = query.toLowerCase().split(/\s+/);
        
        for (const [className, occurrences] of this.database.classes) {
            let score = 0;
            
            for (const word of queryWords) {
                if (className.toLowerCase().includes(word)) {
                    score++;
                }
            }
            
            if (score > 0) {
                results.push({
                    name: className,
                    score: score,
                    occurrences: occurrences.length,
                    examples: occurrences.slice(0, 3)
                });
            }
        }
        
        return results.sort((a, b) => b.score - a.score).slice(0, 10);
    }
    
    async findSimilarCode(query) {
        const results = [];
        const queryEmbedding = this.createEmbeddingVector(this.wordCount(query));
        
        for (const [fileHash, embeddingData] of this.database.embeddings) {
            const similarity = this.calculateSimilarity(queryEmbedding, embeddingData.embedding);
            
            if (similarity > 0.3) {
                results.push({
                    path: embeddingData.path,
                    language: embeddingData.language,
                    similarity: similarity,
                    size: embeddingData.size,
                    lastModified: embeddingData.lastModified
                });
            }
        }
        
        return results.sort((a, b) => b.similarity - a.similarity).slice(0, 5);
    }
    
    async generateSuggestions(query, results) {
        const suggestions = [];
        
        // Suggest based on found patterns
        for (const pattern of results.patterns) {
            suggestions.push(`Consider using ${pattern.pattern} pattern (found in ${pattern.occurrences} files)`);
        }
        
        // Suggest based on found functions
        for (const func of results.functions) {
            suggestions.push(`Consider using ${func.name} function (found in ${func.occurrences} files)`);
        }
        
        // Suggest based on found classes
        for (const cls of results.classes) {
            suggestions.push(`Consider using ${cls.name} class (found in ${cls.occurrences} files)`);
        }
        
        return suggestions.slice(0, 5);
    }
    
    // ===== HELPER METHODS =====
    
    async executePowerShell(command) {
        return new Promise((resolve, reject) => {
            const { exec } = require('child_process');
            exec(`powershell -Command "${command}"`, (error, stdout, stderr) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(stdout);
                }
            });
        });
    }
    
    detectLanguage(extension, content) {
        const languageMap = {
            '.js': 'javascript',
            '.ts': 'typescript',
            '.jsx': 'javascript',
            '.tsx': 'typescript',
            '.py': 'python',
            '.java': 'java',
            '.cpp': 'cpp',
            '.c': 'c',
            '.cs': 'csharp',
            '.rs': 'rust',
            '.go': 'go',
            '.php': 'php',
            '.rb': 'ruby',
            '.swift': 'swift',
            '.kt': 'kotlin',
            '.scala': 'scala',
            '.html': 'html',
            '.css': 'css',
            '.json': 'json',
            '.xml': 'xml',
            '.yaml': 'yaml',
            '.yml': 'yaml',
            '.md': 'markdown',
            '.ps1': 'powershell',
            '.sh': 'bash',
            '.bat': 'batch',
            '.sql': 'sql'
        };
        
        return languageMap[extension] || 'unknown';
    }
    
    extractFunctions(content, language) {
        const functions = [];
        
        switch (language) {
            case 'javascript':
            case 'typescript':
                const jsFunctionRegex = /(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s+)?(?:\([^)]*\)\s*=>|function)|(\w+)\s*:\s*(?:async\s+)?(?:\([^)]*\)\s*=>|function))/g;
                let match;
                while ((match = jsFunctionRegex.exec(content)) !== null) {
                    const functionName = match[1] || match[2] || match[3];
                    functions.push(functionName);
                }
                break;
                
            case 'python':
                const pyFunctionRegex = /def\s+(\w+)\s*\(/g;
                while ((match = pyFunctionRegex.exec(content)) !== null) {
                    functions.push(match[1]);
                }
                break;
                
            case 'java':
                const javaMethodRegex = /(?:public|private|protected)?\s*(?:static\s+)?(?:void|\w+)\s+(\w+)\s*\(/g;
                while ((match = javaMethodRegex.exec(content)) !== null) {
                    functions.push(match[1]);
                }
                break;
        }
        
        return functions;
    }
    
    extractClasses(content, language) {
        const classes = [];
        
        switch (language) {
            case 'javascript':
            case 'typescript':
                const jsClassRegex = /class\s+(\w+)/g;
                let match;
                while ((match = jsClassRegex.exec(content)) !== null) {
                    classes.push(match[1]);
                }
                break;
                
            case 'python':
                const pyClassRegex = /class\s+(\w+)/g;
                while ((match = pyClassRegex.exec(content)) !== null) {
                    classes.push(match[1]);
                }
                break;
                
            case 'java':
                const javaClassRegex = /(?:public\s+)?class\s+(\w+)/g;
                while ((match = javaClassRegex.exec(content)) !== null) {
                    classes.push(match[1]);
                }
                break;
        }
        
        return classes;
    }
    
    extractPatterns(content, language) {
        const patterns = [];
        
        if (content.includes('function') || content.includes('def') || content.includes('public')) {
            patterns.push('function_pattern');
        }
        
        if (content.includes('class') || content.includes('struct')) {
            patterns.push('class_pattern');
        }
        
        if (content.includes('async') && content.includes('await')) {
            patterns.push('async_pattern');
        }
        
        if (content.includes('try') && content.includes('catch')) {
            patterns.push('error_handling_pattern');
        }
        
        if (content.includes('for') || content.includes('while') || content.includes('forEach')) {
            patterns.push('loop_pattern');
        }
        
        if (content.includes('if') || content.includes('switch') || content.includes('case')) {
            patterns.push('conditional_pattern');
        }
        
        return patterns;
    }
    
    wordCount(text) {
        const words = text.toLowerCase().split(/\s+/);
        const wordCount = {};
        
        for (const word of words) {
            if (word.length > 2) {
                wordCount[word] = (wordCount[word] || 0) + 1;
            }
        }
        
        return wordCount;
    }
    
    calculateSimilarity(vec1, vec2) {
        let dotProduct = 0;
        let norm1 = 0;
        let norm2 = 0;
        
        for (let i = 0; i < vec1.length; i++) {
            dotProduct += vec1[i] * vec2[i];
            norm1 += vec1[i] * vec1[i];
            norm2 += vec2[i] * vec2[i];
        }
        
        return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    }
    
    // ===== STATISTICS =====
    
    getDatabaseStatistics() {
        return {
            totalFiles: this.database.totalFiles,
            totalSize: this.database.totalSize,
            totalSizeGB: (this.database.totalSize / 1024 / 1024 / 1024).toFixed(2),
            languages: Array.from(this.database.languages),
            patterns: this.database.patterns.size,
            functions: this.database.functions.size,
            classes: this.database.classes.size,
            embeddings: this.database.embeddings.size,
            lastScan: this.database.lastScan,
            version: this.database.version
        };
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AIDatabaseSystem };
} else if (typeof window !== 'undefined') {
    window.AIDatabaseSystem = AIDatabaseSystem;
}

console.log('[AI DB] ✅ AI Database System loaded - Self-managing knowledge base');
