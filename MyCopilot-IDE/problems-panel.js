/**
 * Problems Panel
 * Shows linting errors, compilation errors, and warnings
 */

class ProblemsPanel {
    constructor() {
        this.problems = [];
        this.filter = 'all'; // 'all', 'errors', 'warnings', 'info'
        this.sortBy = 'file'; // 'file', 'severity', 'line'
        this.groupBy = 'file'; // 'file', 'severity', 'none'
        
        this.init();
    }

    init() {
        console.log('[ProblemsPanel] Initializing...');
        this.createPanel();
        this.setupEventListeners();
        
        // Auto-refresh every 2 seconds
        setInterval(() => this.refresh(), 2000);
    }

    createPanel() {
        const panel = document.getElementById('problemsPanel');
        if (!panel) {
            console.warn('[ProblemsPanel] Panel element not found');
            return;
        }

        panel.innerHTML = `
            <div class="problems-panel">
                <div class="problems-header">
                    <div class="problems-title-bar">
                        <span class="problems-title">PROBLEMS</span>
                        <div class="problems-stats">
                            <span class="error-count" id="errorCount">0 ⚠️</span>
                            <span class="warning-count" id="warningCount">0 ⚠</span>
                            <span class="info-count" id="infoCount">0 ℹ</span>
                        </div>
                    </div>
                    <div class="problems-toolbar">
                        <div class="problems-filters">
                            <button class="filter-btn active" data-filter="all">All</button>
                            <button class="filter-btn" data-filter="errors">Errors</button>
                            <button class="filter-btn" data-filter="warnings">Warnings</button>
                            <button class="filter-btn" data-filter="info">Info</button>
                        </div>
                        <div class="problems-actions">
                            <button class="problems-action-btn" id="groupByBtn" title="Group By">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                    <path d="M2 3h12v2H2V3zm0 4h12v2H2V7zm0 4h12v2H2v-2z"/>
                                </svg>
                            </button>
                            <button class="problems-action-btn" id="sortByBtn" title="Sort By">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                    <path d="M2 3h12v2H2V3zm0 4h8v2H2V7zm0 4h4v2H2v-2z"/>
                                </svg>
                            </button>
                            <button class="problems-action-btn" id="clearProblemsBtn" title="Clear All">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                    <path d="M14 3l-1-1-5 5-5-5-1 1 5 5-5 5 1 1 5-5 5 5 1-1-5-5z"/>
                                </svg>
                            </button>
                            <button class="problems-action-btn" id="refreshProblemsBtn" title="Refresh">
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                                    <path d="M13.5 2l-1 1A6 6 0 1 0 14 8h-2a4 4 0 1 1-1.5-3.1L9 6h4.5V1.5z"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="problems-content" id="problemsContent">
                    <div class="problems-empty">
                        No problems detected 😊
                    </div>
                </div>
            </div>

            <style>
                .problems-panel {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    background: #1e1e1e;
                }

                .problems-header {
                    background: #252526;
                    border-bottom: 1px solid #3c3c3c;
                }

                .problems-title-bar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 8px 12px;
                }

                .problems-title {
                    font-size: 11px;
                    font-weight: 600;
                    color: #ccc;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .problems-stats {
                    display: flex;
                    gap: 12px;
                    font-size: 12px;
                }

                .error-count {
                    color: #f48771;
                    font-weight: 600;
                }

                .warning-count {
                    color: #cca700;
                    font-weight: 600;
                }

                .info-count {
                    color: #75beff;
                    font-weight: 600;
                }

                .problems-toolbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 4px 12px;
                    border-top: 1px solid #2d2d30;
                }

                .problems-filters {
                    display: flex;
                    gap: 4px;
                }

                .filter-btn {
                    padding: 4px 12px;
                    background: none;
                    border: none;
                    color: #858585;
                    font-size: 12px;
                    cursor: pointer;
                    border-radius: 3px;
                    transition: all 0.2s;
                }

                .filter-btn:hover {
                    background: #3c3c3c;
                    color: #ccc;
                }

                .filter-btn.active {
                    background: #094771;
                    color: #fff;
                }

                .problems-actions {
                    display: flex;
                    gap: 4px;
                }

                .problems-action-btn {
                    padding: 4px 8px;
                    background: none;
                    border: none;
                    color: #858585;
                    cursor: pointer;
                    border-radius: 3px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .problems-action-btn:hover {
                    background: #3c3c3c;
                    color: #ccc;
                }

                .problems-content {
                    flex: 1;
                    overflow-y: auto;
                    padding: 8px;
                }

                .problems-empty {
                    padding: 40px 20px;
                    text-align: center;
                    color: #858585;
                    font-size: 13px;
                }

                .problem-group {
                    margin-bottom: 12px;
                }

                .problem-group-header {
                    padding: 6px 8px;
                    background: #252526;
                    border-left: 3px solid #007acc;
                    margin-bottom: 4px;
                    font-size: 12px;
                    font-weight: 600;
                    color: #ccc;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                }

                .problem-group-header:hover {
                    background: #2d2d30;
                }

                .problem-group-icon {
                    font-size: 10px;
                    transition: transform 0.2s;
                }

                .problem-group.collapsed .problem-group-icon {
                    transform: rotate(-90deg);
                }

                .problem-group-count {
                    color: #858585;
                    font-weight: normal;
                }

                .problem-item {
                    display: flex;
                    align-items: flex-start;
                    padding: 8px;
                    border-left: 3px solid transparent;
                    cursor: pointer;
                    transition: background 0.1s;
                    gap: 8px;
                }

                .problem-item:hover {
                    background: #2d2d30;
                }

                .problem-item.error {
                    border-left-color: #f48771;
                }

                .problem-item.warning {
                    border-left-color: #cca700;
                }

                .problem-item.info {
                    border-left-color: #75beff;
                }

                .problem-icon {
                    font-size: 16px;
                    line-height: 1;
                    margin-top: 2px;
                }

                .problem-details {
                    flex: 1;
                    min-width: 0;
                }

                .problem-message {
                    font-size: 13px;
                    color: #d4d4d4;
                    margin-bottom: 4px;
                    line-height: 1.4;
                }

                .problem-location {
                    font-size: 11px;
                    color: #858585;
                    display: flex;
                    gap: 12px;
                }

                .problem-file {
                    color: #75beff;
                }

                .problem-line {
                    color: #858585;
                }

                .problem-source {
                    color: #858585;
                    font-style: italic;
                }
            </style>
        `;
    }

