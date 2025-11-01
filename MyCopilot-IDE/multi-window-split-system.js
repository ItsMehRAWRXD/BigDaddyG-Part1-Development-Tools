// Multi-Window/Split Pane System for MyCopilot-IDE
// VS Code-level editor splitting and multi-window management

class MultiWindowSplitSystem {
    constructor() {
        this.editorGroups = [];
        this.activeGroupIndex = 0;
        this.splitOrientation = 'horizontal'; // 'horizontal' or 'vertical'
        this.maxGroups = 3; // Maximum number of editor groups
        this.setupEventListeners();
        this.initializeEditorGroups();
    }

    setupEventListeners() {
        // Listen for file open requests
        document.addEventListener('open-file', (event) => {
            this.openFileInActiveGroup(event.detail);
        });

        // Listen for split editor requests
        document.addEventListener('split-editor', (event) => {
            this.splitEditor(event.detail.orientation || 'horizontal');
        });

        // Listen for close editor group requests
        document.addEventListener('close-editor-group', (event) => {
            this.closeEditorGroup(event.detail.groupIndex);
        });

        // Listen for keyboard shortcuts
        document.addEventListener('keydown', (event) => {
            this.handleKeyboardShortcuts(event);
        });

        // Listen for window resize
        window.addEventListener('resize', () => {
            this.handleWindowResize();
        });
    }

    initializeEditorGroups() {
        // Create initial editor group
        this.createEditorGroup();
        this.renderEditorGroups();
    }

    createEditorGroup() {
        const groupId = `editor-group-${Date.now()}`;
        const editorGroup = {
            id: groupId,
            index: this.editorGroups.length,
            editors: [],
            activeEditorIndex: 0,
            isActive: false,
            element: null,
            container: null,
            tabsContainer: null,
            editorContainer: null,
            isMaximized: false,
            splitRatio: 1.0 // For proportional sizing
        };

        this.editorGroups.push(editorGroup);
        return editorGroup;
    }

    renderEditorGroups() {
        const container = document.getElementById('editor-groups-container');
        if (!container) return;

        container.innerHTML = '';
        container.className = `editor-groups ${this.splitOrientation}`;

        this.editorGroups.forEach((group, index) => {
            const groupElement = this.createEditorGroupElement(group, index);
            container.appendChild(groupElement);
            group.element = groupElement;
        });

        this.updateActiveGroup();
        this.updateGroupSizes();
    }

    createEditorGroupElement(group, index) {
        const groupElement = document.createElement('div');
        groupElement.className = 'editor-group';
        groupElement.dataset.groupIndex = index;
        groupElement.id = group.id;

        // Group header with tabs
        const header = document.createElement('div');
        header.className = 'editor-group-header';
        
        const tabsContainer = document.createElement('div');
        tabsContainer.className = 'editor-group-tabs';
        header.appendChild(tabsContainer);
        group.tabsContainer = tabsContainer;

        // Group actions
        const actions = document.createElement('div');
        actions.className = 'editor-group-actions';
        
        const splitButton = document.createElement('button');
        splitButton.className = 'group-action-button';
        splitButton.innerHTML = '⊞';
        splitButton.title = 'Split Editor';
        splitButton.onclick = () => this.splitEditor('horizontal', index);
        actions.appendChild(splitButton);

        const closeButton = document.createElement('button');
        closeButton.className = 'group-action-button';
        closeButton.innerHTML = '×';
        closeButton.title = 'Close Group';
        closeButton.onclick = () => this.closeEditorGroup(index);
        actions.appendChild(closeButton);

        header.appendChild(actions);
        groupElement.appendChild(header);

        // Editor container
        const editorContainer = document.createElement('div');
        editorContainer.className = 'editor-container';
        editorContainer.id = `${group.id}-editor`;
        groupElement.appendChild(editorContainer);
        group.editorContainer = editorContainer;

        // Click handler for group selection
        groupElement.onclick = () => this.setActiveGroup(index);

        return groupElement;
    }

    openFileInActiveGroup(fileData, groupIndex = null) {
        const targetIndex = groupIndex !== null ? groupIndex : this.activeGroupIndex;
        const group = this.editorGroups[targetIndex];
        
        if (!group) return false;

        // Check if file is already open in this group
        const existingEditor = group.editors.find(editor => editor.filePath === fileData.path);
        if (existingEditor) {
            this.setActiveEditor(targetIndex, group.editors.indexOf(existingEditor));
            return true;
        }

        // Create new editor
        const editor = this.createEditor(fileData);
        group.editors.push(editor);
        
        // Set as active editor
        group.activeEditorIndex = group.editors.length - 1;
        
        // Render editor
        this.renderEditorInGroup(group, editor);
        this.updateGroupTabs(group);
        this.setActiveGroup(targetIndex);

        return true;
    }

