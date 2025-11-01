/**
 * REAL File Search Backend - NO SIMULATIONS!
 * Actually searches files on disk with regex support
 */

const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Recursively get all files in directory
async function getAllFiles(dir, options = {}) {
    const {
        include = [],
        exclude = ['node_modules', '.git', 'dist', 'build', '.vs', 'bin', 'obj'],
        maxDepth = 10,
        currentDepth = 0
    } = options;
    
    if (currentDepth >= maxDepth) return [];
    
    let files = [];
    
    try {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        
        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            
            // Skip excluded directories
            if (exclude.some(pattern => entry.name.includes(pattern))) {
                continue;
            }
            
            if (entry.isDirectory()) {
                const subFiles = await getAllFiles(fullPath, {
                    ...options,
                    currentDepth: currentDepth + 1
                });
                files = files.concat(subFiles);
            } else if (entry.isFile()) {
                // Check include patterns
                if (include.length === 0 || include.some(pattern => {
                    if (pattern.startsWith('*.')) {
                        return entry.name.endsWith(pattern.substring(1));
                    }
                    return entry.name.includes(pattern);
                })) {
                    files.push(fullPath);
                }
            }
        }
    } catch (error) {
        console.error(`[Search] Error reading ${dir}:`, error.message);
    }
    
    return files;
}

// Search in file content
async function searchInFile(filePath, pattern, options = {}) {
    const {
        caseSensitive = false,
        wholeWord = false,
        useRegex = false,
        contextLines = 0
    } = options;
    
    try {
        const content = await fs.readFile(filePath, 'utf8');
        const lines = content.split('\n');
        const matches = [];
        
        let regex;
        if (useRegex) {
            try {
                regex = new RegExp(pattern, caseSensitive ? 'g' : 'gi');
            } catch (e) {
                return { error: `Invalid regex: ${e.message}` };
            }
        } else {
            const escapedPattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const flags = caseSensitive ? 'g' : 'gi';
            regex = wholeWord 
                ? new RegExp(`\\b${escapedPattern}\\b`, flags)
                : new RegExp(escapedPattern, flags);
        }
        
        lines.forEach((line, index) => {
            const matchesInLine = [];
            let match;
            
            // Find all matches in line
            while ((match = regex.exec(line)) !== null) {
                matchesInLine.push({
                    start: match.index,
                    end: match.index + match[0].length,
                    text: match[0]
                });
                
                // Prevent infinite loop with zero-length matches
                if (match.index === regex.lastIndex) {
                    regex.lastIndex++;
                }
            }
            
            if (matchesInLine.length > 0) {
                const lineNumber = index + 1;
                const context = {
                    before: [],
                    after: []
                };
                
                // Add context lines if requested
                if (contextLines > 0) {
                    for (let i = Math.max(0, index - contextLines); i < index; i++) {
                        context.before.push({ line: i + 1, content: lines[i] });
                    }
                    for (let i = index + 1; i < Math.min(lines.length, index + 1 + contextLines); i++) {
                        context.after.push({ line: i + 1, content: lines[i] });
                    }
                }
                
                matches.push({
                    lineNumber,
                    lineContent: line,
                    matches: matchesInLine,
                    context
                });
            }
        });
        
        return { matches };
    } catch (error) {
        return { error: error.message };
    }
}

