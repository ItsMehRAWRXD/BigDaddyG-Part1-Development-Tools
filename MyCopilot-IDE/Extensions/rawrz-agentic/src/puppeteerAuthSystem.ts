import * as vscode from 'vscode';
import * as express from 'express';
import * as puppeteer from 'puppeteer';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

interface UserSession {
    id: string;
    email: string;
    accessToken: string;
    refreshToken?: string;
    expiresAt: number;
    aiServiceTokens: Map<string, string>;
    browserSessions: Map<string, puppeteer.Browser>;
}

interface AIServiceConfig {
    name: string;
    type: 'api' | 'web';
    baseUrl?: string;
    authMethod: 'oauth' | 'api_key' | 'cookie';
    loginUrl?: string;
    apiKey?: string;
}

export class PuppeteerAuthSystem {
    private app: express.Application;
    private server: any;
    private port: number = 3001;
    private sessions: Map<string, UserSession> = new Map();
    private browserPool: puppeteer.Browser[] = [];

    // AI Service configurations
    private aiServices: Map<string, AIServiceConfig> = new Map([
        ['gemini', {
            name: 'Google Gemini',
            type: 'api',
            baseUrl: 'https://generativelanguage.googleapis.com',
            authMethod: 'api_key'
        }],
        ['chatgpt', {
            name: 'ChatGPT',
            type: 'api',
            baseUrl: 'https://api.openai.com',
            authMethod: 'api_key'
        }],
        ['kimi', {
            name: 'Kimi AI',
            type: 'api',
            baseUrl: 'https://api.moonshot.cn',
            authMethod: 'api_key'
        }],
        ['deepseek', {
            name: 'DeepSeek',
            type: 'api',
            baseUrl: 'https://api.deepseek.com',
            authMethod: 'api_key'
        }],
        ['claude', {
            name: 'Claude',
            type: 'web',
            loginUrl: 'https://claude.ai',
            authMethod: 'oauth'
        }],
        ['openai_web', {
            name: 'OpenAI Web',
            type: 'web',
            loginUrl: 'https://platform.openai.com',
            authMethod: 'oauth'
        }]
    ]);

    constructor() {
        this.app = express();
        this.setupMiddleware();
        this.setupRoutes();
        this.initializeBrowserPool();
    }

    private setupMiddleware() {
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
        this.app.use((req, res, next) => {
            res.header('Access-Control-Allow-Origin', '*');
            res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
            res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
            next();
        });
    }

    private setupRoutes() {
        // Gmail OAuth routes
        this.app.get('/auth/gmail', this.handleGmailAuth.bind(this));
        this.app.get('/auth/gmail/callback', this.handleGmailCallback.bind(this));
        this.app.post('/auth/logout', this.handleLogout.bind(this));

        // AI Service API routes
        this.app.post('/ai/:service/generate', this.handleAIGeneration.bind(this));
        this.app.post('/ai/:service/chat', this.handleAIChat.bind(this));
        this.app.get('/ai/services', this.getAvailableServices.bind(this));

        // Session management
        this.app.get('/session/status', this.getSessionStatus.bind(this));
        this.app.post('/session/token', this.setServiceToken.bind(this));
    }

    private async initializeBrowserPool() {
        const maxBrowsers = 3;
        for (let i = 0; i < maxBrowsers; i++) {
            try {
                const browser = await puppeteer.launch({
                    headless: true,
                    args: [
                        '--no-sandbox',
                        '--disable-setuid-sandbox',
                        '--disable-dev-shm-usage',
                        '--disable-accelerated-2d-canvas',
                        '--no-first-run',
                        '--no-zygote',
                        '--single-process',
                        '--disable-gpu'
                    ]
                });
                this.browserPool.push(browser);
            } catch (error) {
                console.error(`Failed to launch browser ${i}:`, error);
            }
        }
    }

    private async handleGmailAuth(req: express.Request, res: express.Response) {
        const state = crypto.randomBytes(32).toString('hex');
        const authUrl = `https://accounts.google.com/oauth/authorize?` +
            `client_id=${process.env.GOOGLE_CLIENT_ID}&` +
            `redirect_uri=${encodeURIComponent(`${req.protocol}://${req.get('host')}/auth/gmail/callback`)}&` +
            `scope=${encodeURIComponent('openid email profile')}&` +
            `response_type=code&` +
            `state=${state}&` +
            `access_type=offline&` +
            `prompt=consent`;

        res.redirect(authUrl);
    }

