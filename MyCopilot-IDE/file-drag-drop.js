/**
 * File Drag and Drop Module
 * Enables dragging files from file tree to editor, and external files into the IDE
 */

class FileDragDrop {
    constructor() {
        this.draggedItem = null;
        this.dropZones = [];
        
        this.init();
    }

    init() {
        console.log('[FileDragDrop] Initializing file drag-and-drop...');
        this.setupFileTreeDrag();
        this.setupExternalFileDrop();
        this.setupPanelDrag();
    }

    // File Tree Drag (drag files from tree to editor)
    setupFileTreeDrag() {
        const fileTree = document.getElementById('fileTree');
        if (!fileTree) {
            console.warn('[FileDragDrop] File tree not found');
            return;
        }

        // Use event delegation
        fileTree.addEventListener('dragstart', (e) => {
            const fileItem = e.target.closest('[data-path]');
            if (!fileItem) return;

            const filePath = fileItem.dataset.path;
            const fileType = fileItem.dataset.type || 'file';

            // Only allow dragging files, not folders
            if (fileType !== 'file') {
                e.preventDefault();
                return;
            }

            this.draggedItem = {
                path: filePath,
                name: fileItem.textContent.trim(),
                type: 'file-tree'
            };

            e.dataTransfer.effectAllowed = 'copy';
            e.dataTransfer.setData('text/plain', filePath);
            e.dataTransfer.setData('application/ide-file', JSON.stringify(this.draggedItem));

            // Add visual feedback
            fileItem.classList.add('dragging');

            console.log('[FileDragDrop] Dragging file:', filePath);
        });

        fileTree.addEventListener('dragend', (e) => {
            const fileItem = e.target.closest('[data-path]');
            if (fileItem) {
                fileItem.classList.remove('dragging');
            }
            this.draggedItem = null;
        });

        // Make file tree items draggable
        const observer = new MutationObserver(() => {
            const fileItems = fileTree.querySelectorAll('[data-path][data-type="file"]');
            fileItems.forEach(item => {
                if (!item.draggable) {
                    item.draggable = true;
                }
            });
        });

        observer.observe(fileTree, { childList: true, subtree: true });

        // Initial setup
        const fileItems = fileTree.querySelectorAll('[data-path][data-type="file"]');
        fileItems.forEach(item => {
            item.draggable = true;
        });
    }

