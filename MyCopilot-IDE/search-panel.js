/**
 * Search Across Files Panel
 * Workspace-wide search functionality
 */

class SearchPanel {
    constructor() {
        this.searchResults = [];
        this.currentSearchTerm = '';
    }

    createPanel() {
        return `
            <div class="search-panel" id="searchPanel">
                <div class="panel-header">
                    <span class="panel-title">Search</span>
                    <button class="panel-close" id="searchPanelClose">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                            <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                        </svg>
                    </button>
                </div>
                
                <div class="search-inputs">
                    <div class="search-input-group">
                        <input type="text" id="searchInput" class="search-text-input" placeholder="Search (Ctrl+Shift+F)">
                        <button id="searchBtn" class="search-action-btn" title="Search">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M11.5 10h-.8l-.3-.3c1-1.1 1.6-2.6 1.6-4.2C12 2.5 9.5 0 6.5 0S1 2.5 1 5.5 3.5 11 6.5 11c1.6 0 3.1-.6 4.2-1.6l.3.3v.8l5 5 1.5-1.5-5-5zm-5 0C4 10 2 8 2 5.5S4 1 6.5 1 11 3 11 5.5 9 10 6.5 10z"/>
                            </svg>
                        </button>
                    </div>
                    
                    <div class="search-input-group">
                        <input type="text" id="searchInclude" class="search-text-input" placeholder="files to include (*.js, *.ts)">
                    </div>
                    
                    <div class="search-input-group">
                        <input type="text" id="searchExclude" class="search-text-input" placeholder="files to exclude (node_modules)">
                    </div>
                    
                    <div class="search-options">
                        <label><input type="checkbox" id="searchCaseSensitive"> Match Case (Aa)</label>
                        <label><input type="checkbox" id="searchWholeWord"> Match Whole Word</label>
                        <label><input type="checkbox" id="searchRegex"> Use Regex (.*)</label>
                    </div>
                </div>
                
                <div class="search-results-header" id="searchResultsHeader">
                    <span id="searchResultsCount">No results</span>
                    <button id="clearSearchBtn" class="small-action-btn" title="Clear Results">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                            <path d="M14 1.4L12.6 0 7 5.6 1.4 0 0 1.4 5.6 7 0 12.6 1.4 14 7 8.4l5.6 5.6 1.4-1.4L8.4 7z"/>
                        </svg>
                    </button>
                </div>
                
                <div class="search-results-list" id="searchResultsList"></div>
            </div>
        `;
    }

    async searchInFiles(searchTerm, options = {}) {
        console.log('[SearchPanel] Searching for:', searchTerm);
        
        this.currentSearchTerm = searchTerm;
        this.searchResults = [];
        
        const workspaceRoot = window.ide?.workspaceRoot || 'D:\\';
        
        // Show loading
        const resultsList = document.getElementById('searchResultsList');
        resultsList.innerHTML = '<div class="search-loading">Searching...</div>';
        
        try {
            // Get all files in workspace
            const files = await this.getAllFiles(workspaceRoot);
            
            // Search in each file
            for (const file of files) {
                try {
                    const content = await this.readFile(file.path);
                    const matches = this.searchInContent(content, searchTerm, options);
                    
                    if (matches.length > 0) {
                        this.searchResults.push({
                            file: file.path,
                            fileName: file.name,
                            matches: matches
                        });
                    }
                } catch (err) {
                    console.warn(`[SearchPanel] Error reading ${file.path}:`, err);
                }
            }
            
            this.displayResults();
            
        } catch (error) {
            console.error('[SearchPanel] Search error:', error);
            resultsList.innerHTML = `<div class="search-error">Error: ${error.message}</div>`;
        }
    }

    searchInContent(content, searchTerm, options = {}) {
        const matches = [];
        const lines = content.split('\n');
        
        let pattern;
        if (options.useRegex) {
            try {
                pattern = new RegExp(searchTerm, options.caseSensitive ? 'g' : 'gi');
            } catch (e) {
                pattern = null;
            }
        } else {
            const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const flags = options.caseSensitive ? 'g' : 'gi';
            pattern = options.wholeWord 
                ? new RegExp(`\\b${escapedTerm}\\b`, flags)
                : new RegExp(escapedTerm, flags);
        }
        
        if (!pattern) return matches;
        
        lines.forEach((line, index) => {
            if (pattern.test(line)) {
                matches.push({
                    lineNumber: index + 1,
                    lineContent: line.trim(),
                    column: line.search(pattern)
                });
            }
        });
        
        return matches;
    }

