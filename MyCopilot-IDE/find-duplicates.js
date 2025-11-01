const fs = require('fs');
const content = fs.readFileSync('d:\\mycopilot-plus-plus-ide\\index.html', 'utf8');
const scripts = content.match(/<script src="([^"]+)"><\/script>/g) || [];
const seen = {};
const duplicates = [];

scripts.forEach(script => {
    const match = script.match(/src="([^"]+)"/);
    if (match) {
        const path = match[1];
        if (seen[path]) {
            duplicates.push(path);
        } else {
            seen[path] = true;
        }
    }
});

console.log('Duplicates found:');
duplicates.forEach(d => console.log(d));
