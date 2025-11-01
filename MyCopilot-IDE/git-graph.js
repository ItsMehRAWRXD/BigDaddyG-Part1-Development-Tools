/**
 * Git Graph Visualization
 * Visual representation of git commit history with branches
 */

class GitGraph {
    constructor() {
        this.commits = [];
        this.branches = [];
        this.canvas = null;
        this.ctx = null;
        this.colors = [
            '#007acc', '#00cc7a', '#cc7a00', '#cc007a',
            '#7a00cc', '#7acc00', '#00cccc', '#cc0000'
        ];
        
        this.init();
    }

    init() {
        console.log('[GitGraph] Initializing git graph visualization...');
    }

    async showGraph() {
        console.log('[GitGraph] Opening git graph modal...');

        try {
            // Fetch git log
            await this.fetchGitLog();

            // Create modal
            this.createGraphModal();

            // Draw graph
            this.drawGraph();

        } catch (error) {
            console.error('[GitGraph] Error showing graph:', error);
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification(`Error: ${error.message}`);
            }
        }
    }

    async fetchGitLog() {
        if (typeof fetch === 'undefined') {
            throw new Error('Fetch API not available');
        }

        try {
            const workspaceRoot = window.ide?.workspaceRoot || 'D:\\';
            const response = await fetch('http://localhost:3002/api/git/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: workspaceRoot, limit: 100 })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            if (data.success && data.log) {
                this.commits = this.parseGitLog(data.log);
                console.log(`[GitGraph] Loaded ${this.commits.length} commits`);
            } else {
                throw new Error(data.error || 'Failed to fetch git log');
            }

        } catch (error) {
            console.warn('[GitGraph] Git backend not available, using demo data');
            this.commits = this.generateDemoCommits();
        }
    }

    parseGitLog(logText) {
        const commits = [];
        const lines = logText.split('\n');
        let currentCommit = null;

        for (const line of lines) {
            if (line.startsWith('commit ')) {
                if (currentCommit) {
                    commits.push(currentCommit);
                }
                currentCommit = {
                    hash: line.substring(7).trim(),
                    shortHash: line.substring(7, 14).trim(),
                    parents: [],
                    author: '',
                    date: '',
                    message: '',
                    branch: 'main'
                };
            } else if (line.startsWith('Author: ') && currentCommit) {
                currentCommit.author = line.substring(8).trim();
            } else if (line.startsWith('Date: ') && currentCommit) {
                currentCommit.date = line.substring(6).trim();
            } else if (line.startsWith('    ') && currentCommit) {
                currentCommit.message += line.trim() + ' ';
            } else if (line.startsWith('Merge: ') && currentCommit) {
                currentCommit.parents = line.substring(7).trim().split(' ');
                currentCommit.isMerge = true;
            }
        }

        if (currentCommit) {
            commits.push(currentCommit);
        }

        // Assign branch colors
        const branchMap = new Map();
        let branchIndex = 0;

        commits.forEach((commit, index) => {
            if (!branchMap.has(commit.branch)) {
                branchMap.set(commit.branch, branchIndex++);
            }
            commit.column = branchMap.get(commit.branch);
            commit.color = this.colors[commit.column % this.colors.length];
        });

        return commits;
    }

    generateDemoCommits() {
        return [
            {
                hash: 'a1b2c3d',
                shortHash: 'a1b2c3d',
                author: 'John Doe <john@example.com>',
                date: new Date(Date.now() - 3600000).toISOString(),
                message: 'Add new feature: drag-and-drop support',
                branch: 'main',
                column: 0,
                color: this.colors[0]
            },
            {
                hash: 'b2c3d4e',
                shortHash: 'b2c3d4e',
                author: 'Jane Smith <jane@example.com>',
                date: new Date(Date.now() - 7200000).toISOString(),
                message: 'Fix bug in file tree rendering',
                branch: 'main',
                column: 0,
                color: this.colors[0]
            },
            {
                hash: 'c3d4e5f',
                shortHash: 'c3d4e5f',
                author: 'Bob Johnson <bob@example.com>',
                date: new Date(Date.now() - 10800000).toISOString(),
                message: 'Implement local history feature',
                branch: 'feature',
                column: 1,
                color: this.colors[1]
            },
            {
                hash: 'd4e5f6g',
                shortHash: 'd4e5f6g',
                author: 'Alice Brown <alice@example.com>',
                date: new Date(Date.now() - 14400000).toISOString(),
                message: 'Update documentation',
                branch: 'main',
                column: 0,
                color: this.colors[0]
            },
            {
                hash: 'e5f6g7h',
                shortHash: 'e5f6g7h',
                author: 'Charlie Davis <charlie@example.com>',
                date: new Date(Date.now() - 18000000).toISOString(),
                message: 'Initial commit',
                branch: 'main',
                column: 0,
                color: this.colors[0]
            }
        ];
    }

    createGraphModal() {
        const modal = document.createElement('div');
        modal.className = 'git-graph-modal';
        modal.id = 'gitGraphModal';
        modal.innerHTML = `
            <div class="graph-modal-overlay"></div>
            <div class="graph-modal-content">
                <div class="graph-header">
                    <h2>Git Graph</h2>
                    <div class="graph-actions">
                        <button class="graph-btn" onclick="window.gitGraph.refresh()">🔄 Refresh</button>
                        <button class="graph-btn" onclick="window.gitGraph.exportGraph()">💾 Export</button>
                        <button class="graph-close" onclick="window.gitGraph.closeGraph()">×</button>
                    </div>
                </div>
                <div class="graph-body">
                    <div class="graph-canvas-container">
                        <canvas id="gitGraphCanvas" width="800" height="600"></canvas>
                    </div>
                    <div class="graph-details" id="graphDetails">
                        <div class="details-empty">Click on a commit to view details</div>
                    </div>
                </div>
            </div>

            <style>
                .git-graph-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .graph-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.8);
                }

                .graph-modal-content {
                    position: absolute;
                    top: 5%;
                    left: 5%;
                    right: 5%;
                    bottom: 5%;
                    background: #1e1e1e;
                    border: 1px solid #454545;
                    border-radius: 4px;
                    display: flex;
                    flex-direction: column;
                }

                .graph-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    background: #252526;
                    border-bottom: 1px solid #3c3c3c;
                }

                .graph-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .graph-actions {
                    display: flex;
                    gap: 8px;
                }

                .graph-btn {
                    padding: 6px 12px;
                    background: #0e639c;
                    border: none;
                    color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .graph-btn:hover {
                    background: #1177bb;
                }

                .graph-close {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                    margin-left: 8px;
                }

                .graph-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .graph-body {
                    flex: 1;
                    display: flex;
                    overflow: hidden;
                }

                .graph-canvas-container {
                    flex: 1;
                    overflow: auto;
                    padding: 20px;
                    background: #1e1e1e;
                }

                #gitGraphCanvas {
                    display: block;
                    cursor: pointer;
                }

                .graph-details {
                    width: 350px;
                    background: #252526;
                    border-left: 1px solid #3c3c3c;
                    overflow-y: auto;
                    padding: 16px;
                }

                .details-empty {
                    color: #858585;
                    text-align: center;
                    padding: 40px 20px;
                }

                .commit-details {
                    color: #d4d4d4;
                }

                .commit-hash {
                    font-family: 'Consolas', monospace;
                    font-size: 11px;
                    color: #858585;
                    margin-bottom: 8px;
                }

                .commit-message {
                    font-size: 15px;
                    font-weight: 600;
                    margin-bottom: 16px;
                    line-height: 1.4;
                }

                .commit-meta {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    padding: 12px 0;
                    border-top: 1px solid #3c3c3c;
                    border-bottom: 1px solid #3c3c3c;
                }

                .meta-item {
                    display: flex;
                    gap: 8px;
                }

                .meta-label {
                    color: #858585;
                    min-width: 60px;
                    font-size: 12px;
                }

                .meta-value {
                    color: #d4d4d4;
                    font-size: 12px;
                }

                .commit-actions {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    margin-top: 16px;
                }

                .commit-action-btn {
                    padding: 8px 12px;
                    background: #3c3c3c;
                    border: none;
                    color: #d4d4d4;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                    text-align: left;
                }

                .commit-action-btn:hover {
                    background: #4e4e4e;
                }
            </style>
        `;

        document.body.appendChild(modal);

        // Setup canvas
        this.canvas = document.getElementById('gitGraphCanvas');
        this.ctx = this.canvas.getContext('2d');

        // Setup click handler
        this.canvas.addEventListener('click', this.handleCanvasClick.bind(this));

        // Close on overlay click
        modal.querySelector('.graph-modal-overlay').addEventListener('click', () => {
            this.closeGraph();
        });
    }

    drawGraph() {
        if (!this.canvas || !this.ctx) return;

        const rowHeight = 50;
        const columnWidth = 40;
        const leftMargin = 60;
        const nodeRadius = 6;

        // Calculate canvas size
        const maxColumn = Math.max(...this.commits.map(c => c.column || 0));
        const canvasWidth = leftMargin + (maxColumn + 1) * columnWidth + 600;
        const canvasHeight = this.commits.length * rowHeight + 40;

        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;

        // Clear canvas
        this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        // Draw connections first
        this.commits.forEach((commit, index) => {
            const x = leftMargin + commit.column * columnWidth;
            const y = 20 + index * rowHeight;

            // Draw line to next commit
            if (index < this.commits.length - 1) {
                const nextCommit = this.commits[index + 1];
                const nextX = leftMargin + nextCommit.column * columnWidth;
                const nextY = 20 + (index + 1) * rowHeight;

                this.ctx.strokeStyle = commit.color;
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.moveTo(x, y);
                this.ctx.lineTo(nextX, nextY);
                this.ctx.stroke();
            }
        });

        // Draw nodes and labels
        this.commits.forEach((commit, index) => {
            const x = leftMargin + commit.column * columnWidth;
            const y = 20 + index * rowHeight;

            // Store position for click detection
            commit.x = x;
            commit.y = y;

            // Draw node
            this.ctx.fillStyle = commit.color;
            this.ctx.beginPath();
            this.ctx.arc(x, y, nodeRadius, 0, Math.PI * 2);
            this.ctx.fill();

            // Draw border
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            // Draw commit message
            this.ctx.fillStyle = '#d4d4d4';
            this.ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
            this.ctx.fillText(commit.message.substring(0, 60), x + 20, y + 4);

            // Draw short hash
            this.ctx.fillStyle = '#858585';
            this.ctx.font = '11px "Consolas", monospace';
            this.ctx.fillText(commit.shortHash, x + 20, y + 18);

            // Draw author
            const authorText = commit.author.split('<')[0].trim();
            this.ctx.fillText(authorText, x + 100, y + 18);
        });

        console.log('[GitGraph] Graph drawn');
    }

    handleCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Find clicked commit
        for (const commit of this.commits) {
            const distance = Math.sqrt((x - commit.x) ** 2 + (y - commit.y) ** 2);
            if (distance < 15) {
                this.showCommitDetails(commit);
                break;
            }
        }
    }

    showCommitDetails(commit) {
        const detailsPanel = document.getElementById('graphDetails');
        if (!detailsPanel) return;

        const formatDate = (dateString) => {
            const date = new Date(dateString);
            return date.toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        };

        detailsPanel.innerHTML = `
            <div class="commit-details">
                <div class="commit-hash">${commit.hash}</div>
                <div class="commit-message">${commit.message}</div>
                <div class="commit-meta">
                    <div class="meta-item">
                        <div class="meta-label">Author:</div>
                        <div class="meta-value">${commit.author}</div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Date:</div>
                        <div class="meta-value">${formatDate(commit.date)}</div>
                    </div>
                    <div class="meta-item">
                        <div class="meta-label">Branch:</div>
                        <div class="meta-value">${commit.branch}</div>
                    </div>
                </div>
                <div class="commit-actions">
                    <button class="commit-action-btn" onclick="window.gitGraph.checkoutCommit('${commit.hash}')">
                        Checkout this commit
                    </button>
                    <button class="commit-action-btn" onclick="window.gitGraph.viewDiff('${commit.hash}')">
                        View changes
                    </button>
                    <button class="commit-action-btn" onclick="window.gitGraph.copyHash('${commit.hash}')">
                        Copy commit hash
                    </button>
                </div>
            </div>
        `;

        console.log('[GitGraph] Showing details for:', commit.shortHash);
    }

    async checkoutCommit(hash) {
        if (!confirm(`Checkout commit ${hash}?`)) return;

        // TODO: Implement checkout via git backend
        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification('Checkout feature coming soon!');
        }
    }

    async viewDiff(hash) {
        // TODO: Implement diff view
        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification('Diff view coming soon!');
        }
    }

    copyHash(hash) {
        navigator.clipboard.writeText(hash).then(() => {
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification('Commit hash copied to clipboard');
            }
        }).catch(err => {
            console.error('[GitGraph] Error copying hash:', err);
        });
    }

    async refresh() {
        console.log('[GitGraph] Refreshing graph...');
        await this.fetchGitLog();
        this.drawGraph();
    }

    exportGraph() {
        if (!this.canvas) return;

        // Export as PNG
        this.canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'git-graph.png';
            a.click();
            URL.revokeObjectURL(url);

            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification('Graph exported as PNG');
            }
        });
    }

    closeGraph() {
        const modal = document.getElementById('gitGraphModal');
        if (modal) {
            modal.remove();
        }
        this.canvas = null;
        this.ctx = null;
    }
}

// Create global instance
window.gitGraph = new GitGraph();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GitGraph;
}

console.log('[GitGraph] Git graph visualization loaded');