// Main search endpoint
app.post('/api/search', async (req, res) => {
    const {
        path: searchPath,
        pattern,
        caseSensitive = false,
        wholeWord = false,
        useRegex = false,
        include = [],
        exclude = ['node_modules', '.git', 'dist', 'build'],
        contextLines = 0,
        maxResults = 1000
    } = req.body;
    
    if (!searchPath || !pattern) {
        return res.status(400).json({ error: 'Missing path or pattern' });
    }
    
    console.log(`[Search] Searching for "${pattern}" in ${searchPath}`);
    
    try {
        // Get all files
        const includePatterns = include ? (Array.isArray(include) ? include : include.split(',').map(s => s.trim())) : [];
        const excludePatterns = exclude ? (Array.isArray(exclude) ? exclude : exclude.split(',').map(s => s.trim())) : [];
        
        const files = await getAllFiles(searchPath, {
            include: includePatterns,
            exclude: excludePatterns
        });
        
        console.log(`[Search] Found ${files.length} files to search`);
        
        // Search in each file
        const results = [];
        let totalMatches = 0;
        
        for (const file of files) {
            if (totalMatches >= maxResults) break;
            
            const searchResult = await searchInFile(file, pattern, {
                caseSensitive,
                wholeWord,
                useRegex,
                contextLines
            });
            
            if (searchResult.matches && searchResult.matches.length > 0) {
                results.push({
                    file,
                    fileName: path.basename(file),
                    relativePath: path.relative(searchPath, file),
                    matches: searchResult.matches
                });
                
                totalMatches += searchResult.matches.length;
            }
        }
        
        console.log(`[Search] Found ${totalMatches} matches in ${results.length} files`);
        
        res.json({
            success: true,
            results,
            totalMatches,
            filesSearched: files.length,
            filesWithMatches: results.length
        });
        
    } catch (error) {
        console.error('[Search] Error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Search and replace
app.post('/api/search/replace', async (req, res) => {
    const {
        path: searchPath,
        pattern,
        replacement,
        caseSensitive = false,
        wholeWord = false,
        useRegex = false,
        include = [],
        exclude = ['node_modules', '.git', 'dist', 'build'],
        dryRun = true
    } = req.body;
    
    if (!searchPath || !pattern || replacement === undefined) {
        return res.status(400).json({ error: 'Missing path, pattern, or replacement' });
    }
    
    console.log(`[Search] Replace "${pattern}" with "${replacement}" in ${searchPath} (dry run: ${dryRun})`);
    
    try {
        const includePatterns = include ? (Array.isArray(include) ? include : include.split(',').map(s => s.trim())) : [];
        const excludePatterns = exclude ? (Array.isArray(exclude) ? exclude : exclude.split(',').map(s => s.trim())) : [];
        
        const files = await getAllFiles(searchPath, {
            include: includePatterns,
            exclude: excludePatterns
        });
        
        const results = [];
        
        for (const file of files) {
            const content = await fs.readFile(file, 'utf8');
            
            let regex;
            if (useRegex) {
                regex = new RegExp(pattern, caseSensitive ? 'g' : 'gi');
            } else {
                const escapedPattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const flags = caseSensitive ? 'g' : 'gi';
                regex = wholeWord 
                    ? new RegExp(`\\b${escapedPattern}\\b`, flags)
                    : new RegExp(escapedPattern, flags);
            }
            
            const newContent = content.replace(regex, replacement);
            
            if (newContent !== content) {
                const matchCount = (content.match(regex) || []).length;
                
                results.push({
                    file,
                    fileName: path.basename(file),
                    matchCount
                });
                
                if (!dryRun) {
                    await fs.writeFile(file, newContent, 'utf8');
                }
            }
        }
        
        res.json({
            success: true,
            filesModified: results.length,
            results,
            dryRun
        });
        
    } catch (error) {
        console.error('[Search] Replace error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get file content
app.post('/api/search/file', async (req, res) => {
    const { path: filePath } = req.body;
    
    try {
        const content = await fs.readFile(filePath, 'utf8');
        const stats = await fs.stat(filePath);
        
        res.json({
            success: true,
            content,
            size: stats.size,
            modified: stats.mtime
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// List directory
app.post('/api/search/list', async (req, res) => {
    const { path: dirPath } = req.body;
    
    try {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        
        const items = entries.map(entry => ({
            name: entry.name,
            type: entry.isDirectory() ? 'directory' : 'file',
            path: path.join(dirPath, entry.name)
        }));
        
        res.json({ success: true, items });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'Search Backend', port: PORT });
});

app.listen(PORT, () => {
    console.log(`[Search Backend] Running on http://localhost:${PORT}`);
    console.log('[Search Backend] REAL file search - NO SIMULATIONS!');
});

