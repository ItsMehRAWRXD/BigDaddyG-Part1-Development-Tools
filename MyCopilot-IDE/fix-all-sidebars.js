const fs = require('fs');

const files = [
    'd:\\mycopilot-plus-plus-ide\\js\\community\\communitySidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\ai\\automationSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\cloud\\cloudSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\packages\\packageTestingSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\polish\\polishSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\enterprise\\enterpriseSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\advanced\\advancedSidebar.js'
];

files.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');
        
        // Remove require() calls
        content = content.replace(/new \(require\([^)]+\)\)\(ide\)/g, '{}');
        content = content.replace(/require\([^)]+\)/g, '{}');
        
        fs.writeFileSync(file, content);
        console.log('Fixed:', file);
    }
});

console.log('Done!');
