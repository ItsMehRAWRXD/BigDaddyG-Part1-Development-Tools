// Git Backend System for MyCopilot-IDE
// VS Code-level Git integration with visual diff and branch management

const { ipcRenderer } = require('electron');
const path = require('path');

class GitBackendSystem {
    constructor() {
        this.gitStatus = new Map();
        this.gitBranches = [];
        this.currentBranch = null;
        this.gitHistory = [];
        this.gitRemotes = [];
        this.isGitRepository = false;
        this.repositoryPath = null;
        this.setupEventListeners();
        this.initializeGitUI();
    }

    setupEventListeners() {
        // Listen for Git panel toggle
        document.addEventListener('toggle-git', () => {
            this.toggleGitPanel();
        });

        // Listen for Git commands
        document.addEventListener('git-init', () => {
            this.initRepository();
        });

        document.addEventListener('git-clone', () => {
            this.showCloneDialog();
        });

        document.addEventListener('git-status', () => {
            this.refreshStatus();
        });

        document.addEventListener('git-add', () => {
            this.addFiles();
        });

        document.addEventListener('git-commit', () => {
            this.showCommitDialog();
        });

        document.addEventListener('git-push', () => {
            this.pushChanges();
        });

        document.addEventListener('git-pull', () => {
            this.pullChanges();
        });

        // Listen for workspace changes
        document.addEventListener('workspace-changed', (event) => {
            this.checkGitRepository(event.detail);
        });

        // Listen for file changes
        document.addEventListener('file-changed', (event) => {
            this.updateFileStatus(event.detail);
        });
    }

    initializeGitUI() {
        // Create Git panel if it doesn't exist
        if (!document.getElementById('git-panel')) {
            this.createGitPanel();
        }
    }

    createGitPanel() {
        const panel = document.createElement('div');
        panel.id = 'git-panel';
        panel.className = 'git-panel';
        panel.innerHTML = `
            <div class="git-panel-header">
                <h3>Git</h3>
                <button class="git-panel-close">×</button>
            </div>
            <div class="git-panel-content">
                <div class="git-status-section">
                    <div class="git-repository-info">
                        <div id="git-repo-status" class="repo-status">Not a Git repository</div>
                        <div id="git-current-branch" class="current-branch" style="display: none;"></div>
                    </div>
                    <div class="git-actions">
                        <button id="git-init-btn" class="git-action-btn">Initialize Repository</button>
                        <button id="git-clone-btn" class="git-action-btn">Clone Repository</button>
                        <button id="git-refresh-btn" class="git-action-btn" style="display: none;">Refresh</button>
                    </div>
                </div>
                
                <div class="git-changes-section" id="git-changes-section" style="display: none;">
                    <div class="section-header">
                        <h4>Changes</h4>
                        <div class="section-actions">
                            <button id="git-stage-all-btn" class="git-action-btn">Stage All</button>
                            <button id="git-unstage-all-btn" class="git-action-btn">Unstage All</button>
                        </div>
                    </div>
                    <div class="git-changes-list" id="git-changes-list"></div>
                </div>

                <div class="git-staging-section" id="git-staging-section" style="display: none;">
                    <div class="section-header">
                        <h4>Staged Changes</h4>
                        <button id="git-commit-btn" class="git-action-btn">Commit</button>
                    </div>
                    <div class="git-staged-list" id="git-staged-list"></div>
                </div>

                <div class="git-commit-section" id="git-commit-section" style="display: none;">
                    <div class="section-header">
                        <h4>Commit</h4>
                    </div>
                    <div class="commit-form">
                        <textarea id="commit-message" class="commit-message" placeholder="Enter commit message..."></textarea>
                        <div class="commit-actions">
                            <button id="commit-submit-btn" class="git-action-btn primary">Commit</button>
                            <button id="commit-cancel-btn" class="git-action-btn">Cancel</button>
                        </div>
                    </div>
                </div>

                <div class="git-branch-section" id="git-branch-section" style="display: none;">
                    <div class="section-header">
                        <h4>Branches</h4>
                        <div class="branch-actions">
                            <button id="git-new-branch-btn" class="git-action-btn">New Branch</button>
                            <button id="git-switch-branch-btn" class="git-action-btn">Switch Branch</button>
                        </div>
                    </div>
                    <div class="git-branches-list" id="git-branches-list"></div>
                </div>

                <div class="git-history-section" id="git-history-section" style="display: none;">
                    <div class="section-header">
                        <h4>History</h4>
                        <button id="git-refresh-history-btn" class="git-action-btn">Refresh</button>
                    </div>
                    <div class="git-history-list" id="git-history-list"></div>
                </div>

                <div class="git-remote-section" id="git-remote-section" style="display: none;">
                    <div class="section-header">
                        <h4>Remotes</h4>
                        <div class="remote-actions">
                            <button id="git-push-btn" class="git-action-btn">Push</button>
                            <button id="git-pull-btn" class="git-action-btn">Pull</button>
                            <button id="git-fetch-btn" class="git-action-btn">Fetch</button>
                        </div>
                    </div>
                    <div class="git-remotes-list" id="git-remotes-list"></div>
                </div>
            </div>
        `;

        document.body.appendChild(panel);
        this.setupGitPanelEvents(panel);
    }

