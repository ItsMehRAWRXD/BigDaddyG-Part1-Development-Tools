// Search Backend System for MyCopilot-IDE
// VS Code-level global search with advanced filtering and indexing

const { ipcRenderer } = require('electron');
const path = require('path');

class SearchBackendSystem {
    constructor() {
        this.searchIndex = new Map();
        this.searchHistory = [];
        this.searchResults = [];
        this.isIndexing = false;
        this.indexingProgress = 0;
        this.searchOptions = {
            caseSensitive: false,
            wholeWord: false,
            regex: false,
            includePattern: '',
            excludePattern: '',
            maxResults: 1000,
            searchInFiles: true,
            searchInSymbols: true,
            searchInComments: true,
            searchInStrings: true
        };
        
        this.fileTypes = {
            include: ['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'scss', 'less', 'json', 'xml', 'md', 'txt', 'py', 'java', 'cpp', 'c', 'cs', 'php', 'rb', 'go', 'rs', 'swift', 'kt', 'sh', 'bat', 'ps1', 'sql', 'yml', 'yaml'],
            exclude: ['node_modules', '.git', '.vscode', '.idea', 'dist', 'build', 'coverage', '.cache', '*.log', '*.tmp']
        };
        
        this.setupEventListeners();
        this.initializeSearchUI();
    }

    setupEventListeners() {
        // Listen for search requests
        document.addEventListener('search-request', (event) => {
            this.performSearch(event.detail);
        });

        // Listen for index requests
        document.addEventListener('index-workspace', (event) => {
            this.indexWorkspace(event.detail.workspacePath);
        });

        // Listen for file changes
        document.addEventListener('file-changed', (event) => {
            this.updateFileInIndex(event.detail);
        });

        // Listen for workspace changes
        document.addEventListener('workspace-changed', (event) => {
            this.indexWorkspace(event.detail);
        });

        // Listen for search panel toggle
        document.addEventListener('toggle-search', () => {
            this.toggleSearchPanel();
        });
    }

    initializeSearchUI() {
        // Create search panel if it doesn't exist
        if (!document.getElementById('search-panel')) {
            this.createSearchPanel();
        }
    }

    createSearchPanel() {
        const panel = document.createElement('div');
        panel.id = 'search-panel';
        panel.className = 'search-panel';
        panel.innerHTML = `
            <div class="search-panel-header">
                <h3>Search</h3>
                <button class="search-panel-close">×</button>
            </div>
            <div class="search-panel-content">
                <div class="search-input-container">
                    <input type="text" id="search-input" class="search-input" placeholder="Search..." />
                    <button id="search-button" class="search-button">🔍</button>
                    <button id="replace-button" class="replace-button">🔄</button>
                    <button id="search-options-button" class="search-options-button">⚙️</button>
                </div>
                <div class="search-options" id="search-options" style="display: none;">
                    <div class="search-option">
                        <label>
                            <input type="checkbox" id="case-sensitive"> Case sensitive
                        </label>
                    </div>
                    <div class="search-option">
                        <label>
                            <input type="checkbox" id="whole-word"> Whole word
                        </label>
                    </div>
                    <div class="search-option">
                        <label>
                            <input type="checkbox" id="regex"> Regular expression
                        </label>
                    </div>
                    <div class="search-option">
                        <label>
                            <input type="checkbox" id="search-in-files" checked> Search in files
                        </label>
                    </div>
                    <div class="search-option">
                        <label>
                            <input type="checkbox" id="search-in-symbols" checked> Search in symbols
                        </label>
                    </div>
                    <div class="search-option">
                        <label>
                            <input type="checkbox" id="search-in-comments" checked> Search in comments
                        </label>
                    </div>
                    <div class="search-option">
                        <label>
                            <input type="checkbox" id="search-in-strings" checked> Search in strings
                        </label>
                    </div>
                    <div class="search-option">
                        <label>
                            Files to include: <input type="text" id="include-pattern" placeholder="*.js,*.ts" />
                        </label>
                    </div>
                    <div class="search-option">
                        <label>
                            Files to exclude: <input type="text" id="exclude-pattern" placeholder="node_modules,*.log" />
                        </label>
                    </div>
                </div>
                <div class="search-results-container">
                    <div class="search-results-header">
                        <span id="search-results-count">0 results</span>
                        <button id="index-workspace-button" class="index-button">📚 Index Workspace</button>
                    </div>
                    <div id="search-results" class="search-results"></div>
                </div>
                <div class="search-progress" id="search-progress" style="display: none;">
                    <div class="progress-bar">
                        <div class="progress-fill" id="progress-fill"></div>
                    </div>
                    <span id="progress-text">Indexing...</span>
                </div>
            </div>
        `;

        document.body.appendChild(panel);

        // Setup event handlers
        this.setupSearchPanelEvents(panel);
    }

    setupSearchPanelEvents(panel) {
        const searchInput = panel.querySelector('#search-input');
        const searchButton = panel.querySelector('#search-button');
        const replaceButton = panel.querySelector('#replace-button');
        const searchOptionsButton = panel.querySelector('#search-options-button');
        const searchOptions = panel.querySelector('#search-options');
        const indexButton = panel.querySelector('#index-workspace-button');
        const closeButton = panel.querySelector('.search-panel-close');

        // Search input events
        searchInput.addEventListener('input', (event) => {
            this.handleSearchInput(event.target.value);
        });

        searchInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                this.performSearch({ query: event.target.value });
            }
        });

        // Button events
        searchButton.onclick = () => {
            this.performSearch({ query: searchInput.value });
        };

        replaceButton.onclick = () => {
            this.showReplaceDialog();
        };

        searchOptionsButton.onclick = () => {
            searchOptions.style.display = searchOptions.style.display === 'none' ? 'block' : 'none';
        };

        indexButton.onclick = () => {
            this.indexWorkspace();
        };

        closeButton.onclick = () => {
            this.closeSearchPanel();
        };

        // Options events
        const optionInputs = panel.querySelectorAll('.search-option input');
        optionInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.updateSearchOptions();
            });
        });
    }

    async indexWorkspace(workspacePath = null) {
        if (this.isIndexing) return;

        this.isIndexing = true;
        this.indexingProgress = 0;
        this.showProgress();

        try {
            const targetPath = workspacePath || await this.getCurrentWorkspace();
            if (!targetPath) {
                throw new Error('No workspace selected');
            }

            // Clear existing index
            this.searchIndex.clear();

            // Get all files in workspace
            const files = await ipcRenderer.invoke('get-workspace-files', targetPath, this.fileTypes);
            
            const totalFiles = files.length;
            let processedFiles = 0;

            for (const filePath of files) {
                try {
                    await this.indexFile(filePath);
                    processedFiles++;
                    this.indexingProgress = (processedFiles / totalFiles) * 100;
                    this.updateProgress();
                } catch (error) {
                    console.warn('Failed to index file:', filePath, error);
                }
            }

            this.showNotification(`Indexed ${processedFiles} files`);
        } catch (error) {
            console.error('Failed to index workspace:', error);
            this.showError('Failed to index workspace: ' + error.message);
        } finally {
            this.isIndexing = false;
            this.hideProgress();
        }
    }

    async indexFile(filePath) {
        try {
            const content = await ipcRenderer.invoke('read-file', filePath);
            const language = this.detectLanguage(filePath);
            
            const fileIndex = {
                path: filePath,
                name: path.basename(filePath),
                content: content,
                language: language,
                size: content.length,
                lastModified: Date.now(),
                symbols: this.extractSymbols(content, language),
                words: this.extractWords(content),
                lines: content.split('\n'),
                lineCount: content.split('\n').length
            };

            this.searchIndex.set(filePath, fileIndex);
        } catch (error) {
            console.warn('Failed to index file:', filePath, error);
        }
    }

    extractSymbols(content, language) {
        const symbols = [];
        const lines = content.split('\n');

        lines.forEach((line, lineNumber) => {
            // Function declarations
            const functionMatch = line.match(/function\s+(\w+)\s*\(/);
            if (functionMatch) {
                symbols.push({
                    name: functionMatch[1],
                    type: 'function',
                    line: lineNumber,
                    column: line.indexOf(functionMatch[1]),
                    kind: 'function'
                });
            }

            // Class declarations
            const classMatch = line.match(/class\s+(\w+)/);
            if (classMatch) {
                symbols.push({
                    name: classMatch[1],
                    type: 'class',
                    line: lineNumber,
                    column: line.indexOf(classMatch[1]),
                    kind: 'class'
                });
            }

            // Variable declarations
            const varMatch = line.match(/(?:var|let|const)\s+(\w+)/);
            if (varMatch) {
                symbols.push({
                    name: varMatch[1],
                    type: 'variable',
                    line: lineNumber,
                    column: line.indexOf(varMatch[1]),
                    kind: 'variable'
                });
            }

            // Method declarations (for classes)
            const methodMatch = line.match(/(\w+)\s*\([^)]*\)\s*{/);
            if (methodMatch && line.includes('function') === false) {
                symbols.push({
                    name: methodMatch[1],
                    type: 'method',
                    line: lineNumber,
                    column: line.indexOf(methodMatch[1]),
                    kind: 'method'
                });
            }
        });

        return symbols;
    }

    extractWords(content) {
        // Extract meaningful words from content
        const words = new Set();
        const wordRegex = /\b[a-zA-Z_][a-zA-Z0-9_]*\b/g;
        let match;

        while ((match = wordRegex.exec(content)) !== null) {
            const word = match[0].toLowerCase();
            if (word.length > 2) { // Only include words longer than 2 characters
                words.add(word);
            }
        }

        return Array.from(words);
    }

    async performSearch(searchRequest) {
        const query = searchRequest.query || searchRequest;
        if (!query || query.trim().length === 0) {
            this.clearResults();
            return;
        }

        this.searchQuery = query;
        this.searchHistory.unshift(query);
        if (this.searchHistory.length > 10) {
            this.searchHistory.pop();
        }

        try {
            const results = await this.searchInIndex(query);
            this.displayResults(results);
        } catch (error) {
            console.error('Search failed:', error);
            this.showError('Search failed: ' + error.message);
        }
    }

    async searchInIndex(query) {
        const results = [];
        const searchRegex = this.createSearchRegex(query);

        for (const [filePath, fileIndex] of this.searchIndex) {
            const fileResults = await this.searchInFile(fileIndex, query, searchRegex);
            results.push(...fileResults);
        }

        // Sort results by relevance
        results.sort((a, b) => {
            // Prioritize exact matches
            if (a.type === 'exact' && b.type !== 'exact') return -1;
            if (b.type === 'exact' && a.type !== 'exact') return 1;
            
            // Then by line number (earlier matches first)
            return a.line - b.line;
        });

        return results.slice(0, this.searchOptions.maxResults);
    }

    async searchInFile(fileIndex, query, searchRegex) {
        const results = [];
        const lines = fileIndex.lines;

        lines.forEach((line, lineNumber) => {
            // Search in file content
            if (this.searchOptions.searchInFiles) {
                const matches = this.findMatchesInLine(line, query, searchRegex);
                matches.forEach(match => {
                    results.push({
                        filePath: fileIndex.path,
                        fileName: fileIndex.name,
                        line: lineNumber,
                        column: match.index,
                        text: line,
                        match: match.text,
                        type: 'content',
                        context: this.getLineContext(lines, lineNumber)
                    });
                });
            }

            // Search in symbols
            if (this.searchOptions.searchInSymbols) {
                fileIndex.symbols.forEach(symbol => {
                    if (this.matchesQuery(symbol.name, query, searchRegex)) {
                        results.push({
                            filePath: fileIndex.path,
                            fileName: fileIndex.name,
                            line: symbol.line,
                            column: symbol.column,
                            text: lines[symbol.line],
                            match: symbol.name,
                            type: 'symbol',
                            symbolType: symbol.type,
                            context: this.getLineContext(lines, symbol.line)
                        });
                    }
                });
            }
        });

        return results;
    }

    findMatchesInLine(line, query, searchRegex) {
        const matches = [];
        let match;

        if (this.searchOptions.regex) {
            // Regular expression search
            while ((match = searchRegex.exec(line)) !== null) {
                matches.push({
                    index: match.index,
                    text: match[0]
                });
            }
        } else {
            // Simple text search
            const searchText = this.searchOptions.caseSensitive ? query : query.toLowerCase();
            const lineText = this.searchOptions.caseSensitive ? line : line.toLowerCase();
            let index = 0;

            while ((index = lineText.indexOf(searchText, index)) !== -1) {
                matches.push({
                    index: index,
                    text: line.substring(index, index + query.length)
                });
                index += query.length;
            }
        }

        return matches;
    }

    matchesQuery(text, query, searchRegex) {
        if (this.searchOptions.regex) {
            return searchRegex.test(text);
        } else {
            const searchText = this.searchOptions.caseSensitive ? query : query.toLowerCase();
            const targetText = this.searchOptions.caseSensitive ? text : text.toLowerCase();
            
            if (this.searchOptions.wholeWord) {
                const wordRegex = new RegExp(`\\b${searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
                return wordRegex.test(targetText);
            } else {
                return targetText.includes(searchText);
            }
        }
    }

    createSearchRegex(query) {
        let pattern = query;
        
        if (!this.searchOptions.regex) {
            // Escape special regex characters for literal search
            pattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }

        if (this.searchOptions.wholeWord && !this.searchOptions.regex) {
            pattern = `\\b${pattern}\\b`;
        }

        const flags = this.searchOptions.caseSensitive ? 'g' : 'gi';
        return new RegExp(pattern, flags);
    }

    getLineContext(lines, lineNumber) {
        const context = [];
        const start = Math.max(0, lineNumber - 2);
        const end = Math.min(lines.length - 1, lineNumber + 2);

        for (let i = start; i <= end; i++) {
            context.push({
                line: i,
                text: lines[i],
                isActive: i === lineNumber
            });
        }

        return context;
    }

    displayResults(results) {
        const resultsContainer = document.getElementById('search-results');
        const resultsCount = document.getElementById('search-results-count');
        
        if (!resultsContainer || !resultsCount) return;

        resultsCount.textContent = `${results.length} results`;

        if (results.length === 0) {
            resultsContainer.innerHTML = '<div class="no-results">No results found</div>';
            return;
        }

        // Group results by file
        const groupedResults = this.groupResultsByFile(results);
        
        let html = '';
        for (const [filePath, fileResults] of groupedResults) {
            html += this.renderFileResults(filePath, fileResults);
        }

        resultsContainer.innerHTML = html;

        // Add click handlers
        this.setupResultClickHandlers();
    }

    groupResultsByFile(results) {
        const grouped = new Map();
        
        results.forEach(result => {
            if (!grouped.has(result.filePath)) {
                grouped.set(result.filePath, []);
            }
            grouped.get(result.filePath).push(result);
        });

        return grouped;
    }

    renderFileResults(filePath, results) {
        const fileName = path.basename(filePath);
        const resultCount = results.length;
        
        let html = `
            <div class="file-results" data-file-path="${filePath}">
                <div class="file-results-header">
                    <span class="file-name">${fileName}</span>
                    <span class="file-path">${filePath}</span>
                    <span class="result-count">${resultCount} result${resultCount > 1 ? 's' : ''}</span>
                </div>
                <div class="file-results-content">
        `;

        results.forEach(result => {
            html += this.renderSingleResult(result);
        });

        html += `
                </div>
            </div>
        `;

        return html;
    }

    renderSingleResult(result) {
        const lineNumber = result.line + 1;
        const highlightedText = this.highlightMatch(result.text, result.match);
        
        return `
            <div class="search-result" data-file-path="${result.filePath}" data-line="${result.line}" data-column="${result.column}">
                <div class="result-line-number">${lineNumber}</div>
                <div class="result-content">
                    <div class="result-text">${highlightedText}</div>
                    ${result.context ? this.renderContext(result.context) : ''}
                </div>
                <div class="result-actions">
                    <button class="result-action" onclick="searchBackend.openFileAtLine('${result.filePath}', ${result.line}, ${result.column})">Open</button>
                    <button class="result-action" onclick="searchBackend.replaceInFile('${result.filePath}', ${result.line}, ${result.column}, '${result.match}')">Replace</button>
                </div>
            </div>
        `;
    }

    renderContext(context) {
        let html = '<div class="result-context">';
        
        context.forEach(ctx => {
            const className = ctx.isActive ? 'context-line active' : 'context-line';
            html += `<div class="${className}">${ctx.line + 1}: ${ctx.text}</div>`;
        });
        
        html += '</div>';
        return html;
    }

    highlightMatch(text, match) {
        if (!match) return text;
        
        const escapedMatch = match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedMatch})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    setupResultClickHandlers() {
        const results = document.querySelectorAll('.search-result');
        
        results.forEach(result => {
            result.onclick = () => {
                const filePath = result.dataset.filePath;
                const line = parseInt(result.dataset.line);
                const column = parseInt(result.dataset.column);
                this.openFileAtLine(filePath, line, column);
            };
        });
    }

    openFileAtLine(filePath, line, column = 0) {
        // Close search panel
        this.closeSearchPanel();
        
        // Open file and navigate to line
        const event = new CustomEvent('open-file-at-line', {
            detail: {
                filePath: filePath,
                line: line,
                column: column
            }
        });
        document.dispatchEvent(event);
    }

    replaceInFile(filePath, line, column, oldText) {
        const newText = prompt('Replace with:', oldText);
        if (newText !== null) {
            const event = new CustomEvent('replace-in-file', {
                detail: {
                    filePath: filePath,
                    line: line,
                    column: column,
                    oldText: oldText,
                    newText: newText
                }
            });
            document.dispatchEvent(event);
        }
    }

    showReplaceDialog() {
        const query = document.getElementById('search-input').value;
        if (!query) {
            this.showError('Please enter a search term first');
            return;
        }

        const replaceText = prompt('Replace with:', '');
        if (replaceText !== null) {
            this.performReplace(query, replaceText);
        }
    }

    async performReplace(query, replaceText) {
        try {
            const results = await this.searchInIndex(query);
            let replacementCount = 0;

            for (const result of results) {
                try {
                    await ipcRenderer.invoke('replace-in-file', {
                        filePath: result.filePath,
                        line: result.line,
                        column: result.column,
                        oldText: result.match,
                        newText: replaceText
                    });
                    replacementCount++;
                } catch (error) {
                    console.warn('Failed to replace in file:', result.filePath, error);
                }
            }

            this.showNotification(`Replaced ${replacementCount} occurrences`);
            
            // Refresh search results
            this.performSearch({ query: query });
        } catch (error) {
            console.error('Replace failed:', error);
            this.showError('Replace failed: ' + error.message);
        }
    }

    updateSearchOptions() {
        const panel = document.getElementById('search-panel');
        if (!panel) return;

        this.searchOptions.caseSensitive = panel.querySelector('#case-sensitive').checked;
        this.searchOptions.wholeWord = panel.querySelector('#whole-word').checked;
        this.searchOptions.regex = panel.querySelector('#regex').checked;
        this.searchOptions.searchInFiles = panel.querySelector('#search-in-files').checked;
        this.searchOptions.searchInSymbols = panel.querySelector('#search-in-symbols').checked;
        this.searchOptions.searchInComments = panel.querySelector('#search-in-comments').checked;
        this.searchOptions.searchInStrings = panel.querySelector('#search-in-strings').checked;
        this.searchOptions.includePattern = panel.querySelector('#include-pattern').value;
        this.searchOptions.excludePattern = panel.querySelector('#exclude-pattern').value;
    }

    handleSearchInput(value) {
        // Debounced search as user types
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            if (value.length >= 2) {
                this.performSearch({ query: value });
            } else if (value.length === 0) {
                this.clearResults();
            }
        }, 300);
    }

    clearResults() {
        const resultsContainer = document.getElementById('search-results');
        const resultsCount = document.getElementById('search-results-count');
        
        if (resultsContainer) {
            resultsContainer.innerHTML = '';
        }
        if (resultsCount) {
            resultsCount.textContent = '0 results';
        }
    }

    toggleSearchPanel() {
        const panel = document.getElementById('search-panel');
        if (!panel) return;

        const isVisible = panel.style.display !== 'none';
        panel.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            const searchInput = panel.querySelector('#search-input');
            searchInput.focus();
        }
    }

    closeSearchPanel() {
        const panel = document.getElementById('search-panel');
        if (panel) {
            panel.style.display = 'none';
        }
    }

    showProgress() {
        const progress = document.getElementById('search-progress');
        if (progress) {
            progress.style.display = 'block';
        }
    }

    hideProgress() {
        const progress = document.getElementById('search-progress');
        if (progress) {
            progress.style.display = 'none';
        }
    }

    updateProgress() {
        const progressFill = document.getElementById('progress-fill');
        const progressText = document.getElementById('progress-text');
        
        if (progressFill) {
            progressFill.style.width = `${this.indexingProgress}%`;
        }
        
        if (progressText) {
            progressText.textContent = `Indexing... ${Math.round(this.indexingProgress)}%`;
        }
    }

    detectLanguage(filePath) {
        const ext = path.extname(filePath).toLowerCase().slice(1);
        
        const languageMap = {
            'js': 'javascript',
            'jsx': 'javascript',
            'ts': 'typescript',
            'tsx': 'typescript',
            'html': 'html',
            'css': 'css',
            'scss': 'css',
            'less': 'css',
            'json': 'json',
            'xml': 'xml',
            'md': 'markdown',
            'txt': 'text',
            'py': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'c': 'cpp',
            'cs': 'csharp',
            'php': 'php',
            'rb': 'ruby',
            'go': 'go',
            'rs': 'rust',
            'swift': 'swift',
            'kt': 'kotlin',
            'sh': 'shell',
            'bat': 'batch',
            'ps1': 'powershell',
            'sql': 'sql',
            'yml': 'yaml',
            'yaml': 'yaml'
        };

        return languageMap[ext] || 'text';
    }

    async getCurrentWorkspace() {
        try {
            return await ipcRenderer.invoke('get-current-workspace');
        } catch (error) {
            console.error('Failed to get current workspace:', error);
            return null;
        }
    }

    updateFileInIndex(fileData) {
        const filePath = fileData.path || fileData.filePath;
        if (filePath && this.searchIndex.has(filePath)) {
            this.indexFile(filePath);
        }
    }

    // Public API
    getSearchHistory() {
        return this.searchHistory;
    }

    getIndexStats() {
        return {
            indexedFiles: this.searchIndex.size,
            totalSize: Array.from(this.searchIndex.values()).reduce((sum, file) => sum + file.size, 0),
            lastIndexed: Date.now()
        };
    }

    clearIndex() {
        this.searchIndex.clear();
    }

    getSearchOptions() {
        return { ...this.searchOptions };
    }

    setSearchOptions(options) {
        Object.assign(this.searchOptions, options);
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'search-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    showError(message) {
        const notification = document.createElement('div');
        notification.className = 'search-error-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// Global search backend system instance
window.searchBackend = new SearchBackendSystem();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SearchBackendSystem;
}
