// Professional Theme System for MyCopilot-IDE
// VS Code-level theming with multiple professional themes

class ProfessionalThemeSystem {
    constructor() {
        this.currentTheme = 'vs-dark';
        this.availableThemes = new Map();
        this.customThemes = new Map();
        this.themeListeners = new Set();
        this.initializeThemes();
        this.loadUserPreferences();
    }

    initializeThemes() {
        // VS Code Dark Theme
        this.availableThemes.set('vs-dark', {
            name: 'Dark+ (default dark)',
            type: 'dark',
            colors: {
                // Core editor colors
                'editor.background': '#1e1e1e',
                'editor.foreground': '#d4d4d4',
                'editor.selectionBackground': '#264f78',
                'editor.selectionHighlightBackground': '#add6ff26',
                'editor.lineHighlightBackground': '#2d2d30',
                'editorCursor.foreground': '#aeafad',
                'editorLineNumber.foreground': '#858585',
                'editorLineNumber.activeForeground': '#c6c6c6',
                'editorError.foreground': '#f44747',
                'editorWarning.foreground': '#ffcc02',
                'editorInfo.foreground': '#3794ff',
                
                // Sidebar colors
                'sideBar.background': '#252526',
                'sideBar.foreground': '#cccccc',
                'sideBarTitle.foreground': '#cccccc',
                
                // Activity bar colors
                'activityBar.background': '#333333',
                'activityBar.foreground': '#cccccc',
                'activityBar.inactiveForeground': '#666666',
                'activityBarBadge.background': '#007acc',
                'activityBarBadge.foreground': '#ffffff',
                
                // Status bar colors
                'statusBar.background': '#007acc',
                'statusBar.foreground': '#ffffff',
                'statusBar.noFolderBackground': '#68217a',
                'statusBar.debuggingBackground': '#cc6633',
                
                // Title bar colors
                'titleBar.activeBackground': '#3c3c3c',
                'titleBar.activeForeground': '#cccccc',
                'titleBar.inactiveBackground': '#3c3c3c',
                'titleBar.inactiveForeground': '#cccccc99',
                
                // Tab colors
                'tab.activeBackground': '#1e1e1e',
                'tab.activeForeground': '#ffffff',
                'tab.inactiveBackground': '#2d2d30',
                'tab.inactiveForeground': '#cccccc99',
                'tab.border': '#80808059',
                'tab.hoverBackground': '#2a2d2e',
                'tab.hoverForeground': '#cccccc',
                
                // Panel colors
                'panel.background': '#1e1e1e',
                'panel.border': '#80808059',
                'panelTitle.activeForeground': '#e7e7e7',
                'panelTitle.inactiveForeground': '#e7e7e799',
                
                // Terminal colors
                'terminal.background': '#1e1e1e',
                'terminal.foreground': '#cccccc',
                'terminal.ansiBlack': '#000000',
                'terminal.ansiRed': '#cd3131',
                'terminal.ansiGreen': '#0dbc79',
                'terminal.ansiYellow': '#e5e510',
                'terminal.ansiBlue': '#2472c8',
                'terminal.ansiMagenta': '#bc3fbc',
                'terminal.ansiCyan': '#11a8cd',
                'terminal.ansiWhite': '#e5e5e5',
                'terminal.ansiBrightBlack': '#666666',
                'terminal.ansiBrightRed': '#f14c4c',
                'terminal.ansiBrightGreen': '#23d18b',
                'terminal.ansiBrightYellow': '#f5f543',
                'terminal.ansiBrightBlue': '#3b8eea',
                'terminal.ansiBrightMagenta': '#d670d6',
                'terminal.ansiBrightCyan': '#29b8db',
                'terminal.ansiBrightWhite': '#e5e5e5',
                
                // List colors
                'list.activeSelectionBackground': '#094771',
                'list.activeSelectionForeground': '#ffffff',
                'list.focusBackground': '#062f4a',
                'list.focusForeground': '#ffffff',
                'list.hoverBackground': '#2a2d2e',
                'list.hoverForeground': '#ffffff',
                'list.inactiveSelectionBackground': '#3c3c3c',
                'list.inactiveSelectionForeground': '#cccccc',
                
                // Button colors
                'button.background': '#0e639c',
                'button.foreground': '#ffffff',
                'button.hoverBackground': '#1177bb',
                'button.secondaryBackground': '#3c3c3c',
                'button.secondaryForeground': '#cccccc',
                'button.secondaryHoverBackground': '#464647',
                
                // Input colors
                'input.background': '#3c3c3c',
                'input.foreground': '#cccccc',
                'input.border': '#3e3e42',
                
                // Menu colors
                'menu.background': '#3c3c3c',
                'menu.foreground': '#cccccc',
                'menu.selectionBackground': '#094771',
                'menu.selectionForeground': '#ffffff',
                
                // Git colors
                'gitDecoration.modifiedResourceForeground': '#e2c08d',
                'gitDecoration.deletedResourceForeground': '#c74e39',
                'gitDecoration.untrackedResourceForeground': '#73c991',
                'gitDecoration.ignoredResourceForeground': '#8c8c8c',
                'gitDecoration.conflictingResourceForeground': '#e4676b',
                
                // Notification colors
                'notificationCenter.border': '#454545',
                'notificationCenterHeader.foreground': '#cccccc',
                'notificationCenterHeader.background': '#3c3c3c',
                'notificationToast.border': '#454545',
                'notificationLink.foreground': '#3794ff',
                
                // Debug colors
                'debugExceptionWidget.background': '#b89500',
                'debugExceptionWidget.border': '#b89500',
                'debugToolBar.background': '#333333',
                'debugToolBar.border': '#80808059',
                'debugView.exceptionLabelBackground': '#a31515',
                'debugView.exceptionLabelForeground': '#ffffff',
                
                // Diff editor colors
                'diffEditor.insertedTextBackground': '#9bb95533',
                'diffEditor.insertedTextBorder': '#9bb955',
                'diffEditor.removedTextBackground': '#ff000033',
                'diffEditor.removedTextBorder': '#ff0000',
                'diffEditorGutter.insertedLineBackground': '#9bb955',
                'diffEditorGutter.removedLineBackground': '#ff0000',
                
                // Scrollbar colors
                'scrollbar.shadow': '#000000',
                'scrollbarSlider.background': '#79797966',
                'scrollbarSlider.hoverBackground': '#646464b3',
                'scrollbarSlider.activeBackground': '#bfbfbf66',
                
                // Progress bar colors
                'progressBar.background': '#0e70c0',
                
                // Widget colors
                'widget.shadow': '#000000',
                
                // Badge colors
                'badge.foreground': '#ffffff',
                'badge.background': '#4d4d4d'
            },
            tokenColors: [
                { scope: 'comment', settings: { foreground: '#6A9955' } },
                { scope: 'keyword', settings: { foreground: '#569CD6' } },
                { scope: 'keyword.control', settings: { foreground: '#C586C0' } },
                { scope: 'storage', settings: { foreground: '#569CD6' } },
                { scope: 'storage.type', settings: { foreground: '#4EC9B0' } },
                { scope: 'constant', settings: { foreground: '#4FC1FF' } },
                { scope: 'constant.numeric', settings: { foreground: '#B5CEA8' } },
                { scope: 'variable', settings: { foreground: '#9CDCFE' } },
                { scope: 'variable.parameter', settings: { foreground: '#9CDCFE' } },
                { scope: 'string', settings: { foreground: '#CE9178' } },
                { scope: 'string.quoted.double', settings: { foreground: '#CE9178' } },
                { scope: 'string.quoted.single', settings: { foreground: '#CE9178' } },
                { scope: 'entity.name.function', settings: { foreground: '#DCDCAA' } },
                { scope: 'entity.name.class', settings: { foreground: '#4EC9B0' } },
                { scope: 'entity.name.type', settings: { foreground: '#4EC9B0' } },
                { scope: 'support.function', settings: { foreground: '#DCDCAA' } },
                { scope: 'support.type', settings: { foreground: '#4EC9B0' } },
                { scope: 'support.class', settings: { foreground: '#4EC9B0' } }
            ]
        });

        // VS Code Light Theme
        this.availableThemes.set('vs-light', {
            name: 'Light+ (default light)',
            type: 'light',
            colors: {
                // Core editor colors
                'editor.background': '#ffffff',
                'editor.foreground': '#000000',
                'editor.selectionBackground': '#add6ff',
                'editor.selectionHighlightBackground': '#add6ff80',
                'editor.lineHighlightBackground': '#f0f0f0',
                'editorCursor.foreground': '#000000',
                'editorLineNumber.foreground': '#237893',
                'editorLineNumber.activeForeground': '#0b216f',
                'editorError.foreground': '#e51400',
                'editorWarning.foreground': '#bf8803',
                'editorInfo.foreground': '#1f4f7a',
                
                // Sidebar colors
                'sideBar.background': '#f3f3f3',
                'sideBar.foreground': '#333333',
                'sideBarTitle.foreground': '#333333',
                
                // Activity bar colors
                'activityBar.background': '#2c2c2c',
                'activityBar.foreground': '#ffffff',
                'activityBar.inactiveForeground': '#ffffff66',
                'activityBarBadge.background': '#007acc',
                'activityBarBadge.foreground': '#ffffff',
                
                // Status bar colors
                'statusBar.background': '#007acc',
                'statusBar.foreground': '#ffffff',
                'statusBar.noFolderBackground': '#68217a',
                'statusBar.debuggingBackground': '#cc6633',
                
                // Title bar colors
                'titleBar.activeBackground': '#dddddd',
                'titleBar.activeForeground': '#333333',
                'titleBar.inactiveBackground': '#dddddd',
                'titleBar.inactiveForeground': '#33333399',
                
                // Tab colors
                'tab.activeBackground': '#ffffff',
                'tab.activeForeground': '#333333',
                'tab.inactiveBackground': '#f3f3f3',
                'tab.inactiveForeground': '#33333399',
                'tab.border': '#e1e1e1',
                'tab.hoverBackground': '#f9f9f9',
                'tab.hoverForeground': '#333333',
                
                // Panel colors
                'panel.background': '#ffffff',
                'panel.border': '#e1e1e1',
                'panelTitle.activeForeground': '#333333',
                'panelTitle.inactiveForeground': '#33333399',
                
                // Terminal colors
                'terminal.background': '#ffffff',
                'terminal.foreground': '#000000',
                'terminal.ansiBlack': '#000000',
                'terminal.ansiRed': '#cd3131',
                'terminal.ansiGreen': '#0dbc79',
                'terminal.ansiYellow': '#e5e510',
                'terminal.ansiBlue': '#2472c8',
                'terminal.ansiMagenta': '#bc3fbc',
                'terminal.ansiCyan': '#11a8cd',
                'terminal.ansiWhite': '#e5e5e5',
                'terminal.ansiBrightBlack': '#666666',
                'terminal.ansiBrightRed': '#f14c4c',
                'terminal.ansiBrightGreen': '#23d18b',
                'terminal.ansiBrightYellow': '#f5f543',
                'terminal.ansiBrightBlue': '#3b8eea',
                'terminal.ansiBrightMagenta': '#d670d6',
                'terminal.ansiBrightCyan': '#29b8db',
                'terminal.ansiBrightWhite': '#e5e5e5',
                
                // List colors
                'list.activeSelectionBackground': '#007acc',
                'list.activeSelectionForeground': '#ffffff',
                'list.focusBackground': '#d6ebff',
                'list.focusForeground': '#000000',
                'list.hoverBackground': '#f0f0f0',
                'list.hoverForeground': '#000000',
                'list.inactiveSelectionBackground': '#e5e5e5',
                'list.inactiveSelectionForeground': '#000000',
                
                // Button colors
                'button.background': '#0e639c',
                'button.foreground': '#ffffff',
                'button.hoverBackground': '#1177bb',
                'button.secondaryBackground': '#f3f3f3',
                'button.secondaryForeground': '#333333',
                'button.secondaryHoverBackground': '#e5e5e5',
                
                // Input colors
                'input.background': '#ffffff',
                'input.foreground': '#000000',
                'input.border': '#cccccc',
                
                // Menu colors
                'menu.background': '#ffffff',
                'menu.foreground': '#000000',
                'menu.selectionBackground': '#007acc',
                'menu.selectionForeground': '#ffffff',
                
                // Git colors
                'gitDecoration.modifiedResourceForeground': '#e2c08d',
                'gitDecoration.deletedResourceForeground': '#c74e39',
                'gitDecoration.untrackedResourceForeground': '#73c991',
                'gitDecoration.ignoredResourceForeground': '#8c8c8c',
                'gitDecoration.conflictingResourceForeground': '#e4676b',
                
                // Notification colors
                'notificationCenter.border': '#cccccc',
                'notificationCenterHeader.foreground': '#000000',
                'notificationCenterHeader.background': '#ffffff',
                'notificationToast.border': '#cccccc',
                'notificationLink.foreground': '#007acc',
                
                // Debug colors
                'debugExceptionWidget.background': '#b89500',
                'debugExceptionWidget.border': '#b89500',
                'debugToolBar.background': '#f3f3f3',
                'debugToolBar.border': '#cccccc',
                'debugView.exceptionLabelBackground': '#a31515',
                'debugView.exceptionLabelForeground': '#ffffff',
                
                // Diff editor colors
                'diffEditor.insertedTextBackground': '#9bb95533',
                'diffEditor.insertedTextBorder': '#9bb955',
                'diffEditor.removedTextBackground': '#ff000033',
                'diffEditor.removedTextBorder': '#ff0000',
                'diffEditorGutter.insertedLineBackground': '#9bb955',
                'diffEditorGutter.removedLineBackground': '#ff0000',
                
                // Scrollbar colors
                'scrollbar.shadow': '#000000',
                'scrollbarSlider.background': '#79797966',
                'scrollbarSlider.hoverBackground': '#646464b3',
                'scrollbarSlider.activeBackground': '#bfbfbf66',
                
                // Progress bar colors
                'progressBar.background': '#0e70c0',
                
                // Widget colors
                'widget.shadow': '#000000',
                
                // Badge colors
                'badge.foreground': '#ffffff',
                'badge.background': '#4d4d4d'
            },
            tokenColors: [
                { scope: 'comment', settings: { foreground: '#008000' } },
                { scope: 'keyword', settings: { foreground: '#0000ff' } },
                { scope: 'keyword.control', settings: { foreground: '#af00db' } },
                { scope: 'storage', settings: { foreground: '#0000ff' } },
                { scope: 'storage.type', settings: { foreground: '#267f99' } },
                { scope: 'constant', settings: { foreground: '#0070c1' } },
                { scope: 'constant.numeric', settings: { foreground: '#098658' } },
                { scope: 'variable', settings: { foreground: '#001080' } },
                { scope: 'variable.parameter', settings: { foreground: '#001080' } },
                { scope: 'string', settings: { foreground: '#a31515' } },
                { scope: 'string.quoted.double', settings: { foreground: '#a31515' } },
                { scope: 'string.quoted.single', settings: { foreground: '#a31515' } },
                { scope: 'entity.name.function', settings: { foreground: '#795e26' } },
                { scope: 'entity.name.class', settings: { foreground: '#267f99' } },
                { scope: 'entity.name.type', settings: { foreground: '#267f99' } },
                { scope: 'support.function', settings: { foreground: '#795e26' } },
                { scope: 'support.type', settings: { foreground: '#267f99' } },
                { scope: 'support.class', settings: { foreground: '#267f99' } }
            ]
        });

        // High Contrast Dark Theme
        this.availableThemes.set('hc-black', {
            name: 'High Contrast Dark',
            type: 'dark',
            colors: {
                'editor.background': '#000000',
                'editor.foreground': '#ffffff',
                'editor.selectionBackground': '#264f78',
                'editor.lineHighlightBackground': '#1a1a1a',
                'editorCursor.foreground': '#ffffff',
                'editorLineNumber.foreground': '#ffffff',
                'editorLineNumber.activeForeground': '#ffffff',
                'editorError.foreground': '#ff0000',
                'editorWarning.foreground': '#ffff00',
                'editorInfo.foreground': '#00ffff',
                'sideBar.background': '#000000',
                'sideBar.foreground': '#ffffff',
                'activityBar.background': '#000000',
                'activityBar.foreground': '#ffffff',
                'statusBar.background': '#007acc',
                'statusBar.foreground': '#ffffff',
                'titleBar.activeBackground': '#000000',
                'titleBar.activeForeground': '#ffffff',
                'tab.activeBackground': '#000000',
                'tab.activeForeground': '#ffffff',
                'tab.inactiveBackground': '#1a1a1a',
                'tab.inactiveForeground': '#ffffff',
                'panel.background': '#000000',
                'terminal.background': '#000000',
                'terminal.foreground': '#ffffff',
                'list.activeSelectionBackground': '#007acc',
                'list.activeSelectionForeground': '#ffffff',
                'button.background': '#007acc',
                'button.foreground': '#ffffff',
                'input.background': '#000000',
                'input.foreground': '#ffffff',
                'menu.background': '#000000',
                'menu.foreground': '#ffffff'
            },
            tokenColors: [
                { scope: 'comment', settings: { foreground: '#00ff00' } },
                { scope: 'keyword', settings: { foreground: '#00ffff' } },
                { scope: 'string', settings: { foreground: '#ffff00' } },
                { scope: 'constant', settings: { foreground: '#ffffff' } },
                { scope: 'variable', settings: { foreground: '#ffffff' } }
            ]
        });
    }

