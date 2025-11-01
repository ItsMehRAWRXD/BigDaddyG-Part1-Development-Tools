// Multi-AI Aggregator Server for Cursor Extensions
// This server provides a unified API for multiple AI services

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 3003;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Chat endpoint for different AI services
app.post('/chat/:service', async (req, res) => {
    const { service } = req.params;
    const { message } = req.body;

    try {
        let response;

        switch(service) {
            case 'chatgpt':
            case 'amazonq':
            case 'claude':
            case 'gemini':
            case 'kimi':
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
        console.error(Error calling :, error.message);
        res.status(500).json({
            error: error.message,
            service: service
        });
    }
});

// Function to call Ollama
async function callOllama(message) {
    try {
        const response = await axios.post('http://localhost:11434/api/generate', {
            model: 'llama3.2',
            prompt: message,
            stream: false
        });

        return response.data.response;
    } catch (error) {
        throw new Error(Ollama error: );
    }
}

app.listen(PORT, () => {
    console.log(🚀 Multi-AI Aggregator Server running on port );
    console.log(📡 Health check: http://localhost:/health);
});

module.exports = app;
