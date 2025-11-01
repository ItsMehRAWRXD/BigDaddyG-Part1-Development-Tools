/**
 * Snippet Manager
 * Code snippet system with predefined and custom snippets
 */

class SnippetManager {
    constructor() {
        this.storageKey = 'mycopilot-ide-snippets';
        this.customSnippets = {};
        this.builtInSnippets = this.getBuiltInSnippets();
        
        this.init();
    }

    init() {
        console.log('[SnippetManager] Initializing...');
        this.loadCustomSnippets();
        this.registerMonacoSnippets();
    }

    loadCustomSnippets() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.customSnippets = JSON.parse(stored);
                console.log(`[SnippetManager] Loaded custom snippets for ${Object.keys(this.customSnippets).length} languages`);
            }
        } catch (error) {
            console.error('[SnippetManager] Error loading custom snippets:', error);
            this.customSnippets = {};
        }
    }

    saveCustomSnippets() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.customSnippets));
            console.log('[SnippetManager] Saved custom snippets');
            return true;
        } catch (error) {
            console.error('[SnippetManager] Error saving custom snippets:', error);
            return false;
        }
    }

    registerMonacoSnippets() {
        if (typeof monaco === 'undefined') {
            console.warn('[SnippetManager] Monaco not loaded yet');
            return;
        }

        // Register built-in snippets for each language
        Object.entries(this.builtInSnippets).forEach(([language, snippets]) => {
            this.registerSnippetsForLanguage(language, snippets);
        });

        // Register custom snippets
        Object.entries(this.customSnippets).forEach(([language, snippets]) => {
            this.registerSnippetsForLanguage(language, snippets, true);
        });

        console.log('[SnippetManager] Monaco snippets registered');
    }

    registerSnippetsForLanguage(language, snippets, isCustom = false) {
        if (typeof monaco === 'undefined' || !monaco.languages || !monaco.languages.registerCompletionItemProvider) {
            return;
        }

        const provider = {
            provideCompletionItems: (model, position) => {
                const suggestions = [];
                
                Object.entries(snippets).forEach(([prefix, snippet]) => {
                    suggestions.push({
                        label: prefix,
                        kind: monaco.languages.CompletionItemKind.Snippet,
                        insertText: snippet.body,
                        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        documentation: snippet.description || (isCustom ? 'Custom snippet' : 'Built-in snippet'),
                        detail: snippet.description || '',
                        range: {
                            startLineNumber: position.lineNumber,
                            endLineNumber: position.lineNumber,
                            startColumn: position.column - prefix.length,
                            endColumn: position.column
                        }
                    });
                });

                return { suggestions };
            }
        };

        monaco.languages.registerCompletionItemProvider(language, provider);
    }

    getBuiltInSnippets() {
        return {
            javascript: {
                'log': {
                    body: 'console.log(${1:value});',
                    description: 'Console log'
                },
                'func': {
                    body: 'function ${1:name}(${2:params}) {\n\t${3:// code}\n}',
                    description: 'Function declaration'
                },
                'arrow': {
                    body: 'const ${1:name} = (${2:params}) => {\n\t${3:// code}\n};',
                    description: 'Arrow function'
                },
                'if': {
                    body: 'if (${1:condition}) {\n\t${2:// code}\n}',
                    description: 'If statement'
                },
                'for': {
                    body: 'for (let ${1:i} = 0; ${1:i} < ${2:array}.length; ${1:i}++) {\n\t${3:// code}\n}',
                    description: 'For loop'
                },
                'foreach': {
                    body: '${1:array}.forEach(${2:item} => {\n\t${3:// code}\n});',
                    description: 'ForEach loop'
                },
                'class': {
                    body: 'class ${1:ClassName} {\n\tconstructor(${2:params}) {\n\t\t${3:// code}\n\t}\n}',
                    description: 'Class declaration'
                },
                'try': {
                    body: 'try {\n\t${1:// code}\n} catch (${2:error}) {\n\t${3:// error handling}\n}',
                    description: 'Try-catch block'
                },
                'async': {
                    body: 'async function ${1:name}(${2:params}) {\n\t${3:// code}\n}',
                    description: 'Async function'
                },
                'promise': {
                    body: 'new Promise((resolve, reject) => {\n\t${1:// code}\n});',
                    description: 'Promise'
                }
            },
            typescript: {
                'interface': {
                    body: 'interface ${1:InterfaceName} {\n\t${2:property}: ${3:type};\n}',
                    description: 'Interface declaration'
                },
                'type': {
                    body: 'type ${1:TypeName} = ${2:type};',
                    description: 'Type alias'
                },
                'enum': {
                    body: 'enum ${1:EnumName} {\n\t${2:VALUE} = ${3:0}\n}',
                    description: 'Enum declaration'
                }
            },
            python: {
                'def': {
                    body: 'def ${1:function_name}(${2:params}):\n\t${3:pass}',
                    description: 'Function definition'
                },
                'class': {
                    body: 'class ${1:ClassName}:\n\tdef __init__(self, ${2:params}):\n\t\t${3:pass}',
                    description: 'Class definition'
                },
                'if': {
                    body: 'if ${1:condition}:\n\t${2:pass}',
                    description: 'If statement'
                },
                'for': {
                    body: 'for ${1:item} in ${2:iterable}:\n\t${3:pass}',
                    description: 'For loop'
                },
                'try': {
                    body: 'try:\n\t${1:pass}\nexcept ${2:Exception} as ${3:e}:\n\t${4:pass}',
                    description: 'Try-except block'
                }
            },
            html: {
                'html5': {
                    body: '<!DOCTYPE html>\n<html lang="${1:en}">\n<head>\n\t<meta charset="UTF-8">\n\t<meta name="viewport" content="width=device-width, initial-scale=1.0">\n\t<title>${2:Document}</title>\n</head>\n<body>\n\t${3}\n</body>\n</html>',
                    description: 'HTML5 boilerplate'
                },
                'div': {
                    body: '<div class="${1:className}">\n\t${2}\n</div>',
                    description: 'Div with class'
                },
                'link': {
                    body: '<link rel="${1:stylesheet}" href="${2:style.css}">',
                    description: 'Link tag'
                },
                'script': {
                    body: '<script src="${1:script.js}"></script>',
                    description: 'Script tag'
                }
            },
            css: {
                'flex': {
                    body: 'display: flex;\njustify-content: ${1:center};\nalign-items: ${2:center};',
                    description: 'Flexbox layout'
                },
                'grid': {
                    body: 'display: grid;\ngrid-template-columns: ${1:repeat(3, 1fr)};\ngap: ${2:10px};',
                    description: 'Grid layout'
                },
                'media': {
                    body: '@media (${1:min-width}: ${2:768px}) {\n\t${3}\n}',
                    description: 'Media query'
                }
            },
            powershell: {
                'function': {
                    body: 'function ${1:FunctionName} {\n\tparam(\n\t\t${2:# parameters}\n\t)\n\t${3:# code}\n}',
                    description: 'Function definition'
                },
                'if': {
                    body: 'if (${1:condition}) {\n\t${2:# code}\n}',
                    description: 'If statement'
                },
                'foreach': {
                    body: 'foreach (${1:item} in ${2:collection}) {\n\t${3:# code}\n}',
                    description: 'ForEach loop'
                },
                'try': {
                    body: 'try {\n\t${1:# code}\n} catch {\n\t${2:# error handling}\n}',
                    description: 'Try-catch block'
                }
            }
        };
    }

    addCustomSnippet(language, prefix, body, description = '') {
        if (!this.customSnippets[language]) {
            this.customSnippets[language] = {};
        }

        this.customSnippets[language][prefix] = {
            body,
            description
        };

        this.saveCustomSnippets();
        this.registerSnippetsForLanguage(language, {
            [prefix]: { body, description }
        }, true);

        console.log(`[SnippetManager] Added custom snippet: ${prefix} for ${language}`);
        return true;
    }

    removeCustomSnippet(language, prefix) {
        if (this.customSnippets[language] && this.customSnippets[language][prefix]) {
            delete this.customSnippets[language][prefix];
            
            if (Object.keys(this.customSnippets[language]).length === 0) {
                delete this.customSnippets[language];
            }
            
            this.saveCustomSnippets();
            console.log(`[SnippetManager] Removed custom snippet: ${prefix} for ${language}`);
            return true;
        }
        return false;
    }

    getAllSnippets(language = null) {
        if (language) {
            return {
                builtIn: this.builtInSnippets[language] || {},
                custom: this.customSnippets[language] || {}
            };
        }
        return {
            builtIn: this.builtInSnippets,
            custom: this.customSnippets
        };
    }

    exportSnippets() {
        const exportData = {
            customSnippets: this.customSnippets,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        return JSON.stringify(exportData, null, 2);
    }

    importSnippets(jsonData, merge = true) {
        try {
            const data = JSON.parse(jsonData);
            
            if (merge) {
                // Merge with existing snippets
                Object.entries(data.customSnippets).forEach(([language, snippets]) => {
                    if (!this.customSnippets[language]) {
                        this.customSnippets[language] = {};
                    }
                    Object.assign(this.customSnippets[language], snippets);
                });
            } else {
                // Replace all custom snippets
                this.customSnippets = data.customSnippets;
            }
            
            this.saveCustomSnippets();
            this.registerMonacoSnippets();
            console.log('[SnippetManager] Imported snippets');
            return true;
        } catch (error) {
            console.error('[SnippetManager] Error importing snippets:', error);
            return false;
        }
    }

    showSnippetPanel() {
        const modal = document.createElement('div');
        modal.className = 'snippet-modal';
        modal.innerHTML = `
            <div class="snippet-modal-overlay"></div>
            <div class="snippet-modal-content">
                <div class="snippet-header">
                    <h2>Code Snippets</h2>
                    <button class="snippet-close" onclick="this.closest('.snippet-modal').remove()">×</button>
                </div>
                <div class="snippet-tabs">
                    <button class="snippet-tab active" data-tab="browse">Browse</button>
                    <button class="snippet-tab" data-tab="custom">Custom</button>
                    <button class="snippet-tab" data-tab="create">Create New</button>
                </div>
                <div class="snippet-body">
                    <div class="snippet-tab-content active" id="browseTab">
                        ${this.renderSnippetBrowser()}
                    </div>
                    <div class="snippet-tab-content" id="customTab">
                        ${this.renderCustomSnippets()}
                    </div>
                    <div class="snippet-tab-content" id="createTab">
                        ${this.renderSnippetCreator()}
                    </div>
                </div>
            </div>

            <style>
                .snippet-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .snippet-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.7);
                }

                .snippet-modal-content {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 700px;
                    max-height: 80vh;
                    background: #252526;
                    border: 1px solid #454545;
                    border-radius: 4px;
                    display: flex;
                    flex-direction: column;
                }

                .snippet-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px;
                    border-bottom: 1px solid #3c3c3c;
                }

                .snippet-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .snippet-close {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                }

                .snippet-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .snippet-tabs {
                    display: flex;
                    border-bottom: 1px solid #3c3c3c;
                }

                .snippet-tab {
                    padding: 12px 24px;
                    background: none;
                    border: none;
                    color: #858585;
                    cursor: pointer;
                    font-size: 13px;
                    border-bottom: 2px solid transparent;
                }

                .snippet-tab:hover {
                    color: #ccc;
                }

                .snippet-tab.active {
                    color: #fff;
                    border-bottom-color: #007acc;
                }

                .snippet-body {
                    flex: 1;
                    overflow-y: auto;
                    padding: 16px;
                }

                .snippet-tab-content {
                    display: none;
                }

                .snippet-tab-content.active {
                    display: block;
                }

                .snippet-language-section {
                    margin-bottom: 20px;
                }

                .snippet-language-title {
                    font-size: 14px;
                    font-weight: 600;
                    color: #75beff;
                    margin-bottom: 10px;
                }

                .snippet-item {
                    padding: 10px;
                    background: #2d2d30;
                    border-radius: 3px;
                    margin-bottom: 8px;
                }

                .snippet-item-header {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 4px;
                }

                .snippet-prefix {
                    font-family: 'Consolas', monospace;
                    color: #ce9178;
                    font-weight: 600;
                }

                .snippet-description {
                    font-size: 12px;
                    color: #858585;
                }

                .snippet-body-preview {
                    font-family: 'Consolas', monospace;
                    font-size: 11px;
                    color: #d4d4d4;
                    background: #1e1e1e;
                    padding: 8px;
                    border-radius: 3px;
                    overflow-x: auto;
                    white-space: pre;
                }

                .snippet-form {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .snippet-form input,
                .snippet-form select,
                .snippet-form textarea {
                    padding: 8px 12px;
                    background: #3c3c3c;
                    border: 1px solid #555;
                    border-radius: 3px;
                    color: #d4d4d4;
                    font-size: 13px;
                }

                .snippet-form textarea {
                    font-family: 'Consolas', monospace;
                    min-height: 150px;
                }

                .snippet-form button {
                    padding: 8px 16px;
                    background: #0e639c;
                    border: none;
                    color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 13px;
                }

                .snippet-form button:hover {
                    background: #1177bb;
                }
            </style>
        `;

        document.body.appendChild(modal);

        // Setup tab switching
        modal.querySelectorAll('.snippet-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                modal.querySelectorAll('.snippet-tab').forEach(t => t.classList.remove('active'));
                modal.querySelectorAll('.snippet-tab-content').forEach(c => c.classList.remove('active'));
                tab.classList.add('active');
                modal.querySelector(`#${tab.dataset.tab}Tab`).classList.add('active');
            });
        });

        // Close on overlay click
        modal.querySelector('.snippet-modal-overlay').addEventListener('click', () => {
            modal.remove();
        });
    }

    renderSnippetBrowser() {
        let html = '';
        Object.entries(this.builtInSnippets).forEach(([language, snippets]) => {
            html += `<div class="snippet-language-section">`;
            html += `<div class="snippet-language-title">${language.charAt(0).toUpperCase() + language.slice(1)}</div>`;
            Object.entries(snippets).forEach(([prefix, snippet]) => {
                html += `
                    <div class="snippet-item">
                        <div class="snippet-item-header">
                            <span class="snippet-prefix">${prefix}</span>
                            <span class="snippet-description">${snippet.description}</span>
                        </div>
                        <div class="snippet-body-preview">${snippet.body}</div>
                    </div>
                `;
            });
            html += `</div>`;
        });
        return html || '<p style="color: #858585;">No built-in snippets available.</p>';
    }

    renderCustomSnippets() {
        let html = '';
        Object.entries(this.customSnippets).forEach(([language, snippets]) => {
            html += `<div class="snippet-language-section">`;
            html += `<div class="snippet-language-title">${language.charAt(0).toUpperCase() + language.slice(1)}</div>`;
            Object.entries(snippets).forEach(([prefix, snippet]) => {
                html += `
                    <div class="snippet-item">
                        <div class="snippet-item-header">
                            <span class="snippet-prefix">${prefix}</span>
                            <button onclick="window.snippetManager.removeCustomSnippet('${language}', '${prefix}'); window.snippetManager.showSnippetPanel();" style="background: none; border: none; color: #f48771; cursor: pointer;">Delete</button>
                        </div>
                        <div class="snippet-body-preview">${snippet.body}</div>
                    </div>
                `;
            });
            html += `</div>`;
        });
        return html || '<p style="color: #858585;">No custom snippets yet. Create one in the "Create New" tab!</p>';
    }

    renderSnippetCreator() {
        return `
            <form class="snippet-form" onsubmit="event.preventDefault(); window.snippetManager.createSnippetFromForm(this);">
                <select name="language" required>
                    <option value="">Select Language</option>
                    <option value="javascript">JavaScript</option>
                    <option value="typescript">TypeScript</option>
                    <option value="python">Python</option>
                    <option value="html">HTML</option>
                    <option value="css">CSS</option>
                    <option value="powershell">PowerShell</option>
                    <option value="csharp">C#</option>
                    <option value="cpp">C++</option>
                    <option value="java">Java</option>
                    <option value="go">Go</option>
                    <option value="rust">Rust</option>
                </select>
                <input type="text" name="prefix" placeholder="Snippet prefix (e.g., 'mysnip')" required>
                <input type="text" name="description" placeholder="Description" required>
                <textarea name="body" placeholder="Snippet body (use $1, $2 for placeholders)" required></textarea>
                <button type="submit">Create Snippet</button>
            </form>
        `;
    }

    createSnippetFromForm(form) {
        const formData = new FormData(form);
        const language = formData.get('language');
        const prefix = formData.get('prefix');
        const body = formData.get('body');
        const description = formData.get('description');

        if (this.addCustomSnippet(language, prefix, body, description)) {
            if (window.ide && window.ide.showNotification) {
                window.ide.showNotification(`Snippet '${prefix}' created for ${language}`);
            }
            this.showSnippetPanel(); // Refresh
        }
    }
}

// Create global instance
window.snippetManager = new SnippetManager();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SnippetManager;
}

console.log('[SnippetManager] Snippet system initialized');

