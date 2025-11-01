/**
 * Git Source Control Panel
 * Full Git integration with status, diff, commit, push/pull
 */

class GitPanel {
    constructor() {
        this.currentBranch = 'main';
        this.changedFiles = [];
        this.stagedFiles = [];
        this.repository = null;
    }

    createPanel() {
        return `
            <div class="git-panel" id="gitPanel">
                <div class="panel-header">
                    <span class="panel-title">Source Control</span>
                    <button class="panel-close" id="gitPanelClose">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                            <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                        </svg>
                    </button>
                </div>
                
                <div class="git-toolbar">
                    <button class="git-action-btn" id="gitRefreshBtn" title="Refresh">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M13.5 2l-1 1A6 6 0 1 0 14 8h-2a4 4 0 1 1-1.5-3.1L9 6h4.5V1.5z"/>
                        </svg>
                    </button>
                    <button class="git-action-btn" id="gitPullBtn" title="Pull">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 12l-4-4h3V4h2v4h3l-4 4zM3 14h10v-2H3v2z"/>
                        </svg>
                    </button>
                    <button class="git-action-btn" id="gitPushBtn" title="Push">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 4l4 4H9v4H7V8H4l4-4zM3 14h10v-2H3v2z"/>
                        </svg>
                    </button>
                    <button class="git-action-btn" id="gitBranchBtn" title="Branch">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M11.5 4c-.8 0-1.5.7-1.5 1.5 0 .4.2.8.5 1.1v2.8c0 .3-.2.6-.5.6H6c-.3 0-.6-.3-.6-.6V6.6c.3-.3.5-.7.5-1.1C5.9 4.7 5.2 4 4.4 4S3 4.7 3 5.5c0 .4.2.8.5 1.1v2.8C3.5 10.3 4.2 11 5 11h4c.8 0 1.5-.7 1.5-1.5V6.6c.3-.3.5-.7.5-1.1 0-.8-.7-1.5-1.5-1.5z"/>
                        </svg>
                    </button>
                </div>
                
                <div class="git-branch-info" id="gitBranchInfo">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                        <path d="M10 3c-.6 0-1 .4-1 1 0 .3.1.6.3.8v1.7c0 .2-.1.4-.3.4H4c-.2 0-.4-.2-.4-.4V4.8c.2-.2.3-.5.3-.8 0-.6-.4-1-1-1s-1 .4-1 1c0 .3.1.6.3.8v1.7c0 .6.5 1 1 1h4c.5 0 1-.4 1-1V4.8c.2-.2.3-.5.3-.8 0-.6-.4-1-1-1z"/>
                    </svg>
                    <span id="gitCurrentBranch">main</span>
                </div>
                
                <div class="git-commit-section">
                    <textarea id="gitCommitMessage" class="git-commit-input" placeholder="Message (Ctrl+Enter to commit)"></textarea>
                    <div class="git-commit-actions">
                        <button id="gitCommitBtn" class="git-commit-btn">Commit</button>
                        <button id="gitCommitPushBtn" class="git-commit-btn">Commit & Push</button>
                    </div>
                </div>
                
                <div class="git-changes-header">
                    <span>Changes</span>
                    <span id="gitChangesCount">0</span>
                </div>
                
                <div class="git-changes-list" id="gitChangesList">
                    <div class="git-no-changes">No changes</div>
                </div>
                
                <div class="git-staged-header">
                    <span>Staged Changes</span>
                    <span id="gitStagedCount">0</span>
                </div>
                
                <div class="git-staged-list" id="gitStagedList">
                    <div class="git-no-changes">No staged files</div>
                </div>
            </div>
        `;
    }

    async initialize(workspacePath) {
        console.log('[GitPanel] Initializing for:', workspacePath);
        this.repository = workspacePath;
        await this.refresh();
    }

    async refresh() {
        console.log('[GitPanel] Refreshing status...');
        
        try {
            // Get current branch
            this.currentBranch = await this.getCurrentBranch();
            document.getElementById('gitCurrentBranch').textContent = this.currentBranch;
            
            // Get changed files
            this.changedFiles = await this.getChangedFiles();
            this.stagedFiles = await this.getStagedFiles();
            
            this.displayChanges();
            this.displayStaged();
            
        } catch (error) {
            console.error('[GitPanel] Refresh error:', error);
            this.showError(error.message);
        }
    }

    async getCurrentBranch() {
        try {
            const response = await fetch('http://localhost:3001/api/git/branch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository })
            });
            
            if (response.ok) {
                const data = await response.json();
                return data.branch || 'main';
            }
        } catch (e) {
            console.warn('[GitPanel] Git backend not available:', e.message);
        }
        