    private async handleGmailCallback(req: express.Request, res: express.Response) {
        const { code, state } = req.query;

        if (!code) {
            return res.status(400).json({ error: 'Authorization code not provided' });
        }

        try {
            // Exchange code for tokens
            const tokenResponse = await this.exchangeGmailCode(code as string);
            const userInfo = await this.getGmailUserInfo(tokenResponse.access_token);

            // Create user session
            const sessionId = crypto.randomBytes(32).toString('hex');
            const session: UserSession = {
                id: sessionId,
                email: userInfo.email,
                accessToken: tokenResponse.access_token,
                refreshToken: tokenResponse.refresh_token,
                expiresAt: Date.now() + (tokenResponse.expires_in * 1000),
                aiServiceTokens: new Map(),
                browserSessions: new Map()
            };

            this.sessions.set(sessionId, session);

            // Set session cookie
            res.cookie('sessionId', sessionId, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 24 * 60 * 60 * 1000 // 24 hours
            });

            res.redirect('http://localhost:3000/auth/success');
        } catch (error) {
            console.error('Gmail auth error:', error);
            res.redirect('http://localhost:3000/auth/error');
        }
    }

    private async exchangeGmailCode(code: string) {
        const response = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: process.env.GOOGLE_CLIENT_ID!,
                client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                code,
                grant_type: 'authorization_code',
                redirect_uri: process.env.GOOGLE_REDIRECT_URI!
            })
        });

        return response.json();
    }

    private async getGmailUserInfo(accessToken: string) {
        const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        return response.json();
    }

    private handleLogout(req: express.Request, res: express.Response) {
        const sessionId = req.cookies.sessionId;
        if (sessionId && this.sessions.has(sessionId)) {
            const session = this.sessions.get(sessionId)!;
            this.cleanupSession(session);
            this.sessions.delete(sessionId);
        }
        res.clearCookie('sessionId');
        res.json({ success: true });
    }

    private async handleAIGeneration(req: express.Request, res: express.Response) {
        const { service } = req.params;
        const { prompt, model, temperature = 0.7, max_tokens = 1000 } = req.body;

        const sessionId = req.cookies.sessionId;
        if (!sessionId || !this.sessions.has(sessionId)) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        const session = this.sessions.get(sessionId)!;

        try {
            let response: string;

            if (this.aiServices.get(service)?.type === 'api') {
                response = await this.callAPIService(service, session, prompt, { model, temperature, max_tokens });
            } else {
                response = await this.callWebService(service, session, prompt, { model, temperature, max_tokens });
            }

            res.json({ response, model: model || service });
        } catch (error) {
            console.error(`AI generation error for ${service}:`, error);
            res.status(500).json({ error: 'AI service error' });
        }
    }

    private async callAPIService(service: string, session: UserSession, prompt: string, options: any) {
        const config = this.aiServices.get(service);
        if (!config || config.type !== 'api') {
            throw new Error(`Service ${service} is not an API service`);
        }

        const apiKey = session.aiServiceTokens.get(service);
        if (!apiKey) {
            throw new Error(`No API key set for service ${service}`);
        }

        switch (service) {
            case 'gemini':
                return await this.callGeminiAPI(apiKey, prompt, options);
            case 'chatgpt':
                return await this.callChatGPTAPI(apiKey, prompt, options);
            case 'kimi':
                return await this.callKimiAPI(apiKey, prompt, options);
            case 'deepseek':
                return await this.callDeepSeekAPI(apiKey, prompt, options);
            default:
                throw new Error(`Unsupported API service: ${service}`);
        }
    }

    private async callGeminiAPI(apiKey: string, prompt: string, options: any) {
        const response = await fetch(`${this.aiServices.get('gemini')?.baseUrl}/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: options.temperature,
                    maxOutputTokens: options.max_tokens
                }
            })
        });

        const result = await response.json();
        return result.candidates[0].content.parts[0].text;
    }

    private async callChatGPTAPI(apiKey: string, prompt: string, options: any) {
        const response = await fetch(`${this.aiServices.get('chatgpt')?.baseUrl}/v1/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: options.model || 'gpt-3.5-turbo',
                messages: [{ role: 'user', content: prompt }],
                temperature: options.temperature,
                max_tokens: options.max_tokens
            })
        });

        const result = await response.json();
        return result.choices[0].message.content;
    }

    private async callKimiAPI(apiKey: string, prompt: string, options: any) {
        const response = await fetch(`${this.aiServices.get('kimi')?.baseUrl}/v1/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: options.model || 'kimi-chat',
                messages: [{ role: 'user', content: prompt }],
                temperature: options.temperature,
                max_tokens: options.max_tokens
            })
        });

        const result = await response.json();
        return result.choices[0].message.content;
    }

    private async callDeepSeekAPI(apiKey: string, prompt: string, options: any) {
        const response = await fetch(`${this.aiServices.get('deepseek')?.baseUrl}/v1/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: options.model || 'deepseek-chat',
                messages: [{ role: 'user', content: prompt }],
                temperature: options.temperature,
                max_tokens: options.max_tokens
            })
        });

        const result = await response.json();
        return result.choices[0].message.content;
    }

    private async callWebService(service: string, session: UserSession, prompt: string, options: any) {
        const config = this.aiServices.get(service);
        if (!config || config.type !== 'web') {
            throw new Error(`Service ${service} is not a web service`);
        }

        let browser = session.browserSessions.get(service);
        if (!browser) {
            browser = await this.getBrowserFromPool();
            session.browserSessions.set(service, browser);
        }

        switch (service) {
            case 'claude':
                return await this.callClaudeWeb(browser, prompt, options);
            case 'openai_web':
                return await this.callOpenAIWeb(browser, prompt, options);
            default:
                throw new Error(`Unsupported web service: ${service}`);
        }
    }

    private async callClaudeWeb(browser: puppeteer.Browser, prompt: string, options: any) {
        const page = await browser.newPage();

        try {
            // Navigate to Claude and ensure login
            await page.goto('https://claude.ai', { waitUntil: 'networkidle0' });

            // Check if logged in, if not, trigger login process
            const isLoggedIn = await page.evaluate(() => {
                return !!document.querySelector('[data-testid="user-menu"]');
            });

            if (!isLoggedIn) {
                throw new Error('User not logged in to Claude');
            }

            // Find the chat input
            await page.waitForSelector('textarea[data-testid="message-input"]');
            await page.type('textarea[data-testid="message-input"]', prompt);

            // Send message
            await page.keyboard.press('Enter');
            await page.waitForTimeout(2000);

            // Wait for response
            await page.waitForSelector('.message-content', { timeout: 30000 });

            // Extract response
            const response = await page.evaluate(() => {
                const messages = document.querySelectorAll('.message-content');
                const lastMessage = messages[messages.length - 1];
                return lastMessage?.textContent || '';
            });

            return response;
        } finally {
            await page.close();
        }
    }

    private async callOpenAIWeb(browser: puppeteer.Browser, prompt: string, options: any) {
        const page = await browser.newPage();

        try {
            // Navigate to OpenAI and ensure login
            await page.goto('https://platform.openai.com/playground', { waitUntil: 'networkidle0' });

            // Check if logged in
            const isLoggedIn = await page.evaluate(() => {
                return !document.querySelector('[href="/login"]');
            });

            if (!isLoggedIn) {
                throw new Error('User not logged in to OpenAI');
            }

            // Set model if specified
            if (options.model) {
                await page.select('select[data-testid="model-select"]', options.model);
            }

            // Enter prompt
            await page.waitForSelector('textarea[data-testid="prompt-textarea"]');
            await page.type('textarea[data-testid="prompt-textarea"]', prompt);

            // Submit
            await page.click('button[data-testid="submit-button"]');

            // Wait for response
            await page.waitForSelector('.result-content', { timeout: 30000 });

            // Extract response
            const response = await page.evaluate(() => {
                const resultElement = document.querySelector('.result-content');
                return resultElement?.textContent || '';
            });

            return response;
        } finally {
            await page.close();
        }
    }

    private async getBrowserFromPool(): Promise<puppeteer.Browser> {
        if (this.browserPool.length > 0) {
            return this.browserPool.shift()!;
        }

        // Launch new browser if pool is empty
        return await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
    }

    private cleanupSession(session: UserSession) {
        // Close all browser sessions for this user
        for (const browser of session.browserSessions.values()) {
            browser.close();
        }
        session.browserSessions.clear();
    }

    private getAvailableServices(req: express.Request, res: express.Response) {
        const services = Array.from(this.aiServices.entries()).map(([key, config]) => ({
            id: key,
            name: config.name,
            type: config.type,
            authMethod: config.authMethod
        }));
        res.json({ services });
    }

    private getSessionStatus(req: express.Request, res: express.Response) {
        const sessionId = req.cookies.sessionId;
        if (!sessionId || !this.sessions.has(sessionId)) {
            return res.json({ authenticated: false });
        }

        const session = this.sessions.get(sessionId)!;
        res.json({
            authenticated: true,
            email: session.email,
            expiresAt: session.expiresAt,
            services: Array.from(session.aiServiceTokens.keys())
        });
    }

    private setServiceToken(req: express.Request, res: express.Response) {
        const { service, token } = req.body;
        const sessionId = req.cookies.sessionId;

        if (!sessionId || !this.sessions.has(sessionId)) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        const session = this.sessions.get(sessionId)!;
        session.aiServiceTokens.set(service, token);

        res.json({ success: true });
    }

    public start() {
        this.server = this.app.listen(this.port, () => {
            console.log(`Puppeteer Auth System listening on port ${this.port}`);
        });
    }

    public stop() {
        if (this.server) {
            this.server.close();
        }

        // Close all browser sessions
        for (const session of this.sessions.values()) {
            this.cleanupSession(session);
        }

        for (const browser of this.browserPool) {
            browser.close();
        }
    }
}
