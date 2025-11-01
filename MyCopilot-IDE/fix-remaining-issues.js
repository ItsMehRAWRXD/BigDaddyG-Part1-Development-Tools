const fs = require('fs');

const fixes = [
    { file: 'd:\\mycopilot-plus-plus-ide\\js\\compilerManager.js', search: /\nmodule\.exports\s*=.+$/gm },
    { file: 'd:\\mycopilot-plus-plus-ide\\js\\compilerScanner.js', search: /\nmodule\.exports\s*=.+$/gm },
    { file: 'd:\\mycopilot-plus-plus-ide\\js\\dependencyMonitor.js', search: /\nmodule\.exports\s*=.+$/gm },
    { file: 'd:\\mycopilot-plus-plus-ide\\js\\projectTemplates.js', search: /\nmodule\.exports\s*=.+$/gm },
    { file: 'd:\\mycopilot-plus-plus-ide\\js\\cloud\\deploymentManager.js', search: /\nmodule\.exports\s*=.+$/gm }
];

fixes.forEach(({ file, search }) => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');
        content = content.replace(search, '');
        fs.writeFileSync(file, content);
        console.log('Fixed:', file);
    }
});

console.log('Done!');
