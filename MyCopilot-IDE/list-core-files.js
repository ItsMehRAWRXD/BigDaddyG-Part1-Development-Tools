const fs = require('fs');
const index = JSON.parse(fs.readFileSync('D:\\SESSION_INDEX.json', 'utf8'));
console.log('Core Files (first 50):');
index.coreFiles.slice(0, 50).forEach((f, i) => console.log(`${i+1}. ${f}`));
console.log(`\n... ${index.coreFiles.length} total core files`);
