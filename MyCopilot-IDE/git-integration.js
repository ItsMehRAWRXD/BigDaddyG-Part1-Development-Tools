// Git Integration for MyCopilot-IDE
// Professional-grade Git support with visual diff and branch management

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class GitIntegration {
    constructor() {
        this.repositoryPath = process.cwd();
        this.gitStatus = null;
        this.branches = [];
        this.commits = [];
        this.initializeGit();
    }

    async initializeGit() {
        try {
            // Check if we're in a git repository
            await this.isGitRepository();
            await this.refreshGitStatus();
            await this.loadBranches();
            await this.loadCommits();
        } catch (error) {
            console.log('Not in a git repository or git not available');
        }
    }

    async isGitRepository() {
        try {
            execSync('git rev-parse --git-dir', { cwd: this.repositoryPath });
            return true;
        } catch (error) {
            return false;
        }
    }

    async initRepository() {
        try {
            execSync('git init', { cwd: this.repositoryPath });
            await this.refreshGitStatus();
            return { success: true, message: 'Git repository initialized' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async refreshGitStatus() {
        try {
            const statusOutput = execSync('git status --porcelain', { 
                cwd: this.repositoryPath, 
                encoding: 'utf8' 
            });
            
            const branchOutput = execSync('git branch --show-current', { 
                cwd: this.repositoryPath, 
                encoding: 'utf8' 
            }).trim();

            this.gitStatus = {
                currentBranch: branchOutput,
                files: this.parseGitStatus(statusOutput)
            };
            
            return this.gitStatus;
        } catch (error) {
            this.gitStatus = null;
            return null;
        }
    }

    parseGitStatus(statusOutput) {
        const files = [];
        const lines = statusOutput.trim().split('\n');
        
        for (const line of lines) {
            if (line.trim()) {
                const status = line.substring(0, 2);
                const filepath = line.substring(3);
                
                files.push({
                    status: status.trim(),
                    filepath: filepath,
                    staged: status.charAt(0) !== ' ',
                    modified: status.charAt(1) !== ' ',
                    type: this.getFileStatusType(status)
                });
            }
        }
        
        return files;
    }

    getFileStatusType(status) {
        const staged = status.charAt(0);
        const modified = status.charAt(1);
        
        if (staged === 'A') return 'added-staged';
        if (staged === 'M') return 'modified-staged';
        if (staged === 'D') return 'deleted-staged';
        if (modified === 'M') return 'modified-unstaged';
        if (modified === 'D') return 'deleted-unstaged';
        if (modified === '?') return 'untracked';
        if (modified === '!') return 'ignored';
        
        return 'unknown';
    }

    async loadBranches() {
        try {
            const branchOutput = execSync('git branch -a', { 
                cwd: this.repositoryPath, 
                encoding: 'utf8' 
            });
            
            this.branches = branchOutput.trim().split('\n').map(line => {
                const isCurrent = line.startsWith('*');
                const name = line.replace(/^\*\s*/, '').trim();
                const isRemote = name.startsWith('remotes/');
                
                return {
                    name: isRemote ? name.replace('remotes/', '') : name,
                    current: isCurrent,
                    remote: isRemote,
                    displayName: isRemote ? name : name
                };
            });
            
            return this.branches;
        } catch (error) {
            this.branches = [];
            return [];
        }
    }

    async loadCommits(count = 20) {
        try {
            const commitOutput = execSync(`git log --oneline -n ${count}`, { 
                cwd: this.repositoryPath, 
                encoding: 'utf8' 
            });
            
            this.commits = commitOutput.trim().split('\n').map(line => {
                const [hash, ...messageParts] = line.split(' ');
                return {
                    hash: hash,
                    message: messageParts.join(' ')
                };
            });
            
            return this.commits;
        } catch (error) {
            this.commits = [];
            return [];
        }
    }

    async stageFile(filepath) {
        try {
            execSync(`git add "${filepath}"`, { cwd: this.repositoryPath });
            await this.refreshGitStatus();
            return { success: true, message: 'File staged' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async unstageFile(filepath) {
        try {
            execSync(`git reset HEAD "${filepath}"`, { cwd: this.repositoryPath });
            await this.refreshGitStatus();
            return { success: true, message: 'File unstaged' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async commitChanges(message) {
        try {
            execSync(`git commit -m "${message}"`, { cwd: this.repositoryPath });
            await this.refreshGitStatus();
            await this.loadCommits();
            return { success: true, message: 'Changes committed' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async createBranch(branchName) {
        try {
            execSync(`git checkout -b "${branchName}"`, { cwd: this.repositoryPath });
            await this.loadBranches();
            await this.refreshGitStatus();
            return { success: true, message: `Branch '${branchName}' created and checked out` };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async switchBranch(branchName) {
        try {
            execSync(`git checkout "${branchName}"`, { cwd: this.repositoryPath });
            await this.loadBranches();
            await this.refreshGitStatus();
            return { success: true, message: `Switched to branch '${branchName}'` };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    async getDiff(filepath = null) {
        try {
            const command = filepath ? `git diff "${filepath}"` : 'git diff';
            const diffOutput = execSync(command, { 
                cwd: this.repositoryPath, 
                encoding: 'utf8' 
            });
            
            return this.parseDiff(diffOutput);
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    parseDiff(diffOutput) {
        const hunks = [];
        const lines = diffOutput.split('\n');
        let currentHunk = null;
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            
            if (line.startsWith('diff --git')) {
                if (currentHunk) {
                    hunks.push(currentHunk);
                }
                currentHunk = {
                    file: line.split(' ')[2],
                    changes: []
                };
            } else if (line.startsWith('@@')) {
                // Hunk header
                const match = line.match(/@@ -(\d+),?(\d*) \+(\d+),?(\d*) @@/);
                if (match && currentHunk) {
                    currentHunk.oldStart = parseInt(match[1]);
                    currentHunk.oldCount = parseInt(match[2]) || 1;
                    currentHunk.newStart = parseInt(match[3]);
                    currentHunk.newCount = parseInt(match[4]) || 1;
                }
            } else if (currentHunk) {
                currentHunk.changes.push({
                    type: line.startsWith('+') ? 'added' : 
                          line.startsWith('-') ? 'removed' : 'context',
                    content: line,
                    line: line.substring(1)
                });
            }
        }
        
        if (currentHunk) {
            hunks.push(currentHunk);
        }
        
        return hunks;
    }

    // Create Git UI HTML
    createGitUI() {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>MyCopilot-IDE Git Integration</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #1e1e1e;
            color: #d4d4d4;
            height: 100vh;
            display: flex;
        }
        
        .git-sidebar {
            width: 300px;
            background: #252526;
            border-right: 1px solid #3e3e42;
            display: flex;
            flex-direction: column;
        }
        
        .git-header {
            padding: 12px 16px;
            background: #2d2d30;
            border-bottom: 1px solid #3e3e42;
            font-weight: 600;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #cccccc;
        }
        
        .git-section {
            padding: 16px;
            border-bottom: 1px solid #3e3e42;
        }
        
        .git-section h3 {
            font-size: 12px;
            font-weight: 600;
            margin-bottom: 8px;
            color: #cccccc;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        
        .branch-info {
            background: #0e639c;
            color: white;
            padding: 8px 12px;
            border-radius: 3px;
            font-size: 13px;
            margin-bottom: 8px;
        }
        
        .git-file {
            display: flex;
            align-items: center;
            padding: 4px 8px;
            margin: 2px 0;
            border-radius: 3px;
            cursor: pointer;
            transition: background-color 0.1s;
        }
        
        .git-file:hover {
            background: #2a2d2e;
        }
        
        .git-file.added { border-left: 3px solid #6a9955; }
        .git-file.modified { border-left: 3px solid #ce9178; }
        .git-file.deleted { border-left: 3px solid #f44747; }
        .git-file.untracked { border-left: 3px solid #3794ff; }
        
        .git-status {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            margin-right: 8px;
            flex-shrink: 0;
        }
        
        .git-status.added { background: #6a9955; }
        .git-status.modified { background: #ce9178; }
        .git-status.deleted { background: #f44747; }
        .git-status.untracked { background: #3794ff; }
        
        .git-filename {
            flex: 1;
            font-size: 12px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        
        .git-actions {
            display: flex;
            gap: 4px;
            opacity: 0;
            transition: opacity 0.1s;
        }
        
        .git-file:hover .git-actions {
            opacity: 1;
        }
        
        .git-btn {
            background: #0e639c;
            border: none;
            color: white;
            padding: 2px 6px;
            border-radius: 2px;
            cursor: pointer;
            font-size: 10px;
        }
        
        .git-btn:hover {
            background: #1177bb;
        }
        
        .commit-input {
            background: #3c3c3c;
            border: 1px solid #3e3e42;
            color: #d4d4d4;
            padding: 8px 12px;
            border-radius: 3px;
            font-size: 13px;
            width: 100%;
            margin-bottom: 8px;
        }
        
        .commit-btn {
            background: #6a9955;
            border: none;
            color: white;
            padding: 8px 16px;
            border-radius: 3px;
            cursor: pointer;
            font-size: 12px;
            width: 100%;
        }
        
        .commit-btn:hover {
            background: #7ba85a;
        }
        
        .main-area {
            flex: 1;
            display: flex;
            flex-direction: column;
        }
        
        .diff-viewer {
            flex: 1;
            padding: 16px;
            overflow-y: auto;
        }
        
        .diff-hunk {
            margin-bottom: 16px;
            border: 1px solid #3e3e42;
            border-radius: 4px;
        }
        
        .diff-header {
            background: #2d2d30;
            padding: 8px 12px;
            font-size: 12px;
            font-weight: 600;
            border-bottom: 1px solid #3e3e42;
        }
        
        .diff-content {
            font-family: 'Consolas', 'Monaco', monospace;
            font-size: 13px;
            line-height: 1.4;
        }
        
        .diff-line {
            padding: 2px 12px;
            display: flex;
        }
        
        .diff-line.added {
            background: rgba(106, 153, 85, 0.1);
            border-left: 3px solid #6a9955;
        }
        
        .diff-line.removed {
            background: rgba(244, 71, 71, 0.1);
            border-left: 3px solid #f44747;
        }
        
        .diff-line-number {
            width: 40px;
            color: #666;
            text-align: right;
            margin-right: 8px;
            user-select: none;
        }
        
        .diff-line-content {
            flex: 1;
        }
        
        .no-changes {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: #888;
        }
        
        .no-changes-icon {
            font-size: 48px;
            margin-bottom: 16px;
        }
    </style>
</head>
<body>
    <div class="git-sidebar">
        <div class="git-header">
            Source Control
        </div>
        
        <div class="git-section">
            <h3>Branch</h3>
            <div class="branch-info" id="currentBranch">
                main
            </div>
        </div>
        
        <div class="git-section">
            <h3>Changes</h3>
            <div id="gitFiles">
                <!-- Git files will be populated here -->
            </div>
        </div>
        
        <div class="git-section">
            <h3>Commit</h3>
            <input type="text" class="commit-input" id="commitMessage" placeholder="Commit message...">
            <button class="commit-btn" onclick="commitChanges()">Commit</button>
        </div>
    </div>
    
    <div class="main-area">
        <div class="diff-viewer" id="diffViewer">
            <div class="no-changes">
                <div class="no-changes-icon">📝</div>
                <h2>No Changes</h2>
                <p>Make some changes to see the diff here</p>
            </div>
        </div>
    </div>

    <script>
        const gitIntegration = new GitIntegrationManager();
        
        class GitIntegrationManager {
            constructor() {
                this.loadGitStatus();
            }
            
            async loadGitStatus() {
                try {
                    // This would integrate with the backend GitIntegration class
                    const status = await this.getGitStatus();
                    this.renderGitFiles(status.files);
                    this.updateCurrentBranch(status.currentBranch);
                } catch (error) {
                    console.error('Error loading git status:', error);
                }
            }
            
            async getGitStatus() {
                // Mock data - would be replaced with actual git integration
                return {
                    currentBranch: 'main',
                    files: [
                        { filepath: 'src/main.js', status: 'M ', type: 'modified-unstaged' },
                        { filepath: 'package.json', status: 'A ', type: 'added-staged' },
                        { filepath: 'test.js', status: '??', type: 'untracked' }
                    ]
                };
            }
            
            renderGitFiles(files) {
                const container = document.getElementById('gitFiles');
                container.innerHTML = '';
                
                files.forEach(file => {
                    const fileElement = this.createGitFileElement(file);
                    container.appendChild(fileElement);
                });
            }
            
            createGitFileElement(file) {
                const element = document.createElement('div');
                element.className = \`git-file \${this.getFileClass(file.type)}\`;
                
                element.innerHTML = \`
                    <div class="git-status \${this.getStatusClass(file.type)}"></div>
                    <div class="git-filename">\${file.filepath}</div>
                    <div class="git-actions">
                        <button class="git-btn" onclick="stageFile('\${file.filepath}')">+</button>
                        <button class="git-btn" onclick="showDiff('\${file.filepath}')">👁</button>
                    </div>
                \`;
                
                element.onclick = () => this.showFileDiff(file.filepath);
                
                return element;
            }
            
            getFileClass(type) {
                if (type.includes('added')) return 'added';
                if (type.includes('modified')) return 'modified';
                if (type.includes('deleted')) return 'deleted';
                if (type.includes('untracked')) return 'untracked';
                return '';
            }
            
            getStatusClass(type) {
                if (type.includes('added')) return 'added';
                if (type.includes('modified')) return 'modified';
                if (type.includes('deleted')) return 'deleted';
                if (type.includes('untracked')) return 'untracked';
                return '';
            }
            
            updateCurrentBranch(branch) {
                document.getElementById('currentBranch').textContent = branch;
            }
            
            async showFileDiff(filepath) {
                try {
                    const diff = await this.getFileDiff(filepath);
                    this.renderDiff(diff);
                } catch (error) {
                    console.error('Error showing diff:', error);
                }
            }
            
            async getFileDiff(filepath) {
                // Mock diff data - would be replaced with actual git diff
                return [
                    {
                        file: filepath,
                        changes: [
                            { type: 'context', content: '  console.log("Hello World");', line: '  console.log("Hello World");' },
                            { type: 'removed', content: '-  console.log("Old code");', line: '  console.log("Old code");' },
                            { type: 'added', content: '+  console.log("New code");', line: '  console.log("New code");' },
                            { type: 'context', content: '  return true;', line: '  return true;' }
                        ]
                    }
                ];
            }
            
            renderDiff(hunks) {
                const container = document.getElementById('diffViewer');
                container.innerHTML = '';
                
                if (hunks.length === 0) {
                    container.innerHTML = \`
                        <div class="no-changes">
                            <div class="no-changes-icon">📝</div>
                            <h2>No Changes</h2>
                            <p>Make some changes to see the diff here</p>
                        </div>
                    \`;
                    return;
                }
                
                hunks.forEach(hunk => {
                    const hunkElement = document.createElement('div');
                    hunkElement.className = 'diff-hunk';
                    
                    hunkElement.innerHTML = \`
                        <div class="diff-header">\${hunk.file}</div>
                        <div class="diff-content">
                            \${hunk.changes.map(change => \`
                                <div class="diff-line \${change.type}">
                                    <div class="diff-line-number"></div>
                                    <div class="diff-line-content">\${change.content}</div>
                                </div>
                            \`).join('')}
                        </div>
                    \`;
                    
                    container.appendChild(hunkElement);
                });
            }
        }
        
        // Global functions
        function stageFile(filepath) {
            gitIntegration.stageFile(filepath);
        }
        
        function showDiff(filepath) {
            gitIntegration.showFileDiff(filepath);
        }
        
        function commitChanges() {
            const message = document.getElementById('commitMessage').value;
            if (message.trim()) {
                gitIntegration.commitChanges(message);
                document.getElementById('commitMessage').value = '';
            }
        }
    </script>
</body>
</html>`;
    }

    // Generate Git integration CSS
    generateGitCSS() {
        return `
/* MyCopilot-IDE Git Integration Styles */
.git-integration {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: #1e1e1e;
    color: #d4d4d4;
}

.git-status-indicator {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 6px;
}

.git-status-clean { background: #6a9955; }
.git-status-modified { background: #ce9178; }
.git-status-untracked { background: #3794ff; }
.git-status-conflict { background: #f44747; }

.git-branch-selector {
    background: #3c3c3c;
    border: 1px solid #3e3e42;
    color: #d4d4d4;
    padding: 4px 8px;
    border-radius: 3px;
    font-size: 12px;
    cursor: pointer;
}

.git-branch-selector:hover {
    background: #464647;
}

.git-commit-history {
    max-height: 200px;
    overflow-y: auto;
    border: 1px solid #3e3e42;
    border-radius: 4px;
}

.git-commit-item {
    padding: 8px 12px;
    border-bottom: 1px solid #3e3e42;
    cursor: pointer;
    transition: background-color 0.1s;
}

.git-commit-item:hover {
    background: #2a2d2e;
}

.git-commit-item:last-child {
    border-bottom: none;
}

.git-commit-hash {
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 11px;
    color: #888;
    margin-right: 8px;
}

.git-commit-message {
    font-size: 13px;
    color: #d4d4d4;
}
        `;
    }
}

module.exports = GitIntegration;
