// Multi-AI Aggregator Server for Cursor Extensions
// Fixed version with proper error handling

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3003;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        services: ['ollama', 'chatgpt', 'claude', 'gemini', 'kimi']
    });
});

// Chat endpoint for different AI services
app.post('/chat/:service', async (req, res) => {
    const { service } = req.params;
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        let response;

        switch(service.toLowerCase()) {
            case 'chatgpt':
            case 'amazonq':
            case 'claude':
            case 'gemini':
            case 'kimi':
            case 'ollama':
                // Forward to Ollama for now (can be extended for other services)
                response = await callOllama(message);
                break;
            default:
                response = await callOllama(message);
        }

        res.json({
            service: service,
            response: response,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error(`Error calling ${service}:`, error.message);
        res.status(500).json({
            error: error.message,
            service: service,
            fallback: `I apologize, but I'm unable to connect to the ${service} service right now. Please try again later or contact support if the issue persists.`
        });
    }
});

// Function to call Ollama
async function callOllama(message) {
    try {
        const response = await axios.post('http://localhost:11434/api/generate', {
            model: 'llama3.2',
            prompt: message,
            stream: false,
            options: {
                temperature: 0.7,
                num_predict: 500
            }
        }, {
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        return response.data.response || 'No response generated';
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            throw new Error('Ollama server is not running. Please start Ollama first.');
        } else if (error.response) {
            throw new Error(`Ollama API error: ${error.response.status} - ${error.response.data?.error || 'Unknown error'}`);
        } else {
            throw new Error(`Network error: ${error.message}`);
        }
    }
}

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({
        error: 'Internal server error',
        message: error.message
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Not found',
        message: `Endpoint ${req.originalUrl} not found`
    });
});

const server = app.listen(PORT, () => {
    console.log(`🚀 Multi-AI Aggregator Server running on port ${PORT}`);
    console.log(`📡 Health check: http://localhost:${PORT}/health`);
    console.log(`💬 Chat API: http://localhost:${PORT}/chat/{service}`);
    console.log(`🔧 Available services: chatgpt, amazonq, claude, gemini, kimi, ollama`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('Shutting down Multi-AI server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

module.exports = app;