    setupEventListeners() {
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.filter = btn.dataset.filter;
                this.render();
            });
        });

        // Action buttons
        document.getElementById('groupByBtn')?.addEventListener('click', () => this.cycleGroupBy());
        document.getElementById('sortByBtn')?.addEventListener('click', () => this.cycleSortBy());
        document.getElementById('clearProblemsBtn')?.addEventListener('click', () => this.clear());
        document.getElementById('refreshProblemsBtn')?.addEventListener('click', () => this.refresh());
    }

    async refresh() {
        console.log('[ProblemsPanel] Refreshing problems...');
        
        try {
            // Collect problems from various sources
            const problems = [];

            // 1. Get linting errors from open files
            if (window.ide && window.ide.tabManager) {
                const tabs = window.ide.tabManager.tabs || [];
                for (const tab of tabs) {
                    if (tab.path) {
                        const lintProblems = await this.getLintProblems(tab.path, tab.language);
                        problems.push(...lintProblems);
                    }
                }
            }

            // 2. Get compilation errors from compiler panel
            const compileProblems = this.getCompileProblems();
            problems.push(...compileProblems);

            // 3. Get TypeScript/JavaScript problems
            const tsProblems = this.getTSProblems();
            problems.push(...tsProblems);

            this.problems = problems;
            this.render();
            this.updateStats();

        } catch (error) {
            console.error('[ProblemsPanel] Error refreshing:', error);
        }
    }

    async getLintProblems(filePath, language) {
        // This would integrate with actual linters
        // For now, return empty array
        return [];
    }

    getCompileProblems() {
        // Get problems from compiler output
        // This would parse compiler errors
        return [];
    }

    getTSProblems() {
        // Get TypeScript/JavaScript problems
        // This would use Monaco's built-in diagnostics
        if (window.editorManager && window.editorManager.currentEditor) {
            const editor = window.editorManager.currentEditor.instance;
            if (editor && typeof monaco !== 'undefined') {
                const model = editor.getModel();
                if (model) {
                    const markers = monaco.editor.getModelMarkers({ resource: model.uri });
                    return markers.map(marker => ({
                        severity: marker.severity === 8 ? 'error' : marker.severity === 4 ? 'warning' : 'info',
                        message: marker.message,
                        file: model.uri.path,
                        line: marker.startLineNumber,
                        column: marker.startColumn,
                        source: marker.source || 'monaco'
                    }));
                }
            }
        }
        return [];
    }

    addProblem(problem) {
        this.problems.push({
            severity: problem.severity || 'error', // 'error', 'warning', 'info'
            message: problem.message,
            file: problem.file,
            line: problem.line,
            column: problem.column || 1,
            source: problem.source || 'unknown',
            ...problem
        });
        this.render();
        this.updateStats();
    }

    clear() {
        this.problems = [];
        this.render();
        this.updateStats();
    }

    cycleGroupBy() {
        const options = ['file', 'severity', 'none'];
        const currentIndex = options.indexOf(this.groupBy);
        this.groupBy = options[(currentIndex + 1) % options.length];
        console.log('[ProblemsPanel] Group by:', this.groupBy);
        this.render();
    }

    cycleSortBy() {
        const options = ['file', 'severity', 'line'];
        const currentIndex = options.indexOf(this.sortBy);
        this.sortBy = options[(currentIndex + 1) % options.length];
        console.log('[ProblemsPanel] Sort by:', this.sortBy);
        this.render();
    }

    render() {
        const content = document.getElementById('problemsContent');
        if (!content) return;

        // Filter problems
        let filtered = this.problems;
        if (this.filter !== 'all') {
            filtered = this.problems.filter(p => {
                if (this.filter === 'errors') return p.severity === 'error';
                if (this.filter === 'warnings') return p.severity === 'warning';
                if (this.filter === 'info') return p.severity === 'info';
                return true;
            });
        }

        // Sort problems
        filtered.sort((a, b) => {
            if (this.sortBy === 'file') {
                return (a.file || '').localeCompare(b.file || '');
            } else if (this.sortBy === 'severity') {
                const severityOrder = { error: 0, warning: 1, info: 2 };
                return severityOrder[a.severity] - severityOrder[b.severity];
            } else if (this.sortBy === 'line') {
                return (a.line || 0) - (b.line || 0);
            }
            return 0;
        });

        // Empty state
        if (filtered.length === 0) {
            content.innerHTML = '<div class="problems-empty">No problems detected 😊</div>';
            return;
        }

        // Group problems
        let html = '';
        if (this.groupBy === 'none') {
            // No grouping
            html = filtered.map(p => this.renderProblemItem(p)).join('');
        } else if (this.groupBy === 'file') {
            // Group by file
            const groups = this.groupProblems(filtered, 'file');
            html = Object.entries(groups).map(([file, problems]) => `
                <div class="problem-group">
                    <div class="problem-group-header" onclick="this.parentElement.classList.toggle('collapsed')">
                        <span class="problem-group-icon">▼</span>
                        <span class="problem-group-name">${file || '(No file)'}</span>
                        <span class="problem-group-count">(${problems.length})</span>
                    </div>
                    <div class="problem-group-items">
                        ${problems.map(p => this.renderProblemItem(p)).join('')}
                    </div>
                </div>
            `).join('');
        } else if (this.groupBy === 'severity') {
            // Group by severity
            const groups = this.groupProblems(filtered, 'severity');
            const order = ['error', 'warning', 'info'];
            html = order.filter(severity => groups[severity]).map(severity => `
                <div class="problem-group">
                    <div class="problem-group-header" onclick="this.parentElement.classList.toggle('collapsed')">
                        <span class="problem-group-icon">▼</span>
                        <span class="problem-group-name">${severity.charAt(0).toUpperCase() + severity.slice(1)}s</span>
                        <span class="problem-group-count">(${groups[severity].length})</span>
                    </div>
                    <div class="problem-group-items">
                        ${groups[severity].map(p => this.renderProblemItem(p)).join('')}
                    </div>
                </div>
            `).join('');
        }

        content.innerHTML = html;
    }

    groupProblems(problems, by) {
        const groups = {};
        problems.forEach(problem => {
            const key = problem[by] || '(unknown)';
            if (!groups[key]) groups[key] = [];
            groups[key].push(problem);
        });
        return groups;
    }

    renderProblemItem(problem) {
        const icon = this.getSeverityIcon(problem.severity);
        const fileName = problem.file ? problem.file.split(/[/\\]/).pop() : '';
        
        return `
            <div class="problem-item ${problem.severity}" onclick="window.problemsPanel.goToProblem('${problem.file}', ${problem.line})">
                <span class="problem-icon">${icon}</span>
                <div class="problem-details">
                    <div class="problem-message">${this.escapeHtml(problem.message)}</div>
                    <div class="problem-location">
                        <span class="problem-file">${fileName}</span>
                        <span class="problem-line">[Ln ${problem.line}, Col ${problem.column}]</span>
                        <span class="problem-source">${problem.source}</span>
                    </div>
                </div>
            </div>
        `;
    }

    getSeverityIcon(severity) {
        switch (severity) {
            case 'error': return '⚠️';
            case 'warning': return '⚠';
            case 'info': return 'ℹ';
            default: return '●';
        }
    }

    async goToProblem(file, line) {
        console.log(`[ProblemsPanel] Go to: ${file}:${line}`);
        
        // Open file and navigate to line
        if (window.ide && window.ide.tabManager) {
            // Open file
            await window.ide.tabManager.openFile(file);
            
            // Navigate to line
            setTimeout(() => {
                if (window.editorManager && window.editorManager.currentEditor) {
                    const editor = window.editorManager.currentEditor.instance;
                    if (editor && editor.revealLineInCenter) {
                        editor.revealLineInCenter(line);
                        editor.setPosition({ lineNumber: line, column: 1 });
                        editor.focus();
                    }
                }
            }, 100);
        }
    }

    updateStats() {
        const errors = this.problems.filter(p => p.severity === 'error').length;
        const warnings = this.problems.filter(p => p.severity === 'warning').length;
        const info = this.problems.filter(p => p.severity === 'info').length;

        document.getElementById('errorCount').textContent = `${errors} ⚠️`;
        document.getElementById('warningCount').textContent = `${warnings} ⚠`;
        document.getElementById('infoCount').textContent = `${info} ℹ`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Create global instance
window.problemsPanel = new ProblemsPanel();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProblemsPanel;
}

