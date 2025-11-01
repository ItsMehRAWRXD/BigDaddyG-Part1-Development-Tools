/**
 * Editor Customizer - Full Theme & Appearance Control
 * Switch between Monaco/Quill with transparency, colors, and chameleon text
 */

class EditorCustomizer {
    constructor() {
        this.settings = {
            currentEditor: 'monaco',
            transparency: {
                global: 1.0,           // Entire IDE window
                editor: 0.95,          // Editor area
                sidebar: 0.98,         // File explorer
                terminal: 0.95,        // Terminal panel
                aiPane: 0.95,          // AI chat pane
                browser: 1.0,          // Built-in browser
                menuBar: 0.98,         // Top menu bar
                text: 1.0,             // Text opacity
                blur: 0                // Background blur (0-20px)
            },
            chameleonText: false,
            monacoTheme: 'vs-dark',
            customColors: {
                global: {
                    text: '#d4d4d4',
                    background: '#1e1e1e',
                    selection: '#007acc'
                },
                languages: {
                    javascript: { keyword: '#569cd6', string: '#ce9178', comment: '#6a9955' },
                    python: { keyword: '#c586c0', string: '#ce9178', comment: '#6a9955' },
                    powershell: { keyword: '#569cd6', string: '#d69d85', comment: '#608b4e' }
                }
            }
        };
        
        this.init();
    }

    init() {
        console.log('[EditorCustomizer] Initializing...');
        this.loadSettings();
        this.setupHotkeys();
        this.applyCurrentSettings();
    }

    setupHotkeys() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+K, Ctrl+E - Switch Editor
            if (e.ctrlKey && e.key === 'k') {
                this.waitForSecondKey = true;
                setTimeout(() => { this.waitForSecondKey = false; }, 1000);
                return;
            }

            if (this.waitForSecondKey && e.key === 'e') {
                e.preventDefault();
                this.toggleEditor();
                this.waitForSecondKey = false;
                return;
            }

            // Ctrl+K, Ctrl+T - Open Theme Customizer
            if (this.waitForSecondKey && e.key === 't') {
                e.preventDefault();
                this.openCustomizer();
                this.waitForSecondKey = false;
                return;
            }

