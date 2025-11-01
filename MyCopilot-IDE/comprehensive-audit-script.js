// Comprehensive Audit Script - Audits ALL buttons, dropdowns, hotkeys, and toggles
(function() {
    'use strict';
    
    console.log('🔍 [ComprehensiveAuditScript] Starting comprehensive audit...');
    
    class ComprehensiveAudit {
        constructor() {
            this.auditResults = {
                buttons: { total: 0, working: 0, broken: 0, missing: 0 },
                dropdowns: { total: 0, working: 0, broken: 0, missing: 0 },
                hotkeys: { total: 0, working: 0, broken: 0, missing: 0 },
                toggles: { total: 0, working: 0, broken: 0, missing: 0 },
                panels: { total: 0, working: 0, broken: 0, missing: 0 },
                overall: { score: 0, status: 'unknown' }
            };
            
            this.expectedButtons = [
                // File buttons
                'fileBtn', 'newTabBtn', 'openBtn', 'saveBtn', 'closeBtn', 'newFileBtn', 'openFileBtn', 'saveFileBtn', 'closeFileBtn',
                
                // Edit buttons
                'editBtn', 'undoBtn', 'redoBtn', 'cutBtn', 'copyBtn', 'pasteBtn', 'findBtn', 'replaceBtn', 'selectAllBtn', 'goToLineBtn',
                
                // View buttons
                'viewBtn', 'toggleSidebarBtn', 'togglePanelBtn', 'splitDownBtn', 'splitRightBtn', 'zoomInBtn', 'zoomOutBtn', 'resetZoomBtn', 'toggleFullScreenBtn',
                
                // Run/Debug buttons
                'runBtn', 'debugBtn', 'runWithoutDebugBtn', 'stopBtn', 'restartBtn', 'toggleBreakpointBtn', 'stepOverBtn', 'stepIntoBtn', 'stepOutBtn', 'continueBtn',
                
                // Terminal buttons
                'terminalBtn', 'newTerminalBtn', 'splitTerminalBtn', 'killTerminalBtn',
                
                // Settings buttons
                'settingsBtn', 'openSettingsBtn', 'keyboardShortcutsBtn', 'extensionsBtn', 'commandPaletteBtn', 'developerToolsBtn',
                
                // Help buttons
                'helpBtn', 'welcomeBtn', 'documentationBtn', 'tipsBtn', 'aboutBtn',
                
                // AI buttons
                'aiBtn', 'aiPanelBtn', 'addAgentBtn', 'chatgptBtn', 'kimiBtn', 'ollamaBtn', 'copilotBtn',
                
                // Browser buttons
                'browserBtn', 'openBrowserBtn',
                
                // Login buttons
                'chatgptLoginBtn', 'kimiLoginBtn', 'ollamaLoadModelsBtn',
                
                // Compiler buttons
                'compilerBtn', 'buildBtn', 'gitBtn', 'marketplaceBtn'
            ];
            
            this.expectedDropdowns = [
                'file-menu', 'edit-menu', 'view-menu', 'run-menu', 'debug-menu', 'terminal-menu', 'settings-menu', 'help-menu'
            ];
            
            this.expectedHotkeys = [
                'Ctrl+N', 'Ctrl+O', 'Ctrl+S', 'Ctrl+W', 'Ctrl+Z', 'Ctrl+Y', 'Ctrl+X', 'Ctrl+C', 'Ctrl+V',
                'Ctrl+A', 'Ctrl+F', 'Ctrl+H', 'Ctrl+G', 'Ctrl+/', 'Ctrl+B', 'Ctrl+J', 'Ctrl+`', 'Ctrl+\\',
                'Ctrl+=', 'Ctrl+-', 'Ctrl+0', 'F5', 'Ctrl+F5', 'Shift+F5', 'F9', 'F10', 'F11', 'Shift+F11',
                'F12', 'Ctrl+,', 'Ctrl+Shift+P', 'F11'
            ];
            
            this.expectedToggles = [
                'toggleSidebar', 'togglePanel', 'toggleTerminal', 'toggleAIPanel', 'toggleOllama', 'toggleCopilot', 'toggleBrowser'
            ];
            
            this.expectedPanels = [
                'filePanel', 'editPanel', 'viewPanel', 'runPanel', 'debugPanel', 'terminalPanel', 'settingsPanel', 'helpPanel',
                'aiPanel', 'aiAssistantPanel', 'ollamaPanel', 'copilotPanel', 'githubCopilotPanel', 'browserPanel'
            ];
        }
        
        async runComprehensiveAudit() {
            console.log('🚀 [ComprehensiveAuditScript] Running comprehensive audit...');
            
            try {
                // Audit buttons
                console.log('📋 [ComprehensiveAuditScript] Auditing buttons...');
                this.auditResults.buttons = await this.auditButtons();
                
                // Audit dropdowns
                console.log('📋 [ComprehensiveAuditScript] Auditing dropdowns...');
                this.auditResults.dropdowns = await this.auditDropdowns();
                
                // Audit hotkeys
                console.log('📋 [ComprehensiveAuditScript] Auditing hotkeys...');
                this.auditResults.hotkeys = await this.auditHotkeys();
                
                // Audit toggles
                console.log('📋 [ComprehensiveAuditScript] Auditing toggles...');
                this.auditResults.toggles = await this.auditToggles();
                
                // Audit panels
                console.log('📋 [ComprehensiveAuditScript] Auditing panels...');
                this.auditResults.panels = await this.auditPanels();
                
                // Calculate overall results
                this.auditResults.overall = this.calculateOverallResults();
                
                // Display results
                this.displayAuditResults();
                
                // Auto-fix broken items
                await this.autoFixBrokenItems();
                
                return this.auditResults;
                
            } catch (error) {
                console.error('❌ [ComprehensiveAuditScript] Audit failed:', error);
                return null;
            }
        }
        
        async auditButtons() {
            const results = { total: 0, working: 0, broken: 0, missing: 0, details: [] };
            
            // Check all expected buttons
            for (const buttonId of this.expectedButtons) {
                const button = document.getElementById(buttonId);
                results.total++;
                
                if (!button) {
                    results.missing++;
                    results.details.push({ id: buttonId, status: 'missing', reason: 'Button not found in DOM' });
                    continue;
                }
                
                // Test button click
                try {
                    // Check if button has click handler
                    const hasHandler = this.hasClickHandler(button);
                    if (hasHandler) {
                        results.working++;
                        results.details.push({ id: buttonId, status: 'working', reason: 'Click handler found' });
                    } else {
                        results.broken++;
                        results.details.push({ id: buttonId, status: 'broken', reason: 'No click handler found' });
                    }
                } catch (error) {
                    results.broken++;
                    results.details.push({ id: buttonId, status: 'broken', reason: `Error: ${error.message}` });
                }
            }
            
            // Check for unexpected buttons
            const allButtons = document.querySelectorAll('button');
            const foundButtonIds = Array.from(allButtons).map(btn => btn.id).filter(id => id);
            const unexpectedButtons = foundButtonIds.filter(id => !this.expectedButtons.includes(id));
            
            if (unexpectedButtons.length > 0) {
                console.log('🔍 [ComprehensiveAuditScript] Found unexpected buttons:', unexpectedButtons);
            }
            
            return results;
        }
        
        async auditDropdowns() {
            const results = { total: 0, working: 0, broken: 0, missing: 0, details: [] };
            
            // Check dropdown functionality by testing menu buttons
            const menuButtons = ['fileBtn', 'editBtn', 'viewBtn', 'runBtn', 'debugBtn', 'terminalBtn', 'settingsBtn', 'helpBtn'];
            
            for (const buttonId of menuButtons) {
                const button = document.getElementById(buttonId);
                results.total++;
                
                if (!button) {
                    results.missing++;
                    results.details.push({ id: buttonId, status: 'missing', reason: 'Menu button not found' });
                    continue;
                }
                
                try {
                    // Test if clicking button creates dropdown
                    const initialDropdowns = document.querySelectorAll('.dropdown-menu').length;
                    
                    // Simulate click
                    button.click();
                    
                    // Wait for dropdown to appear
                    await new Promise(resolve => setTimeout(resolve, 100));
                    
                    const finalDropdowns = document.querySelectorAll('.dropdown-menu').length;
                    
                    if (finalDropdowns > initialDropdowns) {
                        results.working++;
                        results.details.push({ id: buttonId, status: 'working', reason: 'Dropdown appears on click' });
                        
                        // Clean up dropdown
                        const dropdowns = document.querySelectorAll('.dropdown-menu');
                        dropdowns.forEach(dropdown => dropdown.remove());
                    } else {
                        results.broken++;
                        results.details.push({ id: buttonId, status: 'broken', reason: 'No dropdown appears on click' });
                    }
                } catch (error) {
                    results.broken++;
                    results.details.push({ id: buttonId, status: 'broken', reason: `Error: ${error.message}` });
                }
            }
            
            return results;
        }
        
        async auditHotkeys() {
            const results = { total: 0, working: 0, broken: 0, missing: 0, details: [] };
            
            // Check if hotkey system is available
            if (!window.directActionButtons || !window.directActionButtons.hotkeyMappings) {
                results.total = this.expectedHotkeys.length;
                results.broken = this.expectedHotkeys.length;
                results.details.push({ hotkey: 'all', status: 'broken', reason: 'Hotkey system not available' });
                return results;
            }
            
            const hotkeyMappings = window.directActionButtons.hotkeyMappings;
            
            for (const hotkey of this.expectedHotkeys) {
                results.total++;
                
                if (hotkeyMappings[hotkey]) {
                    results.working++;
                    results.details.push({ hotkey: hotkey, status: 'working', reason: 'Hotkey mapping found' });
                } else {
                    results.broken++;
                    results.details.push({ hotkey: hotkey, status: 'broken', reason: 'No hotkey mapping found' });
                }
            }
            
            return results;
        }
        
        async auditToggles() {
            const results = { total: 0, working: 0, broken: 0, missing: 0, details: [] };
            
            for (const toggleName of this.expectedToggles) {
                results.total++;
                
                try {
                    // Check if toggle function exists
                    const toggleFunction = this.getToggleFunction(toggleName);
                    if (toggleFunction) {
                        results.working++;
                        results.details.push({ toggle: toggleName, status: 'working', reason: 'Toggle function found' });
                    } else {
                        results.broken++;
                        results.details.push({ toggle: toggleName, status: 'broken', reason: 'Toggle function not found' });
                    }
                } catch (error) {
                    results.broken++;
                    results.details.push({ toggle: toggleName, status: 'broken', reason: `Error: ${error.message}` });
                }
            }
            
            return results;
        }
        
        async auditPanels() {
            const results = { total: 0, working: 0, broken: 0, missing: 0, details: [] };
            
            for (const panelId of this.expectedPanels) {
                const panel = document.getElementById(panelId);
                results.total++;
                
                if (!panel) {
                    // Check for panels with similar names or classes
                    const similarPanel = document.querySelector(`.${panelId}, [class*="${panelId}"]`);
                    if (similarPanel) {
                        results.working++;
                        results.details.push({ panel: panelId, status: 'working', reason: 'Similar panel found' });
                    } else {
                        results.missing++;
                        results.details.push({ panel: panelId, status: 'missing', reason: 'Panel not found in DOM' });
                    }
                } else {
                    results.working++;
                    results.details.push({ panel: panelId, status: 'working', reason: 'Panel found in DOM' });
                }
            }
            
            return results;
        }
        
        hasClickHandler(element) {
            // Check if element has click event listeners
            const events = getEventListeners ? getEventListeners(element) : null;
            if (events && events.click && events.click.length > 0) {
                return true;
            }
            
            // Check for onclick attribute
            if (element.onclick) {
                return true;
            }
            
            // Check if element is bound by our systems
            if (element.hasAttribute('data-comprehensive-bound') || 
                element.hasAttribute('data-direct-bound') ||
                element.hasAttribute('data-handler-key')) {
                return true;
            }
            
            // Check if element has a parent with event delegation
            const parent = element.parentElement;
            if (parent && parent.hasAttribute('data-event-delegation')) {
                return true;
            }
            
            return false;
        }
        
        getToggleFunction(toggleName) {
            // Check various sources for toggle functions
            const sources = [
                window.directActionButtons,
                window.panelServiceIntegration,
                window.comprehensiveButtonHandlers,
                window.aiServiceIntegration,
                window
            ];
            
            for (const source of sources) {
                if (source && typeof source[toggleName] === 'function') {
                    return source[toggleName];
                }
            }
            
            return null;
        }
        
        calculateOverallResults() {
            const categories = ['buttons', 'dropdowns', 'hotkeys', 'toggles', 'panels'];
            let totalItems = 0;
            let workingItems = 0;
            
            categories.forEach(category => {
                const results = this.auditResults[category];
                totalItems += results.total;
                workingItems += results.working;
            });
            
            const score = totalItems > 0 ? Math.round((workingItems / totalItems) * 100) : 0;
            
            let status;
            if (score >= 90) status = 'excellent';
            else if (score >= 75) status = 'good';
            else if (score >= 50) status = 'fair';
            else status = 'needs_improvement';
            
            return { score, status, totalItems, workingItems };
        }
        
        displayAuditResults() {
            console.log('📊 [ComprehensiveAuditScript] ===== AUDIT RESULTS =====');
            
            // Buttons
            const buttons = this.auditResults.buttons;
            console.log(`🔘 Buttons: ${buttons.working}/${buttons.total} working (${Math.round((buttons.working/buttons.total)*100)}%)`);
            if (buttons.broken > 0) {
                console.log(`   ❌ Broken: ${buttons.broken}`);
                buttons.details.filter(d => d.status === 'broken').forEach(detail => {
                    console.log(`      - ${detail.id}: ${detail.reason}`);
                });
            }
            if (buttons.missing > 0) {
                console.log(`   ⚠️ Missing: ${buttons.missing}`);
                buttons.details.filter(d => d.status === 'missing').forEach(detail => {
                    console.log(`      - ${detail.id}: ${detail.reason}`);
                });
            }
            
            // Dropdowns
            const dropdowns = this.auditResults.dropdowns;
            console.log(`📋 Dropdowns: ${dropdowns.working}/${dropdowns.total} working (${Math.round((dropdowns.working/dropdowns.total)*100)}%)`);
            if (dropdowns.broken > 0) {
                console.log(`   ❌ Broken: ${dropdowns.broken}`);
                dropdowns.details.filter(d => d.status === 'broken').forEach(detail => {
                    console.log(`      - ${detail.id}: ${detail.reason}`);
                });
            }
            
            // Hotkeys
            const hotkeys = this.auditResults.hotkeys;
            console.log(`⌨️ Hotkeys: ${hotkeys.working}/${hotkeys.total} working (${Math.round((hotkeys.working/hotkeys.total)*100)}%)`);
            if (hotkeys.broken > 0) {
                console.log(`   ❌ Broken: ${hotkeys.broken}`);
                hotkeys.details.filter(d => d.status === 'broken').forEach(detail => {
                    console.log(`      - ${detail.hotkey}: ${detail.reason}`);
                });
            }
            
            // Toggles
            const toggles = this.auditResults.toggles;
            console.log(`🔄 Toggles: ${toggles.working}/${toggles.total} working (${Math.round((toggles.working/toggles.total)*100)}%)`);
            if (toggles.broken > 0) {
                console.log(`   ❌ Broken: ${toggles.broken}`);
                toggles.details.filter(d => d.status === 'broken').forEach(detail => {
                    console.log(`      - ${detail.toggle}: ${detail.reason}`);
                });
            }
            
            // Panels
            const panels = this.auditResults.panels;
            console.log(`📱 Panels: ${panels.working}/${panels.total} working (${Math.round((panels.working/panels.total)*100)}%)`);
            if (panels.missing > 0) {
                console.log(`   ⚠️ Missing: ${panels.missing}`);
                panels.details.filter(d => d.status === 'missing').forEach(detail => {
                    console.log(`      - ${detail.panel}: ${detail.reason}`);
                });
            }
            
            // Overall
            const overall = this.auditResults.overall;
            console.log('🎯 [ComprehensiveAuditScript] ===== OVERALL RESULTS =====');
            console.log(`📊 Overall Score: ${overall.score}%`);
            console.log(`📈 Status: ${overall.status.toUpperCase()}`);
            console.log(`🧪 Items Audited: ${overall.totalItems}`);
            console.log(`✅ Working Items: ${overall.workingItems}`);
            console.log(`❌ Broken/Missing Items: ${overall.totalItems - overall.workingItems}`);
            
            if (overall.score >= 90) {
                console.log('🎉 [ComprehensiveAuditScript] EXCELLENT! Almost everything is working perfectly.');
            } else if (overall.score >= 75) {
                console.log('✅ [ComprehensiveAuditScript] GOOD! Most things are working well.');
            } else if (overall.score >= 50) {
                console.log('⚠️ [ComprehensiveAuditScript] FAIR! Some things need attention.');
            } else {
                console.log('❌ [ComprehensiveAuditScript] NEEDS IMPROVEMENT! Many things require fixes.');
            }
        }
        
        async autoFixBrokenItems() {
            console.log('🔧 [ComprehensiveAuditScript] Attempting to auto-fix broken items...');
            
            let fixedCount = 0;
            
            // Fix broken buttons
            const brokenButtons = this.auditResults.buttons.details.filter(d => d.status === 'broken');
            for (const buttonDetail of brokenButtons) {
                if (this.fixBrokenButton(buttonDetail.id)) {
                    fixedCount++;
                }
            }
            
            // Fix broken dropdowns
            const brokenDropdowns = this.auditResults.dropdowns.details.filter(d => d.status === 'broken');
            for (const dropdownDetail of brokenDropdowns) {
                if (this.fixBrokenDropdown(dropdownDetail.id)) {
                    fixedCount++;
                }
            }
            
            // Fix missing panels
            const missingPanels = this.auditResults.panels.details.filter(d => d.status === 'missing');
            for (const panelDetail of missingPanels) {
                if (this.createMissingPanel(panelDetail.panel)) {
                    fixedCount++;
                }
            }
            
            if (fixedCount > 0) {
                console.log(`✅ [ComprehensiveAuditScript] Auto-fixed ${fixedCount} items`);
                
                // Re-run audit to verify fixes
                setTimeout(() => {
                    console.log('🔄 [ComprehensiveAuditScript] Re-running audit after fixes...');
                    this.runComprehensiveAudit();
                }, 1000);
            } else {
                console.log('ℹ️ [ComprehensiveAuditScript] No items could be auto-fixed');
            }
        }
        
        fixBrokenButton(buttonId) {
            const button = document.getElementById(buttonId);
            if (!button) return false;
            
            try {
                // Try to bind to direct action system
                if (window.directActionButtons && window.directActionButtons.actions.has(buttonId)) {
                    const action = window.directActionButtons.actions.get(buttonId);
                    button.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        action();
                    });
                    button.setAttribute('data-direct-bound', 'true');
                    console.log(`✅ [ComprehensiveAuditScript] Fixed button: ${buttonId}`);
                    return true;
                }
                
                // Try to bind to comprehensive button handlers
                if (window.comprehensiveButtonHandlers && window.comprehensiveButtonHandlers.handlers.has(buttonId)) {
                    const handler = window.comprehensiveButtonHandlers.handlers.get(buttonId);
                    button.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handler();
                    });
                    button.setAttribute('data-comprehensive-bound', 'true');
                    console.log(`✅ [ComprehensiveAuditScript] Fixed button: ${buttonId}`);
                    return true;
                }
                
                return false;
            } catch (error) {
                console.error(`❌ [ComprehensiveAuditScript] Failed to fix button ${buttonId}:`, error);
                return false;
            }
        }
        
        fixBrokenDropdown(buttonId) {
            const button = document.getElementById(buttonId);
            if (!button) return false;
            
            try {
                // Try to bind to panel service integration
                if (window.panelServiceIntegration && window.panelServiceIntegration.services.has(buttonId.replace('Btn', ''))) {
                    const service = window.panelServiceIntegration.services.get(buttonId.replace('Btn', ''));
                    button.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        service.showMenu();
                    });
                    console.log(`✅ [ComprehensiveAuditScript] Fixed dropdown: ${buttonId}`);
                    return true;
                }
                
                return false;
            } catch (error) {
                console.error(`❌ [ComprehensiveAuditScript] Failed to fix dropdown ${buttonId}:`, error);
                return false;
            }
        }
        
        createMissingPanel(panelId) {
            try {
                // Create basic panel structure
                const panel = document.createElement('div');
                panel.id = panelId;
                panel.className = 'panel';
                panel.style.cssText = `
                    position: fixed;
                    top: 0;
                    right: 0;
                    width: 300px;
                    height: 100vh;
                    background: white;
                    border-left: 1px solid #ccc;
                    z-index: 1000;
                    display: none;
                `;
                
                panel.innerHTML = `
                    <div class="panel-header">
                        <h3>${panelId.replace('Panel', '')} Panel</h3>
                        <button onclick="this.closest('.panel').style.display='none'">×</button>
                    </div>
                    <div class="panel-content">
                        <p>${panelId.replace('Panel', '')} panel content</p>
                    </div>
                `;
                
                document.body.appendChild(panel);
                console.log(`✅ [ComprehensiveAuditScript] Created missing panel: ${panelId}`);
                return true;
            } catch (error) {
                console.error(`❌ [ComprehensiveAuditScript] Failed to create panel ${panelId}:`, error);
                return false;
            }
        }
        
        // Public API
        getAuditResults() {
            return this.auditResults;
        }
        
        getBrokenItems() {
            const broken = {
                buttons: this.auditResults.buttons.details.filter(d => d.status === 'broken'),
                dropdowns: this.auditResults.dropdowns.details.filter(d => d.status === 'broken'),
                hotkeys: this.auditResults.hotkeys.details.filter(d => d.status === 'broken'),
                toggles: this.auditResults.toggles.details.filter(d => d.status === 'broken'),
                panels: this.auditResults.panels.details.filter(d => d.status === 'missing')
            };
            return broken;
        }
        
        getWorkingItems() {
            const working = {
                buttons: this.auditResults.buttons.details.filter(d => d.status === 'working'),
                dropdowns: this.auditResults.dropdowns.details.filter(d => d.status === 'working'),
                hotkeys: this.auditResults.hotkeys.details.filter(d => d.status === 'working'),
                toggles: this.auditResults.toggles.details.filter(d => d.status === 'working'),
                panels: this.auditResults.panels.details.filter(d => d.status === 'working')
            };
            return working;
        }
    }
    
    // Export audit functions to global scope
    window.runComprehensiveAudit = async () => {
        const audit = new ComprehensiveAudit();
        return await audit.runComprehensiveAudit();
    };
    
    window.getAuditResults = () => {
        return window.auditResults || null;
    };
    
    window.getBrokenItems = () => {
        if (window.auditResults) {
            const audit = new ComprehensiveAudit();
            return audit.getBrokenItems();
        }
        return null;
    };
    
    window.getWorkingItems = () => {
        if (window.auditResults) {
            const audit = new ComprehensiveAudit();
            return audit.getWorkingItems();
        }
        return null;
    };
    
    console.log('🎯 [ComprehensiveAuditScript] Audit functions available:');
    console.log('  - runComprehensiveAudit() - Run full audit');
    console.log('  - getAuditResults() - Get audit results');
    console.log('  - getBrokenItems() - Get list of broken items');
    console.log('  - getWorkingItems() - Get list of working items');
    
    // Auto-run audit if requested
    if (window.location.search.includes('autoaudit=true')) {
        setTimeout(() => {
            window.runComprehensiveAudit();
        }, 2000);
    }
    
})();
