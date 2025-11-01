#!/usr/bin/env node
/**
 * Ollama Server Bridge for Cursor IDE
 * Connects Cursor to local Ollama models
 */

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 11438;
const OLLAMA_BASE_URL = 'http://localhost:11434';

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// List available models
app.get('/models', async (req, res) => {
    try {
        const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`);
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching models:', error.message);
        res.status(500).json({ error: 'Failed to fetch models' });
    }
});

// Chat completion endpoint (Cursor-compatible)
app.post('/v1/chat/completions', async (req, res) => {
    try {
        const { messages, model = 'llama2', temperature = 0.7, max_tokens = 1000 } = req.body;
        
        // Convert Cursor format to Ollama format
        const prompt = messages.map(msg => `${msg.role}: ${msg.content}`).join('\n');
        
        const ollamaRequest = {
            model: model,
            prompt: prompt,
            stream: false,
            options: {
                temperature: temperature,
                num_predict: max_tokens
            }
        };

        const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, ollamaRequest);
        
        // Convert Ollama response to Cursor format
        const cursorResponse = {
            id: `chatcmpl-${Date.now()}`,
            object: 'chat.completion',
            created: Math.floor(Date.now() / 1000),
            model: model,
            choices: [{
                index: 0,
                message: {
                    role: 'assistant',
                    content: response.data.response
                },
                finish_reason: 'stop'
            }],
            usage: {
                prompt_tokens: prompt.length,
                completion_tokens: response.data.response.length,
                total_tokens: prompt.length + response.data.response.length
            }
        };

        res.json(cursorResponse);
    } catch (error) {
        console.error('Error in chat completion:', error.message);
        res.status(500).json({ 
            error: 'Failed to generate completion',
            details: error.message 
        });
    }
});

// Text completion endpoint
app.post('/v1/completions', async (req, res) => {
    try {
        const { prompt, model = 'llama2', temperature = 0.7, max_tokens = 1000 } = req.body;
        
        const ollamaRequest = {
            model: model,
            prompt: prompt,
            stream: false,
            options: {
                temperature: temperature,
                num_predict: max_tokens
            }
        };

        const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, ollamaRequest);
        
        const cursorResponse = {
            id: `cmpl-${Date.now()}`,
            object: 'text_completion',
            created: Math.floor(Date.now() / 1000),
            model: model,
            choices: [{
                text: response.data.response,
                index: 0,
                finish_reason: 'stop'
            }],
            usage: {
                prompt_tokens: prompt.length,
                completion_tokens: response.data.response.length,
                total_tokens: prompt.length + response.data.response.length
            }
        };

        res.json(cursorResponse);
    } catch (error) {
        console.error('Error in text completion:', error.message);
        res.status(500).json({ 
            error: 'Failed to generate completion',
            details: error.message 
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Ollama Server Bridge running on port ${PORT}`);
    console.log(`📡 Connecting to Ollama at ${OLLAMA_BASE_URL}`);
    console.log(`🔗 Cursor can now connect to: http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down Ollama Server Bridge...');
    process.exit(0);
});
