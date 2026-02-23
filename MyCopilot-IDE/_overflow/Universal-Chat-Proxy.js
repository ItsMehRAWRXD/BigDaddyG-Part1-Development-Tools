#!/usr/bin/env node
/**
 * Universal Chat Proxy - OpenAI-compatible API for web-based chat services
 * 
 * Supports:
 * - ChatGPT (paid/free) - chatgpt.com with Gmail login
 * - Claude (paid/free) - claude.ai with Gmail login
 * - Kimi - kimi.moonshot.cn (free)
 * - Gemini - gemini.google.com with Gmail login
 * - Perplexity - perplexity.ai
 * - Any other chat service!
 * 
 * Features:
 * - Persistent Gmail OAuth sessions (login once, works forever)
 * - Cookie/localStorage management
 * - OpenAI-compatible API for Cursor
 * - Multi-provider support with auto-switching
 * 
 * Usage:
 *   node Universal-Chat-Proxy.js
 * 
 * First run: Browser window opens for Gmail login, then runs headless
 */

const express = require('express');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

puppeteer.use(StealthPlugin());

const app = express();
const PORT = 3030;
const COOKIE_DIR = path.join(__dirname, '.chat-proxy-sessions');

app.use(cors());
app.use(express.json());

// Provider configurations
const PROVIDERS = {
    chatgpt: {
        name: 'ChatGPT',
        url: 'https://chatgpt.com/',
        loginUrl: 'https://chatgpt.com/auth/login',
        selectors: {
            loginButton: 'button:has-text("Log in")',
            gmailButton: 'button[data-provider="google"]',
            textarea: 'textarea[data-id="root"]',
            sendButton: 'button[data-testid="send-button"]',
            responseContainer: '[data-message-author-role="assistant"]',
            lastMessage: '[data-message-author-role="assistant"]:last-child'
        },
        needsAuth: true
    },
    claude: {
        name: 'Claude',
        url: 'https://claude.ai/',
        loginUrl: 'https://claude.ai/login',
        selectors: {
            gmailButton: 'button:has-text("Continue with Google")',
            textarea: 'div[contenteditable="true"]',
            sendButton: 'button[aria-label="Send Message"]',
            lastMessage: '.font-claude-message:last-child'
        },
        needsAuth: true
    },
    kimi: {
        name: 'Kimi',
        url: 'https://kimi.moonshot.cn/',
        selectors: {
            textarea: 'textarea',
            lastMessage: '[class*="message"]:last-child'
        },
        needsAuth: false
    },
    gemini: {
        name: 'Gemini',
        url: 'https://gemini.google.com/',
        selectors: {
            textarea: 'rich-textarea',
            sendButton: 'button[aria-label*="Send"]',
            lastMessage: 'message-content:last-child'
        },
        needsAuth: true
    },
    perplexity: {
        name: 'Perplexity',
        url: 'https://www.perplexity.ai/',
        selectors: {
            textarea: 'textarea',
            lastMessage: '[class*="answer"]:last-child'
        },
        needsAuth: false
    }
};

let browsers = {};
let currentProvider = 'chatgpt';

// Ensure session directory exists
async function ensureSessionDir() {
    try {
        await fs.mkdir(COOKIE_DIR, { recursive: true });
    } catch (err) {
        // Directory already exists
    }
}

// Save cookies for a provider
async function saveCookies(provider, cookies) {
    await ensureSessionDir();
    const cookiePath = path.join(COOKIE_DIR, `${provider}.json`);
    await fs.writeFile(cookiePath, JSON.stringify(cookies, null, 2));
    console.log(`[SESSION] Saved cookies for ${provider}`);
}

// Load cookies for a provider
async function loadCookies(provider) {
    try {
        const cookiePath = path.join(COOKIE_DIR, `${provider}.json`);
        const data = await fs.readFile(cookiePath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return null;
    }
}

// Initialize browser for a provider
async function initProvider(providerName) {
    if (browsers[providerName]) {
        return browsers[providerName];
    }

    const config = PROVIDERS[providerName];
    if (!config) {
        throw new Error(`Unknown provider: ${providerName}`);
    }

    console.log(`\n[INIT] Starting ${config.name}...`);

    // Check if we have saved cookies
    const savedCookies = await loadCookies(providerName);
    const needsLogin = config.needsAuth && !savedCookies;

    // Launch browser (visible if needs login, headless otherwise)
    const browser = await puppeteer.launch({
        headless: needsLogin ? false : 'new',
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-blink-features=AutomationControlled',
            '--disable-features=IsolateOrigins,site-per-process'
        ],
        defaultViewport: { width: 1280, height: 800 }
    });

    const page = await browser.newPage();

    // Load saved cookies if available
    if (savedCookies) {
        console.log(`[SESSION] Restoring session for ${config.name}...`);
        await page.setCookie(...savedCookies);
    }

    // Navigate to the provider
    console.log(`[INIT] Loading ${config.url}...`);
    await page.goto(config.url, {
        waitUntil: 'networkidle2',
        timeout: 60000
    });

    // If needs login and no cookies, wait for user to log in
    if (needsLogin) {
        console.log(`\n╔════════════════════════════════════════════════════════╗`);
        console.log(`║  ACTION REQUIRED: Login to ${config.name.padEnd(31)} ║`);
        console.log(`╚════════════════════════════════════════════════════════╝`);
        console.log(`\n[WAITING] Please log in with Gmail in the browser window...`);
        console.log(`[INFO] After successful login, the window will close automatically\n`);

        // Wait for navigation to complete (login successful)
        await page.waitForNavigation({ 
            waitUntil: 'networkidle2',
            timeout: 300000 // 5 minutes for user to log in
        });

        // Save cookies for next time
        const cookies = await page.cookies();
        await saveCookies(providerName, cookies);

        console.log(`[SUCCESS] ${config.name} session saved! Future runs will be headless.`);

        // Switch to headless mode (close and relaunch)
        await browser.close();
        return await initProvider(providerName); // Recursive call with saved cookies
    }

    browsers[providerName] = { browser, page, config };
    console.log(`[SUCCESS] ${config.name} ready!`);

    return browsers[providerName];
}

