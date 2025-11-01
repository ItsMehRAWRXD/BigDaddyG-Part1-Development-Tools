// Global Search for MyCopilot-IDE
// Professional-grade search across all files with advanced filtering

const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

class GlobalSearch {
    constructor() {
        this.searchIndex = new Map();
        this.fileCache = new Map();
        this.searchHistory = [];
        this.ignorePatterns = [
            'node_modules/**',
            '.git/**',
            'dist/**',
            'build/**',
            '*.log',
            '*.tmp',
            '*.cache',
            '*.lock'
        ];
        this.indexedExtensions = [
            '.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cpp', '.c', '.h', '.hpp',
            '.cs', '.go', '.rs', '.php', '.rb', '.swift', '.kt', '.scala', '.clj',
            '.html', '.css', '.scss', '.less', '.json', '.xml', '.yaml', '.yml',
            '.md', '.txt', '.ps1', '.sh', '.bat', '.sql', '.r', '.m', '.pl'
        ];
        this.initializeSearch();
    }

    async initializeSearch() {
        console.log('Initializing global search index...');
        await this.buildSearchIndex();
        console.log('Search index built successfully');
    }

    async buildSearchIndex() {
        const rootPath = process.cwd();
        await this.indexDirectory(rootPath);
    }

    async indexDirectory(dirPath) {
        try {
            const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
            
            for (const entry of entries) {
                const fullPath = path.join(dirPath, entry.name);
                
                if (entry.isDirectory()) {
                    if (!this.shouldIgnoreDirectory(entry.name)) {
                        await this.indexDirectory(fullPath);
                    }
                } else if (entry.isFile()) {
                    if (this.shouldIndexFile(entry.name)) {
                        await this.indexFile(fullPath);
                    }
                }
            }
        } catch (error) {
            console.error(`Error indexing directory ${dirPath}:`, error.message);
        }
    }

    shouldIgnoreDirectory(dirName) {
        return this.ignorePatterns.some(pattern => {
            if (pattern.includes('**')) {
                return dirName === pattern.split('/')[0];
            }
            return dirName === pattern;
        });
    }

    shouldIndexFile(fileName) {
        const ext = path.extname(fileName).toLowerCase();
        return this.indexedExtensions.includes(ext);
    }