    loadUserPreferences() {
        try {
            const prefs = localStorage.getItem('mycopilot-theme-preferences');
            if (prefs) {
                const preferences = JSON.parse(prefs);
                this.currentTheme = preferences.currentTheme || 'vs-dark';
                this.applyTheme(this.currentTheme);
            }
        } catch (error) {
            console.warn('Failed to load theme preferences:', error);
        }
    }

    saveUserPreferences() {
        try {
            const preferences = {
                currentTheme: this.currentTheme,
                timestamp: Date.now()
            };
            localStorage.setItem('mycopilot-theme-preferences', JSON.stringify(preferences));
        } catch (error) {
            console.warn('Failed to save theme preferences:', error);
        }
    }

    getAvailableThemes() {
        return Array.from(this.availableThemes.entries()).map(([id, theme]) => ({
            id,
            name: theme.name,
            type: theme.type
        }));
    }

    getCurrentTheme() {
        return {
            id: this.currentTheme,
            ...this.availableThemes.get(this.currentTheme)
        };
    }

    setTheme(themeId) {
        if (this.availableThemes.has(themeId)) {
            this.currentTheme = themeId;
            this.applyTheme(themeId);
            this.saveUserPreferences();
            this.notifyThemeChange();
            return true;
        }
        return false;
    }

