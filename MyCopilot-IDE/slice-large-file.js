const fs = require('fs');
const path = require('path');

const filePath = process.argv[2];
if (!filePath) {
    console.log('Usage: node slice-large-file.js <file-path>');
    process.exit(1);
}

const content = fs.readFileSync(filePath, 'utf8');
const maxSize = 150000; // 150KB chunks
const totalParts = Math.ceil(content.length / maxSize);

console.log(`File size: ${content.length} bytes`);
console.log(`Splitting into ${totalParts} parts...`);

for (let i = 0; i < totalParts; i++) {
    const start = i * maxSize;
    const end = Math.min(start + maxSize, content.length);
    const chunk = content.substring(start, end);
    
    const ext = path.extname(filePath);
    const base = path.basename(filePath, ext);
    const dir = path.dirname(filePath);
    const outputPath = path.join(dir, `${base}_part${i+1}of${totalParts}${ext}`);
    
    fs.writeFileSync(outputPath, chunk, 'utf8');
    console.log(`Created: ${outputPath} (${chunk.length} bytes)`);
}

console.log(`\nDone! Created ${totalParts} files.`);
