/**
 * Emmet Configuration for Monaco Editor
 * Enables HTML/CSS abbreviation expansion
 */

// Emmet is built into Monaco Editor for HTML, CSS, JSX, TSX
// This file provides additional configuration and helper functions

class EmmetConfig {
    constructor() {
        this.supportedLanguages = ['html', 'css', 'scss', 'less', 'jsx', 'tsx', 'vue', 'php', 'xml'];
        this.enabled = true;
        
        this.init();
    }

    init() {
        console.log('[EmmetConfig] Initializing Emmet support...');
        
        // Emmet is automatically enabled in Monaco for supported languages
        // Additional configuration can be added here if needed
        
        this.setupKeyboardShortcuts();
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Tab key expansion is default
            // Ctrl+E can also trigger Emmet (alternative)
            if (e.ctrlKey && e.key === 'e' && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                this.expandAbbreviation();
            }
        });
    }

    expandAbbreviation() {
        if (!window.editorManager || !window.editorManager.currentEditor) return;
        
        const editor = window.editorManager.currentEditor.instance;
        if (!editor || !editor.getModel) return;

        const model = editor.getModel();
        const language = model.getLanguageId();

        // Check if language supports Emmet
        if (!this.supportedLanguages.includes(language)) {
            console.log(`[EmmetConfig] Emmet not supported for ${language}`);
            return;
        }

        // Trigger Emmet expansion
        if (editor.trigger) {
            editor.trigger('keyboard', 'editor.emmet.action.expandAbbreviation');
            console.log('[EmmetConfig] Emmet abbreviation expanded');
        }
    }

    isEnabled() {
        return this.enabled;
    }

    enable() {
        this.enabled = true;
        console.log('[EmmetConfig] Emmet enabled');
    }

    disable() {
        this.enabled = false;
        console.log('[EmmetConfig] Emmet disabled');
    }

    // Common Emmet abbreviations reference
    getCommonAbbreviations() {
        return {
            html: {
                '!': '<!DOCTYPE html>\n<html>\n<head>\n\t<title></title>\n</head>\n<body>\n\t\n</body>\n</html>',
                'div.container': '<div class="container"></div>',
                'ul>li*5': '<ul>\n\t<li></li>\n\t<li></li>\n\t<li></li>\n\t<li></li>\n\t<li></li>\n</ul>',
                'div#header+div.content+div#footer': '<div id="header"></div>\n<div class="content"></div>\n<div id="footer"></div>',
                'a[href="#"]': '<a href="#"></a>',
                'input:text': '<input type="text" name="" id="">',
                'img': '<img src="" alt="">',
                'table>tr*3>td*4': '<table>\n\t<tr>\n\t\t<td></td>...\n\t</tr>\n\t...\n</table>'
            },
            css: {
                'm10': 'margin: 10px;',
                'p20': 'padding: 20px;',
                'w100': 'width: 100px;',
                'h50': 'height: 50px;',
                'bgc#fff': 'background-color: #fff;',
                'c#000': 'color: #000;',
                'df': 'display: flex;',
                'fdc': 'flex-direction: column;',
                'jcc': 'justify-content: center;',
                'aic': 'align-items: center;'
            }
        };
    }

    showEmmetCheatSheet() {
        const cheatsheet = `
        <div class="emmet-cheatsheet">
            <h3>Emmet Cheat Sheet</h3>
            
            <div class="emmet-section">
                <h4>HTML Abbreviations</h4>
                <ul>
                    <li><code>!</code> - HTML5 boilerplate</li>
                    <li><code>div.class</code> - Element with class</li>
                    <li><code>div#id</code> - Element with ID</li>
                    <li><code>ul>li*5</code> - Multiplication</li>
                    <li><code>div+div</code> - Sibling</li>
                    <li><code>div>ul>li</code> - Child</li>
                    <li><code>div{text}</code> - Text content</li>
                    <li><code>a[href="#"]</code> - Attributes</li>
                    <li><code>input:text</code> - Alias for input[type=text]</li>
                    <li><code>(div>dl>(dt+dd)*3)</code> - Grouping</li>
                </ul>
            </div>

            <div class="emmet-section">
                <h4>CSS Abbreviations</h4>
                <ul>
                    <li><code>m10</code> - margin: 10px</li>
                    <li><code>p20</code> - padding: 20px</li>
                    <li><code>w100</code> - width: 100px</li>
                    <li><code>h50</code> - height: 50px</li>
                    <li><code>bgc#fff</code> - background-color: #fff</li>
                    <li><code>c#000</code> - color: #000</li>
                    <li><code>df</code> - display: flex</li>
                    <li><code>fdc</code> - flex-direction: column</li>
                    <li><code>jcc</code> - justify-content: center</li>
                    <li><code>aic</code> - align-items: center</li>
                </ul>
            </div>

            <div class="emmet-section">
                <h4>Keyboard Shortcuts</h4>
                <ul>
                    <li><code>Tab</code> - Expand abbreviation</li>
                    <li><code>Ctrl+E</code> - Expand abbreviation (alternative)</li>
                    <li><code>Ctrl+Space</code> - Show suggestions</li>
                </ul>
            </div>

            <style>
                .emmet-cheatsheet {
                    padding: 20px;
                    background: #252526;
                    color: #d4d4d4;
                    max-width: 600px;
                    border-radius: 4px;
                }

                .emmet-cheatsheet h3 {
                    margin: 0 0 20px 0;
                    color: #007acc;
                }

                .emmet-section {
                    margin-bottom: 20px;
                }

                .emmet-section h4 {
                    color: #75beff;
                    margin: 0 0 10px 0;
                }

                .emmet-section ul {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                }

                .emmet-section li {
                    padding: 4px 0;
                    font-size: 13px;
                }

                .emmet-section code {
                    background: #1e1e1e;
                    padding: 2px 6px;
                    border-radius: 3px;
                    color: #ce9178;
                    font-family: 'Consolas', monospace;
                }
            </style>
        </div>
        `;

        if (window.ide && window.ide.showModal) {
            const modal = document.createElement('div');
            modal.innerHTML = cheatsheet;
            window.ide.showModal('Emmet Cheat Sheet', modal.innerHTML, [
                { label: 'Close', primary: true, action: () => {} }
            ]);
        }
    }
}

// Create global instance
window.emmetConfig = new EmmetConfig();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EmmetConfig;
}

console.log('[EmmetConfig] Emmet support enabled for: html, css, scss, less, jsx, tsx, vue, php, xml');