    applyTheme(themeId) {
        const theme = this.availableThemes.get(themeId);
        if (!theme) return false;

        const root = document.documentElement;
        
        // Apply color variables
        Object.entries(theme.colors).forEach(([key, value]) => {
            const cssVar = `--${key.replace(/\./g, '-')}`;
            root.style.setProperty(cssVar, value);
        });

        // Apply CSS custom properties for easy access
        root.style.setProperty('--theme-background', theme.colors['editor.background']);
        root.style.setProperty('--theme-foreground', theme.colors['editor.foreground']);
        root.style.setProperty('--theme-selection', theme.colors['editor.selectionBackground']);
        root.style.setProperty('--theme-sidebar-bg', theme.colors['sideBar.background']);
        root.style.setProperty('--theme-status-bg', theme.colors['statusBar.background']);
        root.style.setProperty('--theme-tab-active-bg', theme.colors['tab.activeBackground']);
        root.style.setProperty('--theme-tab-inactive-bg', theme.colors['tab.inactiveBackground']);

        // Update body class for theme type
        document.body.className = document.body.className.replace(/theme-\w+/g, '');
        document.body.classList.add(`theme-${theme.type}`);

        // Apply syntax highlighting rules
        this.applySyntaxHighlighting(theme.tokenColors);

        return true;
    }