    async indexFile(filePath) {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            const relativePath = path.relative(process.cwd(), filePath);
            
            // Store file content in cache
            this.fileCache.set(relativePath, {
                content,
                lastModified: (await fs.promises.stat(filePath)).mtime,
                size: content.length
            });
            
            // Index words for search
            const words = this.extractWords(content);
            words.forEach(word => {
                if (!this.searchIndex.has(word)) {
                    this.searchIndex.set(word, new Set());
                }
                this.searchIndex.get(word).add(relativePath);
            });
            
            return true;
        } catch (error) {
            console.error(`Error indexing file ${filePath}:`, error.message);
            return false;
        }
    }

    extractWords(content) {
        // Extract meaningful words from content
        const words = new Set();
        
        // Split by whitespace and punctuation
        const tokens = content.split(/[\s\.,;:!?()[\]{}'"`~@#$%^&*+=|\\<>\/-]+/);
        
        tokens.forEach(token => {
            if (token.length >= 2 && /^[a-zA-Z]/.test(token)) {
                // Add original word
                words.add(token.toLowerCase());
                
                // Add camelCase parts
                const camelParts = token.split(/(?=[A-Z])/);
                camelParts.forEach(part => {
                    if (part.length >= 2) {
                        words.add(part.toLowerCase());
                    }
                });
                
                // Add snake_case parts
                const snakeParts = token.split('_');
                snakeParts.forEach(part => {
                    if (part.length >= 2) {
                        words.add(part.toLowerCase());
                    }
                });
            }
        });
        
        return Array.from(words);
    }

    async search(query, options = {}) {
        const {
            caseSensitive = false,
            wholeWord = false,
            regex = false,
            includePath = false,
            maxResults = 100,
            fileTypes = []
        } = options;

        this.searchHistory.unshift({
            query,
            timestamp: new Date(),
            results: 0
        });

        // Keep only last 50 searches
        if (this.searchHistory.length > 50) {
            this.searchHistory = this.searchHistory.slice(0, 50);
        }

        const results = [];
        const searchTerm = caseSensitive ? query : query.toLowerCase();
        
        try {
            if (regex) {
                return await this.searchWithRegex(query, options);
            }

            // Search in file names and paths
            if (includePath) {
                for (const [filePath, fileData] of this.fileCache) {
                    if (this.matchesFileFilter(filePath, fileTypes)) {
                        if (this.matchesPath(filePath, searchTerm, caseSensitive)) {
                            results.push({
                                type: 'path',
                                file: filePath,
                                line: 0,
                                column: 0,
                                match: filePath,
                                context: ''
                            });
                        }
                    }
                }
            }

            // Search in file contents
            for (const [filePath, fileData] of this.fileCache) {
                if (this.matchesFileFilter(filePath, fileTypes)) {
                    const contentResults = await this.searchInFile(
                        filePath, 
                        fileData.content, 
                        searchTerm, 
                        options
                    );
                    results.push(...contentResults);
                }
            }

            // Sort results by relevance
            results.sort((a, b) => {
                if (a.type === 'path' && b.type !== 'path') return -1;
                if (a.type !== 'path' && b.type === 'path') return 1;
                return 0;
            });

            this.searchHistory[0].results = results.length;
            return results.slice(0, maxResults);

        } catch (error) {
            console.error('Search error:', error);
            return [];
        }
    }

    async searchInFile(filePath, content, searchTerm, options) {
        const { wholeWord, caseSensitive } = options;
        const results = [];
        const lines = content.split('\n');

        for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
            const line = lines[lineIndex];
            let searchText = caseSensitive ? line : line.toLowerCase();
            
            if (wholeWord) {
                const regex = new RegExp(`\\b${this.escapeRegex(searchTerm)}\\b`, caseSensitive ? 'g' : 'gi');
                let match;
                while ((match = regex.exec(searchText)) !== null) {
                    results.push({
                        type: 'content',
                        file: filePath,
                        line: lineIndex + 1,
                        column: match.index + 1,
                        match: line.substring(match.index, match.index + searchTerm.length),
                        context: this.getContextLine(line, match.index, 50),
                        fullLine: line
                    });
                }
            } else {
                const index = searchText.indexOf(searchTerm);
                if (index !== -1) {
                    results.push({
                        type: 'content',
                        file: filePath,
                        line: lineIndex + 1,
                        column: index + 1,
                        match: line.substring(index, index + searchTerm.length),
                        context: this.getContextLine(line, index, 50),
                        fullLine: line
                    });
                }
            }
        }

        return results;
    }

    async searchWithRegex(pattern, options) {
        const results = [];
        const regex = new RegExp(pattern, options.caseSensitive ? 'g' : 'gi');

        for (const [filePath, fileData] of this.fileCache) {
            if (this.matchesFileFilter(filePath, options.fileTypes)) {
                const lines = fileData.content.split('\n');
                
                for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
                    const line = lines[lineIndex];
                    let match;
                    regex.lastIndex = 0; // Reset regex state
                    
                    while ((match = regex.exec(line)) !== null) {
                        results.push({
                            type: 'content',
                            file: filePath,
                            line: lineIndex + 1,
                            column: match.index + 1,
                            match: match[0],
                            context: this.getContextLine(line, match.index, 50),
                            fullLine: line
                        });
                    }
                }
            }
        }

        return results;
    }

    matchesPath(filePath, searchTerm, caseSensitive) {
        const path = caseSensitive ? filePath : filePath.toLowerCase();
        return path.includes(searchTerm);
    }

    matchesFileFilter(filePath, fileTypes) {
        if (fileTypes.length === 0) return true;
        
        const ext = path.extname(filePath).toLowerCase();
        return fileTypes.includes(ext);
    }

    getContextLine(line, matchIndex, contextLength) {
        const start = Math.max(0, matchIndex - contextLength);
        const end = Math.min(line.length, matchIndex + contextLength);
        return line.substring(start, end);
    }

    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    async refreshIndex() {
        console.log('Refreshing search index...');
        this.searchIndex.clear();
        this.fileCache.clear();
        await this.buildSearchIndex();
        console.log('Search index refreshed');
    }

    getSearchHistory() {
        return this.searchHistory;
    }

    getIndexStats() {
        return {
            indexedFiles: this.fileCache.size,
            indexedWords: this.searchIndex.size,
            totalSize: Array.from(this.fileCache.values())
                .reduce((sum, file) => sum + file.size, 0)
        };
    }

    // Create Global Search UI
    createSearchUI() {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>MyCopilot-IDE Global Search</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #1e1e1e;
            color: #d4d4d4;
            height: 100vh;
            display: flex;
            flex-direction: column;
        }
        
        .search-header {
            background: #2d2d30;
            border-bottom: 1px solid #3e3e42;
            padding: 16px;
        }
        
        .search-input-container {
            display: flex;
            gap: 8px;
            margin-bottom: 12px;
        }
        
        .search-input {
            flex: 1;
            background: #3c3c3c;
            border: 1px solid #3e3e42;
            color: #d4d4d4;
            padding: 12px 16px;
            border-radius: 4px;
            font-size: 14px;
            font-family: 'Consolas', 'Monaco', monospace;
        }
        
        .search-input:focus {
            outline: none;
            border-color: #007acc;
            box-shadow: 0 0 0 2px rgba(0, 122, 204, 0.2);
        }
        
        .search-button {
            background: #0e639c;
            border: none;
            color: white;
            padding: 12px 24px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
        }
        
        .search-button:hover {
            background: #1177bb;
        }
        
        .search-options {
            display: flex;
            gap: 16px;
            align-items: center;
            flex-wrap: wrap;
        }
        
        .search-option {
            display: flex;
            align-items: center;
            gap: 6px;
        }
        
        .search-option input[type="checkbox"] {
            accent-color: #007acc;
        }
        
        .search-option label {
            font-size: 12px;
            color: #cccccc;
            cursor: pointer;
        }
        
        .file-type-filter {
            display: flex;
            gap: 8px;
            align-items: center;
        }
        
        .file-type-select {
            background: #3c3c3c;
            border: 1px solid #3e3e42;
            color: #d4d4d4;
            padding: 4px 8px;
            border-radius: 3px;
            font-size: 12px;
        }
        
        .search-results {
            flex: 1;
            overflow-y: auto;
            padding: 16px;
        }
        
        .search-result {
            background: #252526;
            border: 1px solid #3e3e42;
            border-radius: 4px;
            margin-bottom: 8px;
            cursor: pointer;
            transition: all 0.1s;
        }
        
        .search-result:hover {
            background: #2a2d2e;
            border-color: #007acc;
        }
        
        .result-header {
            padding: 8px 12px;
            border-bottom: 1px solid #3e3e42;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .result-file-icon {
            font-size: 16px;
        }
        
        .result-file-path {
            flex: 1;
            font-size: 13px;
            font-weight: 600;
            color: #d4d4d4;
        }
        
        .result-line-number {
            font-size: 11px;
            color: #888;
            background: #1e1e1e;
            padding: 2px 6px;
            border-radius: 3px;
        }
        
        .result-content {
            padding: 8px 12px;
            font-family: 'Consolas', 'Monaco', monospace;
            font-size: 13px;
            line-height: 1.4;
        }
        
        .result-match {
            background: #007acc;
            color: white;
            padding: 1px 2px;
            border-radius: 2px;
            font-weight: 600;
        }
        
        .result-context {
            color: #888;
        }
        
        .no-results {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 200px;
            color: #888;
        }
        
        .no-results-icon {
            font-size: 48px;
            margin-bottom: 16px;
        }
        
        .search-stats {
            background: #2d2d30;
            border-top: 1px solid #3e3e42;
            padding: 8px 16px;
            font-size: 12px;
            color: #888;
            display: flex;
            justify-content: space-between;
        }
        
        .search-history {
            position: relative;
        }
        
        .history-dropdown {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: #3c3c3c;
            border: 1px solid #3e3e42;
            border-radius: 4px;
            max-height: 200px;
            overflow-y: auto;
            z-index: 1000;
        }
        
        .history-item {
            padding: 8px 12px;
            cursor: pointer;
            border-bottom: 1px solid #3e3e42;
            font-size: 12px;
        }
        
        .history-item:hover {
            background: #464647;
        }
        
        .history-item:last-child {
            border-bottom: none;
        }
    </style>
