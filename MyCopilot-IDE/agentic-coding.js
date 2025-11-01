/**
 * Agentic Coding System
 * Auto-complete, auto-run, and auto-execute features for AI-assisted development
 */

class AgenticCoding {
    constructor() {
        this.enabled = false;
        this.autoComplete = false;
        this.autoRunPS = false;
        this.autoRunCMD = false;
        this.autoExecute = false;
        
        this.init();
    }
    
    init() {
        console.log('[AgenticCoding] Initializing...');
        this.loadSettings();
        this.bindEvents();
        console.log('[AgenticCoding] Ready');
    }
    
    loadSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('agenticCodingSettings') || '{}');
            this.enabled = settings.enabled || false;
            this.autoComplete = settings.autoComplete || false;
            this.autoRunPS = settings.autoRunPS || false;
            this.autoRunCMD = settings.autoRunCMD || false;
            this.autoExecute = settings.autoExecute || false;
            
            // Apply to UI
            const agenticToggle = document.getElementById('agenticModeToggle');
            const autoCompleteToggle = document.getElementById('autoCompleteToggle');
            const autoRunPSToggle = document.getElementById('autoRunPSToggle');
            const autoRunCMDToggle = document.getElementById('autoRunCMDToggle');
            const autoExecuteToggle = document.getElementById('autoExecuteToggle');
            
            if (agenticToggle) agenticToggle.checked = this.enabled;
            if (autoCompleteToggle) autoCompleteToggle.checked = this.autoComplete;
            if (autoRunPSToggle) autoRunPSToggle.checked = this.autoRunPS;
            if (autoRunCMDToggle) autoRunCMDToggle.checked = this.autoRunCMD;
            if (autoExecuteToggle) autoExecuteToggle.checked = this.autoExecute;
            
            // Show/hide options
            const agenticOptions = document.getElementById('agenticOptions');
            if (agenticOptions) {
                agenticOptions.style.display = this.enabled ? 'block' : 'none';
            }
        } catch (error) {
            console.error('[AgenticCoding] Failed to load settings:', error);
        }
    }
    
    saveSettings() {
        const settings = {
            enabled: this.enabled,
            autoComplete: this.autoComplete,
            autoRunPS: this.autoRunPS,
            autoRunCMD: this.autoRunCMD,
            autoExecute: this.autoExecute
        };
        localStorage.setItem('agenticCodingSettings', JSON.stringify(settings));
        console.log('[AgenticCoding] Settings saved:', settings);
    }
    
    bindEvents() {
        // Main toggle
        const agenticToggle = document.getElementById('agenticModeToggle');
        if (agenticToggle) {
            agenticToggle.addEventListener('change', (e) => {
                this.enabled = e.target.checked;
                const agenticOptions = document.getElementById('agenticOptions');
                if (agenticOptions) {
                    agenticOptions.style.display = this.enabled ? 'block' : 'none';
                }
                this.saveSettings();
                this.showNotification(this.enabled ? '🤖 Agentic Coding Enabled' : 'Agentic Coding Disabled');
            });
        }
        
        // Auto-complete toggle
        const autoCompleteToggle = document.getElementById('autoCompleteToggle');
        if (autoCompleteToggle) {
            autoCompleteToggle.addEventListener('change', (e) => {
                this.autoComplete = e.target.checked;
                this.saveSettings();
                this.showNotification(this.autoComplete ? '✨ Auto-Complete ON' : 'Auto-Complete OFF');
            });
        }
        
        // Auto-run PowerShell toggle
        const autoRunPSToggle = document.getElementById('autoRunPSToggle');
        if (autoRunPSToggle) {
            autoRunPSToggle.addEventListener('change', (e) => {
                this.autoRunPS = e.target.checked;
                this.saveSettings();
                this.showNotification(this.autoRunPS ? '⚡ Auto-Run PowerShell ON' : 'Auto-Run PowerShell OFF');
            });
        }
        
        // Auto-run CMD toggle
        const autoRunCMDToggle = document.getElementById('autoRunCMDToggle');
        if (autoRunCMDToggle) {
            autoRunCMDToggle.addEventListener('change', (e) => {
                this.autoRunCMD = e.target.checked;
                this.saveSettings();
                this.showNotification(this.autoRunCMD ? '⚡ Auto-Run CMD ON' : 'Auto-Run CMD OFF');
            });
        }
        
        // Auto-execute toggle
        const autoExecuteToggle = document.getElementById('autoExecuteToggle');
        if (autoExecuteToggle) {
            autoExecuteToggle.addEventListener('change', (e) => {
                this.autoExecute = e.target.checked;
                this.saveSettings();
                this.showNotification(this.autoExecute ? '🚀 Auto-Execute ON' : 'Auto-Execute OFF');
            });
        }
    }
    
    // Process AI response for agentic actions
    processAIResponse(message) {
        if (!this.enabled) return message;
        
        console.log('[AgenticCoding] Processing response for agentic actions...');
        
        // Extract code blocks
        const codeBlocks = this.extractCodeBlocks(message);
        
        if (codeBlocks.length > 0) {
            codeBlocks.forEach((block, index) => {
                // Auto-complete: Insert code into editor
                if (this.autoComplete && block.language) {
                    this.insertCodeIntoEditor(block.code, block.language);
                }
                
                // Auto-run PowerShell
                if (this.autoRunPS && (block.language === 'powershell' || block.language === 'ps1')) {
                    this.runPowerShell(block.code);
                }
                
                // Auto-run CMD
                if (this.autoRunCMD && (block.language === 'cmd' || block.language === 'batch')) {
                    this.runCMD(block.code);
                }
                
                // Auto-execute generic code blocks
                if (this.autoExecute && block.language) {
                    this.executeCode(block.code, block.language);
                }
            });
        }
        
        return message;
    }
    
    extractCodeBlocks(message) {
        const blocks = [];
        const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
        let match;
        
        while ((match = codeBlockRegex.exec(message)) !== null) {
            blocks.push({
                language: match[1] || 'text',
                code: match[2].trim()
            });
        }
        
        return blocks;
    }
    
    insertCodeIntoEditor(code, language) {
        try {
            console.log(`[AgenticCoding] Auto-inserting ${language} code into editor...`);
            
            if (window.ide && window.ide.editorManager) {
                const currentCode = window.ide.editorManager.getValue() || '';
                const newCode = currentCode + (currentCode ? '\n\n' : '') + code;
                window.ide.editorManager.setValue(newCode);
                this.showNotification(`✨ Inserted ${language} code into editor`);
            }
        } catch (error) {
            console.error('[AgenticCoding] Failed to insert code:', error);
        }
    }
    
    async runPowerShell(code) {
        try {
            console.log('[AgenticCoding] Auto-running PowerShell...');
            this.showNotification('⚡ Running PowerShell...');
            
            const result = await window.electronAPI.invoke('run-powershell', { script: code });
            
            if (result.success) {
                this.showNotification('✅ PowerShell executed successfully');
                console.log('[AgenticCoding] PowerShell output:', result.output);
            } else {
                this.showNotification('❌ PowerShell execution failed');
                console.error('[AgenticCoding] PowerShell error:', result.error);
            }
        } catch (error) {
            console.error('[AgenticCoding] Failed to run PowerShell:', error);
            this.showNotification('❌ PowerShell execution error');
        }
    }
    
    async runCMD(code) {
        try {
            console.log('[AgenticCoding] Auto-running CMD...');
            this.showNotification('⚡ Running CMD...');
            
            const result = await window.electronAPI.invoke('run-cmd', { script: code });
            
            if (result.success) {
                this.showNotification('✅ CMD executed successfully');
                console.log('[AgenticCoding] CMD output:', result.output);
            } else {
                this.showNotification('❌ CMD execution failed');
                console.error('[AgenticCoding] CMD error:', result.error);
            }
        } catch (error) {
            console.error('[AgenticCoding] Failed to run CMD:', error);
            this.showNotification('❌ CMD execution error');
        }
    }
    
    async executeCode(code, language) {
        try {
            console.log(`[AgenticCoding] Auto-executing ${language} code...`);
            this.showNotification(`🚀 Executing ${language}...`);
            
            // Map language to execution method
            const execMap = {
                'javascript': () => this.executeJS(code),
                'js': () => this.executeJS(code),
                'python': () => this.executePython(code),
                'py': () => this.executePython(code),
                'node': () => this.executeNode(code),
                'bash': () => this.executeBash(code),
                'sh': () => this.executeBash(code)
            };
            
            const executor = execMap[language.toLowerCase()];
            if (executor) {
                await executor();
            } else {
                console.log(`[AgenticCoding] No executor for ${language}, skipping...`);
            }
        } catch (error) {
            console.error('[AgenticCoding] Failed to execute code:', error);
            this.showNotification(`❌ ${language} execution failed`);
        }
    }
    
    executeJS(code) {
        try {
            const result = eval(code);
            console.log('[AgenticCoding] JS result:', result);
            this.showNotification('✅ JavaScript executed');
        } catch (error) {
            console.error('[AgenticCoding] JS execution error:', error);
            this.showNotification('❌ JavaScript error');
        }
    }
    
    async executePython(code) {
        try {
            const result = await window.electronAPI.invoke('run-python', { script: code });
            if (result.success) {
                this.showNotification('✅ Python executed');
            }
        } catch (error) {
            console.error('[AgenticCoding] Python execution error:', error);
        }
    }
    
    async executeNode(code) {
        try {
            const result = await window.electronAPI.invoke('run-node', { script: code });
            if (result.success) {
                this.showNotification('✅ Node.js executed');
            }
        } catch (error) {
            console.error('[AgenticCoding] Node execution error:', error);
        }
    }
    
    async executeBash(code) {
        try {
            const result = await window.electronAPI.invoke('run-bash', { script: code });
            if (result.success) {
                this.showNotification('✅ Bash executed');
            }
        } catch (error) {
            console.error('[AgenticCoding] Bash execution error:', error);
        }
    }
    
    showNotification(message) {
        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification(message);
        } else {
            console.log('[AgenticCoding]', message);
        }
    }
}

// Initialize when DOM is ready
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.agenticCoding = new AgenticCoding();
        });
    } else {
        window.agenticCoding = new AgenticCoding();
    }
}