    createEditor(fileData) {
        const editorId = `editor-${Date.now()}`;
        const editor = {
            id: editorId,
            filePath: fileData.path,
            fileName: fileData.name,
            content: fileData.content || '',
            language: this.detectLanguage(fileData.path),
            isModified: false,
            isActive: false,
            element: null,
            aceEditor: null,
            cursorPosition: { row: 0, column: 0 },
            scrollPosition: { x: 0, y: 0 },
            selection: null,
            breakpoints: [],
            foldingRanges: [],
            decorations: []
        };

        return editor;
    }

    renderEditorInGroup(group, editor) {
        if (!group.editorContainer) return;

        // Create editor element
        const editorElement = document.createElement('div');
        editorElement.className = 'editor';
        editorElement.id = editor.id;
        editorElement.dataset.filePath = editor.filePath;

        // Initialize ACE editor
        this.initializeAceEditor(editorElement, editor);

        // Clear container and add new editor
        group.editorContainer.innerHTML = '';
        group.editorContainer.appendChild(editorElement);
        editor.element = editorElement;
    }

    initializeAceEditor(element, editor) {
        // Initialize ACE editor
        const aceEditor = ace.edit(element);
        
        // Configure ACE editor
        aceEditor.setTheme('ace/theme/monokai');
        aceEditor.getSession().setMode(`ace/mode/${editor.language}`);
        aceEditor.setValue(editor.content);
        aceEditor.clearSelection();
        
        // Configure editor options
        aceEditor.setOptions({
            fontSize: 14,
            fontFamily: 'Consolas, Monaco, "Courier New", monospace',
            showLineNumbers: true,
            showGutter: true,
            highlightActiveLine: true,
            highlightSelectedWord: true,
            enableBasicAutocompletion: true,
            enableLiveAutocompletion: true,
            enableSnippets: true,
            showPrintMargin: false,
            wrap: false,
            tabSize: 4,
            useSoftTabs: true,
            behavioursEnabled: true,
            wrapBehavioursEnabled: true
        });

        // Event handlers
        aceEditor.on('change', () => {
            editor.content = aceEditor.getValue();
            editor.isModified = true;
            this.notifyEditorContentChanged(editor);
        });

        aceEditor.on('cursorChange', () => {
            editor.cursorPosition = aceEditor.getCursorPosition();
            this.notifyEditorCursorChanged(editor);
        });

        aceEditor.on('selectionChange', () => {
            editor.selection = aceEditor.getSelectionRange();
            this.notifyEditorSelectionChanged(editor);
        });

        aceEditor.on('scroll', () => {
            editor.scrollPosition = aceEditor.getSession().getScrollTop();
            this.notifyEditorScrollChanged(editor);
        });

        editor.aceEditor = aceEditor;
    }

    updateGroupTabs(group) {
        if (!group.tabsContainer) return;

        group.tabsContainer.innerHTML = '';

        group.editors.forEach((editor, index) => {
            const tabElement = document.createElement('div');
            tabElement.className = 'editor-tab';
            tabElement.dataset.editorIndex = index;
            
            if (index === group.activeEditorIndex) {
                tabElement.classList.add('active');
            }

            if (editor.isModified) {
                tabElement.classList.add('modified');
            }

            // Tab content
            tabElement.innerHTML = `
                <span class="tab-name">${editor.fileName}</span>
                <span class="tab-close" data-editor-index="${index}">×</span>
            `;

            // Tab click handler
            tabElement.onclick = () => this.setActiveEditor(group.index, index);

            // Close button handler
            const closeButton = tabElement.querySelector('.tab-close');
            closeButton.onclick = (e) => {
                e.stopPropagation();
                this.closeEditor(group.index, index);
            };

            group.tabsContainer.appendChild(tabElement);
        });
    }

    setActiveEditor(groupIndex, editorIndex) {
        const group = this.editorGroups[groupIndex];
        if (!group || !group.editors[editorIndex]) return false;

        // Update group active editor
        group.activeEditorIndex = editorIndex;
        
        // Render the active editor
        const editor = group.editors[editorIndex];
        this.renderEditorInGroup(group, editor);
        
        // Update tabs
        this.updateGroupTabs(group);
        
        // Set active group
        this.setActiveGroup(groupIndex);

        // Focus the editor
        if (editor.aceEditor) {
            editor.aceEditor.focus();
        }

        return true;
    }