    applySyntaxHighlighting(tokenColors) {
        // Create or update syntax highlighting CSS
        let styleElement = document.getElementById('syntax-highlighting-theme');
        if (!styleElement) {
            styleElement = document.createElement('style');
            styleElement.id = 'syntax-highlighting-theme';
            document.head.appendChild(styleElement);
        }

        let css = '';
        tokenColors.forEach(token => {
            if (token.scope && token.settings.foreground) {
                const selector = token.scope.split(',').map(scope => 
                    `.syntax-${scope.trim().replace(/\./g, '-')}`
                ).join(', ');
                css += `${selector} { color: ${token.settings.foreground} !important; }\n`;
            }
        });

        styleElement.textContent = css;
    }

    addThemeListener(listener) {
        this.themeListeners.add(listener);
    }

    removeThemeListener(listener) {
        this.themeListeners.delete(listener);
    }

    notifyThemeChange() {
        this.themeListeners.forEach(listener => {
            try {
                listener(this.getCurrentTheme());
            } catch (error) {
                console.warn('Theme listener error:', error);
            }
        });
    }

    createCustomTheme(name, colors, tokenColors = []) {
        const themeId = `custom-${Date.now()}`;
        const theme = {
            name: name,
            type: colors['editor.background'] === '#000000' ? 'dark' : 'light',
            colors: colors,
            tokenColors: tokenColors
        };

        this.customThemes.set(themeId, theme);
        return themeId;
    }

