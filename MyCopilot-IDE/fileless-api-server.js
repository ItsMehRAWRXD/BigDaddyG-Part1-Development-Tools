#!/usr/bin/env node

/**
 * Fileless API Server - Ephemeral REST API for Agentic Model
 * Zero persistence, session-based, in-memory only
 * Provides REST endpoints for fileless agentic operations
 */

const http = require('http');
const { URL } = require('url');
const FilelessAgenticModel = require('./fileless-agentic-model');
const FilelessAgentOrchestrator = require('./fileless-agent-orchestrator');

class FilelessAPIServer {
    constructor(options = {}) {
        this.config = {
            port: options.port || 11440,
            maxSessions: options.maxSessions || 100,
            sessionTimeout: options.sessionTimeout || 300000, // 5 minutes
            maxRequestSize: options.maxRequestSize || 10 * 1024 * 1024, // 10MB
            enableCORS: options.enableCORS !== false,
            enableMetrics: options.enableMetrics !== false,
            ...options
        };

        // Core systems - all in memory
        this.agenticModel = new FilelessAgenticModel({
            port: this.config.port + 1,
            maxSessionDuration: this.config.sessionTimeout
        });
        
        this.orchestrator = new FilelessAgentOrchestrator({
            maxAgents: 50,
            maxConcurrentTasks: 10
        });

        // Session management - ephemeral only
        this.sessions = new Map();
        this.requestHistory = [];
        this.performanceMetrics = new Map();
        
        // API endpoints registry
        this.endpoints = new Map();
        this.middleware = [];
        
        // Statistics
        this.stats = {
            requestsProcessed: 0,
            sessionsCreated: 0,
            errors: 0,
            startTime: Date.now(),
            uptime: 0
        };

        this.initializeEndpoints();
        this.initializeMiddleware();
    }

    initializeEndpoints() {
        // Core API endpoints - no external route files
        this.endpoints.set('GET /', {
            handler: this.handleRoot.bind(this),
            description: 'API information and status'
        });

        this.endpoints.set('GET /status', {
            handler: this.handleStatus.bind(this),
            description: 'System status and health check'
        });

        this.endpoints.set('GET /metrics', {
            handler: this.handleMetrics.bind(this),
            description: 'Performance metrics and statistics'
        });

        this.endpoints.set('POST /process', {
            handler: this.handleProcess.bind(this),
            description: 'Process input with agentic model'
        });

        this.endpoints.set('POST /orchestrate', {
            handler: this.handleOrchestrate.bind(this),
            description: 'Orchestrate complex multi-agent tasks'
        });

        this.endpoints.set('GET /agents', {
            handler: this.handleGetAgents.bind(this),
            description: 'List available agents and their capabilities'
        });

        this.endpoints.set('GET /agents/:agentId', {
            handler: this.handleGetAgent.bind(this),
            description: 'Get specific agent information'
        });

        this.endpoints.set('POST /agents/:agentId/execute', {
            handler: this.handleExecuteAgent.bind(this),
            description: 'Execute specific agent with input'
        });

        this.endpoints.set('GET /sessions', {
            handler: this.handleGetSessions.bind(this),
            description: 'List active sessions'
        });

        this.endpoints.set('GET /sessions/:sessionId', {
            handler: this.handleGetSession.bind(this),
            description: 'Get session information'
        });

        this.endpoints.set('DELETE /sessions/:sessionId', {
            handler: this.handleDeleteSession.bind(this),
            description: 'Terminate session'
        });

        this.endpoints.set('GET /knowledge', {
            handler: this.handleGetKnowledge.bind(this),
            description: 'Query knowledge base'
        });

        this.endpoints.set('POST /knowledge/learn', {
            handler: this.handleLearn.bind(this),
            description: 'Learn from input data'
        });

        this.endpoints.set('GET /tasks', {
            handler: this.handleGetTasks.bind(this),
            description: 'List task history'
        });

        this.endpoints.set('GET /tasks/:taskId', {
            handler: this.handleGetTask.bind(this),
            description: 'Get task details'
        });

        this.endpoints.set('POST /coordinate', {
            handler: this.handleCoordinate.bind(this),
            description: 'Coordinate multiple agents for complex tasks'
        });

        this.endpoints.set('GET /capabilities', {
            handler: this.handleGetCapabilities.bind(this),
            description: 'List system capabilities'
        });

        this.endpoints.set('POST /analyze', {
            handler: this.handleAnalyze.bind(this),
            description: 'Analyze input and provide insights'
        });

        this.endpoints.set('POST /generate', {
            handler: this.handleGenerate.bind(this),
            description: 'Generate content using agentic model'
        });

        this.endpoints.set('POST /optimize', {
            handler: this.handleOptimize.bind(this),
            description: 'Optimize input using specialized agents'
        });

        this.endpoints.set('POST /validate', {
            handler: this.handleValidate.bind(this),
            description: 'Validate input using quality agents'
        });
    }