    // External File Drop (drag files from OS into IDE)
    setupExternalFileDrop() {
        const dropZones = [
            document.getElementById('editorContainer'),
            document.getElementById('tabBar'),
            document.body
        ];

        dropZones.forEach(zone => {
            if (!zone) return;

            zone.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = 'copy';

                zone.classList.add('drag-over');
            });

            zone.addEventListener('dragleave', (e) => {
                e.preventDefault();
                e.stopPropagation();
                zone.classList.remove('drag-over');
            });

            zone.addEventListener('drop', async (e) => {
                e.preventDefault();
                e.stopPropagation();
                zone.classList.remove('drag-over');

                // Handle internal file drag
                const ideFileData = e.dataTransfer.getData('application/ide-file');
                if (ideFileData) {
                    const fileData = JSON.parse(ideFileData);
                    await this.handleInternalFileDrop(fileData);
                    return;
                }

                // Handle external file drag
                const files = e.dataTransfer.files;
                if (files && files.length > 0) {
                    await this.handleExternalFileDrop(files);
                }
            });
        });

        console.log('[FileDragDrop] External file drop zones configured');
    }

    async handleInternalFileDrop(fileData) {
        console.log('[FileDragDrop] Opening dragged file:', fileData.path);

        if (window.ide && window.ide.tabManager) {
            try {
                // Read file content
                let content = '';
                if (window.electronAPI && window.electronAPI.readFile) {
                    content = await window.electronAPI.readFile(fileData.path);
                }

                // Open in new tab
                window.ide.tabManager.openTab(fileData.name, content, fileData.path);
            } catch (error) {
                console.error('[FileDragDrop] Error opening file:', error);
                if (window.ide && window.ide.showNotification) {
                    window.ide.showNotification(`Error: ${error.message}`);
                }
            }
        }
    }

    async handleExternalFileDrop(files) {
        console.log(`[FileDragDrop] ${files.length} external file(s) dropped`);

        for (const file of files) {
            // Check file size (limit to 10MB)
            if (file.size > 10 * 1024 * 1024) {
                if (window.ide && window.ide.showNotification) {
                    window.ide.showNotification(`File too large: ${file.name} (max 10MB)`);
                }
                continue;
            }

            try {
                // Read file content
                const content = await this.readFileContent(file);

                // Open in new tab
                if (window.ide && window.ide.tabManager) {
                    window.ide.tabManager.openTab(file.name, content, null); // No path for external files
                }
            } catch (error) {
                console.error('[FileDragDrop] Error reading external file:', error);
                if (window.ide && window.ide.showNotification) {
                    window.ide.showNotification(`Error reading ${file.name}: ${error.message}`);
                }
            }
        }
    }

    readFileContent(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                resolve(e.target.result);
            };

            reader.onerror = (e) => {
                reject(new Error('Failed to read file'));
            };

            // Check if it's a text file
            if (file.type.startsWith('text/') || 
                this.isTextFile(file.name) ||
                file.type === 'application/json' ||
                file.type === 'application/javascript') {
                reader.readAsText(file);
            } else {
                // For unknown types, try as text
                reader.readAsText(file);
            }
        });
    }

    isTextFile(filename) {
        const textExtensions = [
            'txt', 'js', 'ts', 'jsx', 'tsx', 'json', 'html', 'css', 'scss',
            'md', 'xml', 'svg', 'py', 'java', 'c', 'cpp', 'h', 'hpp', 'cs',
            'go', 'rs', 'php', 'rb', 'swift', 'kt', 'sql', 'sh', 'bash',
            'ps1', 'yaml', 'yml', 'toml', 'ini', 'cfg', 'conf', 'log'
        ];

        const ext = filename.split('.').pop().toLowerCase();
        return textExtensions.includes(ext);
    }

    // Panel Drag (drag panels to reposition - basic implementation)
    setupPanelDrag() {
        const panels = [
            document.getElementById('leftSidebar'),
            document.getElementById('rightSidebar'),
            document.getElementById('bottomPanel')
        ];

        panels.forEach(panel => {
            if (!panel) return;

            const header = panel.querySelector('.panel-header, .sidebar-header, .bottom-panel-header');
            if (!header) return;

            header.style.cursor = 'move';
            header.draggable = true;

            header.addEventListener('dragstart', (e) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', panel.id);
                panel.classList.add('dragging-panel');
                console.log('[FileDragDrop] Dragging panel:', panel.id);
            });

            header.addEventListener('dragend', (e) => {
                panel.classList.remove('dragging-panel');
            });
        });

        // Setup drop zones for panels (simplified - just swap visibility)
        const panelDropZones = [
            { id: 'leftSidebar', position: 'left' },
            { id: 'rightSidebar', position: 'right' },
            { id: 'bottomPanel', position: 'bottom' }
        ];

        panelDropZones.forEach(zone => {
            const element = document.getElementById(zone.id);
            if (!element) return;

            element.addEventListener('dragover', (e) => {
                if (e.dataTransfer.types.includes('text/plain')) {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                }
            });

            element.addEventListener('drop', (e) => {
                e.preventDefault();
                const draggedPanelId = e.dataTransfer.getData('text/plain');
                
                if (draggedPanelId && draggedPanelId !== zone.id) {
                    console.log(`[FileDragDrop] Panel drag: ${draggedPanelId} → ${zone.id}`);
                    // TODO: Implement panel swapping/repositioning logic
                    if (window.ide && window.ide.showNotification) {
                        window.ide.showNotification('Panel repositioning coming soon!');
                    }
                }
            });
        });

        console.log('[FileDragDrop] Panel drag configured');
    }

    // Helper to highlight drop zones
    highlightDropZones(show = true) {
        const zones = document.querySelectorAll('.drop-zone');
        zones.forEach(zone => {
            if (show) {
                zone.classList.add('active');
            } else {
                zone.classList.remove('active');
            }
        });
    }
}

// Add CSS styles
const style = document.createElement('style');
style.id = 'fileDragDropStyles';
style.textContent = `
    [draggable="true"] {
        cursor: move;
    }

    [draggable="true"].dragging {
        opacity: 0.5;
    }

    .drag-over {
        background: rgba(0, 122, 204, 0.1);
        border: 2px dashed #007acc;
        border-radius: 4px;
    }

    .dragging-panel {
        opacity: 0.6;
        border: 2px solid #007acc;
    }

    .drop-zone.active {
        background: rgba(0, 204, 122, 0.1);
        border: 2px dashed #00cc7a;
        animation: dropZonePulse 1s infinite;
    }

    @keyframes dropZonePulse {
        0%, 100% {
            opacity: 0.6;
        }
        50% {
            opacity: 1;
        }
    }

    /* File tree dragging */
    #fileTree [data-path].dragging {
        opacity: 0.5;
        background: rgba(0, 122, 204, 0.2);
    }

    /* Prevent text selection during drag */
    body.dragging {
        user-select: none;
        -webkit-user-select: none;
    }

    /* Visual feedback for droppable areas */
    #editorContainer.drag-over,
    #tabBar.drag-over {
        position: relative;
    }

    #editorContainer.drag-over::before,
    #tabBar.drag-over::before {
        content: "Drop files here to open";
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        padding: 20px 40px;
        background: rgba(0, 122, 204, 0.9);
        color: white;
        border-radius: 8px;
        font-size: 16px;
        font-weight: 600;
        pointer-events: none;
        z-index: 1000;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }

    #tabBar.drag-over::before {
        top: 20px;
        font-size: 13px;
        padding: 8px 16px;
    }
`;

if (!document.getElementById('fileDragDropStyles')) {
    document.head.appendChild(style);
}

// Create global instance
window.fileDragDrop = new FileDragDrop();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FileDragDrop;
}

console.log('[FileDragDrop] File drag-and-drop module loaded');