    setupGitPanelEvents(panel) {
        // Close button
        panel.querySelector('.git-panel-close').onclick = () => {
            this.closeGitPanel();
        };

        // Git actions
        panel.querySelector('#git-init-btn').onclick = () => {
            this.initRepository();
        };

        panel.querySelector('#git-clone-btn').onclick = () => {
            this.showCloneDialog();
        };

        panel.querySelector('#git-refresh-btn').onclick = () => {
            this.refreshStatus();
        };

        panel.querySelector('#git-stage-all-btn').onclick = () => {
            this.stageAllFiles();
        };

        panel.querySelector('#git-unstage-all-btn').onclick = () => {
            this.unstageAllFiles();
        };

        panel.querySelector('#git-commit-btn').onclick = () => {
            this.showCommitForm();
        };

        panel.querySelector('#commit-submit-btn').onclick = () => {
            this.submitCommit();
        };

        panel.querySelector('#commit-cancel-btn').onclick = () => {
            this.hideCommitForm();
        };

        panel.querySelector('#git-new-branch-btn').onclick = () => {
            this.showNewBranchDialog();
        };

        panel.querySelector('#git-switch-branch-btn').onclick = () => {
            this.showSwitchBranchDialog();
        };

        panel.querySelector('#git-refresh-history-btn').onclick = () => {
            this.refreshHistory();
        };

        panel.querySelector('#git-push-btn').onclick = () => {
            this.pushChanges();
        };

        panel.querySelector('#git-pull-btn').onclick = () => {
            this.pullChanges();
        };

        panel.querySelector('#git-fetch-btn').onclick = () => {
            this.fetchChanges();
        };
    }

    async checkGitRepository(workspacePath) {
        try {
            const isGitRepo = await ipcRenderer.invoke('is-git-repository', workspacePath);
            this.isGitRepository = isGitRepo;
            this.repositoryPath = workspacePath;

            if (isGitRepo) {
                await this.loadGitInfo();
                this.showGitInterface();
            } else {
                this.showInitInterface();
            }
        } catch (error) {
            console.error('Failed to check Git repository:', error);
            this.showInitInterface();
        }
    }

    async loadGitInfo() {
        try {
            // Load Git status
            await this.refreshStatus();
            
            // Load branches
            await this.loadBranches();
            
            // Load history
            await this.loadHistory();
            
            // Load remotes
            await this.loadRemotes();
        } catch (error) {
            console.error('Failed to load Git info:', error);
        }
    }

    async refreshStatus() {
        try {
            const status = await ipcRenderer.invoke('git-status', this.repositoryPath);
            this.gitStatus = new Map();
            
            // Process status data
            if (status.files) {
                status.files.forEach(file => {
                    this.gitStatus.set(file.path, {
                        status: file.status,
                        path: file.path,
                        name: path.basename(file.path),
                        staged: file.staged || false
                    });
                });
            }

            this.currentBranch = status.branch || 'main';
            this.updateGitInterface();
        } catch (error) {
            console.error('Failed to refresh Git status:', error);
        }
    }