    initializeMiddleware() {
        // Middleware functions - no external middleware files
        this.middleware.push({
            name: 'cors',
            handler: this.corsMiddleware.bind(this)
        });

        this.middleware.push({
            name: 'logging',
            handler: this.loggingMiddleware.bind(this)
        });

        this.middleware.push({
            name: 'session',
            handler: this.sessionMiddleware.bind(this)
        });

        this.middleware.push({
            name: 'metrics',
            handler: this.metricsMiddleware.bind(this)
        });

        this.middleware.push({
            name: 'rateLimit',
            handler: this.rateLimitMiddleware.bind(this)
        });
    }

    // Middleware implementations
    corsMiddleware(req, res, next) {
        if (this.config.enableCORS) {
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Session-ID');
        }
        next();
    }

    loggingMiddleware(req, res, next) {
        const startTime = Date.now();
        const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        req.requestId = requestId;
        req.startTime = startTime;

        res.on('finish', () => {
            const duration = Date.now() - startTime;
            const logEntry = {
                requestId: requestId,
                method: req.method,
                url: req.url,
                statusCode: res.statusCode,
                duration: duration,
                timestamp: new Date().toISOString()
            };

            this.requestHistory.push(logEntry);
            
            // Maintain history size
            if (this.requestHistory.length > 1000) {
                this.requestHistory = this.requestHistory.slice(-500);
            }

            console.log(`[${logEntry.timestamp}] ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
        });

        next();
    }

    sessionMiddleware(req, res, next) {
        const sessionId = req.headers['x-session-id'] || this.createSession();
        
        if (!this.sessions.has(sessionId)) {
            this.sessions.set(sessionId, this.createSessionData(sessionId));
        }

        req.sessionId = sessionId;
        req.session = this.sessions.get(sessionId);
        
        // Update session activity
        req.session.lastActivity = Date.now();
        req.session.requestCount++;

        next();
    }

    metricsMiddleware(req, res, next) {
        if (this.config.enableMetrics) {
            const endpoint = `${req.method} ${req.url.split('?')[0]}`;
            
            if (!this.performanceMetrics.has(endpoint)) {
                this.performanceMetrics.set(endpoint, {
                    requests: 0,
                    totalDuration: 0,
                    errors: 0,
                    lastRequest: null
                });
            }

            const metrics = this.performanceMetrics.get(endpoint);
            metrics.requests++;
            metrics.lastRequest = Date.now();

            res.on('finish', () => {
                const duration = Date.now() - req.startTime;
                metrics.totalDuration += duration;
                
                if (res.statusCode >= 400) {
                    metrics.errors++;
                }
            });
        }

        next();
    }

    rateLimitMiddleware(req, res, next) {
        // Simple rate limiting per session
        const session = req.session;
        const now = Date.now();
        const windowMs = 60000; // 1 minute
        const maxRequests = 100;

        if (!session.rateLimit) {
            session.rateLimit = {
                requests: [],
                blocked: false
            };
        }

        // Clean old requests
        session.rateLimit.requests = session.rateLimit.requests.filter(
            time => now - time < windowMs
        );

        // Check rate limit
        if (session.rateLimit.requests.length >= maxRequests) {
            session.rateLimit.blocked = true;
            res.statusCode = 429;
            res.end(JSON.stringify({
                error: 'Rate limit exceeded',
                retryAfter: Math.ceil((session.rateLimit.requests[0] + windowMs - now) / 1000)
            }));
            return;
        }

        session.rateLimit.requests.push(now);
        session.rateLimit.blocked = false;

        next();
    }

    // Session management
    createSession() {
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const session = this.createSessionData(sessionId);
        this.sessions.set(sessionId, session);
        this.stats.sessionsCreated++;
        return sessionId;
    }

    createSessionData(sessionId) {
        return {
            id: sessionId,
            created: Date.now(),
            lastActivity: Date.now(),
            requestCount: 0,
            tasks: [],
            context: {},
            rateLimit: {
                requests: [],
                blocked: false
            }
        };
    }

    cleanupExpiredSessions() {
        const now = Date.now();
        const expiredSessions = [];

        for (const [sessionId, session] of this.sessions.entries()) {
            if (now - session.lastActivity > this.config.sessionTimeout) {
                expiredSessions.push(sessionId);
            }
        }

        expiredSessions.forEach(sessionId => {
            this.sessions.delete(sessionId);
        });

        return expiredSessions.length;
    }

    // Request handling
    async handleRequest(req, res) {
        try {
            // Apply middleware
            await this.applyMiddleware(req, res);

            // Parse URL
            const url = new URL(req.url, `http://${req.headers.host}`);
            const pathname = url.pathname;
            const method = req.method;

            // Handle OPTIONS requests
            if (method === 'OPTIONS') {
                res.end();
                return;
            }

            // Find matching endpoint
            const endpoint = this.findEndpoint(method, pathname);
            
            if (!endpoint) {
                res.statusCode = 404;
                res.end(JSON.stringify({
                    error: 'Endpoint not found',
                    method: method,
                    path: pathname,
                    availableEndpoints: Array.from(this.endpoints.keys())
                }));
                return;
            }

            // Execute endpoint handler
            await endpoint.handler(req, res);

        } catch (error) {
            this.stats.errors++;
            console.error('Request handling error:', error);
            
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Internal server error',
                message: error.message,
                requestId: req.requestId
            }));
        }
    }

    async applyMiddleware(req, res) {
        for (const middleware of this.middleware) {
            await new Promise((resolve, reject) => {
                const next = (err) => {
                    if (err) reject(err);
                    else resolve();
                };
                
                try {
                    middleware.handler(req, res, next);
                } catch (error) {
                    reject(error);
                }
            });
        }
    }

    findEndpoint(method, pathname) {
        // Find exact match first
        const exactKey = `${method} ${pathname}`;
        if (this.endpoints.has(exactKey)) {
            return this.endpoints.get(exactKey);
        }

        // Find parameterized match
        for (const [key, endpoint] of this.endpoints.entries()) {
            if (this.matchEndpoint(key, method, pathname)) {
                return endpoint;
            }
        }

        return null;
    }

    matchEndpoint(endpointKey, method, pathname) {
        const [endpointMethod, endpointPath] = endpointKey.split(' ', 2);
        
        if (endpointMethod !== method) return false;
        
        // Simple parameter matching
        const endpointParts = endpointPath.split('/');
        const pathParts = pathname.split('/');
        
        if (endpointParts.length !== pathParts.length) return false;
        
        for (let i = 0; i < endpointParts.length; i++) {
            if (endpointParts[i].startsWith(':')) {
                continue; // Parameter match
            }
            if (endpointParts[i] !== pathParts[i]) {
                return false;
            }
        }
        
        return true;
    }

    // Endpoint handlers
    async handleRoot(req, res) {
        const response = {
            name: 'Fileless Agentic API',
            version: '1.0.0',
            description: 'Ephemeral REST API for fileless agentic model operations',
            features: [
                'Zero persistence - all operations in memory',
                'Session-based ephemeral storage',
                'Multi-agent orchestration',
                'Dynamic knowledge learning',
                'Real-time performance metrics'
            ],
            endpoints: Array.from(this.endpoints.entries()).map(([key, endpoint]) => ({
                endpoint: key,
                description: endpoint.description
            })),
            uptime: Date.now() - this.stats.startTime,
            activeSessions: this.sessions.size
        };

        res.end(JSON.stringify(response, null, 2));
    }

    async handleStatus(req, res) {
        const status = {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: Date.now() - this.stats.startTime,
            activeSessions: this.sessions.size,
            agenticModel: this.agenticModel.getStatus(),
            orchestrator: this.orchestrator.getStats(),
            memory: {
                sessions: this.sessions.size,
                requestHistory: this.requestHistory.length,
                performanceMetrics: this.performanceMetrics.size
            }
        };

        res.end(JSON.stringify(status, null, 2));
    }

    async handleMetrics(req, res) {
        const metrics = {
            ...this.stats,
            uptime: Date.now() - this.stats.startTime,
            sessions: {
                active: this.sessions.size,
                created: this.stats.sessionsCreated
            },
            performance: Object.fromEntries(this.performanceMetrics),
            agenticModel: this.agenticModel.getMetrics(),
            orchestrator: this.orchestrator.getStats()
        };

        res.end(JSON.stringify(metrics, null, 2));
    }

    async handleProcess(req, res) {
        const body = await this.parseRequestBody(req);
        const { input, context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        const result = await this.agenticModel.process(input, {
            ...context,
            sessionId: req.sessionId,
            requestId: req.requestId
        });

        // Store in session
        req.session.tasks.push({
            type: 'process',
            input: input,
            result: result,
            timestamp: Date.now()
        });

        res.end(JSON.stringify(result, null, 2));
    }

    async handleOrchestrate(req, res) {
        const body = await this.parseRequestBody(req);
        const { task, context = {} } = body;

        if (!task) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Task is required' }));
            return;
        }

        const result = await this.orchestrator.orchestrateTask(task, {
            ...context,
            sessionId: req.sessionId,
            requestId: req.requestId
        });

        // Store in session
        req.session.tasks.push({
            type: 'orchestrate',
            task: task,
            result: result,
            timestamp: Date.now()
        });

        res.end(JSON.stringify(result, null, 2));
    }

    async handleGetAgents(req, res) {
        const agents = this.orchestrator.getAgentStats();
        res.end(JSON.stringify(agents, null, 2));
    }

    async handleGetAgent(req, res) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const agentId = url.pathname.split('/')[2];

        const agents = this.orchestrator.getAgentStats();
        const agent = agents[agentId];

        if (!agent) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Agent not found', agentId: agentId }));
            return;
        }

        res.end(JSON.stringify(agent, null, 2));
    }

    async handleExecuteAgent(req, res) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const agentId = url.pathname.split('/')[2];
        const body = await this.parseRequestBody(req);
        const { input, context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        // Execute agent directly
        const agents = this.orchestrator.getAgentStats();
        const agent = agents[agentId];

        if (!agent) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Agent not found', agentId: agentId }));
            return;
        }

        // Create agent instance and execute
        const agentRegistry = this.orchestrator.agentRegistry;
        if (agentRegistry.has(agentId)) {
            const agentConfig = agentRegistry.get(agentId);
            const agentInstance = agentConfig.createInstance(input, context);
            const result = await agentInstance.process(input);

            res.end(JSON.stringify({
                agentId: agentId,
                result: result,
                timestamp: Date.now()
            }, null, 2));
        } else {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Agent execution failed' }));
        }
    }

    async handleGetSessions(req, res) {
        const sessions = Array.from(this.sessions.values()).map(session => ({
            id: session.id,
            created: session.created,
            lastActivity: session.lastActivity,
            requestCount: session.requestCount,
            taskCount: session.tasks.length
        }));

        res.end(JSON.stringify({ sessions: sessions }, null, 2));
    }

    async handleGetSession(req, res) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const sessionId = url.pathname.split('/')[2];

        const session = this.sessions.get(sessionId);
        if (!session) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Session not found', sessionId: sessionId }));
            return;
        }

        res.end(JSON.stringify(session, null, 2));
    }

    async handleDeleteSession(req, res) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const sessionId = url.pathname.split('/')[2];

        const deleted = this.sessions.delete(sessionId);
        if (!deleted) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Session not found', sessionId: sessionId }));
            return;
        }

        res.end(JSON.stringify({ message: 'Session deleted', sessionId: sessionId }));
    }

    async handleGetKnowledge(req, res) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const query = url.searchParams.get('q');

        if (!query) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Query parameter q is required' }));
            return;
        }

        const result = this.orchestrator.knowledgeEngine.query(query);
        res.end(JSON.stringify(result, null, 2));
    }

    async handleLearn(req, res) {
        const body = await this.parseRequestBody(req);
        const { input, context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        const result = this.orchestrator.knowledgeEngine.learn(input, context);
        res.end(JSON.stringify(result, null, 2));
    }

    async handleGetTasks(req, res) {
        const tasks = req.session.tasks;
        res.end(JSON.stringify({ tasks: tasks }, null, 2));
    }

    async handleGetTask(req, res) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const taskId = url.pathname.split('/')[2];

        const task = req.session.tasks.find(t => t.id === taskId);
        if (!task) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Task not found', taskId: taskId }));
            return;
        }

        res.end(JSON.stringify(task, null, 2));
    }

    async handleCoordinate(req, res) {
        const body = await this.parseRequestBody(req);
        const { tasks, strategy = 'hybrid', context = {} } = body;

        if (!tasks || !Array.isArray(tasks)) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Tasks array is required' }));
            return;
        }

        const results = [];
        for (const task of tasks) {
            const result = await this.orchestrator.orchestrateTask(task, {
                ...context,
                sessionId: req.sessionId,
                requestId: req.requestId
            });
            results.push(result);
        }

        res.end(JSON.stringify({ results: results }, null, 2));
    }

    async handleGetCapabilities(req, res) {
        const capabilities = {
            agenticModel: this.agenticModel.capabilities,
            orchestrator: {
                agents: Object.keys(this.orchestrator.getAgentStats()),
                coordinationStrategies: Object.keys(this.orchestrator.coordinationStrategies)
            },
            knowledgeEngine: {
                concepts: this.orchestrator.knowledgeEngine.concepts.size,
                relations: this.orchestrator.knowledgeEngine.relations.size,
                patterns: this.orchestrator.knowledgeEngine.patterns.size
            }
        };

        res.end(JSON.stringify(capabilities, null, 2));
    }

    async handleAnalyze(req, res) {
        const body = await this.parseRequestBody(req);
        const { input, analysisType = 'general', context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        // Use analyzer agent
        const agents = this.orchestrator.getAgentStats();
        const analyzer = agents.analyzer;

        if (analyzer) {
            const agentRegistry = this.orchestrator.agentRegistry;
            const agentConfig = agentRegistry.get('analyzer');
            const agentInstance = agentConfig.createInstance(input, context);
            const result = await agentInstance.process(input);

            res.end(JSON.stringify(result, null, 2));
        } else {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Analyzer agent not available' }));
        }
    }

    async handleGenerate(req, res) {
        const body = await this.parseRequestBody(req);
        const { input, generationType = 'code', context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        // Use synthesizer agent
        const agents = this.orchestrator.getAgentStats();
        const synthesizer = agents.synthesizer;

        if (synthesizer) {
            const agentRegistry = this.orchestrator.agentRegistry;
            const agentConfig = agentRegistry.get('synthesizer');
            const agentInstance = agentConfig.createInstance(input, context);
            const result = await agentInstance.process(input);

            res.end(JSON.stringify(result, null, 2));
        } else {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Synthesizer agent not available' }));
        }
    }

    async handleOptimize(req, res) {
        const body = await this.parseRequestBody(req);
        const { input, optimizationType = 'performance', context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        // Use optimizer agent
        const agents = this.orchestrator.getAgentStats();
        const optimizer = agents.optimizer;

        if (optimizer) {
            const agentRegistry = this.orchestrator.agentRegistry;
            const agentConfig = agentRegistry.get('optimizer');
            const agentInstance = agentConfig.createInstance(input, context);
            const result = await agentInstance.process(input);

            res.end(JSON.stringify(result, null, 2));
        } else {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Optimizer agent not available' }));
        }
    }

    async handleValidate(req, res) {
        const body = await this.parseRequestBody(req);
        const { input, validationType = 'quality', context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        // Use validator agent
        const agents = this.orchestrator.getAgentStats();
        const validator = agents.validator;

        if (validator) {
            const agentRegistry = this.orchestrator.agentRegistry;
            const agentConfig = agentRegistry.get('validator');
            const agentInstance = agentConfig.createInstance(input, context);
            const result = await agentInstance.process(input);

            res.end(JSON.stringify(result, null, 2));
        } else {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Validator agent not available' }));
        }
    }

    // Utility methods
    async parseRequestBody(req) {
        return new Promise((resolve, reject) => {
            let body = '';
            
            req.on('data', chunk => {
                body += chunk.toString();
                if (body.length > this.config.maxRequestSize) {
                    reject(new Error('Request body too large'));
                }
            });
            
            req.on('end', () => {
                try {
                    const parsed = body ? JSON.parse(body) : {};
                    resolve(parsed);
                } catch (error) {
                    reject(new Error('Invalid JSON in request body'));
                }
            });
            
            req.on('error', reject);
        });
    }

    // Server lifecycle
    start() {
        const server = http.createServer((req, res) => {
            this.stats.requestsProcessed++;
            this.handleRequest(req, res);
        });

        server.listen(this.config.port, () => {
            console.log(`[INFO] Fileless API Server running on http://localhost:${this.config.port}`);
            console.log(`[INFO] Zero persistence - all operations in memory only`);
            console.log(`[INFO] Max sessions: ${this.config.maxSessions}`);
            console.log(`[INFO] Session timeout: ${this.config.sessionTimeout}ms`);
            console.log(`[INFO] Available endpoints: ${this.endpoints.size}`);
        });

        // Cleanup expired sessions periodically
        setInterval(() => {
            const cleaned = this.cleanupExpiredSessions();
            if (cleaned > 0) {
                console.log(`[INFO] Cleaned up ${cleaned} expired sessions`);
            }
        }, 60000); // Every minute

        // Graceful shutdown
        process.on('SIGINT', () => {
            console.log('\n[INFO] Shutting down fileless API server...');
            server.close(() => {
                console.log('[INFO] Server closed');
                process.exit(0);
            });
        });

        return server;
    }
}

// Export for use
module.exports = FilelessAPIServer;

// CLI interface
if (require.main === module) {
    const server = new FilelessAPIServer();
    server.start();
}