    setActiveGroup(groupIndex) {
        if (groupIndex < 0 || groupIndex >= this.editorGroups.length) return false;

        // Update active group index
        this.activeGroupIndex = groupIndex;

        // Update group states
        this.editorGroups.forEach((group, index) => {
            group.isActive = index === groupIndex;
        });

        // Update UI
        this.updateActiveGroup();

        return true;
    }

    updateActiveGroup() {
        this.editorGroups.forEach((group, index) => {
            const groupElement = group.element;
            if (groupElement) {
                if (index === this.activeGroupIndex) {
                    groupElement.classList.add('active');
                } else {
                    groupElement.classList.remove('active');
                }
            }
        });
    }

    splitEditor(orientation = 'horizontal', groupIndex = null) {
        if (this.editorGroups.length >= this.maxGroups) {
            this.showNotification('Maximum number of editor groups reached');
            return false;
        }

        const sourceIndex = groupIndex !== null ? groupIndex : this.activeGroupIndex;
        const sourceGroup = this.editorGroups[sourceIndex];
        
        if (!sourceGroup) return false;

        // Create new editor group
        const newGroup = this.createEditorGroup();
        
        // Copy active editor to new group
        if (sourceGroup.editors.length > 0) {
            const activeEditor = sourceGroup.editors[sourceGroup.activeEditorIndex];
            newGroup.editors.push({ ...activeEditor });
            newGroup.activeEditorIndex = 0;
        }

        // Update split orientation
        this.splitOrientation = orientation;

        // Re-render groups
        this.renderEditorGroups();
        
        // Set new group as active
        this.setActiveGroup(newGroup.index);

        // Update group sizes
        this.updateGroupSizes();

        return true;
    }

    closeEditorGroup(groupIndex) {
        if (this.editorGroups.length <= 1) {
            this.showNotification('Cannot close the last editor group');
            return false;
        }

        const group = this.editorGroups[groupIndex];
        if (!group) return false;

        // Check for unsaved changes
        const unsavedEditors = group.editors.filter(editor => editor.isModified);
        if (unsavedEditors.length > 0) {
            const shouldClose = confirm(`Group has ${unsavedEditors.length} unsaved file(s). Close anyway?`);
            if (!shouldClose) return false;
        }

        // Remove group
        this.editorGroups.splice(groupIndex, 1);

        // Update group indices
        this.editorGroups.forEach((group, index) => {
            group.index = index;
        });

        // Adjust active group index
        if (this.activeGroupIndex >= groupIndex) {
            this.activeGroupIndex = Math.max(0, this.activeGroupIndex - 1);
        }

        // Re-render groups
        this.renderEditorGroups();
        this.updateGroupSizes();

        return true;
    }

    closeEditor(groupIndex, editorIndex) {
        const group = this.editorGroups[groupIndex];
        if (!group || !group.editors[editorIndex]) return false;

        const editor = group.editors[editorIndex];

        // Check for unsaved changes
        if (editor.isModified) {
            const shouldClose = confirm(`File "${editor.fileName}" has unsaved changes. Close anyway?`);
            if (!shouldClose) return false;
        }

        // Remove editor
        group.editors.splice(editorIndex, 1);

        // Adjust active editor index
        if (group.activeEditorIndex >= editorIndex) {
            group.activeEditorIndex = Math.max(0, group.activeEditorIndex - 1);
        }

        // If no editors left, close the group
        if (group.editors.length === 0) {
            return this.closeEditorGroup(groupIndex);
        }

        // Update tabs and render active editor
        this.updateGroupTabs(group);
        
        if (group.editors.length > 0) {
            const activeEditor = group.editors[group.activeEditorIndex];
            this.renderEditorInGroup(group, activeEditor);
        }

        return true;
    }

    updateGroupSizes() {
        const container = document.getElementById('editor-groups-container');
        if (!container) return;

        const groupCount = this.editorGroups.length;
        const sizePercentage = 100 / groupCount;

        this.editorGroups.forEach((group, index) => {
            const groupElement = group.element;
            if (groupElement) {
                if (this.splitOrientation === 'horizontal') {
                    groupElement.style.width = `${sizePercentage}%`;
                    groupElement.style.height = '100%';
                } else {
                    groupElement.style.height = `${sizePercentage}%`;
                    groupElement.style.width = '100%';
                }
            }
        });
    }

