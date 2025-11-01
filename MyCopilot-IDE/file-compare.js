/**
 * File Comparison Tool
 * Compare and diff two files side-by-side
 */

class FileCompare {
    constructor() {
        this.leftFile = null;
        this.rightFile = null;
        this.diffEditor = null;
        
        this.init();
    }

    init() {
        console.log('[FileCompare] Initializing...');
    }

    async compareFiles(leftPath, rightPath) {
        console.log(`[FileCompare] Comparing ${leftPath} vs ${rightPath}`);

        try {
            // Read both files
            const leftContent = await this.readFile(leftPath);
            const rightContent = await this.readFile(rightPath);

            this.leftFile = { path: leftPath, content: leftContent };
            this.rightFile = { path: rightPath, content: rightContent };

            // Show diff modal
            this.showDiffModal();

        } catch (error) {
            console.error('[FileCompare] Error comparing files:', error);
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification(`Error: ${error.message}`);
            }
        }
    }

    async readFile(path) {
        if (window.electronAPI && window.electronAPI.readFile) {
            return await window.electronAPI.readFile(path);
        }
        throw new Error('Cannot read file: Electron API not available');
    }

    showDiffModal() {
        const modal = document.createElement('div');
        modal.className = 'file-compare-modal';
        modal.id = 'fileCompareModal';
        modal.innerHTML = `
            <div class="compare-modal-overlay"></div>
            <div class="compare-modal-content">
                <div class="compare-header">
                    <h2>File Comparison</h2>
                    <div class="compare-actions">
                        <button class="compare-btn" onclick="window.fileCompare.copyLeftToRight()">Copy Left → Right</button>
                        <button class="compare-btn" onclick="window.fileCompare.copyRightToLeft()">Copy Right → Left</button>
                        <button class="compare-btn" onclick="window.fileCompare.swapFiles()">⇄ Swap</button>
                        <button class="compare-close" onclick="window.fileCompare.closeDiffModal()">×</button>
                    </div>
                </div>
                <div class="compare-paths">
                    <div class="compare-path left">${this.leftFile.path}</div>
                    <div class="compare-path right">${this.rightFile.path}</div>
                </div>
                <div class="compare-editor-container" id="compareEditorContainer"></div>
            </div>

            <style>
                .file-compare-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .compare-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.8);
                }

                .compare-modal-content {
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

                .compare-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    background: #252526;
                    border-bottom: 1px solid #3c3c3c;
                }

                .compare-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .compare-actions {
                    display: flex;
                    gap: 8px;
                    align-items: center;
                }

                .compare-btn {
                    padding: 6px 12px;
                    background: #0e639c;
                    border: none;
                    color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .compare-btn:hover {
                    background: #1177bb;
                }

                .compare-close {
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

                .compare-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .compare-paths {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1px;
                    background: #3c3c3c;
                    border-bottom: 1px solid #3c3c3c;
                }

                .compare-path {
                    padding: 8px 12px;
                    background: #252526;
                    font-size: 11px;
                    color: #858585;
                    font-family: 'Consolas', monospace;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .compare-path.left {
                    text-align: left;
                }

                .compare-path.right {
                    text-align: right;
                }

                .compare-editor-container {
                    flex: 1;
                    overflow: hidden;
                }
            </style>
        `;

        document.body.appendChild(modal);

        // Initialize Monaco diff editor
        setTimeout(() => {
            this.initializeDiffEditor();
        }, 100);

        // Close on overlay click
        modal.querySelector('.compare-modal-overlay').addEventListener('click', () => {
            this.closeDiffModal();
        });
    }

    initializeDiffEditor() {
        if (typeof monaco === 'undefined') {
            console.error('[FileCompare] Monaco not available');
            return;
        }

        const container = document.getElementById('compareEditorContainer');
        if (!container) {
            console.error('[FileCompare] Container not found');
            return;
        }

        // Create diff editor
        this.diffEditor = monaco.editor.createDiffEditor(container, {
            theme: 'vs-dark',
            automaticLayout: true,
            readOnly: false,
            renderSideBySide: true,
            enableSplitViewResizing: true,
            originalEditable: false,
            modifiedEditable: true
        });

        // Set models
        const originalModel = monaco.editor.createModel(
            this.leftFile.content,
            this.detectLanguage(this.leftFile.path)
        );

        const modifiedModel = monaco.editor.createModel(
            this.rightFile.content,
            this.detectLanguage(this.rightFile.path)
        );

        this.diffEditor.setModel({
            original: originalModel,
            modified: modifiedModel
        });

        console.log('[FileCompare] Diff editor initialized');
    }

    detectLanguage(path) {
        const ext = path.split('.').pop().toLowerCase();
        const langMap = {
            'js': 'javascript',
            'ts': 'typescript',
            'jsx': 'javascript',
            'tsx': 'typescript',
            'py': 'python',
            'html': 'html',
            'css': 'css',
            'scss': 'scss',
            'json': 'json',
            'md': 'markdown',
            'xml': 'xml',
            'ps1': 'powershell',
            'sh': 'shell',
            'bash': 'shell',
            'c': 'c',
            'cpp': 'cpp',
            'h': 'c',
            'hpp': 'cpp',
            'cs': 'csharp',
            'java': 'java',
            'go': 'go',
            'rs': 'rust',
            'php': 'php',
            'rb': 'ruby',
            'swift': 'swift',
            'kt': 'kotlin',
            'sql': 'sql',
            'yml': 'yaml',
            'yaml': 'yaml'
        };

        return langMap[ext] || 'plaintext';
    }

    copyLeftToRight() {
        if (!this.diffEditor) return;

        const leftContent = this.diffEditor.getOriginalEditor().getValue();
        this.diffEditor.getModifiedEditor().setValue(leftContent);

        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification('Copied left content to right');
        }
    }

    copyRightToLeft() {
        if (!this.diffEditor) return;

        const rightContent = this.diffEditor.getModifiedEditor().getValue();
        this.diffEditor.getOriginalEditor().setValue(rightContent);

        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification('Copied right content to left');
        }
    }

    swapFiles() {
        if (!this.diffEditor) return;

        // Swap file references
        const temp = this.leftFile;
        this.leftFile = this.rightFile;
        this.rightFile = temp;

        // Swap editor contents
        const leftContent = this.diffEditor.getOriginalEditor().getValue();
        const rightContent = this.diffEditor.getModifiedEditor().getValue();

        this.diffEditor.getOriginalEditor().setValue(rightContent);
        this.diffEditor.getModifiedEditor().setValue(leftContent);

        // Update paths
        const paths = document.querySelectorAll('.compare-path');
        if (paths.length === 2) {
            paths[0].textContent = this.leftFile.path;
            paths[1].textContent = this.rightFile.path;
        }

        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification('Files swapped');
        }
    }

    async saveChanges() {
        if (!this.diffEditor) return;

        try {
            const modifiedContent = this.diffEditor.getModifiedEditor().getValue();
            
            if (window.electronAPI && window.electronAPI.writeFile) {
                await window.electronAPI.writeFile(this.rightFile.path, modifiedContent);
                
                if (window.ide && window.ide.showNotification) {
                    window.ide.showNotification('Changes saved to right file');
                }
            }
        } catch (error) {
            console.error('[FileCompare] Error saving changes:', error);
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification(`Save failed: ${error.message}`);
            }
        }
    }

    closeDiffModal() {
        // Dispose diff editor
        if (this.diffEditor) {
            this.diffEditor.dispose();
            this.diffEditor = null;
        }

        // Remove modal
        const modal = document.getElementById('fileCompareModal');
        if (modal) {
            modal.remove();
        }

        this.leftFile = null;
        this.rightFile = null;
    }

    // UI Helper: Show file picker for comparison
    async showCompareDialog() {
        const modal = document.createElement('div');
        modal.className = 'compare-picker-modal';
        modal.innerHTML = `
            <div class="picker-modal-overlay"></div>
            <div class="picker-modal-content">
                <div class="picker-header">
                    <h2>Compare Files</h2>
                    <button class="picker-close" onclick="this.closest('.compare-picker-modal').remove()">×</button>
                </div>
                <div class="picker-body">
                    <div class="picker-section">
                        <label>Left File:</label>
                        <input type="text" id="compareLeftPath" placeholder="Path to left file" readonly>
                        <button onclick="window.fileCompare.selectFile('left')">Browse...</button>
                    </div>
                    <div class="picker-section">
                        <label>Right File:</label>
                        <input type="text" id="compareRightPath" placeholder="Path to right file" readonly>
                        <button onclick="window.fileCompare.selectFile('right')">Browse...</button>
                    </div>
                    <div class="picker-actions">
                        <button class="picker-btn primary" onclick="window.fileCompare.startComparison()">Compare</button>
                        <button class="picker-btn" onclick="this.closest('.compare-picker-modal').remove()">Cancel</button>
                    </div>
                </div>
            </div>

            <style>
                .compare-picker-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .picker-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.7);
                }

                .picker-modal-content {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 500px;
                    background: #252526;
                    border: 1px solid #454545;
                    border-radius: 4px;
                }

                .picker-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px;
                    border-bottom: 1px solid #3c3c3c;
                }

                .picker-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .picker-close {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                }

                .picker-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .picker-body {
                    padding: 20px;
                }

                .picker-section {
                    margin-bottom: 20px;
                }

                .picker-section label {
                    display: block;
                    margin-bottom: 8px;
                    color: #ccc;
                    font-size: 13px;
                }

                .picker-section input {
                    width: 100%;
                    padding: 8px 12px;
                    background: #3c3c3c;
                    border: 1px solid #555;
                    border-radius: 3px;
                    color: #d4d4d4;
                    font-size: 13px;
                    margin-bottom: 8px;
                }

                .picker-section button {
                    padding: 6px 12px;
                    background: #0e639c;
                    border: none;
                    color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .picker-section button:hover {
                    background: #1177bb;
                }

                .picker-actions {
                    display: flex;
                    gap: 8px;
                    justify-content: flex-end;
                    margin-top: 24px;
                }

                .picker-btn {
                    padding: 8px 16px;
                    background: #3c3c3c;
                    border: none;
                    color: #ccc;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 13px;
                }

                .picker-btn:hover {
                    background: #4e4e4e;
                }

                .picker-btn.primary {
                    background: #0e639c;
                    color: #fff;
                }

                .picker-btn.primary:hover {
                    background: #1177bb;
                }
            </style>
        `;

        document.body.appendChild(modal);

        // Pre-fill with current file if available
        if (window.ide && window.ide.tabManager) {
            const activeTab = window.ide.tabManager.getActiveTab();
            if (activeTab && activeTab.path) {
                document.getElementById('compareLeftPath').value = activeTab.path;
            }
        }
    }

    selectFile(side) {
        // Show file picker (simplified - in real implementation would use native dialog)
        const path = prompt(`Enter path for ${side} file:`);
        if (path) {
            document.getElementById(`compare${side.charAt(0).toUpperCase() + side.slice(1)}Path`).value = path;
        }
    }

    async startComparison() {
        const leftPath = document.getElementById('compareLeftPath').value;
        const rightPath = document.getElementById('compareRightPath').value;

        if (!leftPath || !rightPath) {
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification('Please select both files');
            }
            return;
        }

        // Close picker
        document.querySelector('.compare-picker-modal')?.remove();

        // Start comparison
        await this.compareFiles(leftPath, rightPath);
    }
}

// Create global instance
window.fileCompare = new FileCompare();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FileCompare;
}

console.log('[FileCompare] File comparison tool initialized');