    async loadBranches() {
        try {
            const branches = await ipcRenderer.invoke('git-branches', this.repositoryPath);
            this.gitBranches = branches || [];
            this.renderBranches();
        } catch (error) {
            console.error('Failed to load branches:', error);
        }
    }

    async loadHistory() {
        try {
            const history = await ipcRenderer.invoke('git-history', this.repositoryPath);
            this.gitHistory = history || [];
            this.renderHistory();
        } catch (error) {
            console.error('Failed to load history:', error);
        }
    }

    async loadRemotes() {
        try {
            const remotes = await ipcRenderer.invoke('git-remotes', this.repositoryPath);
            this.gitRemotes = remotes || [];
            this.renderRemotes();
        } catch (error) {
            console.error('Failed to load remotes:', error);
        }
    }

    updateGitInterface() {
        const repoStatus = document.getElementById('git-repo-status');
        const currentBranch = document.getElementById('git-current-branch');
        const refreshBtn = document.getElementById('git-refresh-btn');
        
        if (repoStatus) {
            repoStatus.textContent = this.isGitRepository ? 'Git repository' : 'Not a Git repository';
            repoStatus.className = `repo-status ${this.isGitRepository ? 'active' : 'inactive'}`;
        }

        if (currentBranch && this.currentBranch) {
            currentBranch.textContent = `Branch: ${this.currentBranch}`;
            currentBranch.style.display = 'block';
        }

        if (refreshBtn) {
            refreshBtn.style.display = this.isGitRepository ? 'inline-block' : 'none';
        }

        this.renderChanges();
    }

    renderChanges() {
        const changesSection = document.getElementById('git-changes-section');
        const changesList = document.getElementById('git-changes-list');
        const stagingSection = document.getElementById('git-staging-section');
        const stagedList = document.getElementById('git-staged-list');

        if (!changesList || !stagedList) return;

        // Clear existing content
        changesList.innerHTML = '';
        stagedList.innerHTML = '';

        if (this.gitStatus.size === 0) {
            changesSection.style.display = 'none';
            stagingSection.style.display = 'none';
            return;
        }

        changesSection.style.display = 'block';
        stagingSection.style.display = 'block';

        // Separate staged and unstaged changes
        const unstagedChanges = [];
        const stagedChanges = [];

        this.gitStatus.forEach(file => {
            if (file.staged) {
                stagedChanges.push(file);
            } else {
                unstagedChanges.push(file);
            }
        });

        // Render unstaged changes
        unstagedChanges.forEach(file => {
            const item = this.createChangeItem(file);
            changesList.appendChild(item);
        });

        // Render staged changes
        stagedChanges.forEach(file => {
            const item = this.createChangeItem(file, true);
            stagedList.appendChild(item);
        });
    }

    createChangeItem(file, isStaged = false) {
        const item = document.createElement('div');
        item.className = `git-change-item ${file.status}`;
        
        const statusIcon = this.getStatusIcon(file.status);
        const statusText = this.getStatusText(file.status);
        
        item.innerHTML = `
            <div class="change-info">
                <span class="change-status ${file.status}">${statusIcon} ${statusText}</span>
                <span class="change-name">${file.name}</span>
                <span class="change-path">${file.path}</span>
            </div>
            <div class="change-actions">
                ${!isStaged ? `
                    <button class="change-action" onclick="gitBackend.stageFile('${file.path}')">Stage</button>
                    <button class="change-action" onclick="gitBackend.showDiff('${file.path}')">Diff</button>
                ` : `
                    <button class="change-action" onclick="gitBackend.unstageFile('${file.path}')">Unstage</button>
                    <button class="change-action" onclick="gitBackend.showDiff('${file.path}')">Diff</button>
                `}
            </div>
        `;

        return item;
    }

