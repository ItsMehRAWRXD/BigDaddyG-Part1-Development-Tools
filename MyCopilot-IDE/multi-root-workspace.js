/**
 * Multi-Root Workspace Support
 * Allows opening multiple folders simultaneously in the IDE
 */

class MultiRootWorkspace {
    constructor() {
        this.workspaces = [];
        this.activeWorkspace = null;
        this.storageKey = 'ide-multi-root-workspaces';
        
        this.init();
    }

    init() {
        console.log('[MultiRootWorkspace] Initializing multi-root workspace support...');
        this.loadWorkspaces();
        this.setupUI();
    }

    loadWorkspaces() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                this.workspaces = JSON.parse(saved);
                console.log(`[MultiRootWorkspace] Loaded ${this.workspaces.length} workspace(s)`);
            }
        } catch (error) {
            console.error('[MultiRootWorkspace] Error loading workspaces:', error);
            this.workspaces = [];
        }
    }

    saveWorkspaces() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.workspaces));
        } catch (error) {
            console.error('[MultiRootWorkspace] Error saving workspaces:', error);
        }
    }

    setupUI() {
        // Add workspace selector to sidebar
        const sidebar = document.getElementById('leftSidebar');
        if (!sidebar) {
            console.warn('[MultiRootWorkspace] Sidebar not found');
            return;
        }

        // Create workspace switcher
        const workspaceSwitcher = document.createElement('div');
        workspaceSwitcher.id = 'workspaceSwitcher';
        workspaceSwitcher.className = 'workspace-switcher';
        workspaceSwitcher.innerHTML = `
            <div class="workspace-switcher-header">
                <span class="workspace-label">WORKSPACES</span>
                <button class="workspace-add-btn" onclick="window.multiRootWorkspace.showAddWorkspaceDialog()" title="Add Folder to Workspace">+</button>
            </div>
            <div class="workspace-list" id="workspaceList"></div>

            <style>
                .workspace-switcher {
                    background: #252526;
                    border-bottom: 1px solid #3c3c3c;
                    padding: 8px;
                }

                .workspace-switcher-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 8px;
                }

                .workspace-label {
                    font-size: 11px;
                    font-weight: 600;
                    color: #858585;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .workspace-add-btn {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 18px;
                    cursor: pointer;
                    padding: 2px 6px;
                    border-radius: 3px;
                }

                .workspace-add-btn:hover {
                    background: #3c3c3c;
                }

                .workspace-list {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }

                .workspace-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 6px 8px;
                    background: #1e1e1e;
                    border-radius: 3px;
                    cursor: pointer;
                    transition: background 0.15s ease;
                }

                .workspace-item:hover {
                    background: #2d2d30;
                }

                .workspace-item.active {
                    background: #094771;
                    border-left: 3px solid #007acc;
                }

                .workspace-name {
                    font-size: 12px;
                    color: #d4d4d4;
                    flex: 1;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .workspace-path {
                    font-size: 10px;
                    color: #858585;
                    font-family: 'Consolas', monospace;
                    margin-top: 2px;
                }

                .workspace-actions {
                    display: flex;
                    gap: 4px;
                    opacity: 0;
                    transition: opacity 0.15s ease;
                }

                .workspace-item:hover .workspace-actions {
                    opacity: 1;
                }

                .workspace-action-btn {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 14px;
                    cursor: pointer;
                    padding: 2px 4px;
                    border-radius: 2px;
                }

                .workspace-action-btn:hover {
                    background: #3c3c3c;
                }

                .workspace-empty {
                    text-align: center;
                    padding: 20px;
                    color: #858585;
                    font-size: 11px;
                }
            </style>
        `;

        // Insert at top of sidebar
        sidebar.insertBefore(workspaceSwitcher, sidebar.firstChild);

        this.renderWorkspaceList();
    }

    renderWorkspaceList() {
        const listElement = document.getElementById('workspaceList');
        if (!listElement) return;

        if (this.workspaces.length === 0) {
            listElement.innerHTML = '<div class="workspace-empty">No workspaces added<br><small>Click + to add a folder</small></div>';
            return;
        }

        listElement.innerHTML = this.workspaces.map(workspace => {
            const isActive = workspace.path === this.activeWorkspace?.path;
            const folderName = workspace.path.split(/[\/\\]/).pop() || workspace.path;

            return `
                <div class="workspace-item ${isActive ? 'active' : ''}" onclick="window.multiRootWorkspace.switchWorkspace('${workspace.path}')">
                    <div style="flex: 1; min-width: 0;">
                        <div class="workspace-name">${folderName}</div>
                        <div class="workspace-path">${workspace.path}</div>
                    </div>
                    <div class="workspace-actions">
                        <button class="workspace-action-btn" onclick="event.stopPropagation(); window.multiRootWorkspace.removeWorkspace('${workspace.path}')" title="Remove from workspace">×</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    showAddWorkspaceDialog() {
        const modal = document.createElement('div');
        modal.className = 'workspace-add-modal';
        modal.id = 'workspaceAddModal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Add Folder to Workspace</h2>
                    <button class="modal-close" onclick="document.getElementById('workspaceAddModal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <label for="workspacePath">Folder Path:</label>
                    <input type="text" id="workspacePath" placeholder="e.g., D:\\Projects\\MyProject" />
                    <div class="modal-actions">
                        <button class="modal-btn primary" onclick="window.multiRootWorkspace.addWorkspace(document.getElementById('workspacePath').value)">Add Folder</button>
                        <button class="modal-btn" onclick="document.getElementById('workspaceAddModal').remove()">Cancel</button>
                    </div>
                </div>
            </div>

            <style>
                .workspace-add-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.7);
                }

                .modal-content {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 500px;
                    background: #252526;
                    border: 1px solid #454545;
                    border-radius: 4px;
                }

                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px;
                    border-bottom: 1px solid #3c3c3c;
                }

                .modal-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .modal-close {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                }

                .modal-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .modal-body {
                    padding: 20px;
                }

                .modal-body label {
                    display: block;
                    margin-bottom: 8px;
                    color: #ccc;
                    font-size: 13px;
                }

                .modal-body input {
                    width: 100%;
                    padding: 8px 12px;
                    background: #3c3c3c;
                    border: 1px solid #555;
                    border-radius: 3px;
                    color: #d4d4d4;
                    font-size: 13px;
                    margin-bottom: 16px;
                }

                .modal-actions {
                    display: flex;
                    gap: 8px;
                    justify-content: flex-end;
                }

                .modal-btn {
                    padding: 8px 16px;
                    background: #3c3c3c;
                    border: none;
                    color: #ccc;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 13px;
                }

                .modal-btn:hover {
                    background: #4e4e4e;
                }

                .modal-btn.primary {
                    background: #0e639c;
                    color: #fff;
                }

                .modal-btn.primary:hover {
                    background: #1177bb;
                }
            </style>
        `;

        document.body.appendChild(modal);

        // Focus input
        setTimeout(() => {
            document.getElementById('workspacePath')?.focus();
        }, 100);

        // Close on overlay click
        modal.querySelector('.modal-overlay').addEventListener('click', () => {
            modal.remove();
        });

        // Handle Enter key
        document.getElementById('workspacePath').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.addWorkspace(e.target.value);
            }
        });
    }

    async addWorkspace(path) {
        if (!path || path.trim() === '') {
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification('Please enter a valid path');
            }
            return;
        }

        path = path.trim();

        // Check if already exists
        if (this.workspaces.some(w => w.path === path)) {
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification('Workspace already exists');
            }
            return;
        }

        // Verify path exists
        if (window.electronAPI && window.electronAPI.pathExists) {
            const result = await window.electronAPI.pathExists(path);
            if (!result.exists) {
                if (window.ide && window.ide.showNotification) {
                    window.ide.showNotification('Path does not exist');
                }
                return;
            }
        }

        // Add workspace
        const workspace = {
            path: path,
            name: path.split(/[\/\\]/).pop() || path,
            addedAt: Date.now()
        };

        this.workspaces.push(workspace);
        this.saveWorkspaces();
        this.renderWorkspaceList();

        // Close modal
        document.getElementById('workspaceAddModal')?.remove();

        // Switch to new workspace
        await this.switchWorkspace(path);

        console.log('[MultiRootWorkspace] Added workspace:', path);
    }

    async switchWorkspace(path) {
        const workspace = this.workspaces.find(w => w.path === path);
        if (!workspace) return;

        this.activeWorkspace = workspace;
        this.renderWorkspaceList();

        // Load workspace in file tree
        if (window.ide) {
            window.ide.workspaceRoot = path;
            
            // Reload file system explorer
            if (window.fileSystemExplorer) {
                await window.fileSystemExplorer.navigateToPath(path);
            }
        }

        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification(`Switched to: ${workspace.name}`);
        }

        console.log('[MultiRootWorkspace] Switched to workspace:', path);
    }

    removeWorkspace(path) {
        if (!confirm(`Remove "${path}" from workspace?`)) {
            return;
        }

        this.workspaces = this.workspaces.filter(w => w.path !== path);
        this.saveWorkspaces();
        this.renderWorkspaceList();

        // If removed active workspace, switch to first available
        if (this.activeWorkspace?.path === path) {
            if (this.workspaces.length > 0) {
                this.switchWorkspace(this.workspaces[0].path);
            } else {
                this.activeWorkspace = null;
            }
        }

        console.log('[MultiRootWorkspace] Removed workspace:', path);
    }

    getActiveWorkspace() {
        return this.activeWorkspace;
    }

    getAllWorkspaces() {
        return this.workspaces;
    }

    // Helper to get files from all workspaces
    async getAllWorkspaceFiles() {
        const allFiles = [];

        for (const workspace of this.workspaces) {
            try {
                if (window.electronAPI && window.electronAPI.readDirectory) {
                    const result = await window.electronAPI.readDirectory(workspace.path);
                    if (result.success && result.entries) {
                        allFiles.push(...result.entries.map(entry => ({
                            ...entry,
                            workspace: workspace.name
                        })));
                    }
                }
            } catch (error) {
                console.error(`[MultiRootWorkspace] Error reading workspace ${workspace.path}:`, error);
            }
        }

        return allFiles;
    }
}

// Create global instance
window.multiRootWorkspace = new MultiRootWorkspace();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MultiRootWorkspace;
}

console.log('[MultiRootWorkspace] Multi-root workspace support loaded');