            // Ctrl+Shift+T - Toggle Transparency
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                e.preventDefault();
                this.quickTransparencyToggle();
                return;
            }

            // Ctrl+Shift+G - Quick Glass Mode (50% transparency all panels)
            if (e.ctrlKey && e.shiftKey && e.key === 'G') {
                e.preventDefault();
                this.toggleGlassMode();
                return;
            }

            // Ctrl+Shift+B - Toggle Background Blur
            if (e.ctrlKey && e.shiftKey && e.key === 'B') {
                e.preventDefault();
                this.toggleBlur();
                return;
            }

            // Ctrl+Shift+C - Toggle Chameleon Text
            if (e.ctrlKey && e.shiftKey && e.key === 'C') {
                e.preventDefault();
                this.toggleChameleonText();
                return;
            }
        });
    }

    async toggleEditor() {
        const newEditor = this.settings.currentEditor === 'monaco' ? 'quill' : 'monaco';
        console.log('[EditorCustomizer] Switching to:', newEditor);
        
        if (window.ide && window.ide.switchEditor) {
            await window.ide.switchEditor(newEditor);
            this.settings.currentEditor = newEditor;
            this.saveSettings();
            this.applyCurrentSettings();
            
            this.showNotification(`Switched to ${newEditor.toUpperCase()} editor`);
        }
    }

    openCustomizer() {
        console.log('[EditorCustomizer] Opening customizer...');
        
        const modal = document.createElement('div');
        modal.id = 'editorCustomizerModal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        modal.innerHTML = `
            <div style="background: #1e1e1e; border: 1px solid #555; border-radius: 8px; width: 800px; max-height: 90vh; overflow-y: auto; color: #d4d4d4;">
                <div style="padding: 20px; border-bottom: 1px solid #555; display: flex; justify-content: space-between; align-items: center;">
                    <h2 style="margin: 0; color: #fff;">🎨 Editor Customizer</h2>
                    <button onclick="document.getElementById('editorCustomizerModal').remove()" style="background: none; border: none; color: #ccc; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                
                <div style="padding: 20px;">
                    <!-- Editor Selection -->
                    <div style="margin-bottom: 30px;">
                        <h3 style="color: #007acc; margin-bottom: 15px;">Editor Type</h3>
                        <div style="display: flex; gap: 15px;">
                            <button class="editor-type-btn ${this.settings.currentEditor === 'monaco' ? 'active' : ''}" data-editor="monaco" style="flex: 1; padding: 20px; background: #2d2d30; border: 2px solid #555; color: #fff; cursor: pointer; border-radius: 6px;">
                                <div style="font-size: 24px; margin-bottom: 8px;">📝</div>
                                <div style="font-weight: 600; margin-bottom: 4px;">Monaco Editor</div>
                                <div style="font-size: 12px; color: #858585;">VS Code engine with full IntelliSense</div>
                            </button>
                            <button class="editor-type-btn ${this.settings.currentEditor === 'quill' ? 'active' : ''}" data-editor="quill" style="flex: 1; padding: 20px; background: #2d2d30; border: 2px solid #555; color: #fff; cursor: pointer; border-radius: 6px;">
                                <div style="font-size: 24px; margin-bottom: 8px;">✒️</div>
                                <div style="font-weight: 600; margin-bottom: 4px;">Quill Editor</div>
                                <div style="font-size: 12px; color: #858585;">Rich text with OpenGL shaders</div>
                            </button>
                        </div>
                    </div>

                    <!-- Transparency Controls -->
                    <div style="margin-bottom: 30px;">
                        <h3 style="color: #007acc; margin-bottom: 15px;">🔮 Glass Mode - Panel Transparency</h3>
                        <div style="background: #252526; padding: 15px; border-radius: 6px;">
                            <div style="margin-bottom: 15px;">
                                <label style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                    <span>🌐 Global (Entire IDE)</span>
                                    <span id="globalOpacityValue">${(this.settings.transparency.global * 100).toFixed(0)}%</span>
                                </label>
                                <input type="range" id="globalOpacity" min="0" max="100" value="${this.settings.transparency.global * 100}" style="width: 100%; cursor: pointer;">
                            </div>
                            <div style="margin-bottom: 15px;">
                                <label style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                    <span>📝 Editor Area</span>
                                    <span id="editorOpacityValue">${(this.settings.transparency.editor * 100).toFixed(0)}%</span>
                                </label>
                                <input type="range" id="editorOpacity" min="0" max="100" value="${this.settings.transparency.editor * 100}" style="width: 100%; cursor: pointer;">
                            </div>
                            <div style="margin-bottom: 15px;">
                                <label style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                    <span>📁 Sidebar (File Explorer)</span>
                                    <span id="sidebarOpacityValue">${(this.settings.transparency.sidebar * 100).toFixed(0)}%</span>
                                </label>
                                <input type="range" id="sidebarOpacity" min="0" max="100" value="${this.settings.transparency.sidebar * 100}" style="width: 100%; cursor: pointer;">
                            </div>
                            <div style="margin-bottom: 15px;">
                                <label style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                    <span>💻 Terminal Panel</span>
                                    <span id="terminalOpacityValue">${(this.settings.transparency.terminal * 100).toFixed(0)}%</span>
                                </label>
                                <input type="range" id="terminalOpacity" min="0" max="100" value="${this.settings.transparency.terminal * 100}" style="width: 100%; cursor: pointer;">
                            </div>
                            <div style="margin-bottom: 15px;">
                                <label style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                    <span>🤖 AI Pane</span>
                                    <span id="aiPaneOpacityValue">${(this.settings.transparency.aiPane * 100).toFixed(0)}%</span>
                                </label>
                                <input type="range" id="aiPaneOpacity" min="0" max="100" value="${this.settings.transparency.aiPane * 100}" style="width: 100%; cursor: pointer;">
                            </div>
                            <div style="margin-bottom: 15px;">
                                <label style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                    <span>🌐 Browser Panel</span>
                                    <span id="browserOpacityValue">${(this.settings.transparency.browser * 100).toFixed(0)}%</span>
                                </label>
                                <input type="range" id="browserOpacity" min="0" max="100" value="${this.settings.transparency.browser * 100}" style="width: 100%; cursor: pointer;">
                            </div>
                            <div style="margin-bottom: 15px;">
                                <label style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                    <span>📋 Menu Bar</span>
                                    <span id="menuBarOpacityValue">${(this.settings.transparency.menuBar * 100).toFixed(0)}%</span>
                                </label>
                                <input type="range" id="menuBarOpacity" min="0" max="100" value="${this.settings.transparency.menuBar * 100}" style="width: 100%; cursor: pointer;">
                            </div>
                            <div style="margin-bottom: 15px;">
                                <label style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                    <span>✍️ Text Opacity</span>
                                    <span id="textOpacityValue">${(this.settings.transparency.text * 100).toFixed(0)}%</span>
                                </label>
                                <input type="range" id="textOpacity" min="0" max="100" value="${this.settings.transparency.text * 100}" style="width: 100%; cursor: pointer;">
                            </div>
                            <div>
                                <label style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                    <span>✨ Background Blur</span>
                                    <span id="blurValue">${this.settings.transparency.blur}px</span>
                                </label>
                                <input type="range" id="blurAmount" min="0" max="20" value="${this.settings.transparency.blur}" style="width: 100%; cursor: pointer;">
                            </div>
                            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #3c3c3c;">
                                <button id="glassPreset50" style="width: 100%; padding: 8px; background: #0e639c; border: none; color: #fff; cursor: pointer; border-radius: 4px; margin-bottom: 6px;">
                                    Quick: 50% Glass Mode
                                </button>
                                <button id="glassPreset75" style="width: 100%; padding: 8px; background: #0e639c; border: none; color: #fff; cursor: pointer; border-radius: 4px;">
                                    Quick: 75% Glass Mode
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Chameleon Text -->
                    <div style="margin-bottom: 30px;">
                        <h3 style="color: #007acc; margin-bottom: 15px;">Chameleon Text Effects</h3>
                        <div style="background: #252526; padding: 15px; border-radius: 6px;">
                            <label style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                                <input type="checkbox" id="chameleonToggle" ${this.settings.chameleonText ? 'checked' : ''} style="width: 20px; height: 20px; cursor: pointer;">
                                <div>
                                    <div style="font-weight: 600;">Enable Chameleon Text</div>
                                    <div style="font-size: 12px; color: #858585;">Animated rainbow gradient on text</div>
                                </div>
                            </label>
                        </div>
                    </div>

                    <!-- Monaco Theme Selection -->
                    <div style="margin-bottom: 30px;">
                        <h3 style="color: #007acc; margin-bottom: 15px;">Monaco Syntax Theme</h3>
                        <div style="background: #252526; padding: 15px; border-radius: 6px;">
                            <select id="monacoThemeSelect" style="width: 100%; padding: 10px; background: #3c3c3c; border: 1px solid #555; color: #fff; border-radius: 4px;">
                                <option value="vs-dark" ${this.settings.monacoTheme === 'vs-dark' ? 'selected' : ''}>Dark (Default)</option>
                                <option value="vs-light" ${this.settings.monacoTheme === 'vs-light' ? 'selected' : ''}>Light</option>
                                <option value="hc-black" ${this.settings.monacoTheme === 'hc-black' ? 'selected' : ''}>High Contrast</option>
                                <option value="custom" ${this.settings.monacoTheme === 'custom' ? 'selected' : ''}>Custom Theme</option>
                            </select>
                        </div>
                    </div>

                    <!-- Global Color Customization -->
                    <div style="margin-bottom: 30px;">
                        <h3 style="color: #007acc; margin-bottom: 15px;">Global Colors</h3>
                        <div style="background: #252526; padding: 15px; border-radius: 6px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
                            <div>
                                <label style="display: block; margin-bottom: 6px; font-size: 12px;">Text Color</label>
                                <input type="color" id="globalText" value="${this.settings.customColors.global.text}" style="width: 100%; height: 40px; cursor: pointer;">
                            </div>
                            <div>
                                <label style="display: block; margin-bottom: 6px; font-size: 12px;">Background</label>
                                <input type="color" id="globalBg" value="${this.settings.customColors.global.background}" style="width: 100%; height: 40px; cursor: pointer;">
                            </div>
                            <div>
                                <label style="display: block; margin-bottom: 6px; font-size: 12px;">Selection</label>
                                <input type="color" id="globalSelection" value="${this.settings.customColors.global.selection}" style="width: 100%; height: 40px; cursor: pointer;">
                            </div>
                        </div>
                    </div>

                    <!-- Per-Language Syntax Colors -->
                    <div style="margin-bottom: 30px;">
                        <h3 style="color: #007acc; margin-bottom: 15px;">Syntax Highlighting (Per Language)</h3>
                        <div style="background: #252526; padding: 15px; border-radius: 6px;">
                            <select id="languageSelect" style="width: 100%; padding: 8px; margin-bottom: 15px; background: #3c3c3c; border: 1px solid #555; color: #fff; border-radius: 4px;">
                                <option value="javascript">JavaScript</option>
                                <option value="python">Python</option>
                                <option value="powershell">PowerShell</option>
                                <option value="html">HTML</option>
                                <option value="css">CSS</option>
                            </select>
                            <div id="languageColors" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
                                <!-- Populated dynamically -->
                            </div>
                        </div>
                    </div>

                    <!-- Hotkey Reference -->
                    <div style="margin-bottom: 20px;">
                        <h3 style="color: #007acc; margin-bottom: 15px;">Keyboard Shortcuts</h3>
                        <div style="background: #252526; padding: 15px; border-radius: 6px; font-size: 12px;">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                                <div><kbd>Ctrl+K, Ctrl+E</kbd> - Switch Editor</div>
                                <div><kbd>Ctrl+K, Ctrl+T</kbd> - Open Customizer</div>
                                <div><kbd>Ctrl+Shift+T</kbd> - Toggle Transparency</div>
                                <div><kbd>Ctrl+Shift+G</kbd> - Glass Mode (50%)</div>
                                <div><kbd>Ctrl+Shift+B</kbd> - Toggle Blur</div>
                                <div><kbd>Ctrl+Shift+C</kbd> - Toggle Chameleon</div>
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div style="display: flex; gap: 12px; justify-content: flex-end;">
                        <button onclick="document.getElementById('editorCustomizerModal').remove()" style="padding: 10px 20px; background: #3c3c3c; border: 1px solid #555; color: #ccc; cursor: pointer; border-radius: 4px;">Cancel</button>
                        <button id="resetCustomizer" style="padding: 10px 20px; background: #c74e39; border: none; color: #fff; cursor: pointer; border-radius: 4px;">Reset to Defaults</button>
                        <button id="applyCustomizer" style="padding: 10px 20px; background: #007acc; border: none; color: #fff; cursor: pointer; border-radius: 4px;">Apply Changes</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.setupCustomizerEvents(modal);
    }

    setupCustomizerEvents(modal) {
        // Editor type switching
        modal.querySelectorAll('.editor-type-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const editorType = btn.dataset.editor;
                modal.querySelectorAll('.editor-type-btn').forEach(b => {
                    b.classList.remove('active');
                    b.style.borderColor = '#555';
                });
                btn.classList.add('active');
                btn.style.borderColor = '#007acc';
            });
        });

        // Transparency sliders - all panels
        const sliders = ['global', 'editor', 'sidebar', 'terminal', 'aiPane', 'browser', 'menuBar', 'text'];
        sliders.forEach(name => {
            const slider = modal.getElementById(`${name}Opacity`);
            const valueDisplay = modal.getElementById(`${name}OpacityValue`);
            if (slider && valueDisplay) {
                slider.addEventListener('input', (e) => {
                    valueDisplay.textContent = e.target.value + '%';
                });
            }
        });

        // Blur slider
        modal.getElementById('blurAmount')?.addEventListener('input', (e) => {
            modal.getElementById('blurValue').textContent = e.target.value + 'px';
        });

        // Quick glass mode presets
        modal.getElementById('glassPreset50')?.addEventListener('click', () => {
            this.setGlassPreset(modal, 0.5);
        });

        modal.getElementById('glassPreset75')?.addEventListener('click', () => {
            this.setGlassPreset(modal, 0.75);
        });

        // Language selector
        modal.getElementById('languageSelect').addEventListener('change', (e) => {
            this.updateLanguageColors(modal, e.target.value);
        });
        this.updateLanguageColors(modal, 'javascript');

        // Apply button
        modal.getElementById('applyCustomizer').addEventListener('click', () => {
            this.applyCustomizerSettings(modal);
            modal.remove();
        });

        // Reset button
        modal.getElementById('resetCustomizer').addEventListener('click', () => {
            if (confirm('Reset all customization settings to defaults?')) {
                this.resetToDefaults();
                modal.remove();
                this.openCustomizer(); // Reopen with defaults
            }
        });

        // Add kbd style
        const style = document.createElement('style');
        style.textContent = `
            kbd {
                background: #3c3c3c;
                border: 1px solid #555;
                border-radius: 3px;
                padding: 2px 6px;
                font-size: 11px;
                font-family: monospace;
            }
            .editor-type-btn.active {
                border-color: #007acc !important;
                background: #094771 !important;
            }
        `;
        modal.appendChild(style);
    }

    updateLanguageColors(modal, language) {
        const colors = this.settings.customColors.languages[language] || { keyword: '#569cd6', string: '#ce9178', comment: '#6a9955' };
        
        modal.getElementById('languageColors').innerHTML = `
            <div>
                <label style="display: block; margin-bottom: 6px; font-size: 12px;">Keywords</label>
                <input type="color" data-lang-color="keyword" value="${colors.keyword}" style="width: 100%; height: 40px; cursor: pointer;">
            </div>
            <div>
                <label style="display: block; margin-bottom: 6px; font-size: 12px;">Strings</label>
                <input type="color" data-lang-color="string" value="${colors.string}" style="width: 100%; height: 40px; cursor: pointer;">
            </div>
            <div>
                <label style="display: block; margin-bottom: 6px; font-size: 12px;">Comments</label>
                <input type="color" data-lang-color="comment" value="${colors.comment}" style="width: 100%; height: 40px; cursor: pointer;">
            </div>
        `;
    }

    applyCustomizerSettings(modal) {
        // Get editor type
        const activeEditor = modal.querySelector('.editor-type-btn.active').dataset.editor;
        
        // Get transparency for all panels
        this.settings.transparency = {
            global: parseInt(modal.getElementById('globalOpacity').value) / 100,
            editor: parseInt(modal.getElementById('editorOpacity').value) / 100,
            sidebar: parseInt(modal.getElementById('sidebarOpacity').value) / 100,
            terminal: parseInt(modal.getElementById('terminalOpacity').value) / 100,
            aiPane: parseInt(modal.getElementById('aiPaneOpacity').value) / 100,
            browser: parseInt(modal.getElementById('browserOpacity').value) / 100,
            menuBar: parseInt(modal.getElementById('menuBarOpacity').value) / 100,
            text: parseInt(modal.getElementById('textOpacity').value) / 100,
            blur: parseInt(modal.getElementById('blurAmount').value)
        };
        
        // Get chameleon
        const chameleon = modal.getElementById('chameleonToggle').checked;
        
        // Get theme
        const theme = modal.getElementById('monacoThemeSelect').value;
        
        // Get global colors
        const globalText = modal.getElementById('globalText').value;
        const globalBg = modal.getElementById('globalBg').value;
        const globalSelection = modal.getElementById('globalSelection').value;
        
        // Get language colors
        const language = modal.getElementById('languageSelect').value;
        const keyword = modal.querySelector('[data-lang-color="keyword"]').value;
        const string = modal.querySelector('[data-lang-color="string"]').value;
        const comment = modal.querySelector('[data-lang-color="comment"]').value;

        // Update settings
        this.settings.currentEditor = activeEditor;
        this.settings.chameleonText = chameleon;
        this.settings.monacoTheme = theme;
        this.settings.customColors.global = { text: globalText, background: globalBg, selection: globalSelection };
        if (!this.settings.customColors.languages[language]) {
            this.settings.customColors.languages[language] = {};
        }
        this.settings.customColors.languages[language] = { keyword, string, comment };

        // Apply and save
        this.applyCurrentSettings();
        this.saveSettings();
        
        this.showNotification('🎨 Editor customization applied!');
    }

    applyCurrentSettings() {
        console.log('[EditorCustomizer] Applying settings:', this.settings);
        
        // Apply transparency
        this.applyTransparency();
        
        // Apply chameleon text
        this.applyChameleonText();
        
        // Apply Monaco theme if Monaco is active
        if (this.settings.currentEditor === 'monaco' && typeof monaco !== 'undefined') {
            this.applyMonacoTheme();
        }
    }

    applyTransparency() {
        console.log('[EditorCustomizer] Applying per-panel transparency...');
        
        const t = this.settings.transparency;
        
        // Set CSS custom properties for each panel
        document.documentElement.style.setProperty('--global-opacity', t.global);
        document.documentElement.style.setProperty('--editor-opacity', t.editor);
        document.documentElement.style.setProperty('--sidebar-opacity', t.sidebar);
        document.documentElement.style.setProperty('--terminal-opacity', t.terminal);
        document.documentElement.style.setProperty('--aiPane-opacity', t.aiPane);
        document.documentElement.style.setProperty('--browser-opacity', t.browser);
        document.documentElement.style.setProperty('--menuBar-opacity', t.menuBar);
        document.documentElement.style.setProperty('--text-opacity', t.text);
        document.documentElement.style.setProperty('--bg-blur', `${t.blur}px`);

        // Helper function to apply transparency with blur
        const applyToElements = (selector, opacity, blur = 0) => {
            document.querySelectorAll(selector).forEach(el => {
                const bgColor = window.getComputedStyle(el).backgroundColor;
                const rgb = bgColor.match(/\d+/g);
                if (rgb && rgb.length >= 3) {
                    el.style.backgroundColor = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${opacity})`;
                }
                if (blur > 0) {
                    el.style.backdropFilter = `blur(${blur}px)`;
                    el.style.webkitBackdropFilter = `blur(${blur}px)`;
                }
            });
        };

        // Apply to editor areas
        applyToElements('.monaco-editor .overflow-guard', t.editor, t.blur);
        applyToElements('.monaco-editor', t.editor, t.blur);
        applyToElements('.ql-container', t.editor, t.blur);
        applyToElements('.tab-content', t.editor, t.blur);
        
        // Apply to sidebar
        applyToElements('.sidebar', t.sidebar, t.blur);
        applyToElements('.file-tree-container', t.sidebar, t.blur);
        applyToElements('.file-tree', t.sidebar, t.blur);
        
        // Apply to terminal
        applyToElements('.terminal-container', t.terminal, t.blur);
        applyToElements('.xterm-screen', t.terminal, t.blur);
        
        // Apply to AI pane
        applyToElements('.ai-pane', t.aiPane, t.blur);
        applyToElements('.ai-chat-container', t.aiPane, t.blur);
        
        // Apply to browser
        applyToElements('.browser-panel', t.browser, t.blur);
        
        // Apply to menu bar
        applyToElements('.menu-bar', t.menuBar, t.blur);
        applyToElements('.top-menu', t.menuBar, t.blur);

        // Apply text opacity
        document.querySelectorAll('.monaco-editor .view-lines, .ql-editor, .file-tree, .terminal-container, .ai-pane').forEach(el => {
            el.style.opacity = t.text;
        });

        // Apply global transparency to body if < 1.0
        if (t.global < 1.0) {
            document.body.style.opacity = t.global;
            document.body.style.backdropFilter = `blur(${t.blur}px)`;
            document.body.style.webkitBackdropFilter = `blur(${t.blur}px)`;
        } else {
            document.body.style.opacity = '';
            document.body.style.backdropFilter = '';
            document.body.style.webkitBackdropFilter = '';
        }

        console.log('[EditorCustomizer] Transparency applied:', t);
    }

    applyChameleonText() {
        const body = document.body;
        if (this.settings.chameleonText) {
            body.classList.add('chameleon-text-enabled');
        } else {
            body.classList.remove('chameleon-text-enabled');
        }
    }

    applyMonacoTheme() {
        if (typeof monaco === 'undefined') return;
        
        try {
            monaco.editor.setTheme(this.settings.monacoTheme);
            
            // Apply custom colors if custom theme
            if (this.settings.monacoTheme === 'custom') {
                this.applyCustomMonacoTheme();
            }
        } catch (e) {
            console.warn('[EditorCustomizer] Failed to apply Monaco theme:', e);
        }
    }

    applyCustomMonacoTheme() {
        const { text, background, selection } = this.settings.customColors.global;
        
        monaco.editor.defineTheme('custom', {
            base: 'vs-dark',
            inherit: true,
            rules: this.getMonacoTokenRules(),
            colors: {
                'editor.background': background,
                'editor.foreground': text,
                'editor.selectionBackground': selection,
                'editor.lineHighlightBackground': '#2a2d2e',
                'editorCursor.foreground': text
            }
        });
        
        monaco.editor.setTheme('custom');
    }

    getMonacoTokenRules() {
        const rules = [];
        
        Object.entries(this.settings.customColors.languages).forEach(([lang, colors]) => {
            rules.push(
                { token: `keyword.${lang}`, foreground: colors.keyword.substring(1) },
                { token: `string.${lang}`, foreground: colors.string.substring(1) },
                { token: `comment.${lang}`, foreground: colors.comment.substring(1) }
            );
        });
        
        return rules;
    }

    quickTransparencyToggle() {
        // Toggle between opaque and semi-transparent for all panels
        const isOpaque = this.settings.transparency.global === 1.0;
        const newOpacity = isOpaque ? 0.85 : 1.0;
        
        this.settings.transparency.global = newOpacity;
        this.settings.transparency.editor = newOpacity;
        this.settings.transparency.sidebar = newOpacity;
        this.settings.transparency.terminal = newOpacity;
        this.settings.transparency.aiPane = newOpacity;
        
        this.applyTransparency();
        this.saveSettings();
        
        this.showNotification(`All Panels: ${(newOpacity * 100).toFixed(0)}%`);
    }

    toggleChameleonText() {
        this.settings.chameleonText = !this.settings.chameleonText;
        this.applyChameleonText();
        this.saveSettings();
        
        this.showNotification(`Chameleon text: ${this.settings.chameleonText ? 'ON' : 'OFF'}`);
    }

    toggleGlassMode() {
        // Quick glass mode - 50% transparency all panels
        this.setGlassPresetDirect(0.5);
        this.showNotification('🔮 Glass Mode: 50%');
    }

    toggleBlur() {
        // Toggle blur between 0, 5, 10, 15px
        const blurLevels = [0, 5, 10, 15];
        const currentIndex = blurLevels.indexOf(this.settings.transparency.blur);
        const nextIndex = (currentIndex + 1) % blurLevels.length;
        this.settings.transparency.blur = blurLevels[nextIndex];
        this.applyTransparency();
        this.saveSettings();
        this.showNotification(`✨ Blur: ${this.settings.transparency.blur}px`);
    }

    setGlassPreset(modal, opacity) {
        // Set all sliders to the preset value
        const percent = opacity * 100;
        const sliders = ['global', 'editor', 'sidebar', 'terminal', 'aiPane', 'browser', 'menuBar'];
        
        sliders.forEach(name => {
            const slider = modal.getElementById(`${name}Opacity`);
            const valueDisplay = modal.getElementById(`${name}OpacityValue`);
            if (slider && valueDisplay) {
                slider.value = percent;
                valueDisplay.textContent = percent.toFixed(0) + '%';
            }
        });

        this.showNotification(`🔮 Glass Mode: ${percent.toFixed(0)}%`);
    }

    setGlassPresetDirect(opacity) {
        // Set transparency directly without modal
        this.settings.transparency.global = opacity;
        this.settings.transparency.editor = opacity;
        this.settings.transparency.sidebar = opacity;
        this.settings.transparency.terminal = opacity;
        this.settings.transparency.aiPane = opacity;
        this.settings.transparency.browser = opacity;
        this.settings.transparency.menuBar = opacity;
        this.applyTransparency();
        this.saveSettings();
    }

    resetToDefaults() {
        this.settings = {
            currentEditor: 'monaco',
            transparency: {
                global: 1.0,
                editor: 0.95,
                sidebar: 0.98,
                terminal: 0.95,
                aiPane: 0.95,
                browser: 1.0,
                menuBar: 0.98,
                text: 1.0,
                blur: 0
            },
            chameleonText: false,
            monacoTheme: 'vs-dark',
            customColors: {
                global: { text: '#d4d4d4', background: '#1e1e1e', selection: '#007acc' },
                languages: {
                    javascript: { keyword: '#569cd6', string: '#ce9178', comment: '#6a9955' },
                    python: { keyword: '#c586c0', string: '#ce9178', comment: '#6a9955' },
                    powershell: { keyword: '#569cd6', string: '#d69d85', comment: '#608b4e' }
                }
            }
        };
        this.saveSettings();
        this.applyCurrentSettings();
        this.showNotification('✅ Reset to default settings');
    }

    saveSettings() {
        localStorage.setItem('editorCustomizerSettings', JSON.stringify(this.settings));
    }

    loadSettings() {
        const saved = localStorage.getItem('editorCustomizerSettings');
        if (saved) {
            try {
                this.settings = JSON.parse(saved);
            } catch (e) {
                console.warn('[EditorCustomizer] Failed to load settings:', e);
            }
        }
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 50px;
            right: 20px;
            background: #007acc;
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            z-index: 99999;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.editorCustomizer = new EditorCustomizer();
    });
} else {
    window.editorCustomizer = new EditorCustomizer();
}