    getStatusIcon(status) {
        const icons = {
            'M': '📝', // Modified
            'A': '➕', // Added
            'D': '❌', // Deleted
            'R': '🔄', // Renamed
            'U': '⚠️', // Unmerged
            '?': '❓'  // Untracked
        };
        return icons[status] || '📄';
    }

    getStatusText(status) {
        const texts = {
            'M': 'Modified',
            'A': 'Added',
            'D': 'Deleted',
            'R': 'Renamed',
            'U': 'Unmerged',
            '?': 'Untracked'
        };
        return texts[status] || 'Unknown';
    }

    renderBranches() {
        const branchesList = document.getElementById('git-branches-list');
        if (!branchesList) return;

        branchesList.innerHTML = '';

        this.gitBranches.forEach(branch => {
            const item = document.createElement('div');
            item.className = `git-branch-item ${branch.current ? 'current' : ''}`;
            
            item.innerHTML = `
                <div class="branch-info">
                    <span class="branch-name">${branch.name}</span>
                    ${branch.current ? '<span class="branch-current">(current)</span>' : ''}
                    ${branch.remote ? '<span class="branch-remote">(remote)</span>' : ''}
                </div>
                <div class="branch-actions">
                    ${!branch.current ? `
                        <button class="branch-action" onclick="gitBackend.switchBranch('${branch.name}')">Switch</button>
                        <button class="branch-action" onclick="gitBackend.deleteBranch('${branch.name}')">Delete</button>
                    ` : ''}
                </div>
            `;

            branchesList.appendChild(item);
        });
    }

    renderHistory() {
        const historyList = document.getElementById('git-history-list');
        if (!historyList) return;

        historyList.innerHTML = '';

        this.gitHistory.slice(0, 20).forEach(commit => {
            const item = document.createElement('div');
            item.className = 'git-history-item';
            
            const date = new Date(commit.date).toLocaleString();
            const shortHash = commit.hash.substring(0, 7);
            
            item.innerHTML = `
                <div class="commit-info">
                    <span class="commit-hash">${shortHash}</span>
                    <span class="commit-message">${commit.message}</span>
                    <span class="commit-author">${commit.author}</span>
                    <span class="commit-date">${date}</span>
                </div>
                <div class="commit-actions">
                    <button class="commit-action" onclick="gitBackend.showCommitDetails('${commit.hash}')">Details</button>
                    <button class="commit-action" onclick="gitBackend.showCommitDiff('${commit.hash}')">Diff</button>
                </div>
            `;

            historyList.appendChild(item);
        });
    }

    renderRemotes() {
        const remotesList = document.getElementById('git-remotes-list');
        if (!remotesList) return;

        remotesList.innerHTML = '';

        this.gitRemotes.forEach(remote => {
            const item = document.createElement('div');
            item.className = 'git-remote-item';
            
            item.innerHTML = `
                <div class="remote-info">
                    <span class="remote-name">${remote.name}</span>
                    <span class="remote-url">${remote.url}</span>
                </div>
                <div class="remote-actions">
                    <button class="remote-action" onclick="gitBackend.editRemote('${remote.name}')">Edit</button>
                    <button class="remote-action" onclick="gitBackend.removeRemote('${remote.name}')">Remove</button>
                </div>
            `;

            remotesList.appendChild(item);
        });
    }

    async initRepository() {
        try {
            await ipcRenderer.invoke('git-init', this.repositoryPath);
            this.isGitRepository = true;
            await this.loadGitInfo();
            this.showGitInterface();
            this.showNotification('Git repository initialized');
        } catch (error) {
            console.error('Failed to initialize repository:', error);
            this.showError('Failed to initialize repository: ' + error.message);
        }
    }

    showCloneDialog() {
        const url = prompt('Enter repository URL:');
        if (url) {
            this.cloneRepository(url);
        }
    }

    async cloneRepository(url) {
        try {
            const targetPath = prompt('Enter target directory:', this.repositoryPath);
            if (targetPath) {
                await ipcRenderer.invoke('git-clone', { url, targetPath });
                this.showNotification('Repository cloned successfully');
            }
        } catch (error) {
            console.error('Failed to clone repository:', error);
            this.showError('Failed to clone repository: ' + error.message);
        }
    }