</head>
<body>
    <div class="search-header">
        <div class="search-input-container">
            <input type="text" class="search-input" id="searchInput" placeholder="Search across all files..." autocomplete="off">
            <button class="search-button" onclick="performSearch()">Search</button>
        </div>
        
        <div class="search-options">
            <div class="search-option">
                <input type="checkbox" id="caseSensitive">
                <label for="caseSensitive">Case sensitive</label>
            </div>
            
            <div class="search-option">
                <input type="checkbox" id="wholeWord">
                <label for="wholeWord">Whole word</label>
            </div>
            
            <div class="search-option">
                <input type="checkbox" id="regex">
                <label for="regex">Regex</label>
            </div>
            
            <div class="search-option">
                <input type="checkbox" id="includePath">
                <label for="includePath">Include paths</label>
            </div>
            
            <div class="file-type-filter">
                <label for="fileTypes" style="font-size: 12px; color: #cccccc;">File types:</label>
                <select class="file-type-select" id="fileTypes" multiple>
                    <option value=".js">JavaScript</option>
                    <option value=".ts">TypeScript</option>
                    <option value=".py">Python</option>
                    <option value=".java">Java</option>
                    <option value=".cpp">C++</option>
                    <option value=".cs">C#</option>
                    <option value=".go">Go</option>
                    <option value=".rs">Rust</option>
                    <option value=".html">HTML</option>
                    <option value=".css">CSS</option>
                    <option value=".json">JSON</option>
                    <option value=".md">Markdown</option>
                </select>
            </div>
        </div>
    </div>
    
    <div class="search-results" id="searchResults">
        <div class="no-results">
            <div class="no-results-icon">🔍</div>
            <h2>Global Search</h2>
            <p>Enter a search term to find matches across all files</p>
        </div>
    </div>
    
    <div class="search-stats" id="searchStats">
        <span id="resultCount">0 results</span>
        <span id="indexStats">Loading index...</span>
    </div>

    <script>
        const globalSearch = new GlobalSearchManager();
        
        class GlobalSearchManager {
            constructor() {
                this.currentResults = [];
                this.searchInput = document.getElementById('searchInput');
                this.searchResults = document.getElementById('searchResults');
                this.searchStats = document.getElementById('searchStats');
                
                this.setupEventListeners();
                this.loadIndexStats();
            }
            
            setupEventListeners() {
                this.searchInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.performSearch();
                    }
                });
                
                this.searchInput.addEventListener('input', (e) => {
                    if (e.target.value.length > 2) {
                        this.debounceSearch();
                    }
                });
            }
            
            debounceSearch() {
                clearTimeout(this.searchTimeout);
                this.searchTimeout = setTimeout(() => {
                    this.performSearch();
                }, 300);
            }
            
            async performSearch() {
                const query = this.searchInput.value.trim();
                
                if (!query) {
                    this.showNoResults();
                    return;
                }
                
                const options = this.getSearchOptions();
                
                try {
                    this.showLoading();
                    const results = await this.search(query, options);
                    this.displayResults(results);
                } catch (error) {
                    console.error('Search error:', error);
                    this.showError('Search failed: ' + error.message);
                }
            }
            
            getSearchOptions() {
                return {
                    caseSensitive: document.getElementById('caseSensitive').checked,
                    wholeWord: document.getElementById('wholeWord').checked,
                    regex: document.getElementById('regex').checked,
                    includePath: document.getElementById('includePath').checked,
                    fileTypes: Array.from(document.getElementById('fileTypes').selectedOptions)
                        .map(option => option.value)
                };
            }
            
            async search(query, options) {
                // This would integrate with the backend GlobalSearch class
                // For now, return mock data
                return [
                    {
                        type: 'content',
                        file: 'src/main.js',
                        line: 42,
                        column: 15,
                        match: query,
                        context: 'function ' + query + '() {',
                        fullLine: 'function ' + query + '() { return true; }'
                    },
                    {
                        type: 'content',
                        file: 'utils/helper.js',
                        line: 18,
                        column: 8,
                        match: query,
                        context: 'const ' + query + ' = "test";',
                        fullLine: 'const ' + query + ' = "test";'
                    }
                ];
            }
            
            displayResults(results) {
                this.currentResults = results;
                this.searchResults.innerHTML = '';
                
                if (results.length === 0) {
                    this.showNoResults();
                    return;
                }
                
                results.forEach(result => {
                    const resultElement = this.createResultElement(result);
                    this.searchResults.appendChild(resultElement);
                });
                
                this.updateStats(results.length);
            }
            
            createResultElement(result) {
                const element = document.createElement('div');
                element.className = 'search-result';
                
                const fileIcon = this.getFileIcon(result.file);
                const context = this.highlightMatch(result.context, result.match);
                
                element.innerHTML = \`
                    <div class="result-header">
                        <div class="result-file-icon">\${fileIcon}</div>
                        <div class="result-file-path">\${result.file}</div>
                        <div class="result-line-number">Line \${result.line}</div>
                    </div>
                    <div class="result-content">
                        \${context}
                    </div>
                \`;
                
                element.onclick = () => this.openFile(result.file, result.line, result.column);
                
                return element;
            }
            
            getFileIcon(filePath) {
                const ext = filePath.split('.').pop().toLowerCase();
                const icons = {
                    'js': '📄',
                    'ts': '📘',
                    'py': '🐍',
                    'java': '☕',
                    'cpp': '⚙️',
                    'html': '🌐',
                    'css': '🎨',
                    'json': '📋',
                    'md': '📝'
                };
                return icons[ext] || '📄';
            }
            
            highlightMatch(context, match) {
                if (!context || !match) return context;
                
                const regex = new RegExp(\`(\${this.escapeRegex(match)})\`, 'gi');
                return context.replace(regex, '<span class="result-match">$1</span>');
            }
            
            escapeRegex(string) {
                return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            }
            
            openFile(filePath, line, column) {
                console.log(\`Opening \${filePath} at line \${line}, column \${column}\`);
                // This would integrate with the file editor
            }
            
            showLoading() {
                this.searchResults.innerHTML = \`
                    <div class="no-results">
                        <div class="no-results-icon">⏳</div>
                        <h2>Searching...</h2>
                        <p>Please wait while we search across all files</p>
                    </div>
                \`;
            }
            
            showNoResults() {
                this.searchResults.innerHTML = \`
                    <div class="no-results">
                        <div class="no-results-icon">🔍</div>
                        <h2>No Results</h2>
                        <p>Try adjusting your search terms or filters</p>
                    </div>
                \`;
                this.updateStats(0);
            }
            
            showError(message) {
                this.searchResults.innerHTML = \`
                    <div class="no-results">
                        <div class="no-results-icon">❌</div>
                        <h2>Search Error</h2>
                        <p>\${message}</p>
                    </div>
                \`;
            }
            
            updateStats(count) {
                document.getElementById('resultCount').textContent = \`\${count} results\`;
            }
            
            async loadIndexStats() {
                // This would get actual stats from the backend
                document.getElementById('indexStats').textContent = 'Index: 1,247 files, 45,832 words';
            }
        }
        
        // Global function
        function performSearch() {
            globalSearch.performSearch();
        }
    </script>
</body>
</html>`;
    }
}

module.exports = GlobalSearch;
