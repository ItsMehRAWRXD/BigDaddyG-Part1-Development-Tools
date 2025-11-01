#!/usr/bin/env node
/**
 * Context Engine for Cursor IDE
 * Manages conversation context and memory
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 11439;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory context storage (in production, use Redis or database)
const contextStore = new Map();

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        activeContexts: contextStore.size
    });
});

// Store context
app.post('/context/:sessionId', (req, res) => {
    try {
        const { sessionId } = req.params;
        const context = req.body;
        
        contextStore.set(sessionId, {
            ...context,
            timestamp: new Date().toISOString(),
            lastAccessed: new Date().toISOString()
        });
        
        res.json({ success: true, sessionId });
            } catch (error) {
        console.error('Error storing context:', error.message);
        res.status(500).json({ error: 'Failed to store context' });
    }
});

// Retrieve context
app.get('/context/:sessionId', (req, res) => {
    try {
        const { sessionId } = req.params;
        const context = contextStore.get(sessionId);
        
        if (context) {
            // Update last accessed time
            context.lastAccessed = new Date().toISOString();
            res.json(context);
        } else {
            res.status(404).json({ error: 'Context not found' });
        }
            } catch (error) {
        console.error('Error retrieving context:', error.message);
        res.status(500).json({ error: 'Failed to retrieve context' });
    }
});

// Clear context
app.delete('/context/:sessionId', (req, res) => {
    try {
        const { sessionId } = req.params;
        const deleted = contextStore.delete(sessionId);
        
        res.json({ success: deleted, sessionId });
    } catch (error) {
        console.error('Error clearing context:', error.message);
        res.status(500).json({ error: 'Failed to clear context' });
    }
});

// List all contexts
app.get('/contexts', (req, res) => {
    try {
        const contexts = Array.from(contextStore.entries()).map(([id, context]) => ({
            sessionId: id,
            timestamp: context.timestamp,
            lastAccessed: context.lastAccessed
        }));
        
        res.json({ contexts });
    } catch (error) {
        console.error('Error listing contexts:', error.message);
        res.status(500).json({ error: 'Failed to list contexts' });
    }
});

// Cleanup old contexts (older than 1 hour)
app.post('/cleanup', (req, res) => {
    try {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        let cleaned = 0;
        
        for (const [sessionId, context] of contextStore.entries()) {
            if (new Date(context.lastAccessed) < oneHourAgo) {
                contextStore.delete(sessionId);
                cleaned++;
            }
        }
        
        res.json({ cleaned, remaining: contextStore.size });
    } catch (error) {
        console.error('Error cleaning up contexts:', error.message);
        res.status(500).json({ error: 'Failed to cleanup contexts' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🧠 Context Engine running on port ${PORT}`);
    console.log(`📚 Managing conversation context and memory`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down Context Engine...');
    process.exit(0);
});
