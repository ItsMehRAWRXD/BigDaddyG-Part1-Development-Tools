/**
 * Settings System for MyCopilot-IDE
 * User preferences, workspace settings, and configuration management
 */

class SettingsSystem {
    constructor() {
        this.userSettings = new Map();
        this.workspaceSettings = new Map();
        this.defaultSettings = new Map();
        this.settingListeners = new Map();
        this.settingsUI = null;
        this.currentWorkspace = null;
        
        this.initializeSettings();
    }

    initializeSettings() {
        console.log('[SETTINGS SYSTEM] Initializing...');
        
        // Load default settings
        this.loadDefaultSettings();
        
        // Load user settings
        this.loadUserSettings();
        
        // Load workspace settings
        this.loadWorkspaceSettings();
        
        // Setup settings change handlers
        this.setupSettingsHandlers();
        
        console.log('[SETTINGS SYSTEM] Initialized successfully');
    }

    loadDefaultSettings() {
        // Editor settings
        this.defaultSettings.set('editor.fontSize', 14);
        this.defaultSettings.set('editor.fontFamily', 'Consolas, "Courier New", monospace');
        this.defaultSettings.set('editor.tabSize', 4);
        this.defaultSettings.set('editor.insertSpaces', true);
        this.defaultSettings.set('editor.wordWrap', 'off');
        this.defaultSettings.set('editor.minimap.enabled', true);
        this.defaultSettings.set('editor.lineNumbers', 'on');
        this.defaultSettings.set('editor.rulers', []);
        this.defaultSettings.set('editor.bracketPairColorization.enabled', true);
        this.defaultSettings.set('editor.guides.bracketPairs', true);
        this.defaultSettings.set('editor.cursorBlinking', 'blink');
        this.defaultSettings.set('editor.cursorStyle', 'line');
        this.defaultSettings.set('editor.renderWhitespace', 'selection');
        this.defaultSettings.set('editor.renderControlCharacters', false);
        this.defaultSettings.set('editor.acceptSuggestionOnEnter', 'on');
        this.defaultSettings.set('editor.acceptSuggestionOnCommitCharacter', true);
        this.defaultSettings.set('editor.suggestOnTriggerCharacters', true);
        this.defaultSettings.set('editor.wordBasedSuggestions', 'matchingDocuments');
        this.defaultSettings.set('editor.parameterHints.enabled', true);
        this.defaultSettings.set('editor.autoClosingBrackets', 'languageDefined');
        this.defaultSettings.set('editor.autoClosingQuotes', 'languageDefined');
        this.defaultSettings.set('editor.autoSurround', 'languageDefined');
        this.defaultSettings.set('editor.autoIndent', 'advanced');

        // Theme settings
        this.defaultSettings.set('workbench.colorTheme', 'vs-dark');
        this.defaultSettings.set('workbench.iconTheme', 'vs-seti');
        this.defaultSettings.set('workbench.productIconTheme', 'Default');
        this.defaultSettings.set('window.titleBarStyle', 'custom');
        this.defaultSettings.set('window.menuBarVisibility', 'default');

        // File settings
        this.defaultSettings.set('files.autoSave', 'afterDelay');
        this.defaultSettings.set('files.autoSaveDelay', 1000);
        this.defaultSettings.set('files.trimTrailingWhitespace', false);
        this.defaultSettings.set('files.insertFinalNewline', false);
        this.defaultSettings.set('files.trimFinalNewlines', false);
        this.defaultSettings.set('files.encoding', 'utf8');
        this.defaultSettings.set('files.eol', '\n');
        this.defaultSettings.set('files.exclude', {
            '**/.git': true,
            '**/.svn': true,
            '**/.hg': true,
            '**/CVS': true,
            '**/.DS_Store': true,
            '**/Thumbs.db': true,
            '**/node_modules': true,
            '**/.vscode': true
        });

        // Search settings
        this.defaultSettings.set('search.exclude', {
            '**/node_modules': true,
            '**/bower_components': true,
            '**/*.code-search': true
        });
        this.defaultSettings.set('search.useIgnoreFiles', true);
        this.defaultSettings.set('search.useGlobalIgnoreFiles', true);
        this.defaultSettings.set('search.smartCase', false);
        this.defaultSettings.set('search.followSymlinks', true);

        // Git settings
        this.defaultSettings.set('git.enabled', true);
        this.defaultSettings.set('git.autoRepositoryDetection', true);
        this.defaultSettings.set('git.decorations.enabled', true);
        this.defaultSettings.set('git.decorations.colors', true);
        this.defaultSettings.set('git.confirmSync', true);
        this.defaultSettings.set('git.autofetch', false);

        // Terminal settings
        this.defaultSettings.set('terminal.integrated.fontSize', 14);
        this.defaultSettings.set('terminal.integrated.fontFamily', 'Consolas, "Courier New", monospace');
        this.defaultSettings.set('terminal.integrated.cursorBlinking', true);
        this.defaultSettings.set('terminal.integrated.cursorStyle', 'block');
        this.defaultSettings.set('terminal.integrated.scrollback', 1000);

        // Compiler settings
        this.defaultSettings.set('compiler.autoCompile', false);
        this.defaultSettings.set('compiler.showWarnings', true);
        this.defaultSettings.set('compiler.optimizeCode', false);
        this.defaultSettings.set('compiler.debugInfo', false);
        this.defaultSettings.set('compiler.cacheEnabled', true);

        // Debugger settings
        this.defaultSettings.set('debugger.stopOnEntry', false);
        this.defaultSettings.set('debugger.showBreakpointsInGutter', true);
        this.defaultSettings.set('debugger.focusEditorOnBreak', true);
        this.defaultSettings.set('debugger.openDebug', 'openOnDebugBreak');

        // Extension settings
        this.defaultSettings.set('extensions.autoUpdate', true);
        this.defaultSettings.set('extensions.autoCheckUpdates', true);
        this.defaultSettings.set('extensions.ignoreRecommendations', false);

        // Performance settings
        this.defaultSettings.set('performance.enableLazyLoading', true);
        this.defaultSettings.set('performance.enableVirtualization', true);
        this.defaultSettings.set('performance.maxCacheSize', 100);
        this.defaultSettings.set('performance.enableMemoryOptimization', true);

        console.log(`[SETTINGS SYSTEM] Loaded ${this.defaultSettings.size} default settings`);
    }

