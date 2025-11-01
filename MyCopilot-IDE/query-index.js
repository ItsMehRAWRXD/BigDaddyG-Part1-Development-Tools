const fs = require('fs');

const args = process.argv.slice(2);
const query = args[0] || '';

try {
    const summary = JSON.parse(fs.readFileSync('D:\\SESSION_SUMMARY.json', 'utf8'));
    console.log('File Counts:', summary.counts);
    console.log('Total:', Object.values(summary.counts).reduce((a,b)=>a+b,0));
    
    if (query) {
        const index = JSON.parse(fs.readFileSync('D:\\SESSION_INDEX.json', 'utf8'));
        const all = Object.values(index).flat().filter(f => typeof f === 'string');
        const matches = all.filter(f => f.toLowerCase().includes(query.toLowerCase()));
        console.log(`\nMatches for "${query}":`, matches.length);
        matches.slice(0, 20).forEach(m => console.log(m));
        if (matches.length > 20) console.log(`... and ${matches.length - 20} more`);
    }
} catch (e) {
    console.log('Run: node session_indexer.js first');
}