    async stageFile(filePath) {
        try {
            await ipcRenderer.invoke('git-add', { repositoryPath: this.repositoryPath, filePath });
            await this.refreshStatus();
            this.showNotification('File staged');
        } catch (error) {
            console.error('Failed to stage file:', error);
            this.showError('Failed to stage file: ' + error.message);
        }
    }

    async unstageFile(filePath) {
        try {
            await ipcRenderer.invoke('git-reset', { repositoryPath: this.repositoryPath, filePath });
            await this.refreshStatus();
            this.showNotification('File unstaged');
        } catch (error) {
            console.error('Failed to unstage file:', error);
            this.showError('Failed to unstage file: ' + error.message);
        }
    }

    async stageAllFiles() {
        try {
            await ipcRenderer.invoke('git-add-all', this.repositoryPath);
            await this.refreshStatus();
            this.showNotification('All files staged');
        } catch (error) {
            console.error('Failed to stage all files:', error);
            this.showError('Failed to stage all files: ' + error.message);
        }
    }

    async unstageAllFiles() {
        try {
            await ipcRenderer.invoke('git-reset-all', this.repositoryPath);
            await this.refreshStatus();
            this.showNotification('All files unstaged');
        } catch (error) {
            console.error('Failed to unstage all files:', error);
            this.showError('Failed to unstage all files: ' + error.message);
        }
    }

    showCommitForm() {
        const commitSection = document.getElementById('git-commit-section');
        if (commitSection) {
            commitSection.style.display = 'block';
            const messageInput = document.getElementById('commit-message');
            if (messageInput) {
                messageInput.focus();
            }
        }
    }

    hideCommitForm() {
        const commitSection = document.getElementById('git-commit-section');
        if (commitSection) {
            commitSection.style.display = 'none';
            const messageInput = document.getElementById('commit-message');
            if (messageInput) {
                messageInput.value = '';
            }
        }
    }

    async submitCommit() {
        const messageInput = document.getElementById('commit-message');
        const message = messageInput ? messageInput.value.trim() : '';

        if (!message) {
            this.showError('Please enter a commit message');
            return;
        }

        try {
            await ipcRenderer.invoke('git-commit', { 
                repositoryPath: this.repositoryPath, 
                message 
            });
            await this.refreshStatus();
            await this.loadHistory();
            this.hideCommitForm();
            this.showNotification('Changes committed');
        } catch (error) {
            console.error('Failed to commit:', error);
            this.showError('Failed to commit: ' + error.message);
        }
    }

    async showDiff(filePath) {
        try {
            const diff = await ipcRenderer.invoke('git-diff', { 
                repositoryPath: this.repositoryPath, 
                filePath 
            });
            this.showDiffDialog(filePath, diff);
        } catch (error) {
            console.error('Failed to get diff:', error);
            this.showError('Failed to get diff: ' + error.message);
        }
    }