    displayResults() {
        const resultsList = document.getElementById('searchResultsList');
        const resultsCount = document.getElementById('searchResultsCount');
        
        const totalMatches = this.searchResults.reduce((sum, file) => sum + file.matches.length, 0);
        
        if (totalMatches === 0) {
            resultsList.innerHTML = '<div class="search-no-results">No results found</div>';
            resultsCount.textContent = 'No results';
            return;
        }
        
        resultsCount.textContent = `${totalMatches} result(s) in ${this.searchResults.length} file(s)`;
        
        const html = this.searchResults.map(file => {
            return `
                <div class="search-file-group">
                    <div class="search-file-header" onclick="searchPanel.toggleFileGroup(this)">
                        <svg class="expand-icon" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                            <path d="M4 2l4 4-4 4z"/>
                        </svg>
                        <span class="search-file-name">${file.fileName}</span>
                        <span class="search-file-count">${file.matches.length}</span>
                    </div>
                    <div class="search-file-matches">
                        ${file.matches.map(match => `
                            <div class="search-match" onclick="searchPanel.openMatch('${file.file}', ${match.lineNumber})">
                                <span class="search-line-number">${match.lineNumber}</span>
                                <span class="search-line-content">${this.highlightMatch(match.lineContent, this.currentSearchTerm)}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');
        
        resultsList.innerHTML = html;
    }

    highlightMatch(text, searchTerm) {
        if (!searchTerm) return text;
        
        const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedTerm})`, 'gi');
        
        return text.replace(regex, '<mark>$1</mark>');
    }

    toggleFileGroup(header) {
        const fileGroup = header.parentElement;
        const matches = fileGroup.querySelector('.search-file-matches');
        const icon = header.querySelector('.expand-icon');
        
        if (matches.style.display === 'none') {
            matches.style.display = 'block';
            icon.style.transform = 'rotate(90deg)';
        } else {
            matches.style.display = 'none';
            icon.style.transform = 'rotate(0deg)';
        }
    }

    openMatch(filePath, lineNumber) {
        console.log('[SearchPanel] Opening file:', filePath, 'at line:', lineNumber);
        
        // Open file in editor
        if (window.ide && window.ide.tabManager) {
            fetch(filePath)
                .then(res => res.text())
                .then(content => {
                    const fileName = filePath.split(/[/\\]/).pop();
                    const language = window.ide.detectLanguage(fileName);
                    
                    window.ide.tabManager.openFile(filePath, content, language);
                    
                    // Go to line
                    setTimeout(() => {
                        if (window.ide.editorManager && window.ide.editorManager.currentEditor) {
                            const editor = window.ide.editorManager.currentEditor.instance;
                            if (editor && editor.revealLineInCenter) {
                                editor.revealLineInCenter(lineNumber);
                                editor.setPosition({ lineNumber, column: 1 });
                                editor.focus();
                            }
                        }
                    }, 100);
                })
                .catch(err => console.error('[SearchPanel] Error opening file:', err));
        }
    }

    async getAllFiles(rootPath) {
        // Use electronAPI if available
        if (window.electronAPI && window.electronAPI.readDirectory) {
            try {
                return await this.getAllFilesRecursive(rootPath);
            } catch (error) {
                console.error('[SearchPanel] Error getting files:', error);
                return [];
            }
        }
        
        // Fallback: try search backend
        try {
            const response = await fetch('http://localhost:3002/api/search/list', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: rootPath })
            });
            
            if (response.ok) {
                const data = await response.json();
                return data.items || [];
            }
        } catch (error) {
            console.error('[SearchPanel] Backend not available:', error);
        }
        
        return [];
    }

    async getAllFilesRecursive(dir, files = [], maxDepth = 10, currentDepth = 0) {
        if (currentDepth >= maxDepth) return files;
        
        const excludeDirs = ['node_modules', '.git', 'dist', 'build', '.vs', 'bin', 'obj'];
        
        try {
            const items = await window.electronAPI.readDirectory(dir);
            
            for (const item of items) {
                // Skip excluded directories
                if (excludeDirs.some(pattern => item.name.includes(pattern))) {
                    continue;
                }
                
                if (item.type === 'file') {
                    files.push(item);
                } else if (item.type === 'directory') {
                    await this.getAllFilesRecursive(item.path, files, maxDepth, currentDepth + 1);
                }
            }
        } catch (error) {
            console.error(`[SearchPanel] Error reading ${dir}:`, error);
        }
        
        return files;
    }

    async readFile(path) {
        // Use electronAPI if available
        if (window.electronAPI && window.electronAPI.readFile) {
            try {
                const result = await window.electronAPI.readFile(path);
                if (result.success) {
                    return result.content;
                }
                throw new Error(result.error);
            } catch (error) {
                console.error('[SearchPanel] Error reading file:', error);
                throw error;
            }
        }
        
        // Fallback: try fetch
        const response = await fetch(path);
        if (!response.ok) throw new Error(`Failed to read ${path}`);
        return await response.text();
    }

    clearResults() {
        this.searchResults = [];
        document.getElementById('searchResultsList').innerHTML = '';
        document.getElementById('searchResultsCount').textContent = 'No results';
    }

    setupEventListeners() {
        // Search button
        document.getElementById('searchBtn')?.addEventListener('click', () => {
            this.performSearch();
        });

        // Search on Enter
        document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch();
            }
        });

        // Clear results
        document.getElementById('clearSearchBtn')?.addEventListener('click', () => {
            this.clearResults();
        });

        // Close panel
        document.getElementById('searchPanelClose')?.addEventListener('click', () => {
            document.getElementById('searchPanel')?.classList.remove('show');
        });
    }

    performSearch() {
        const searchTerm = document.getElementById('searchInput')?.value;
        if (!searchTerm) return;

        const options = {
            caseSensitive: document.getElementById('searchCaseSensitive')?.checked,
            wholeWord: document.getElementById('searchWholeWord')?.checked,
            useRegex: document.getElementById('searchRegex')?.checked,
            include: document.getElementById('searchInclude')?.value,
            exclude: document.getElementById('searchExclude')?.value
        };

        this.searchInFiles(searchTerm, options);
    }
}

// Create global instance
window.searchPanel = new SearchPanel();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SearchPanel;
}

