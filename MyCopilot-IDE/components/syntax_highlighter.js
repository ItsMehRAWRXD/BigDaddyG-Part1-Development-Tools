class SyntaxHighlighter {
    constructor() {
        this.languages = {
            javascript: { keywords: ['const', 'let', 'var', 'function', 'class', 'async', 'await', 'return'], strings: /["'`].*?["'`]/g, comments: /\/\/.*$/gm },
            python: { keywords: ['def', 'class', 'import', 'from', 'return', 'if', 'else', 'for', 'while'], strings: /["'].*?["']/g, comments: /#.*$/gm }
        };
    }

    highlight(code, language) {
        const lang = this.languages[language];
        if (!lang) return code;

        let highlighted = code;
        lang.keywords.forEach(kw => {
            highlighted = highlighted.replace(new RegExp(`\\b${kw}\\b`, 'g'), `\x1b[35m${kw}\x1b[0m`);
        });
        highlighted = highlighted.replace(lang.strings, match => `\x1b[32m${match}\x1b[0m`);
        highlighted = highlighted.replace(lang.comments, match => `\x1b[90m${match}\x1b[0m`);
        
        return highlighted;
    }
}

module.exports = { SyntaxHighlighter };