    showDiffDialog(filePath, diff) {
        const dialog = document.createElement('div');
        dialog.className = 'diff-dialog';
        dialog.innerHTML = `
            <div class="diff-dialog-content">
                <div class="diff-dialog-header">
                    <h3>Diff: ${path.basename(filePath)}</h3>
                    <button class="diff-dialog-close">×</button>
                </div>
                <div class="diff-dialog-body">
                    <pre class="diff-content">${diff}</pre>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        // Close button handler
        const closeButton = dialog.querySelector('.diff-dialog-close');
        closeButton.onclick = () => dialog.remove();

        // Backdrop click handler
        dialog.onclick = (event) => {
            if (event.target === dialog) {
                dialog.remove();
            }
        };
    }

    showNewBranchDialog() {
        const branchName = prompt('Enter branch name:');
        if (branchName) {
            this.createBranch(branchName);
        }
    }

    async createBranch(branchName) {
        try {
            await ipcRenderer.invoke('git-create-branch', { 
                repositoryPath: this.repositoryPath, 
                branchName 
            });
            await this.loadBranches();
            this.showNotification(`Branch '${branchName}' created`);
        } catch (error) {
            console.error('Failed to create branch:', error);
            this.showError('Failed to create branch: ' + error.message);
        }
    }

    showSwitchBranchDialog() {
        const branchNames = this.gitBranches.map(b => b.name).join('\n');
        const branchName = prompt('Available branches:\n' + branchNames + '\n\nEnter branch name to switch to:');
        if (branchName) {
            this.switchBranch(branchName);
        }
    }

    async switchBranch(branchName) {
        try {
            await ipcRenderer.invoke('git-switch-branch', { 
                repositoryPath: this.repositoryPath, 
                branchName 
            });
            await this.loadBranches();
            await this.refreshStatus();
            this.showNotification(`Switched to branch '${branchName}'`);
        } catch (error) {
            console.error('Failed to switch branch:', error);
            this.showError('Failed to switch branch: ' + error.message);
        }
    }

    async deleteBranch(branchName) {
        if (confirm(`Are you sure you want to delete branch '${branchName}'?`)) {
            try {
                await ipcRenderer.invoke('git-delete-branch', { 
                    repositoryPath: this.repositoryPath, 
                    branchName 
                });
                await this.loadBranches();
                this.showNotification(`Branch '${branchName}' deleted`);
            } catch (error) {
                console.error('Failed to delete branch:', error);
                this.showError('Failed to delete branch: ' + error.message);
            }
        }
    }

    async refreshHistory() {
        await this.loadHistory();
        this.showNotification('History refreshed');
    }

    async pushChanges() {
        try {
            await ipcRenderer.invoke('git-push', this.repositoryPath);
            this.showNotification('Changes pushed');
        } catch (error) {
            console.error('Failed to push changes:', error);
            this.showError('Failed to push changes: ' + error.message);
        }
    }

    async pullChanges() {
        try {
            await ipcRenderer.invoke('git-pull', this.repositoryPath);
            await this.refreshStatus();
            this.showNotification('Changes pulled');
        } catch (error) {
            console.error('Failed to pull changes:', error);
            this.showError('Failed to pull changes: ' + error.message);
        }
    }

    async fetchChanges() {
        try {
            await ipcRenderer.invoke('git-fetch', this.repositoryPath);
            this.showNotification('Changes fetched');
        } catch (error) {
            console.error('Failed to fetch changes:', error);
            this.showError('Failed to fetch changes: ' + error.message);
        }
    }

    showGitInterface() {
        const sections = [
            'git-changes-section',
            'git-staging-section',
            'git-branch-section',
            'git-history-section',
            'git-remote-section'
        ];

        sections.forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.style.display = 'block';
            }
        });
    }

    showInitInterface() {
        const sections = [
            'git-changes-section',
            'git-staging-section',
            'git-commit-section',
            'git-branch-section',
            'git-history-section',
            'git-remote-section'
        ];

        sections.forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.style.display = 'none';
            }
        });
    }

    toggleGitPanel() {
        const panel = document.getElementById('git-panel');
        if (!panel) return;

        const isVisible = panel.style.display !== 'none';
        panel.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible && this.isGitRepository) {
            this.refreshStatus();
        }
    }

    closeGitPanel() {
        const panel = document.getElementById('git-panel');
        if (panel) {
            panel.style.display = 'none';
        }
    }

    updateFileStatus(fileData) {
        // Update Git status when files change
        if (this.isGitRepository) {
            this.refreshStatus();
        }
    }

    // Public API
    getGitStatus() {
        return Array.from(this.gitStatus.values());
    }

    getCurrentBranch() {
        return this.currentBranch;
    }

    getBranches() {
        return this.gitBranches;
    }

    getHistory() {
        return this.gitHistory;
    }

    getRemotes() {
        return this.gitRemotes;
    }

    isRepository() {
        return this.isGitRepository;
    }

    getRepositoryPath() {
        return this.repositoryPath;
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'git-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    showError(message) {
        const notification = document.createElement('div');
        notification.className = 'git-error-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// Global Git backend system instance
window.gitBackend = new GitBackendSystem();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GitBackendSystem;
}