    loadUserSettings() {
        try {
            const userSettingsData = localStorage.getItem('mycopilot-user-settings');
            if (userSettingsData) {
                const settings = JSON.parse(userSettingsData);
                for (const [key, value] of Object.entries(settings)) {
                    this.userSettings.set(key, value);
                }
                console.log(`[SETTINGS SYSTEM] Loaded ${this.userSettings.size} user settings`);
            }
        } catch (error) {
            console.warn('[SETTINGS SYSTEM] Failed to load user settings:', error);
        }
    }

    loadWorkspaceSettings() {
        try {
            const workspaceSettingsData = localStorage.getItem('mycopilot-workspace-settings');
            if (workspaceSettingsData) {
                const settings = JSON.parse(workspaceSettingsData);
                for (const [key, value] of Object.entries(settings)) {
                    this.workspaceSettings.set(key, value);
                }
                console.log(`[SETTINGS SYSTEM] Loaded ${this.workspaceSettings.size} workspace settings`);
            }
        } catch (error) {
            console.warn('[SETTINGS SYSTEM] Failed to load workspace settings:', error);
        }
    }

    setupSettingsHandlers() {
        // Setup change detection
        this.setupChangeDetection();
        
        // Setup validation
        this.setupValidation();
        
        // Setup migration
        this.setupMigration();
    }

    setupChangeDetection() {
        // Monitor settings changes for auto-save
        setInterval(() => {
            this.saveUserSettings();
            this.saveWorkspaceSettings();
        }, 5000); // Auto-save every 5 seconds
    }

    setupValidation() {
        // Setup setting validation rules
        this.validationRules = new Map([
            ['editor.fontSize', (value) => typeof value === 'number' && value > 0 && value <= 100],
            ['editor.tabSize', (value) => typeof value === 'number' && value > 0 && value <= 20],
            ['files.autoSaveDelay', (value) => typeof value === 'number' && value >= 0],
            ['terminal.integrated.scrollback', (value) => typeof value === 'number' && value > 0],
            ['performance.maxCacheSize', (value) => typeof value === 'number' && value > 0 && value <= 1000]
        ]);
    }

    setupMigration() {
        // Handle settings migration for version updates
        const currentVersion = '1.0.0';
        const lastVersion = localStorage.getItem('mycopilot-settings-version');
        
        if (lastVersion !== currentVersion) {
            this.migrateSettings(lastVersion, currentVersion);
            localStorage.setItem('mycopilot-settings-version', currentVersion);
        }
    }

    // === Settings Management ===
    getSetting(key, defaultValue = null) {
        // Priority: workspace > user > default
        if (this.workspaceSettings.has(key)) {
            return this.workspaceSettings.get(key);
        }
        
        if (this.userSettings.has(key)) {
            return this.userSettings.get(key);
        }
        
        if (this.defaultSettings.has(key)) {
            return this.defaultSettings.get(key);
        }
        
        return defaultValue;
    }