        return 'main';
    }

    async getChangedFiles() {
        try {
            const response = await fetch('http://localhost:3001/api/git/status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository })
            });
            
            if (response.ok) {
                const data = await response.json();
                return data.changes || [];
            }
        } catch (e) {
            console.warn('[GitPanel] Git backend not available:', e.message);
        }
        
        return [];
    }

    async getStagedFiles() {
        // Staged files are those with status in first column (not space, not ?)
        const allChanges = await this.getChangedFiles();
        return allChanges.filter(file => file.staged);
    }

    displayChanges() {
        const changesList = document.getElementById('gitChangesList');
        const changesCount = document.getElementById('gitChangesCount');
        
        if (this.changedFiles.length === 0) {
            changesList.innerHTML = '<div class="git-no-changes">No changes</div>';
            changesCount.textContent = '0';
            return;
        }
        
        changesCount.textContent = this.changedFiles.length.toString();
        
        const html = this.changedFiles.map(file => {
            const statusClass = this.getStatusClass(file.status);
            const statusLabel = this.getStatusLabel(file.status);
            
            return `
                <div class="git-file-item">
                    <span class="git-file-status ${statusClass}" title="${statusLabel}">${file.status}</span>
                    <span class="git-file-path" onclick="gitPanel.openFile('${file.path}')">${file.path}</span>
                    <div class="git-file-actions">
                        <button onclick="gitPanel.stageFile('${file.path}')" title="Stage Changes" class="git-file-action-btn">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                                <path d="M7 2l5 5-5 5V2z"/>
                            </svg>
                        </button>
                        <button onclick="gitPanel.viewDiff('${file.path}')" title="View Diff" class="git-file-action-btn">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                                <path d="M2 4h10v2H2V4zm0 4h10v2H2V8z"/>
                            </svg>
                        </button>
                        <button onclick="gitPanel.discardChanges('${file.path}')" title="Discard Changes" class="git-file-action-btn">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                                <path d="M7 1C3.7 1 1 3.7 1 7s2.7 6 6 6 6-2.7 6-6-2.7-6-6-6zm3 8.2l-.8.8L7 7.8 4.8 10l-.8-.8L6.2 7 4 4.8l.8-.8L7 6.2 9.2 4l.8.8L7.8 7 10 9.2z"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        changesList.innerHTML = html;
    }

    displayStaged() {
        const stagedList = document.getElementById('gitStagedList');
        const stagedCount = document.getElementById('gitStagedCount');
        
        if (this.stagedFiles.length === 0) {
            stagedList.innerHTML = '<div class="git-no-changes">No staged files</div>';
            stagedCount.textContent = '0';
            return;
        }
        
        stagedCount.textContent = this.stagedFiles.length.toString();
        
        const html = this.stagedFiles.map(file => {
            const statusClass = this.getStatusClass(file.status);
            
            return `
                <div class="git-file-item">
                    <span class="git-file-status ${statusClass}">${file.status}</span>
                    <span class="git-file-path" onclick="gitPanel.openFile('${file.path}')">${file.path}</span>
                    <div class="git-file-actions">
                        <button onclick="gitPanel.unstageFile('${file.path}')" title="Unstage" class="git-file-action-btn">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                                <path d="M7 12l-5-5 5-5v10z"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        stagedList.innerHTML = html;
    }

    getStatusClass(status) {
        const map = {
            'M': 'status-modified',
            'A': 'status-added',
            'D': 'status-deleted',
            'R': 'status-renamed',
            '?': 'status-untracked',
            'C': 'status-conflict'
        };
        return map[status] || 'status-unknown';
    }

    getStatusLabel(status) {
        const map = {
            'M': 'Modified',
            'A': 'Added',
            'D': 'Deleted',
            'R': 'Renamed',
            '?': 'Untracked',
            'C': 'Conflict'
        };
        return map[status] || 'Unknown';
    }

    async stageFile(filePath) {
        console.log('[GitPanel] Staging:', filePath);
        
        try {
            const response = await fetch('http://localhost:3001/api/git/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository, file: filePath })
            });
            
            const data = await response.json();
            if (data.success) {
                await this.refresh();
            } else {
                alert(`Failed to stage: ${data.error}`);
            }
        } catch (error) {
            console.error('[GitPanel] Stage error:', error);
            alert('Git backend not available. Please ensure git-backend.js is running.');
        }
    }

    async unstageFile(filePath) {
        console.log('[GitPanel] Unstaging:', filePath);
        
        try {
            const response = await fetch('http://localhost:3001/api/git/reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository, file: filePath })
            });
            
            const data = await response.json();
            if (data.success) {
                await this.refresh();
            } else {
                alert(`Failed to unstage: ${data.error}`);
            }
        } catch (error) {
            console.error('[GitPanel] Unstage error:', error);
            alert('Git backend not available.');
        }
    }

    async discardChanges(filePath) {
        if (!confirm(`Discard changes in ${filePath}?`)) return;
        
        console.log('[GitPanel] Discarding:', filePath);
        
        try {
            const response = await fetch('http://localhost:3001/api/git/discard', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository, file: filePath })
            });
            
            const data = await response.json();
            if (data.success) {
                await this.refresh();
            } else {
                alert(`Failed to discard: ${data.error}`);
            }
        } catch (error) {
            console.error('[GitPanel] Discard error:', error);
            alert('Git backend not available.');
        }
    }

    async commit() {
        const message = document.getElementById('gitCommitMessage')?.value;
        
        if (!message) {
            alert('Please enter a commit message');
            return;
        }
        
        console.log('[GitPanel] Committing:', message);
        
        try {
            const response = await fetch('http://localhost:3001/api/git/commit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    path: this.repository, 
                    message: message 
                })
            });
            
            const data = await response.json();
            if (data.success) {
                document.getElementById('gitCommitMessage').value = '';
                await this.refresh();
                this.showSuccess('Changes committed successfully');
            } else {
                alert(`Commit failed: ${data.error}`);
            }
        } catch (error) {
            console.error('[GitPanel] Commit error:', error);
            alert('Git backend not available.');
        }
    }

    async commitAndPush() {
        await this.commit();
        await this.push();
    }

    async pull() {
        console.log('[GitPanel] Pulling...');
        
        try {
            const response = await fetch('http://localhost:3001/api/git/pull', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository })
            });
            
            const data = await response.json();
            if (data.success) {
                await this.refresh();
                this.showSuccess('Pull successful');
            } else {
                alert(`Pull failed: ${data.error}`);
            }
        } catch (error) {
            console.error('[GitPanel] Pull error:', error);
            alert('Git backend not available.');
        }
    }

    async push() {
        console.log('[GitPanel] Pushing...');
        
        try {
            const response = await fetch('http://localhost:3001/api/git/push', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository })
            });
            
            const data = await response.json();
            if (data.success) {
                this.showSuccess('Push successful');
            } else {
                alert(`Push failed: ${data.error}`);
            }
        } catch (error) {
            console.error('[GitPanel] Push error:', error);
            alert('Git backend not available.');
        }
    }

    async viewDiff(filePath) {
        console.log('[GitPanel] Viewing diff:', filePath);
        
        try {
            const response = await fetch('http://localhost:3001/api/git/diff', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository, file: filePath })
            });
            
            const data = await response.json();
            if (data.success) {
                this.showDiffModal(filePath, data.diff);
            } else {
                alert(`Failed to get diff: ${data.error}`);
            }
        } catch (error) {
            console.error('[GitPanel] Diff error:', error);
            alert('Git backend not available.');
        }
    }
    
    showDiffModal(filePath, diffContent) {
        // Create modal to display diff
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.7);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: #1e1e1e;
            border: 1px solid #454545;
            border-radius: 8px;
            width: 80%;
            max-width: 900px;
            max-height: 80%;
            display: flex;
            flex-direction: column;
        `;
        
        modalContent.innerHTML = `
            <div style="padding: 16px; border-bottom: 1px solid #454545; display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin: 0; color: #fff;">Diff: ${filePath}</h3>
                <button onclick="this.closest('[style*=fixed]').remove()" style="background: #3c3c3c; border: none; color: #ccc; padding: 8px 16px; border-radius: 4px; cursor: pointer;">Close</button>
            </div>
            <div style="flex: 1; overflow: auto; padding: 16px; font-family: 'Consolas', 'Courier New', monospace; font-size: 13px; line-height: 1.6; background: #252526; color: #d4d4d4; white-space: pre-wrap;">
                ${this.formatDiff(diffContent)}
            </div>
        `;
        
        modal.appendChild(modalContent);
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        document.body.appendChild(modal);
    }
    
    formatDiff(diffContent) {
        if (!diffContent) return '<div style="color: #858585;">No changes</div>';
        
        return diffContent
            .split('\n')
            .map(line => {
                if (line.startsWith('+') && !line.startsWith('+++')) {
                    return `<div style="background: #1a3a1a; color: #4ec9b0;">${this.escapeHtml(line)}</div>`;
                } else if (line.startsWith('-') && !line.startsWith('---')) {
                    return `<div style="background: #3a1a1a; color: #f48771;">${this.escapeHtml(line)}</div>`;
                } else if (line.startsWith('@@')) {
                    return `<div style="color: #569cd6; font-weight: bold;">${this.escapeHtml(line)}</div>`;
                } else {
                    return `<div style="color: #858585;">${this.escapeHtml(line)}</div>`;
                }
            })
            .join('');
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    openFile(filePath) {
        console.log('[GitPanel] Opening file:', filePath);
        
        if (window.ide && window.ide.tabManager) {
            fetch(filePath)
                .then(res => res.text())
                .then(content => {
                    const fileName = filePath.split(/[/\\]/).pop();
                    const language = window.ide.detectLanguage(fileName);
                    window.ide.tabManager.openFile(filePath, content, language);
                })
                .catch(err => console.error('[GitPanel] Error opening file:', err));
        }
    }

    async showBranchSelector() {
        console.log('[GitPanel] Showing branch selector...');
        
        try {
            const response = await fetch('http://localhost:3001/api/git/branches', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository })
            });
            
            const data = await response.json();
            if (data.success) {
                this.displayBranchSelector(data.branches);
            } else {
                alert(`Failed to get branches: ${data.error}`);
            }
        } catch (error) {
            console.error('[GitPanel] Branch error:', error);
            alert('Git backend not available.');
        }
    }
    
    displayBranchSelector(branches) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.7);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: #1e1e1e;
            border: 1px solid #454545;
            border-radius: 8px;
            width: 500px;
            max-height: 600px;
            display: flex;
            flex-direction: column;
        `;
        
        const branchList = branches.map(branch => `
            <div style="padding: 12px 16px; border-bottom: 1px solid #3c3c3c; cursor: pointer; display: flex; align-items: center; ${branch.current ? 'background: #094771;' : ''}"
                 onmouseover="this.style.background='#2a2d2e'" 
                 onmouseout="this.style.background='${branch.current ? '#094771' : 'transparent'}'"
                 onclick="gitPanel.checkoutBranch('${branch.name}'); this.closest('[style*=fixed]').remove();">
                <span style="flex: 1; color: ${branch.current ? '#4ec9b0' : '#d4d4d4'};">
                    ${branch.current ? '• ' : '  '}${branch.name}
                </span>
                ${branch.current ? '<span style="color: #4ec9b0; font-size: 11px;">CURRENT</span>' : ''}
            </div>
        `).join('');
        
        modalContent.innerHTML = `
            <div style="padding: 16px; border-bottom: 1px solid #454545; display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin: 0; color: #fff;">Select Branch</h3>
                <button onclick="this.closest('[style*=fixed]').remove()" style="background: #3c3c3c; border: none; color: #ccc; padding: 8px 16px; border-radius: 4px; cursor: pointer;">Close</button>
            </div>
            <div style="flex: 1; overflow: auto;">
                ${branchList}
            </div>
        `;
        
        modal.appendChild(modalContent);
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
        
        document.body.appendChild(modal);
    }
    
    async checkoutBranch(branchName) {
        console.log('[GitPanel] Checking out branch:', branchName);
        
        try {
            const response = await fetch('http://localhost:3001/api/git/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: this.repository, branch: branchName })
            });
            
            const data = await response.json();
            if (data.success) {
                await this.refresh();
                this.showSuccess(`Switched to branch: ${branchName}`);
            } else {
                alert(`Failed to checkout: ${data.error}`);
            }
        } catch (error) {
            console.error('[GitPanel] Checkout error:', error);
            alert('Git backend not available.');
        }
    }

    showSuccess(message) {
        console.log('[GitPanel] Success:', message);
        // Could show toast notification
    }

    showError(message) {
        console.error('[GitPanel] Error:', message);
        // Could show toast notification
    }

    setupEventListeners() {
        // Refresh
        document.getElementById('gitRefreshBtn')?.addEventListener('click', () => this.refresh());
        
        // Pull
        document.getElementById('gitPullBtn')?.addEventListener('click', () => this.pull());
        
        // Push
        document.getElementById('gitPushBtn')?.addEventListener('click', () => this.push());
        
        // Branch selector
        document.getElementById('gitBranchBtn')?.addEventListener('click', () => this.showBranchSelector());
        
        // Commit
        document.getElementById('gitCommitBtn')?.addEventListener('click', () => this.commit());
        
        // Commit & Push
        document.getElementById('gitCommitPushBtn')?.addEventListener('click', () => this.commitAndPush());
        
        // Commit on Ctrl+Enter
        document.getElementById('gitCommitMessage')?.addEventListener('keypress', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.commit();
            }
        });
        
        // Close panel
        document.getElementById('gitPanelClose')?.addEventListener('click', () => {
            document.getElementById('gitPanel')?.classList.remove('show');
        });
    }
}

// Create global instance
window.gitPanel = new GitPanel();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GitPanel;
}

