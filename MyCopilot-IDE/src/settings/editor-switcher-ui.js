/**
 * Editor Switcher UI - Safe editor switching without conflicts
 */

class EditorSwitcherUI {
    constructor() {
        this.container = null;
        this.currentEditorType = 'simple';
        this.initialize();
    }
    
    initialize() {
        console.log('[EDITOR-SWITCHER-UI] Initializing editor switcher UI...');
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.createUI());
        } else {
            this.createUI();
        }
    }
    
    createUI() {
        // Find sidebar to add editor switcher
        const sidebar = document.querySelector('.sidebar');
        if (!sidebar) {
            console.warn('[EDITOR-SWITCHER-UI] Sidebar not found, retrying...');
            setTimeout(() => this.createUI(), 1000);
            return;
        }
        
        // Create editor switcher section
        const switcherSection = document.createElement('div');
        switcherSection.className = 'sidebar-section';
        switcherSection.innerHTML = `
            <div class="sidebar-title">Editor Switcher</div>
            <div class="editor-switcher-panel">
                <div class="current-editor-info">
                    <div class="editor-status">
                        <span class="status-label">Current Editor:</span>
                        <span id="current-editor-name" class="status-value">Simple Text Editor</span>
                    </div>
                    <div class="editor-status">
                        <span class="status-label">Status:</span>
                        <span id="editor-status" class="status-value status-ok">Ready</span>
                    </div>
                </div>
                
                <div class="editor-options">
                    <div class="option-group">
                        <label class="editor-option">
                            <input type="radio" name="editor-type" value="simple" checked>
                            <span class="option-label">
                                <strong>Simple Text Editor</strong>
                                <small>Always available, no external dependencies</small>
                            </span>
                        </label>
                        
                        <label class="editor-option">
                            <input type="radio" name="editor-type" value="quill" disabled>
                            <span class="option-label disabled">
                                <strong>Quill Rich Editor</strong>
                                <small>Rich text editing (Currently disabled - conflicts)</small>
                            </span>
                        </label>
                        
                        <label class="editor-option">
                            <input type="radio" name="editor-type" value="monaco" disabled>
                            <span class="option-label disabled">
                                <strong>Monaco Editor</strong>
                                <small>VS Code-like editor (Currently disabled - CDN issues)</small>
                            </span>
                        </label>
                    </div>
                </div>
                
                <div class="editor-actions">
                    <button id="switch-editor-btn" class="action-btn primary" onclick="editorSwitcherUI.switchEditor()">
                        Switch Editor
                    </button>
                    <button id="refresh-editor-btn" class="action-btn secondary" onclick="editorSwitcherUI.refreshEditor()">
                        Refresh
                    </button>
                    <button id="editor-info-btn" class="action-btn secondary" onclick="editorSwitcherUI.showEditorInfo()">
                        Info
                    </button>
                </div>
                
                <div class="editor-warnings" id="editor-warnings" style="display: none;">
                    <div class="warning-item">
                        <span class="warning-icon">⚠</span>
                        <span class="warning-text">Editor switching may cause temporary content loss. Save your work first.</span>
                    </div>
                </div>
            </div>
        `;
        
        // Add styles
        this.addStyles();
        
        // Insert into sidebar
        sidebar.appendChild(switcherSection);
        this.container = switcherSection;
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Update UI with current state
        this.updateUI();
        
        console.log('[EDITOR-SWITCHER-UI] Editor switcher UI created');
    }
    
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .editor-switcher-panel {
                padding: 15px;
                background: #252526;
                border-radius: 4px;
                margin: 10px;
            }
            
            .current-editor-info {
                margin-bottom: 20px;
                padding: 10px;
                background: #1e1e1e;
                border-radius: 3px;
                border-left: 3px solid #007acc;
            }
            
            .editor-status {
                display: flex;
                justify-content: space-between;
                margin-bottom: 5px;
                font-size: 12px;
            }
            
            .status-label {
                color: #cccccc;
                font-weight: bold;
            }
            
            .status-value {
                color: #d4d4d4;
            }
            
            .status-ok {
                color: #4ec9b0;
            }
            
            .status-error {
                color: #f44747;
            }
            
            .status-warning {
                color: #ffcc02;
            }
            
            .editor-options {
                margin-bottom: 20px;
            }
            
            .option-group {
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            
            .editor-option {
                display: flex;
                align-items: flex-start;
                padding: 10px;
                background: #2d2d30;
                border-radius: 3px;
                cursor: pointer;
                transition: background 0.2s;
            }
            
            .editor-option:hover:not(.disabled) {
                background: #3e3e42;
            }
            
            .editor-option input[type="radio"] {
                margin-right: 10px;
                margin-top: 2px;
            }
            
            .editor-option input[type="radio"]:disabled {
                opacity: 0.5;
            }
            
            .option-label {
                display: flex;
                flex-direction: column;
                gap: 2px;
            }
            
            .option-label.disabled {
                opacity: 0.6;
            }
            
            .option-label strong {
                color: #d4d4d4;
                font-size: 13px;
            }
            
            .option-label small {
                color: #999999;
                font-size: 11px;
            }
            
            .editor-actions {
                display: flex;
                flex-direction: column;
                gap: 8px;
                margin-bottom: 15px;
            }
            
            .action-btn {
                padding: 8px 12px;
                border: none;
                border-radius: 3px;
                font-size: 12px;
                font-weight: 500;
                cursor: pointer;
                transition: background 0.2s;
            }
            
            .action-btn.primary {
                background: #007acc;
                color: white;
            }
            
            .action-btn.primary:hover {
                background: #1177bb;
            }
            
            .action-btn.secondary {
                background: #3e3e42;
                color: #d4d4d4;
            }
            
            .action-btn.secondary:hover {
                background: #464647;
            }
            
            .action-btn:disabled {
                opacity: 0.5;
                cursor: not-allowed;
            }
            
            .editor-warnings {
                padding: 10px;
                background: #2d2d30;
                border-radius: 3px;
                border-left: 3px solid #ffcc02;
            }
            
            .warning-item {
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 12px;
                color: #ffcc02;
            }
            
            .warning-icon {
                font-size: 14px;
            }
            
            .warning-text {
                flex: 1;
            }
            
            .editor-info-modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
            }
            
            .editor-info-content {
                background: #252526;
                border-radius: 8px;
                padding: 20px;
                max-width: 500px;
                max-height: 80vh;
                overflow-y: auto;
                border: 1px solid #3e3e42;
            }
            
            .editor-info-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 15px;
                padding-bottom: 10px;
                border-bottom: 1px solid #3e3e42;
            }
            
            .editor-info-title {
                font-size: 16px;
                font-weight: bold;
                color: #d4d4d4;
            }
            
            .close-btn {
                background: none;
                border: none;
                color: #cccccc;
                font-size: 18px;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .close-btn:hover {
                color: #ffffff;
            }
            
            .info-section {
                margin-bottom: 15px;
            }
            
            .info-section h4 {
                color: #007acc;
                font-size: 14px;
                margin-bottom: 8px;
            }
            
            .info-section p {
                color: #cccccc;
                font-size: 12px;
                line-height: 1.4;
                margin-bottom: 5px;
            }
            
            .info-list {
                list-style: none;
                padding: 0;
                margin: 0;
            }
            
            .info-list li {
                color: #cccccc;
                font-size: 12px;
                padding: 2px 0;
                padding-left: 15px;
                position: relative;
            }
            
            .info-list li:before {
                content: "•";
                color: #007acc;
                position: absolute;
                left: 0;
            }
        `;
        
        document.head.appendChild(style);
    }
    
    setupEventListeners() {
        // Listen for editor changes
        window.addEventListener('editor-switched', (event) => {
            this.currentEditorType = event.detail.editorType;
            this.updateUI();
        });
        
        // Listen for editor content changes
        window.addEventListener('editor-content-changed', () => {
            this.updateEditorStatus('Ready');
        });
        
        // Listen for editor errors
        window.addEventListener('editor-error', (event) => {
            this.updateEditorStatus('Error: ' + event.detail.message, 'error');
        });
    }
    
    updateUI() {
        if (!this.container) return;
        
        // Update current editor name
        const currentEditorName = this.container.querySelector('#current-editor-name');
        if (currentEditorName) {
            const editorNames = {
                simple: 'Simple Text Editor',
                quill: 'Quill Rich Editor',
                monaco: 'Monaco Editor'
            };
            currentEditorName.textContent = editorNames[this.currentEditorType] || 'Unknown Editor';
        }
        
        // Update radio buttons
        const radioButtons = this.container.querySelectorAll('input[name="editor-type"]');
        radioButtons.forEach(radio => {
            radio.checked = radio.value === this.currentEditorType;
        });
        
        // Update editor availability
        this.updateEditorAvailability();
    }
    
    updateEditorAvailability() {
        if (!window.editorConflictFixer) return;
        
        const editorInfo = window.editorConflictFixer.getEditorInfo();
        
        // Update radio button states
        const radioButtons = this.container.querySelectorAll('input[name="editor-type"]');
        radioButtons.forEach(radio => {
            const isAvailable = window.editorConflictFixer.isEditorAvailable(radio.value);
            radio.disabled = !isAvailable;
            
            const label = radio.closest('.editor-option');
            if (label) {
                if (isAvailable) {
                    label.classList.remove('disabled');
                } else {
                    label.classList.add('disabled');
                }
            }
        });
    }
    
    updateEditorStatus(status, type = 'ok') {
        const statusElement = this.container?.querySelector('#editor-status');
        if (statusElement) {
            statusElement.textContent = status;
            statusElement.className = `status-value status-${type}`;
        }
    }
    
    async switchEditor() {
        const selectedRadio = this.container?.querySelector('input[name="editor-type"]:checked');
        if (!selectedRadio) {
            console.warn('[EDITOR-SWITCHER-UI] No editor selected');
            return;
        }
        
        const selectedEditor = selectedRadio.value;
        
        if (selectedEditor === this.currentEditorType) {
            console.log('[EDITOR-SWITCHER-UI] Already using selected editor');
            return;
        }
        
        // Check if editor is available
        if (!window.editorConflictFixer.isEditorAvailable(selectedEditor)) {
            this.updateEditorStatus('Editor not available', 'error');
            return;
        }
        
        // Show warning
        this.showWarning();
        
        try {
            this.updateEditorStatus('Switching...', 'warning');
            
            // Switch editor
            await window.editorConflictFixer.switchEditor(selectedEditor);
            
            this.updateEditorStatus('Ready', 'ok');
            this.hideWarning();
            
            console.log(`[EDITOR-SWITCHER-UI] Successfully switched to ${selectedEditor} editor`);
            
        } catch (error) {
            console.error('[EDITOR-SWITCHER-UI] Failed to switch editor:', error);
            this.updateEditorStatus('Switch failed', 'error');
        }
    }
    
    async refreshEditor() {
        try {
            this.updateEditorStatus('Refreshing...', 'warning');
            
            // Reinitialize current editor
            await window.editorConflictFixer.switchEditor(this.currentEditorType);
            
            this.updateEditorStatus('Ready', 'ok');
            
            console.log('[EDITOR-SWITCHER-UI] Editor refreshed');
            
        } catch (error) {
            console.error('[EDITOR-SWITCHER-UI] Failed to refresh editor:', error);
            this.updateEditorStatus('Refresh failed', 'error');
        }
    }
    
    showEditorInfo() {
        if (!window.editorConflictFixer) {
            console.warn('[EDITOR-SWITCHER-UI] Editor conflict fixer not available');
            return;
        }
        
        const editorInfo = window.editorConflictFixer.getEditorInfo();
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'editor-info-modal';
        modal.innerHTML = `
            <div class="editor-info-content">
                <div class="editor-info-header">
                    <div class="editor-info-title">Editor Information</div>
                    <button class="close-btn" onclick="this.closest('.editor-info-modal').remove()">×</button>
                </div>
                
                <div class="info-section">
                    <h4>Current Editor</h4>
                    <p><strong>Type:</strong> ${editorInfo.activeEditor || 'None'}</p>
                    <p><strong>Status:</strong> ${editorInfo.isInitialized ? 'Initialized' : 'Not Initialized'}</p>
                </div>
                
                <div class="info-section">
                    <h4>Available Editors</h4>
                    <ul class="info-list">
                        ${editorInfo.availableEditors.map(editor => 
                            `<li>${editor.name} (${editor.type})</li>`
                        ).join('')}
                    </ul>
                </div>
                
                <div class="info-section">
                    <h4>Editor Features</h4>
                    <ul class="info-list">
                        <li>Automatic conflict prevention</li>
                        <li>Safe editor switching</li>
                        <li>Fallback system</li>
                        <li>DOM cleanup monitoring</li>
                        <li>Error handling and recovery</li>
                    </ul>
                </div>
                
                <div class="info-section">
                    <h4>Recommendations</h4>
                    <p>• Simple Text Editor is always available and conflict-free</p>
                    <p>• Save your work before switching editors</p>
                    <p>• Use the refresh button if editor becomes unresponsive</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Close modal when clicking outside
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.remove();
            }
        });
    }
    
    showWarning() {
        const warnings = this.container?.querySelector('#editor-warnings');
        if (warnings) {
            warnings.style.display = 'block';
        }
    }
    
    hideWarning() {
        const warnings = this.container?.querySelector('#editor-warnings');
        if (warnings) {
            warnings.style.display = 'none';
        }
    }
}

// Initialize and export
if (typeof window !== 'undefined') {
    window.EditorSwitcherUI = EditorSwitcherUI;
    
    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.editorSwitcherUI = new EditorSwitcherUI();
        });
    } else {
        window.editorSwitcherUI = new EditorSwitcherUI();
    }
}
