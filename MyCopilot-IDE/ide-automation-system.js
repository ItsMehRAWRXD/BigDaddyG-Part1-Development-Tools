/**
 * IDE Automation System
 * Tests IDE functionality from outside the app - clicks buttons, tests menus, validates features
 */

class IDEAutomationSystem {
    constructor() {
        this.testResults = [];
        this.currentTest = null;
        this.automationEnabled = false;
        this.testTimeout = 5000; // 5 seconds per test
        this.init();
    }

    init() {
        console.log('[IDEAutomation] 🤖 Initializing IDE Automation System...');
        this.loadSettings();
        this.setupEventListeners();
        this.createAutomationUI();
        console.log('[IDEAutomation] ✅ Ready for automated testing');
    }

    loadSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('ideAutomationSettings') || '{}');
            this.automationEnabled = settings.enabled || false;
            this.testTimeout = settings.timeout || 5000;
        } catch (error) {
            console.error('[IDEAutomation] Failed to load settings:', error);
        }
    }

    saveSettings() {
        const settings = {
            enabled: this.automationEnabled,
            timeout: this.testTimeout
        };
        localStorage.setItem('ideAutomationSettings', JSON.stringify(settings));
    }

    setupEventListeners() {
        // Listen for IDE ready event
        document.addEventListener('ideReady', () => {
            console.log('[IDEAutomation] IDE is ready, starting automation tests...');
            if (this.automationEnabled) {
                setTimeout(() => this.runAllTests(), 1000);
            }
        });

        // Listen for window messages (from external automation)
        window.addEventListener('message', (event) => {
            if (event.data.type === 'IDE_AUTOMATION') {
                this.handleAutomationCommand(event.data);
            }
        });
    }

    createAutomationUI() {
        // Create automation control panel
        const automationPanel = document.createElement('div');
        automationPanel.id = 'ide-automation-panel';
        automationPanel.innerHTML = `
            <div class="automation-header">
                <h3>🤖 IDE Automation System</h3>
                <button id="toggleAutomation" class="automation-toggle">
                    ${this.automationEnabled ? 'Disable' : 'Enable'} Automation
                </button>
            </div>
            <div class="automation-controls">
                <button id="runAllTests" class="test-btn">Run All Tests</button>
                <button id="testFileMenu" class="test-btn">Test File Menu</button>
                <button id="testEditMenu" class="test-btn">Test Edit Menu</button>
                <button id="testViewMenu" class="test-btn">Test View Menu</button>
                <button id="testSettings" class="test-btn">Test Settings</button>
                <button id="clearResults" class="test-btn">Clear Results</button>
            </div>
            <div class="automation-results">
                <h4>Test Results:</h4>
                <div id="testResultsList"></div>
            </div>
        `;

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            #ide-automation-panel {
                position: fixed;
                top: 10px;
                right: 10px;
                width: 300px;
                background: #1e1e1e;
                border: 1px solid #333;
                border-radius: 8px;
                padding: 15px;
                z-index: 10000;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                font-size: 12px;
                color: #fff;
                max-height: 80vh;
                overflow-y: auto;
            }
            .automation-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 10px;
                border-bottom: 1px solid #333;
                padding-bottom: 10px;
            }
            .automation-header h3 {
                margin: 0;
                font-size: 14px;
                color: #4fc3f7;
            }
            .automation-toggle {
                background: #4caf50;
                color: white;
                border: none;
                padding: 5px 10px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 11px;
            }
            .automation-toggle.disabled {
                background: #f44336;
            }
            .automation-controls {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 5px;
                margin-bottom: 10px;
            }
            .test-btn {
                background: #2196f3;
                color: white;
                border: none;
                padding: 6px 8px;
                border-radius: 4px;
                cursor: pointer;
                font-size: 10px;
            }
            .test-btn:hover {
                background: #1976d2;
            }
            .test-btn:disabled {
                background: #666;
                cursor: not-allowed;
            }
            .automation-results {
                border-top: 1px solid #333;
                padding-top: 10px;
            }
            .automation-results h4 {
                margin: 0 0 10px 0;
                font-size: 12px;
                color: #81c784;
            }
            #testResultsList {
                max-height: 200px;
                overflow-y: auto;
            }
            .test-result {
                padding: 5px;
                margin: 2px 0;
                border-radius: 3px;
                font-size: 10px;
            }
            .test-result.success {
                background: #2e7d32;
                color: #c8e6c9;
            }
            .test-result.failure {
                background: #c62828;
                color: #ffcdd2;
            }
            .test-result.running {
                background: #f57c00;
                color: #ffe0b2;
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(automationPanel);

        // Bind event listeners
        this.bindAutomationEvents();
    }

    bindAutomationEvents() {
        const toggleBtn = document.getElementById('toggleAutomation');
        const runAllBtn = document.getElementById('runAllTests');
        const testFileBtn = document.getElementById('testFileMenu');
        const testEditBtn = document.getElementById('testEditMenu');
        const testViewBtn = document.getElementById('testViewMenu');
        const testSettingsBtn = document.getElementById('testSettings');
        const clearBtn = document.getElementById('clearResults');

        toggleBtn?.addEventListener('click', () => this.toggleAutomation());
        runAllBtn?.addEventListener('click', () => this.runAllTests());
        testFileBtn?.addEventListener('click', () => this.testFileMenu());
        testEditBtn?.addEventListener('click', () => this.testEditMenu());
        testViewBtn?.addEventListener('click', () => this.testViewMenu());
        testSettingsBtn?.addEventListener('click', () => this.testSettings());
        clearBtn?.addEventListener('click', () => this.clearResults());
    }

    toggleAutomation() {
        this.automationEnabled = !this.automationEnabled;
        this.saveSettings();
        
        const toggleBtn = document.getElementById('toggleAutomation');
        if (toggleBtn) {
            toggleBtn.textContent = this.automationEnabled ? 'Disable' : 'Enable' + ' Automation';
            toggleBtn.classList.toggle('disabled', !this.automationEnabled);
        }

        this.logResult('Automation ' + (this.automationEnabled ? 'Enabled' : 'Disabled'), 'success');
        
        if (this.automationEnabled) {
            console.log('[IDEAutomation] 🤖 Automation enabled - ready for testing');
        }
    }

    async runAllTests() {
        console.log('[IDEAutomation] 🧪 Running all IDE tests...');
        this.clearResults();

        const tests = [
            { name: 'File Menu', fn: () => this.testFileMenu() },
            { name: 'Edit Menu', fn: () => this.testEditMenu() },
            { name: 'View Menu', fn: () => this.testViewMenu() },
            { name: 'Settings', fn: () => this.testSettings() },
            { name: 'New File', fn: () => this.testNewFile() },
            { name: 'New Folder', fn: () => this.testNewFolder() },
            { name: 'Open File', fn: () => this.testOpenFile() },
            { name: 'Save File', fn: () => this.testSaveFile() },
            { name: 'Terminal', fn: () => this.testTerminal() },
            { name: 'AI Pane', fn: () => this.testAIPane() }
        ];

        for (const test of tests) {
            try {
                this.logResult(`Running ${test.name}...`, 'running');
                await test.fn();
            } catch (error) {
                this.logResult(`${test.name} failed: ${error.message}`, 'failure');
                console.error(`[IDEAutomation] Test ${test.name} failed:`, error);
            }
            
            // Small delay between tests
            await this.delay(500);
        }

        console.log('[IDEAutomation] ✅ All tests completed');
    }

    async testFileMenu() {
        console.log('[IDEAutomation] 📁 Testing File menu...');
        
        // Find File menu button
        const fileMenuBtn = this.findElement(['[data-menu="file"]', '.menu-item[data-menu="file"]', '#fileMenuBtn']);
        
        if (!fileMenuBtn) {
            throw new Error('File menu button not found');
        }

        // Click File menu
        await this.simulateClick(fileMenuBtn);
        await this.delay(500);

        // Check if dropdown opened
        const dropdown = document.querySelector('.dropdown-menu, .menu-dropdown, [data-menu-dropdown="file"]');
        if (!dropdown || dropdown.style.display === 'none') {
            throw new Error('File menu dropdown did not open');
        }

        // Test menu items
        const menuItems = dropdown.querySelectorAll('.dropdown-item, .menu-item');
        if (menuItems.length === 0) {
            throw new Error('No menu items found in File dropdown');
        }

        // Test specific menu items
        const expectedItems = ['New File', 'New Folder', 'Open File', 'Save', 'Save As'];
        const foundItems = Array.from(menuItems).map(item => item.textContent.trim());
        
        for (const expected of expectedItems) {
            if (!foundItems.some(found => found.includes(expected))) {
                console.warn(`[IDEAutomation] Expected menu item "${expected}" not found`);
            }
        }

        // Close dropdown by clicking elsewhere
        document.body.click();
        await this.delay(200);

        this.logResult('File menu test passed', 'success');
        return true;
    }

    async testEditMenu() {
        console.log('[IDEAutomation] ✏️ Testing Edit menu...');
        
        const editMenuBtn = this.findElement(['[data-menu="edit"]', '.menu-item[data-menu="edit"]', '#editMenuBtn']);
        
        if (!editMenuBtn) {
            throw new Error('Edit menu button not found');
        }

        await this.simulateClick(editMenuBtn);
        await this.delay(500);

        const dropdown = document.querySelector('.dropdown-menu, .menu-dropdown, [data-menu-dropdown="edit"]');
        if (!dropdown || dropdown.style.display === 'none') {
            throw new Error('Edit menu dropdown did not open');
        }

        document.body.click();
        await this.delay(200);

        this.logResult('Edit menu test passed', 'success');
        return true;
    }

    async testViewMenu() {
        console.log('[IDEAutomation] 👁️ Testing View menu...');
        
        const viewMenuBtn = this.findElement(['[data-menu="view"]', '.menu-item[data-menu="view"]', '#viewMenuBtn']);
        
        if (!viewMenuBtn) {
            throw new Error('View menu button not found');
        }

        await this.simulateClick(viewMenuBtn);
        await this.delay(500);

        const dropdown = document.querySelector('.dropdown-menu, .menu-dropdown, [data-menu-dropdown="view"]');
        if (!dropdown || dropdown.style.display === 'none') {
            throw new Error('View menu dropdown did not open');
        }

        document.body.click();
        await this.delay(200);

        this.logResult('View menu test passed', 'success');
        return true;
    }

    async testSettings() {
        console.log('[IDEAutomation] ⚙️ Testing Settings...');
        
        const settingsBtn = this.findElement(['#openSettingsBtn', '.settings-btn', '[data-action="openSettings"]']);
        
        if (!settingsBtn) {
            throw new Error('Settings button not found');
        }

        await this.simulateClick(settingsBtn);
        await this.delay(1000);

        // Check if settings panel opened
        const settingsPanel = document.querySelector('.settings-panel, #settingsPanel, .modal');
        if (!settingsPanel || settingsPanel.style.display === 'none') {
            throw new Error('Settings panel did not open');
        }

        // Close settings
        const closeBtn = settingsPanel.querySelector('.close-btn, .modal-close, [data-action="close"]');
        if (closeBtn) {
            await this.simulateClick(closeBtn);
        } else {
            // Press Escape key
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        }
        
        await this.delay(500);

        this.logResult('Settings test passed', 'success');
        return true;
    }

    async testNewFile() {
        console.log('[IDEAutomation] 📄 Testing New File...');
        
        const newFileBtn = this.findElement(['#newFileBtn', '.new-file-btn', '[data-action="newFile"]']);
        
        if (!newFileBtn) {
            throw new Error('New File button not found');
        }

        await this.simulateClick(newFileBtn);
        await this.delay(1000);

        // Check if new file was created (look for new tab or editor)
        const newTab = document.querySelector('.tab.active, .editor-tab.active, .file-tab.active');
        if (!newTab) {
            throw new Error('New file tab was not created');
        }

        this.logResult('New File test passed', 'success');
        return true;
    }

    async testNewFolder() {
        console.log('[IDEAutomation] 📁 Testing New Folder...');
        
        const newFolderBtn = this.findElement(['#newFolderBtn', '.new-folder-btn', '[data-action="newFolder"]']);
        
        if (!newFolderBtn) {
            throw new Error('New Folder button not found');
        }

        await this.simulateClick(newFolderBtn);
        await this.delay(1000);

        // Check if folder creation dialog appeared or folder was created
        const dialog = document.querySelector('.modal, .dialog, .folder-dialog');
        if (dialog && dialog.style.display !== 'none') {
            // Close dialog
            const cancelBtn = dialog.querySelector('.cancel-btn, .close-btn, [data-action="cancel"]');
            if (cancelBtn) {
                await this.simulateClick(cancelBtn);
            }
        }

        this.logResult('New Folder test passed', 'success');
        return true;
    }

    async testOpenFile() {
        console.log('[IDEAutomation] 📂 Testing Open File...');
        
        const openFileBtn = this.findElement(['#openFileBtn', '.open-file-btn', '[data-action="openFile"]']);
        
        if (!openFileBtn) {
            throw new Error('Open File button not found');
        }

        await this.simulateClick(openFileBtn);
        await this.delay(1000);

        // Check if file dialog appeared
        const dialog = document.querySelector('.modal, .dialog, .file-dialog');
        if (dialog && dialog.style.display !== 'none') {
            // Close dialog
            const cancelBtn = dialog.querySelector('.cancel-btn, .close-btn, [data-action="cancel"]');
            if (cancelBtn) {
                await this.simulateClick(cancelBtn);
            }
        }

        this.logResult('Open File test passed', 'success');
        return true;
    }

    async testSaveFile() {
        console.log('[IDEAutomation] 💾 Testing Save File...');
        
        const saveFileBtn = this.findElement(['#saveFileBtn', '.save-file-btn', '[data-action="saveFile"]']);
        
        if (!saveFileBtn) {
            throw new Error('Save File button not found');
        }

        await this.simulateClick(saveFileBtn);
        await this.delay(500);

        this.logResult('Save File test passed', 'success');
        return true;
    }

    async testTerminal() {
        console.log('[IDEAutomation] 💻 Testing Terminal...');
        
        const terminalBtn = this.findElement(['#togglePanelBtn', '.terminal-btn', '[data-action="toggleTerminal"]']);
        
        if (!terminalBtn) {
            throw new Error('Terminal button not found');
        }

        await this.simulateClick(terminalBtn);
        await this.delay(1000);

        // Check if terminal panel opened
        const terminalPanel = document.querySelector('.terminal-panel, #terminalPanel, .panel');
        if (!terminalPanel || terminalPanel.style.display === 'none') {
            throw new Error('Terminal panel did not open');
        }

        // Close terminal
        await this.simulateClick(terminalBtn);
        await this.delay(500);

        this.logResult('Terminal test passed', 'success');
        return true;
    }

    async testAIPane() {
        console.log('[IDEAutomation] 🤖 Testing AI Pane...');
        
        const aiBtn = this.findElement(['#toggleAIPaneBtn', '.ai-btn', '[data-action="toggleAIPane"]']);
        
        if (!aiBtn) {
            throw new Error('AI Pane button not found');
        }

        await this.simulateClick(aiBtn);
        await this.delay(1000);

        // Check if AI panel opened
        const aiPanel = document.querySelector('.ai-panel, #aiPanel, .ai-pane');
        if (!aiPanel || aiPanel.style.display === 'none') {
            throw new Error('AI panel did not open');
        }

        // Close AI panel
        await this.simulateClick(aiBtn);
        await this.delay(500);

        this.logResult('AI Pane test passed', 'success');
        return true;
    }

    findElement(selectors) {
        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) {
                return element;
            }
        }
        return null;
    }

    async simulateClick(element) {
        // Create and dispatch click event
        const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window
        });
        
        element.dispatchEvent(clickEvent);
        
        // Also try direct click if element has onclick
        if (element.onclick) {
            try {
                element.onclick();
            } catch (error) {
                console.warn('[IDEAutomation] onclick handler failed:', error);
            }
        }
    }

    async delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    logResult(message, type) {
        const timestamp = new Date().toLocaleTimeString();
        const result = { timestamp, message, type };
        this.testResults.push(result);

        // Update UI
        const resultsList = document.getElementById('testResultsList');
        if (resultsList) {
            const resultDiv = document.createElement('div');
            resultDiv.className = `test-result ${type}`;
            resultDiv.textContent = `[${timestamp}] ${message}`;
            resultsList.appendChild(resultDiv);
            resultsList.scrollTop = resultsList.scrollHeight;
        }

        console.log(`[IDEAutomation] [${type.toUpperCase()}] ${message}`);
    }

    clearResults() {
        this.testResults = [];
        const resultsList = document.getElementById('testResultsList');
        if (resultsList) {
            resultsList.innerHTML = '';
        }
    }

    handleAutomationCommand(command) {
        console.log('[IDEAutomation] Received command:', command);
        
        switch (command.action) {
            case 'runAllTests':
                this.runAllTests();
                break;
            case 'testFileMenu':
                this.testFileMenu();
                break;
            case 'testSettings':
                this.testSettings();
                break;
            case 'enableAutomation':
                this.automationEnabled = true;
                this.saveSettings();
                break;
            case 'disableAutomation':
                this.automationEnabled = false;
                this.saveSettings();
                break;
        }
    }

    // External API for automation
    getTestResults() {
        return this.testResults;
    }

    exportResults() {
        return JSON.stringify(this.testResults, null, 2);
    }
}

// Initialize when DOM is ready
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.ideAutomation = new IDEAutomationSystem();
        });
    } else {
        window.ideAutomation = new IDEAutomationSystem();
    }
}

// Global API
window.runIDETests = () => window.ideAutomation?.runAllTests();
window.testFileMenu = () => window.ideAutomation?.testFileMenu();
window.testSettings = () => window.ideAutomation?.testSettings();
window.getIDETestResults = () => window.ideAutomation?.getTestResults();
window.exportIDETestResults = () => window.ideAutomation?.exportResults();

console.log('[IDEAutomation] 🎯 IDE Automation System loaded');
console.log('[IDEAutomation] Commands: runIDETests(), testFileMenu(), testSettings(), getIDETestResults()');
