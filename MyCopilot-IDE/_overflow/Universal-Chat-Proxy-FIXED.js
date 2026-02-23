#!/usr/bin/env node
const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3030;

app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

const PROVIDERS = {
  chatgpt: { name: 'ChatGPT', url: 'https://api.openai.com/v1' },
  claude: { name: 'Claude', url: 'https://api.anthropic.com/v1' },
  kimi: { name: 'Kimi', url: 'https://api.moonshot.cn/v1' },
  gemini: { name: 'Gemini', url: 'https://generativelanguage.googleapis.com/v1' },
  perplexity: { name: 'Perplexity', url: 'https://api.perplexity.ai' }
};

let currentProvider = 'chatgpt';

// Mock responses for development
const mockResponses = [
  "I'm a mock AI response. The real implementation would connect to actual AI services.",
  "This is a placeholder response. Configure your API keys to get real AI responses.",
  "Mock AI: I understand your request. This would be processed by the actual AI service.",
  "Development mode: Real AI integration requires proper API configuration."
];

app.get('/v1/models', (req, res) => {
  const models = Object.keys(PROVIDERS).map(key => ({
    id: key,
    object: 'model',
    created: Date.now(),
    owned_by: PROVIDERS[key].name
  }));

  res.json({ object: 'list', data: models });
});

app.post('/v1/chat/completions', async (req, res) => {
  try {
    const { messages, model, stream = false } = req.body;
    const userMessage = messages?.filter(m => m.role === 'user').pop()?.content || 'Hello';
    const provider = model && PROVIDERS[model] ? model : currentProvider;

    // Mock response for development
    const mockResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
    
    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const chunk = {
        id: 'chatcmpl-' + Date.now(),
        object: 'chat.completion.chunk',
        created: Math.floor(Date.now() / 1000),
        model: provider,
        choices: [{
          index: 0,
          delta: { role: 'assistant', content: mockResponse },
          finish_reason: 'stop'
        }]
      };

      res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
    } else {
      res.json({
        id: 'chatcmpl-' + Date.now(),
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: provider,
        choices: [{
          index: 0,
          message: { role: 'assistant', content: mockResponse },
          finish_reason: 'stop'
        }],
        usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
      });
    }
  } catch (error) {
    res.status(500).json({ 
      error: { message: error.message, type: 'proxy_error', code: 'provider_error' } 
    });
  }
});

app.post('/v1/provider', (req, res) => {
  const { provider } = req.body;
  if (PROVIDERS[provider]) {
    currentProvider = provider;
    res.json({ success: true, provider, name: PROVIDERS[provider].name });
  } else {
    res.status(400).json({ error: 'Unknown provider' });
  }
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    currentProvider,
    providers: Object.keys(PROVIDERS).map(key => ({ name: key, status: 'ready' }))
  });
});

app.listen(PORT, () => {
  console.log(`Universal Chat Proxy running on http://localhost:${PORT}`);
  console.log('Available providers:', Object.keys(PROVIDERS).join(', '));
});