#!/usr/bin/env node
/**
 * Ollama Proxy Server for Cursor IDE
 * Enhanced proxy with better error handling and Windows compatibility
 */

const express = require('express');
const axios = require('axios');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 11438;
const OLLAMA_BASE_URL = 'http://localhost:11434';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Logging setup
const logDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

const logFile = path.join(logDir, 'ollama-proxy.log');
const log = (message) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;
    console.log(logMessage.trim());
    fs.appendFileSync(logFile, logMessage);
};

// Health check endpoint
app.get('/health', async (req, res) => {
    try {
        // Check if Ollama is running
        const ollamaResponse = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 5000 });
        res.json({ 
            status: 'healthy', 
            timestamp: new Date().toISOString(),
            ollama: 'connected',
            models: ollamaResponse.data.models?.length || 0
        });
    } catch (error) {
        log(`Health check failed: ${error.message}`);
        res.status(503).json({ 
            status: 'unhealthy', 
            timestamp: new Date().toISOString(),
            ollama: 'disconnected',
            error: error.message
        });
    }
});

// List available models
app.get('/models', async (req, res) => {
    try {
        const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 10000 });
        log(`Fetched ${response.data.models?.length || 0} models`);
        res.json(response.data);
    } catch (error) {
        log(`Error fetching models: ${error.message}`);
        res.status(500).json({ error: 'Failed to fetch models', details: error.message });
    }
});

// Chat completion endpoint (Cursor-compatible)
app.post('/v1/chat/completions', async (req, res) => {
    try {
        const { messages, model = 'llama2', temperature = 0.7, max_tokens = 1000, stream = false } = req.body;
        
        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'Messages array is required' });
        }

        // Convert Cursor format to Ollama format
        const prompt = messages.map(msg => `${msg.role}: ${msg.content}`).join('\n');
        
        const ollamaRequest = {
            model: model,
            prompt: prompt,
            stream: stream,
            options: {
                temperature: temperature,
                num_predict: max_tokens
            }
        };

        log(`Generating completion with model: ${model}, temperature: ${temperature}, max_tokens: ${max_tokens}`);

        if (stream) {
            // Handle streaming response
            res.setHeader('Content-Type', 'text/plain');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');
            
            const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, ollamaRequest, {
                responseType: 'stream',
                timeout: 300000 // 5 minutes for long responses
            });
            
            response.data.on('data', (chunk) => {
                try {
                    const lines = chunk.toString().split('\n').filter(line => line.trim());
                    for (const line of lines) {
                        const data = JSON.parse(line);
                        if (data.response) {
                            res.write(data.response);
                        }
                    }
                } catch (e) {
                    // Ignore parsing errors for partial chunks
                }
            });
            
            response.data.on('end', () => {
                res.end();
            });
            
            response.data.on('error', (error) => {
                log(`Streaming error: ${error.message}`);
                res.status(500).end();
            });
        } else {
            // Handle non-streaming response
            const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, ollamaRequest, {
                timeout: 300000 // 5 minutes for long responses
            });
            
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
                    prompt_tokens: Math.ceil(prompt.length / 4), // Rough estimation
                    completion_tokens: Math.ceil(response.data.response.length / 4),
                    total_tokens: Math.ceil((prompt.length + response.data.response.length) / 4)
                }
            };

            log(`Generated completion: ${response.data.response.length} characters`);
            res.json(cursorResponse);
        }
    } catch (error) {
        log(`Error in chat completion: ${error.message}`);
        res.status(500).json({ 
            error: 'Failed to generate completion',
            details: error.message,
            type: error.code || 'unknown'
        });
    }
});

// Text completion endpoint
app.post('/v1/completions', async (req, res) => {
    try {
        const { prompt, model = 'llama2', temperature = 0.7, max_tokens = 1000, stream = false } = req.body;
        
        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }
        
        const ollamaRequest = {
            model: model,
            prompt: prompt,
            stream: stream,
            options: {
                temperature: temperature,
                num_predict: max_tokens
            }
        };

        log(`Generating text completion with model: ${model}`);

        if (stream) {
            // Handle streaming response
            res.setHeader('Content-Type', 'text/plain');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');
            
            const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, ollamaRequest, {
                responseType: 'stream',
                timeout: 300000
            });
            
            response.data.on('data', (chunk) => {
                try {
                    const lines = chunk.toString().split('\n').filter(line => line.trim());
                    for (const line of lines) {
                        const data = JSON.parse(line);
                        if (data.response) {
                            res.write(data.response);
                        }
                    }
                } catch (e) {
                    // Ignore parsing errors for partial chunks
                }
            });
            
            response.data.on('end', () => {
                res.end();
            });
            
            response.data.on('error', (error) => {
                log(`Streaming error: ${error.message}`);
                res.status(500).end();
            });
        } else {
            const response = await axios.post(`${OLLAMA_BASE_URL}/api/generate`, ollamaRequest, {
                timeout: 300000
            });
            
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
                    prompt_tokens: Math.ceil(prompt.length / 4),
                    completion_tokens: Math.ceil(response.data.response.length / 4),
                    total_tokens: Math.ceil((prompt.length + response.data.response.length) / 4)
                }
            };

            log(`Generated text completion: ${response.data.response.length} characters`);
            res.json(cursorResponse);
        }
    } catch (error) {
        log(`Error in text completion: ${error.message}`);
        res.status(500).json({ 
            error: 'Failed to generate completion',
            details: error.message,
            type: error.code || 'unknown'
        });
    }
});

// Model info endpoint
app.get('/v1/models', async (req, res) => {
    try {
        const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 10000 });
        const models = response.data.models?.map(model => ({
            id: model.name,
            object: 'model',
            created: Math.floor(new Date(model.modified_at).getTime() / 1000),
            owned_by: 'ollama',
            size: model.size
        })) || [];
        
        res.json({ object: 'list', data: models });
    } catch (error) {
        log(`Error fetching model info: ${error.message}`);
        res.status(500).json({ error: 'Failed to fetch model info', details: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    log(`[SUCCESS] Ollama Proxy Server running on port ${PORT}`);
    log(`[INFO] Connecting to Ollama at ${OLLAMA_BASE_URL}`);
    log(`[INFO] Cursor can now connect to: http://localhost:${PORT}`);
    log(`[INFO] Logs will be written to: ${logFile}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    log('[INFO] Shutting down Ollama Proxy Server...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    log('[INFO] Received SIGTERM, shutting down gracefully...');
    process.exit(0);
});

// Error handling
process.on('uncaughtException', (error) => {
    log(`[ERROR] Uncaught Exception: ${error.message}`);
    log(`[ERROR] Stack: ${error.stack}`);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    log(`[ERROR] Unhandled Rejection at: ${promise}, reason: ${reason}`);
});
