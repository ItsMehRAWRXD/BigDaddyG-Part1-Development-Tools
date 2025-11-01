const http = require('http');
const path = require('path');
const fs = require('fs');

class RawRZContextEngine {
    constructor() {
        this.port = 11440;
        this.vectorDB = new Map(); // Simple in-memory store - replace with LanceDB/Qdrant
        this.codeIndex = new Map();
        this.requestCount = 0;
    }

    start() {
        const server = http.createServer(async (req, res) => {
            this.requestCount++;
            
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET');
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

            if (req.method === 'OPTIONS') {
                res.end();
                return;
            }

            if (req.method === 'GET' && req.url === '/health') {
                res.end(JSON.stringify({ 
                    status: 'healthy', 
                    requests: this.requestCount,
                    indexedFiles: this.codeIndex.size,
                    vectorEntries: this.vectorDB.size
                }));
                return;
            }

            if (req.method === 'POST' && req.url === '/context') {
                await this.handleContext(req, res);
            } else if (req.method === 'POST' && req.url === '/learn') {
                await this.handleLearn(req, res);
            } else {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: 'Not found' }));
            }
        });

        server.listen(this.port, () => {
            console.log(`🧠 RawrZ Context Engine running on http://localhost:${this.port}`);
            console.log(`📚 Ready for codebase learning and context retrieval`);
        });
    }

    async handleContext(req, res) {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', async () => {
            try {
                const { query, currentFile, language, maxResults = 5 } = JSON.parse(body);
                
                const relevantContext = this.findRelevantContext(query, language, maxResults);
                
                res.end(JSON.stringify({
                    context: relevantContext,
                    totalResults: relevantContext.split('\n\n').length,
                    query: query.substring(0, 100) + '...'
                }));
            } catch (error) {
                console.error('Context retrieval error:', error);
                res.statusCode = 500;
                res.end(JSON.stringify({ error: error.message }));
            }
        });
    }

    async handleLearn(req, res) {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', async () => {
            try {
                const { files } = JSON.parse(body);
                let indexed = 0;
                
                for (const fileJson of files) {
                    try {
                        const fileData = JSON.parse(fileJson);
                        await this.indexFile(fileData);
                        indexed++;
                    } catch (err) {
                        console.warn('Failed to index file:', err);
                    }
                }
                
                res.end(JSON.stringify({ 
                    success: true, 
                    indexed: indexed,
                    totalFiles: this.codeIndex.size,
                    totalChunks: this.vectorDB.size
                }));
            } catch (error) {
                console.error('Learning error:', error);
                res.statusCode = 500;
                res.end(JSON.stringify({ error: error.message }));
            }
        });
    }

    indexFile(fileData) {
        const { path: filePath, content, language } = fileData;
        
        // Simple indexing - replace with proper embeddings
        const chunks = this.chunkCode(content, filePath, language);
        
        chunks.forEach(chunk => {
            const key = this.generateEmbedding(chunk.content);
            this.vectorDB.set(key, chunk);
        });
        
        this.codeIndex.set(filePath, { content, language, chunks: chunks.length });
        
        console.log(`📖 Indexed: ${path.basename(filePath)} (${language}) - ${chunks.length} chunks`);
    }

    findRelevantContext(query, language, maxResults) {
        const queryEmbedding = this.generateEmbedding(query);
        const results = [];
        
        // Simple similarity search - replace with proper vector search
        for (const [key, chunk] of this.vectorDB.entries()) {
            if (chunk.language === language) {
                const similarity = this.cosineSimilarity(queryEmbedding, key);
                results.push({ chunk, similarity });
            }
        }
        
        results.sort((a, b) => b.similarity - a.similarity);
        
        if (results.length === 0) {
            return `// No relevant context found for ${language} code`;
        }
        
        return results.slice(0, maxResults)
            .map(result => `// From ${path.basename(result.chunk.filePath)}:${result.chunk.lineStart}-${result.chunk.lineEnd}\n${result.chunk.content}`)
            .join('\n\n');
    }

    chunkCode(content, filePath, language) {
        const lines = content.split('\n');
        const chunks = [];
        const chunkSize = 15; // lines per chunk
        
        for (let i = 0; i < lines.length; i += chunkSize) {
            const chunkLines = lines.slice(i, i + chunkSize);
            chunks.push({
                content: chunkLines.join('\n'),
                filePath,
                language,
                lineStart: i + 1,
                lineEnd: i + chunkLines.length
            });
        }
        
        return chunks;
    }

    generateEmbedding(text) {
        // Simple mock embedding - replace with sentence-transformers
        const words = text.toLowerCase()
            .split(/\W+/)
            .filter(w => w.length > 2)
            .filter(w => !['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'its', 'may', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'man', 'men', 'put', 'say', 'she', 'too', 'use'].includes(w));
        
        const uniqueWords = [...new Set(words)];
        return uniqueWords.sort().join('|'); // Mock embedding key
    }

    cosineSimilarity(a, b) {
        // Mock similarity - replace with proper vector math
        const aWords = a.split('|');
        const bWords = b.split('|');
        const intersection = aWords.filter(word => bWords.includes(word));
        const union = [...new Set([...aWords, ...bWords])];
        
        if (union.length === 0) return 0;
        return intersection.length / union.length;
    }
}

// Start context engine
const engine = new RawRZContextEngine();
engine.start();

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down RawrZ Context Engine...');
    process.exit(0);
});