    setSetting(key, value, scope = 'user') {
        // Validate setting
        if (!this.validateSetting(key, value)) {
            throw new Error(`Invalid value for setting ${key}: ${value}`);
        }

        // Set in appropriate scope
        switch (scope) {
            case 'workspace':
                this.workspaceSettings.set(key, value);
                this.saveWorkspaceSettings();
                break;
            case 'user':
                this.userSettings.set(key, value);
                this.saveUserSettings();
                break;
            case 'default':
                this.defaultSettings.set(key, value);
                break;
        }

        // Notify listeners
        this.notifySettingChange(key, value, scope);

        console.log(`[SETTINGS SYSTEM] Set ${key} = ${value} (${scope})`);
        
        return true;
    }

    updateSetting(key, updates, scope = 'user') {
        const currentValue = this.getSetting(key);
        
        if (typeof currentValue === 'object' && currentValue !== null) {
            const newValue = { ...currentValue, ...updates };
            return this.setSetting(key, newValue, scope);
        } else {
            throw new Error(`Cannot update non-object setting ${key}`);
        }
    }

    resetSetting(key, scope = 'user') {
        switch (scope) {
            case 'workspace':
                this.workspaceSettings.delete(key);
                this.saveWorkspaceSettings();
                break;
            case 'user':
                this.userSettings.delete(key);
                this.saveUserSettings();
                break;
            case 'default':
                this.defaultSettings.delete(key);
                break;
        }

        // Get the effective value after reset
        const effectiveValue = this.getSetting(key);
        
        // Notify listeners
        this.notifySettingChange(key, effectiveValue, scope);

        console.log(`[SETTINGS SYSTEM] Reset ${key} (${scope})`);
        
        return true;
    }

    resetAllSettings(scope = 'user') {
        switch (scope) {
            case 'workspace':
                this.workspaceSettings.clear();
                this.saveWorkspaceSettings();
                break;
            case 'user':
                this.userSettings.clear();
                this.saveUserSettings();
                break;
            case 'default':
                this.defaultSettings.clear();
                this.loadDefaultSettings(); // Reload defaults
                break;
        }

        console.log(`[SETTINGS SYSTEM] Reset all settings (${scope})`);
        
        return true;
    }

    // === Settings Validation ===
    validateSetting(key, value) {
        const validator = this.validationRules.get(key);
        if (validator) {
            return validator(value);
        }
        return true; // No validation rule means valid
    }

    // === Settings Listeners ===
    onSettingChange(key, listener) {
        if (!this.settingListeners.has(key)) {
            this.settingListeners.set(key, new Set());
        }
        this.settingListeners.get(key).add(listener);
    }

    offSettingChange(key, listener) {
        const listeners = this.settingListeners.get(key);
        if (listeners) {
            listeners.delete(listener);
        }
    }

    notifySettingChange(key, value, scope) {
        const listeners = this.settingListeners.get(key);
        if (listeners) {
            for (const listener of listeners) {
                try {
                    listener(value, scope, key);
                } catch (error) {
                    console.error(`[SETTINGS SYSTEM] Error in setting change listener for ${key}:`, error);
                }
            }
        }
    }

    // === Settings Persistence ===
    saveUserSettings() {
        try {
            const settings = Object.fromEntries(this.userSettings);
            localStorage.setItem('mycopilot-user-settings', JSON.stringify(settings));
        } catch (error) {
            console.error('[SETTINGS SYSTEM] Failed to save user settings:', error);
        }
    }

    saveWorkspaceSettings() {
        try {
            const settings = Object.fromEntries(this.workspaceSettings);
            localStorage.setItem('mycopilot-workspace-settings', JSON.stringify(settings));
        } catch (error) {
            console.error('[SETTINGS SYSTEM] Failed to save workspace settings:', error);
        }
    }

    // === Settings Migration ===
    migrateSettings(fromVersion, toVersion) {
        console.log(`[SETTINGS SYSTEM] Migrating settings from ${fromVersion} to ${toVersion}`);
        
        // Handle specific migrations
        if (fromVersion === null || fromVersion === '0.9.0') {
            this.migrateFromV090();
        }
        
        // Add more migrations as needed
    }

    migrateFromV090() {
        // Migrate old setting names to new ones
        const migrations = [
            ['editor.fontSize', 'editor.fontSize'],
            ['editor.tabSize', 'editor.tabSize'],
            ['theme', 'workbench.colorTheme']
        ];

        for (const [oldKey, newKey] of migrations) {
            const oldValue = this.userSettings.get(oldKey);
            if (oldValue !== undefined) {
                this.userSettings.set(newKey, oldValue);
                this.userSettings.delete(oldKey);
            }
        }
    }

    // === Settings Search ===
    searchSettings(query) {
        const results = [];
        const queryLower = query.toLowerCase();

        // Search in all settings
        for (const [key, value] of [...this.defaultSettings, ...this.userSettings, ...this.workspaceSettings]) {
            if (key.toLowerCase().includes(queryLower)) {
                results.push({
                    key: key,
                    value: value,
                    scope: this.getSettingScope(key),
                    description: this.getSettingDescription(key)
                });
            }
        }

        // Sort by relevance
        results.sort((a, b) => {
            const aScore = a.key.toLowerCase().indexOf(queryLower);
            const bScore = b.key.toLowerCase().indexOf(queryLower);
            return aScore - bScore;
        });

        return results;
    }