    getCustomThemes() {
        return Array.from(this.customThemes.entries()).map(([id, theme]) => ({
            id,
            name: theme.name,
            type: theme.type
        }));
    }

    deleteCustomTheme(themeId) {
        return this.customThemes.delete(themeId);
    }

    exportTheme(themeId) {
        const theme = this.availableThemes.get(themeId) || this.customThemes.get(themeId);
        if (!theme) return null;

        return {
            name: theme.name,
            type: theme.type,
            colors: theme.colors,
            tokenColors: theme.tokenColors
        };
    }

    importTheme(themeData) {
        if (!themeData.name || !themeData.type || !themeData.colors) {
            return false;
        }

        const themeId = this.createCustomTheme(
            themeData.name,
            themeData.colors,
            themeData.tokenColors || []
        );

        return themeId;
    }

    // VS Code compatibility methods
    getColor(colorId) {
        const theme = this.availableThemes.get(this.currentTheme) || this.customThemes.get(this.currentTheme);
        return theme ? theme.colors[colorId] : null;
    }

    isDarkTheme() {
        const theme = this.availableThemes.get(this.currentTheme) || this.customThemes.get(this.currentTheme);
        return theme ? theme.type === 'dark' : true;
    }

    isLightTheme() {
        return !this.isDarkTheme();
    }

    // Auto theme switching based on system preference
    enableAutoTheme() {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        const handleChange = (e) => {
            if (e.matches) {
                this.setTheme('vs-dark');
            } else {
                this.setTheme('vs-light');
            }
        };

        mediaQuery.addListener(handleChange);
        handleChange(mediaQuery);

        return () => mediaQuery.removeListener(handleChange);
    }
}

// Global theme system instance
window.themeSystem = new ProfessionalThemeSystem();

// Auto-apply theme on load
document.addEventListener('DOMContentLoaded', () => {
    window.themeSystem.applyTheme(window.themeSystem.currentTheme);
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProfessionalThemeSystem;
}
