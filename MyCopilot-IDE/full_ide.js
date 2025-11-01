#!/usr/bin/env node

const { TextEditor } = require('./components/text_editor');
const { SyntaxHighlighter } = require('./components/syntax_highlighter');
const { AgenticCopilot } = require('./components/agentic_copilot');

class FullIDE {
    constructor() {
        this.editor = new TextEditor();
        this.highlighter = new SyntaxHighlighter();
        this.copilot = new AgenticCopilot();
        
        console.log('🚀 MyCopilot IDE Ready');
        console.log('Commands: open <file>, save, complete, exit');
    }

    async run() {
        const readline = require('readline');
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        while (true) {
            const input = await new Promise(resolve => rl.question('> ', resolve));
            
            if (input === 'exit') break;
            
            const [cmd, ...args] = input.split(' ');
            
            switch (cmd) {
                case 'open':
                    const content = this.editor.openFile(args[0]);
                    console.log(this.highlighter.highlight(content, 'javascript'));
                    break;
                case 'complete':
                    const completion = await this.copilot.complete(args.join(' '), { line: 0, character: args.join(' ').length });
                    console.log('Completion:', completion);
                    break;
                case 'save':
                    console.log('File saved');
                    break;
                default:
                    console.log('Unknown command');
            }
        }
        
        rl.close();
    }
}

if (require.main === module) {
    const ide = new FullIDE();
    ide.run();
}

module.exports = { FullIDE };