    getSettingScope(key) {
        if (this.workspaceSettings.has(key)) return 'workspace';
        if (this.userSettings.has(key)) return 'user';
        return 'default';
    }

    getSettingDescription(key) {
        // Return description for setting (could be loaded from a descriptions map)
        const descriptions = {
            'editor.fontSize': 'Controls the font size in pixels.',
            'editor.tabSize': 'The number of spaces a tab is equal to.',
            'files.autoSave': 'Controls auto save of dirty editors.',
            'workbench.colorTheme': 'Specifies the color theme used in the workbench.',
            'git.enabled': 'Controls whether git is enabled.'
        };
        
        return descriptions[key] || 'No description available.';
    }

    // === Settings Categories ===
    getSettingsByCategory() {
        const categories = {
            'Editor': [],
            'Workbench': [],
            'Files': [],
            'Search': [],
            'Git': [],
            'Terminal': [],
            'Compiler': [],
            'Debugger': [],
            'Extensions': [],
            'Performance': []
        };

        for (const [key] of this.defaultSettings) {
            const category = this.getSettingCategory(key);
            if (categories[category]) {
                categories[category].push({
                    key: key,
                    value: this.getSetting(key),
                    scope: this.getSettingScope(key),
                    description: this.getSettingDescription(key)
                });
            }
        }

        return categories;
    }

    getSettingCategory(key) {
        if (key.startsWith('editor.')) return 'Editor';
        if (key.startsWith('workbench.')) return 'Workbench';
        if (key.startsWith('files.')) return 'Files';
        if (key.startsWith('search.')) return 'Search';
        if (key.startsWith('git.')) return 'Git';
        if (key.startsWith('terminal.')) return 'Terminal';
        if (key.startsWith('compiler.')) return 'Compiler';
        if (key.startsWith('debugger.')) return 'Debugger';
        if (key.startsWith('extensions.')) return 'Extensions';
        if (key.startsWith('performance.')) return 'Performance';
        return 'Other';
    }

    // === Settings Export/Import ===
    exportSettings(scope = 'user') {
        const settings = scope === 'user' ? this.userSettings : this.workspaceSettings;
        return {
            version: '1.0.0',
            scope: scope,
            settings: Object.fromEntries(settings),
            timestamp: Date.now()
        };
    }

    importSettings(data) {
        try {
            if (data.version !== '1.0.0') {
                throw new Error('Unsupported settings version');
            }

            const scope = data.scope || 'user';
            const settings = data.settings;

            for (const [key, value] of Object.entries(settings)) {
                this.setSetting(key, value, scope);
            }

            console.log(`[SETTINGS SYSTEM] Imported ${Object.keys(settings).length} settings`);
            return true;

        } catch (error) {
            console.error('[SETTINGS SYSTEM] Failed to import settings:', error);
            return false;
        }
    }

    // === Settings UI Integration ===
    setSettingsUI(ui) {
        this.settingsUI = ui;
    }

    updateSettingsUI() {
        if (this.settingsUI) {
            this.settingsUI.updateSettings();
        }
    }

    // === Workspace Management ===
    setWorkspace(workspacePath) {
        this.currentWorkspace = workspacePath;
        
        // Load workspace-specific settings
        this.loadWorkspaceSettings();
        
        console.log(`[SETTINGS SYSTEM] Switched to workspace: ${workspacePath}`);
    }

    getCurrentWorkspace() {
        return this.currentWorkspace;
    }

    // === Public API ===
    getAllSettings() {
        const allSettings = new Map();
        
        // Add defaults
        for (const [key, value] of this.defaultSettings) {
            allSettings.set(key, value);
        }
        
        // Override with user settings
        for (const [key, value] of this.userSettings) {
            allSettings.set(key, value);
        }
        
        // Override with workspace settings
        for (const [key, value] of this.workspaceSettings) {
            allSettings.set(key, value);
        }
        
        return allSettings;
    }

    getSettingsCount() {
        return {
            default: this.defaultSettings.size,
            user: this.userSettings.size,
            workspace: this.workspaceSettings.size,
            total: this.getAllSettings().size
        };
    }
}

// Create global instance
const settingsSystem = new SettingsSystem();

// Export for use in the main IDE
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SettingsSystem, settingsSystem };
}

// Make available globally for the IDE
if (typeof window !== 'undefined') {
    window.SettingsSystem = SettingsSystem;
    window.settingsSystem = settingsSystem;
}

console.log('[SETTINGS SYSTEM] Loaded successfully');
