const fs = require('fs');
const path = require('path');

function fixFile(filePath) {
    if (!fs.existsSync(filePath)) return false;
    
    let content = fs.readFileSync(filePath, 'utf8');
    const original = content;
    
    // Remove module.exports
    content = content.replace(/\nmodule\.exports\s*=\s*.+;?\s*$/gm, '');
    content = content.replace(/module\.exports\s*=\s*.+;?\s*\n/gm, '');
    
    if (content !== original) {
        fs.writeFileSync(filePath, content);
        return true;
    }
    return false;
}

const files = [
    'd:\\mycopilot-plus-plus-ide\\js\\compilerManager.js',
    'd:\\mycopilot-plus-plus-ide\\js\\compilerScanner.js',
    'd:\\mycopilot-plus-plus-ide\\js\\dependencyMonitor.js',
    'd:\\mycopilot-plus-plus-ide\\js\\projectTemplates.js',
    'd:\\mycopilot-plus-plus-ide\\js\\deployment\\deploymentManager.js',
    'd:\\mycopilot-plus-plus-ide\\js\\cloud\\deploymentManager.js'
];

let fixed = 0;
files.forEach(file => {
    if (fixFile(file)) {
        console.log('Fixed:', file);
        fixed++;
    }
});

console.log(`Fixed ${fixed} files`);