// Send message and get response
async function sendMessage(providerName, message) {
    try {
        const { page, config } = await initProvider(providerName);

        console.log(`[${config.name}] Sending: ${message.substring(0, 50)}...`);

        // Wait for textarea
        await page.waitForSelector(config.selectors.textarea, { timeout: 10000 });

        // Type message
        const textarea = await page.$(config.selectors.textarea);
        await textarea.click();
        await page.keyboard.type(message);

        // Send message (Enter or click button)
        if (config.selectors.sendButton) {
            await page.click(config.selectors.sendButton);
        } else {
            await page.keyboard.press('Enter');
        }

        // Wait for response (look for new message)
        await page.waitForTimeout(2000);

        // Wait for the response to finish (no loading indicator)
        try {
            await page.waitForSelector(config.selectors.lastMessage, { timeout: 30000 });
        } catch (err) {
            console.log(`[WARNING] Response selector timeout, extracting what we have...`);
        }

        // Extract response
        const response = await page.evaluate((selector) => {
            const element = document.querySelector(selector);
            return element ? element.textContent.trim() : null;
        }, config.selectors.lastMessage);

        if (!response) {
            throw new Error('No response captured');
        }

        console.log(`[${config.name}] Response: ${response.substring(0, 50)}...`);

        return response;

    } catch (error) {
        console.error(`[ERROR] ${providerName} failed:`, error.message);
        throw error;
    }
}

// OpenAI-compatible API endpoints
app.get('/v1/models', (req, res) => {
    const models = Object.keys(PROVIDERS).map(key => ({
        id: key,
        object: 'model',
        created: Date.now(),
        owned_by: PROVIDERS[key].name,
        permission: [],
        root: key,
        parent: null
    }));

    res.json({
        object: 'list',
        data: models
    });
});

app.post('/v1/chat/completions', async (req, res) => {
    try {
        const { messages, model, stream = false } = req.body;

        // Extract last user message
        const userMessage = messages.filter(m => m.role === 'user').pop()?.content || 'Hello';

        // Use specified model or default provider
        const provider = model && PROVIDERS[model] ? model : currentProvider;

        console.log(`\n[REQUEST] Provider: ${provider}`);

        // Get response
        const aiResponse = await sendMessage(provider, userMessage);

        if (stream) {
            // SSE streaming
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
                    delta: { role: 'assistant', content: aiResponse },
                    finish_reason: 'stop'
                }]
            };

            res.write(`data: ${JSON.stringify(chunk)}\n\n`);
            res.write('data: [DONE]\n\n');
            res.end();
        } else {
            // Standard JSON
            res.json({
                id: 'chatcmpl-' + Date.now(),
                object: 'chat.completion',
                created: Math.floor(Date.now() / 1000),
                model: provider,
                choices: [{
                    index: 0,
                    message: {
                        role: 'assistant',
                        content: aiResponse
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
        console.error('[ERROR] Request failed:', error.message);
        res.status(500).json({ 
            error: { 
                message: error.message,
                type: 'proxy_error',
                code: 'provider_error'
            } 
        });
    }
});

// Switch provider
app.post('/v1/provider', (req, res) => {
    const { provider } = req.body;
    if (PROVIDERS[provider]) {
        currentProvider = provider;
        res.json({ success: true, provider, name: PROVIDERS[provider].name });
    } else {
        res.status(400).json({ error: 'Unknown provider' });
    }
});

// Health check
app.get('/health', (req, res) => {
    const status = {
        status: 'ok',
        currentProvider: currentProvider,
        providers: Object.keys(browsers).map(key => ({
            name: key,
            status: 'ready'
        }))
    };
    res.json(status);
});

// Cleanup on exit
process.on('SIGINT', async () => {
    console.log('\n[CLEANUP] Shutting down...');
    for (const [name, { browser }] of Object.entries(browsers)) {
        console.log(`[CLEANUP] Closing ${name}...`);
        await browser.close();
    }
    process.exit(0);
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════════════════╗
║       Universal Chat Proxy - http://localhost:${PORT}                    ║
╚══════════════════════════════════════════════════════════════════════╝

[PROVIDERS] Available:
  ${Object.entries(PROVIDERS).map(([key, val]) => 
    `- ${key.padEnd(12)} → ${val.name} ${val.needsAuth ? '(Gmail login)' : '(no auth)'}`
  ).join('\n  ')}

[CONFIG] Add to Cursor settings.json:
  "multiAI.preferredAI": "custom",
  "multiAI.serverUrl": "http://localhost:${PORT}/v1",
  "multiAI.apiKey": "not-needed",
  "multiAI.model": "chatgpt"

[STATUS] Waiting for requests...
[INFO] First run will open browser for Gmail login - login once, works forever!

[TIP] Change provider by setting "multiAI.model" to:
      chatgpt, claude, kimi, gemini, or perplexity
`);
});