    handleKeyboardShortcuts(event) {
        // Ctrl/Cmd + \ - Split editor
        if ((event.ctrlKey || event.metaKey) && event.key === '\\') {
            event.preventDefault();
            this.splitEditor('horizontal');
        }

        // Ctrl/Cmd + K, Ctrl/Cmd + \ - Split editor vertically
        if ((event.ctrlKey || event.metaKey) && event.key === 'k' && 
            (event.ctrlKey || event.metaKey) && event.key === '\\') {
            event.preventDefault();
            this.splitEditor('vertical');
        }

        // Ctrl/Cmd + W - Close current editor
        if ((event.ctrlKey || event.metaKey) && event.key === 'w') {
            event.preventDefault();
            const activeGroup = this.editorGroups[this.activeGroupIndex];
            if (activeGroup && activeGroup.editors.length > 0) {
                this.closeEditor(this.activeGroupIndex, activeGroup.activeEditorIndex);
            }
        }

        // Ctrl/Cmd + K, W - Close current editor group
        if ((event.ctrlKey || event.metaKey) && event.key === 'k' && 
            event.key === 'w') {
            event.preventDefault();
            this.closeEditorGroup(this.activeGroupIndex);
        }

        // Ctrl/Cmd + 1-9 - Switch to editor group
        if ((event.ctrlKey || event.metaKey) && /^[1-9]$/.test(event.key)) {
            const groupIndex = parseInt(event.key) - 1;
            if (groupIndex < this.editorGroups.length) {
                event.preventDefault();
                this.setActiveGroup(groupIndex);
            }
        }

        // Alt + 1-9 - Switch to editor in current group
        if (event.altKey && /^[1-9]$/.test(event.key)) {
            const editorIndex = parseInt(event.key) - 1;
            const activeGroup = this.editorGroups[this.activeGroupIndex];
            if (activeGroup && editorIndex < activeGroup.editors.length) {
                event.preventDefault();
                this.setActiveEditor(this.activeGroupIndex, editorIndex);
            }
        }
    }

    handleWindowResize() {
        this.updateGroupSizes();
        
        // Resize ACE editors
        this.editorGroups.forEach(group => {
            group.editors.forEach(editor => {
                if (editor.aceEditor) {
                    editor.aceEditor.resize();
                }
            });
        });
    }

    detectLanguage(filePath) {
        const ext = filePath.split('.').pop().toLowerCase();
        
        const languageMap = {
            'js': 'javascript',
            'jsx': 'javascript',
            'ts': 'typescript',
            'tsx': 'typescript',
            'html': 'html',
            'css': 'css',
            'scss': 'scss',
            'less': 'less',
            'json': 'json',
            'xml': 'xml',
            'md': 'markdown',
            'txt': 'text',
            'py': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'c': 'c_cpp',
            'cs': 'csharp',
            'php': 'php',
            'rb': 'ruby',
            'go': 'golang',
            'rs': 'rust',
            'swift': 'swift',
            'kt': 'kotlin',
            'sh': 'sh',
            'bat': 'batchfile',
            'ps1': 'powershell',
            'sql': 'sql',
            'yml': 'yaml',
            'yaml': 'yaml'
        };

        return languageMap[ext] || 'text';
    }

    // Event Notification Methods
    notifyEditorContentChanged(editor) {
        const event = new CustomEvent('editor-content-changed', {
            detail: { editor }
        });
        document.dispatchEvent(event);
    }

    notifyEditorCursorChanged(editor) {
        const event = new CustomEvent('editor-cursor-changed', {
            detail: { editor }
        });
        document.dispatchEvent(event);
    }

    notifyEditorSelectionChanged(editor) {
        const event = new CustomEvent('editor-selection-changed', {
            detail: { editor }
        });
        document.dispatchEvent(event);
    }

    notifyEditorScrollChanged(editor) {
        const event = new CustomEvent('editor-scroll-changed', {
            detail: { editor }
        });
        document.dispatchEvent(event);
    }

    // Utility Methods
    getActiveEditor() {
        const activeGroup = this.editorGroups[this.activeGroupIndex];
        if (activeGroup && activeGroup.editors.length > 0) {
            return activeGroup.editors[activeGroup.activeEditorIndex];
        }
        return null;
    }

    getActiveGroup() {
        return this.editorGroups[this.activeGroupIndex];
    }

    getAllEditors() {
        const editors = [];
        this.editorGroups.forEach(group => {
            editors.push(...group.editors);
        });
        return editors;
    }

    getEditorByPath(filePath) {
        for (const group of this.editorGroups) {
            for (const editor of group.editors) {
                if (editor.filePath === filePath) {
                    return { editor, group };
                }
            }
        }
        return null;
    }

    focusEditor(filePath) {
        const result = this.getEditorByPath(filePath);
        if (result) {
            const { editor, group } = result;
            const editorIndex = group.editors.indexOf(editor);
            this.setActiveEditor(group.index, editorIndex);
            return true;
        }
        return false;
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Global multi-window system instance
window.multiWindowSystem = new MultiWindowSplitSystem();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MultiWindowSplitSystem;
}
