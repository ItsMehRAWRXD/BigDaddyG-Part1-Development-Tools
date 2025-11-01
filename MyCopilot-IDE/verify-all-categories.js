const fs = require('fs');
const index = JSON.parse(fs.readFileSync('D:\\SESSION_INDEX.json', 'utf8'));

const categories = ['coreFiles', 'ideFiles', 'serverFiles', 'webFiles', 'aiFiles', 'configFiles'];

categories.forEach(cat => {
    console.log(`\n=== ${cat.toUpperCase()} (${index[cat].length}) ===`);
    console.log('First 10:');
    index[cat].slice(0, 10).forEach((f, i) => console.log(`  ${i+1}. ${f}`));
    if (index[cat].length > 10) console.log(`  ... and ${index[cat].length - 10} more`);
});

console.log(`\n\nTOTAL: ${categories.reduce((sum, cat) => sum + index[cat].length, 0)} files indexed`);
