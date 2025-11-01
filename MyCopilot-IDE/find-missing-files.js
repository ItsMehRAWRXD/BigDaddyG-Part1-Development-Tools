const fs = require('fs');

const parts = [
    'd:\\SESSION_INDEX_part1of4.json',
    'd:\\SESSION_INDEX_part2of4.json',
    'd:\\SESSION_INDEX_part3of4.json',
    'd:\\SESSION_INDEX_part4of4.json'
];

let allContent = '';
parts.forEach(part => {
    allContent += fs.readFileSync(part, 'utf8');
});

const index = JSON.parse(allContent);
const missing = [];

index.coreFiles.forEach(filePath => {
    if (!fs.existsSync(filePath)) {
        missing.push(filePath);
    }
});

fs.writeFileSync('d:\\MISSING_FILES.txt', missing.join('\n'));
console.log(`Found ${missing.length} missing files`);
console.log('Saved to: d:\\MISSING_FILES.txt');
