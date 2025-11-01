const fs = require('fs');

class TextEditor {
    constructor() {
        this.openFiles = new Map();
        this.activeFile = null;
    }

    openFile(filePath) {
        if (!this.openFiles.has(filePath)) {
            const content = fs.readFileSync(filePath, 'utf8');
            this.openFiles.set(filePath, { content, modified: false });
        }
        this.activeFile = filePath;
        return this.openFiles.get(filePath).content;
    }

    saveFile(filePath, content) {
        fs.writeFileSync(filePath, content);
        this.openFiles.set(filePath, { content, modified: false });
    }

    closeFile(filePath) {
        this.openFiles.delete(filePath);
        if (this.activeFile === filePath) this.activeFile = null;
    }
}

module.exports = { TextEditor };
