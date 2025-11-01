#!/usr/bin/env node
/**
 * Kimi Free Chat Proxy - OpenAI-compatible API wrapper
 * 
 * This creates a local API server that:
 * 1. Uses Puppeteer to access kimi.com's FREE chat interface
 * 2. Exposes an OpenAI-compatible endpoint at localhost:3030
 * 3. Works with Cursor's Multi-AI extension (no API key needed!)
 * 
 * Usage:
 *   node Kimi-Free-Chat-Proxy.js
 * 
 * Then in Cursor settings.json:
 *   "multiAI.preferredAI": "custom",
 *   "multiAI.serverUrl": "http://localhost:3030/v1",
 *   "multiAI.apiKey": "not-needed"
 */

const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');

const app = express();
const PORT = 3030;

app.use(cors());
app.use(express.json());

let browser = null;
let page = null;

// Initialize browser
async function initBrowser() {
    if (!browser) {
        console.log('[INIT] Launching headless browser...');
        browser = await puppeteer.launch({
            headless: 'new',
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-blink-features=AutomationControlled'
            ]
        });
        
        page = await browser.newPage();
        
        // Set realistic user agent
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
        
        // Navigate to Kimi
        console.log('[INIT] Loading kimi.com...');
        await page.goto('https://kimi.moonshot.cn/', {
            waitUntil: 'networkidle2',
            timeout: 30000
        });
        
        console.log('[SUCCESS] Browser ready!');
    }
    return page;
}

// Send message to Kimi and get response
async function sendToKimi(message) {
    try {
        const page = await initBrowser();
        
        // Find and click textarea
        await page.waitForSelector('textarea', { timeout: 10000 });
        
        // Type message
        await page.type('textarea', message);
        
        // Send (usually Enter or a button)
        await page.keyboard.press('Enter');
        
        // Wait for response
        await page.waitForTimeout(2000);
        
        // Extract response (adjust selector based on Kimi's actual DOM)
        const response = await page.evaluate(() => {
            const messages = document.querySelectorAll('[class*="message"]');
            if (messages.length > 0) {
                return messages[messages.length - 1].textContent;
            }
            return 'Response received';
        });
        
        return response || 'No response captured';
        
    } catch (error) {
        console.error('[ERROR] Kimi interaction failed:', error.message);
        return `Error: ${error.message}`;
    }
}

// OpenAI-compatible endpoints
app.get('/v1/models', (req, res) => {
    res.json({
        object: 'list',
        data: [
            {
                id: 'kimi-free',
                object: 'model',
                created: Date.now(),
                owned_by: 'moonshot'
            }
        ]
    });
});

app.post('/v1/chat/completions', async (req, res) => {
    try {
        const { messages, stream = false } = req.body;
        
        // Extract last user message
        const userMessage = messages.find(m => m.role === 'user')?.content || 'Hello';
        
        console.log(`[REQUEST] User: ${userMessage.substring(0, 50)}...`);
        
        // Get response from Kimi
        const kimiResponse = await sendToKimi(userMessage);
        
        console.log(`[RESPONSE] Kimi: ${kimiResponse.substring(0, 50)}...`);
        
        if (stream) {
            // SSE streaming response
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');
            
            const chunk = {
                id: 'chatcmpl-' + Date.now(),
                object: 'chat.completion.chunk',
                created: Math.floor(Date.now() / 1000),
                model: 'kimi-free',
                choices: [{
                    index: 0,
                    delta: { role: 'assistant', content: kimiResponse },
                    finish_reason: 'stop'
                }]
            };
            
            res.write(`data: ${JSON.stringify(chunk)}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
        } else {
            // Standard JSON response
            res.json({
                id: 'chatcmpl-' + Date.now(),
                object: 'chat.completion',
                created: Math.floor(Date.now() / 1000),
                model: 'kimi-free',
                choices: [{
                    index: 0,
                    message: {
                        role: 'assistant',
                        content: kimiResponse
                    },
                    finish_reason: 'stop'
                }],
                usage: {
                    prompt_tokens: 0,
                    completion_tokens: 0,
                    total_tokens: 0
                }
            });
        }
        
    } catch (error) {
        console.error('[ERROR] Request failed:', error);
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', browser: browser ? 'ready' : 'not initialized' });
});

// Cleanup on exit
process.on('SIGINT', async () => {
    console.log('\n[CLEANUP] Shutting down...');
    if (browser) {
        await browser.close();
    }
    process.exit(0);
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════════╗
║  Kimi Free Chat Proxy - Running on http://localhost:${PORT}     ║
╚════════════════════════════════════════════════════════════════╝

[CONFIG] Set in Cursor settings.json:
  "multiAI.preferredAI": "custom",
  "multiAI.serverUrl": "http://localhost:${PORT}/v1",
  "multiAI.apiKey": "not-needed"

[STATUS] Waiting for requests...
[INFO] No API key needed - uses free Kimi chat!
`);
    
    // Pre-initialize browser
    initBrowser().catch(err => {
        console.error('[ERROR] Failed to initialize browser:', err.message);
    });
});

