#!/usr/bin/env node

/**
 * Unified API Gateway for Enhanced RawrZ AI System
 * Provides intelligent routing between RawrZ AI models and Fileless Agentic Model
 * Single entry point for all AI operations with automatic service selection
 */

const http = require('http');
const { URL } = require('url');
const EnhancedRawrZManager = require('./enhanced-service-manager');

class UnifiedGateway {
    constructor(options = {}) {
        this.config = {
            port: options.port || 11441,
            timeout: options.timeout || 30000,
            maxRetries: options.maxRetries || 3,
            enableMetrics: options.enableMetrics !== false,
            enableCaching: options.enableCaching !== false,
            ...options
        };

        // Initialize service manager
        this.serviceManager = new EnhancedRawrZManager();
        
        // Request routing and metrics
        this.routingCache = new Map();
        this.requestMetrics = new Map();
        this.responseCache = new Map();
        
        // Performance tracking
        this.metrics = {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            averageResponseTime: 0,
            routingDecisions: 0,
            cacheHits: 0,
            startTime: Date.now()
        };

        this.initializeEndpoints();
        this.initializeMiddleware();
    }

    initializeEndpoints() {
        // API endpoint definitions
        this.endpoints = {
            // Core processing endpoints
            'POST /v1/process': {
                handler: this.handleProcess.bind(this),
                description: 'Intelligent request processing with automatic routing',
                cacheable: true
            },
            'POST /v1/orchestrate': {
                handler: this.handleOrchestrate.bind(this),
                description: 'Multi-agent orchestration for complex tasks',
                cacheable: false
            },
            'POST /v1/analyze': {
                handler: this.handleAnalyze.bind(this),
                description: 'Advanced analysis using specialized agents',
                cacheable: true
            },
            'POST /v1/generate': {
                handler: this.handleGenerate.bind(this),
                description: 'Content generation with model selection',
                cacheable: true
            },
            'POST /v1/optimize': {
                handler: this.handleOptimize.bind(this),
                description: 'Input optimization using optimization agents',
                cacheable: false
            },
            'POST /v1/validate': {
                handler: this.handleValidate.bind(this),
                description: 'Input validation using validation agents',
                cacheable: false
            },

            // Service management endpoints
            'GET /v1/status': {
                handler: this.handleStatus.bind(this),
                description: 'System status and health information',
                cacheable: false
            },
            'GET /v1/services': {
                handler: this.handleServices.bind(this),
                description: 'List all available services and their status',
                cacheable: false
            },
            'GET /v1/routing': {
                handler: this.handleRouting.bind(this),
                description: 'Show routing rules and decisions',
                cacheable: false
            },

            // Knowledge and context endpoints
            'GET /v1/knowledge': {
                handler: this.handleKnowledge.bind(this),
                description: 'Query knowledge base',
                cacheable: true
            },
            'POST /v1/learn': {
                handler: this.handleLearn.bind(this),
                description: 'Learn from input data',
                cacheable: false
            },

            // Metrics and monitoring
            'GET /v1/metrics': {
                handler: this.handleMetrics.bind(this),
                description: 'Performance metrics and statistics',
                cacheable: false
            },
            'GET /v1/health': {
                handler: this.handleHealth.bind(this),
                description: 'Health check endpoint',
                cacheable: false
            }
        };
    }

    initializeMiddleware() {
        // Middleware functions
        this.middleware = [
            this.corsMiddleware.bind(this),
            this.loggingMiddleware.bind(this),
            this.metricsMiddleware.bind(this),
            this.cachingMiddleware.bind(this),
            this.rateLimitMiddleware.bind(this)
        ];
    }

    // Middleware implementations
    corsMiddleware(req, res, next) {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Request-ID');
        next();
    }

    loggingMiddleware(req, res, next) {
        const startTime = Date.now();
        const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        req.requestId = requestId;
        req.startTime = startTime;

        res.on('finish', () => {
            const duration = Date.now() - startTime;
            console.log(`[${requestId}] ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
        });

        next();
    }

    metricsMiddleware(req, res, next) {
        this.metrics.totalRequests++;
        
        res.on('finish', () => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                this.metrics.successfulRequests++;
            } else {
                this.metrics.failedRequests++;
            }
            
            const duration = Date.now() - req.startTime;
            this.updateAverageResponseTime(duration);
        });

        next();
    }

    cachingMiddleware(req, res, next) {
        if (req.method === 'GET' && this.config.enableCaching) {
            const cacheKey = this.generateCacheKey(req);
            const cached = this.responseCache.get(cacheKey);
            
            if (cached && Date.now() - cached.timestamp < 300000) { // 5 minutes
                this.metrics.cacheHits++;
                res.setHeader('X-Cache', 'HIT');
                res.end(cached.data);
                return;
            }
        }
        
        next();
    }

    rateLimitMiddleware(req, res, next) {
        // Simple rate limiting - 100 requests per minute per IP
        const clientIP = req.connection.remoteAddress;
        const now = Date.now();
        const windowMs = 60000; // 1 minute
        const maxRequests = 100;

        if (!this.requestMetrics.has(clientIP)) {
            this.requestMetrics.set(clientIP, []);
        }

        const requests = this.requestMetrics.get(clientIP);
        const recentRequests = requests.filter(time => now - time < windowMs);
        
        if (recentRequests.length >= maxRequests) {
            res.statusCode = 429;
            res.setHeader('Retry-After', Math.ceil(windowMs / 1000));
            res.end(JSON.stringify({ error: 'Rate limit exceeded' }));
            return;
        }

        recentRequests.push(now);
        this.requestMetrics.set(clientIP, recentRequests);
        
        next();
    }

    // Main request handler
    async handleRequest(req, res) {
        try {
            // Apply middleware
            await this.applyMiddleware(req, res);

            // Parse URL and method
            const url = new URL(req.url, `http://${req.headers.host}`);
            const pathname = url.pathname;
            const method = req.method;

            // Handle OPTIONS requests
            if (method === 'OPTIONS') {
                res.end();
                return;
            }

            // Find matching endpoint
            const endpointKey = `${method} ${pathname}`;
            const endpoint = this.findEndpoint(endpointKey, method, pathname);
            
            if (!endpoint) {
                res.statusCode = 404;
                res.end(JSON.stringify({
                    error: 'Endpoint not found',
                    method: method,
                    path: pathname,
                    availableEndpoints: Object.keys(this.endpoints)
                }));
                return;
            }

            // Execute endpoint handler
            await endpoint.handler(req, res);

        } catch (error) {
            console.error('Gateway error:', error);
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Internal gateway error',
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
                    middleware(req, res, next);
                } catch (error) {
                    reject(error);
                }
            });
        }
    }

    findEndpoint(endpointKey, method, pathname) {
        // Exact match first
        if (this.endpoints[endpointKey]) {
            return this.endpoints[endpointKey];
        }

        // Pattern matching for versioned endpoints
        for (const [key, endpoint] of Object.entries(this.endpoints)) {
            if (this.matchEndpoint(key, method, pathname)) {
                return endpoint;
            }
        }

        return null;
    }

    matchEndpoint(endpointKey, method, pathname) {
        const [endpointMethod, endpointPath] = endpointKey.split(' ', 2);
        
        if (endpointMethod !== method) return false;
        
        // Simple pattern matching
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
    async handleProcess(req, res) {
        const body = await this.parseRequestBody(req);
        const { input, mode = 'auto', context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        const startTime = Date.now();
        
        try {
            let result;
            
            if (mode === 'auto') {
                // Intelligent routing based on input characteristics
                result = await this.serviceManager.routeRequest({
                    input,
                    context,
                    taskType: context.taskType || 'process',
                    complexity: this.assessComplexity(input),
                    agents: context.agents || 1
                });
            } else {
                // Direct routing to specified service
                result = await this.routeToService(mode, { input, context });
            }

            const duration = Date.now() - startTime;
            
            // Cache response if cacheable
            if (this.config.enableCaching) {
                this.cacheResponse(req, JSON.stringify(result));
            }

            res.end(JSON.stringify({
                ...result,
                gateway: {
                    requestId: req.requestId,
                    processingTime: duration,
                    mode: mode,
                    routing: 'intelligent'
                }
            }));

        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Processing failed',
                message: error.message,
                requestId: req.requestId
            }));
        }
    }

    async handleOrchestrate(req, res) {
        const body = await this.parseRequestBody(req);
        const { task, context = {} } = body;

        if (!task) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Task is required' }));
            return;
        }

        try {
            const result = await this.routeToService('filelessAgentic', {
                task,
                context,
                operation: 'orchestrate'
            });

            res.end(JSON.stringify({
                ...result,
                gateway: {
                    requestId: req.requestId,
                    operation: 'orchestration',
                    routing: 'direct'
                }
            }));

        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Orchestration failed',
                message: error.message,
                requestId: req.requestId
            }));
        }
    }

    async handleAnalyze(req, res) {
        const body = await this.parseRequestBody(req);
        const { input, analysisType = 'general', context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        try {
            const result = await this.routeToService('filelessAgentic', {
                input,
                context: { ...context, analysisType },
                operation: 'analyze'
            });

            res.end(JSON.stringify({
                ...result,
                gateway: {
                    requestId: req.requestId,
                    operation: 'analysis',
                    analysisType: analysisType
                }
            }));

        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Analysis failed',
                message: error.message,
                requestId: req.requestId
            }));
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

        try {
            // Route to appropriate service based on generation type
            const target = generationType === 'complex' ? 'filelessAgentic' : 'modelServer';
            
            const result = await this.routeToService(target, {
                input,
                context: { ...context, generationType },
                operation: 'generate'
            });

            res.end(JSON.stringify({
                ...result,
                gateway: {
                    requestId: req.requestId,
                    operation: 'generation',
                    generationType: generationType,
                    target: target
                }
            }));

        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Generation failed',
                message: error.message,
                requestId: req.requestId
            }));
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

        try {
            const result = await this.routeToService('filelessAgentic', {
                input,
                context: { ...context, optimizationType },
                operation: 'optimize'
            });

            res.end(JSON.stringify({
                ...result,
                gateway: {
                    requestId: req.requestId,
                    operation: 'optimization',
                    optimizationType: optimizationType
                }
            }));

        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Optimization failed',
                message: error.message,
                requestId: req.requestId
            }));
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

        try {
            const result = await this.routeToService('filelessAgentic', {
                input,
                context: { ...context, validationType },
                operation: 'validate'
            });

            res.end(JSON.stringify({
                ...result,
                gateway: {
                    requestId: req.requestId,
                    operation: 'validation',
                    validationType: validationType
                }
            }));

        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Validation failed',
                message: error.message,
                requestId: req.requestId
            }));
        }
    }

    async handleStatus(req, res) {
        const status = {
            gateway: {
                name: 'Unified API Gateway',
                version: '1.0.0',
                uptime: Date.now() - this.metrics.startTime,
                port: this.config.port
            },
            services: this.serviceManager.getSystemStatus(),
            metrics: this.getMetrics(),
            endpoints: Object.keys(this.endpoints).map(key => ({
                endpoint: key,
                description: this.endpoints[key].description
            }))
        };

        res.end(JSON.stringify(status, null, 2));
    }

    async handleServices(req, res) {
        const services = this.serviceManager.getSystemStatus();
        res.end(JSON.stringify(services, null, 2));
    }

    async handleRouting(req, res) {
        const routing = {
            rules: this.serviceManager.getRoutingRules(),
            cache: Array.from(this.routingCache.entries()).map(([key, value]) => ({
                key,
                target: value.target,
                timestamp: value.timestamp
            }))
        };

        res.end(JSON.stringify(routing, null, 2));
    }

    async handleKnowledge(req, res) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const query = url.searchParams.get('q');

        if (!query) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Query parameter q is required' }));
            return;
        }

        try {
            const result = await this.routeToService('filelessAgentic', {
                query,
                operation: 'knowledge'
            });

            res.end(JSON.stringify(result));

        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Knowledge query failed',
                message: error.message
            }));
        }
    }

    async handleLearn(req, res) {
        const body = await this.parseRequestBody(req);
        const { input, context = {} } = body;

        if (!input) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Input is required' }));
            return;
        }

        try {
            const result = await this.routeToService('filelessAgentic', {
                input,
                context,
                operation: 'learn'
            });

            res.end(JSON.stringify(result));

        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({
                error: 'Learning failed',
                message: error.message
            }));
        }
    }

    async handleMetrics(req, res) {
        const metrics = this.getMetrics();
        res.end(JSON.stringify(metrics, null, 2));
    }

    async handleHealth(req, res) {
        const health = {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: Date.now() - this.metrics.startTime,
            services: this.serviceManager.getSystemStatus().services
        };

        res.end(JSON.stringify(health));
    }

    // Utility methods
    async routeToService(serviceName, request) {
        const service = this.serviceManager.config.services[serviceName];
        if (!service) {
            throw new Error(`Unknown service: ${serviceName}`);
        }

        return await this.serviceManager.forwardRequest(service.port, request);
    }

    assessComplexity(input) {
        if (!input || typeof input !== 'string') return 'simple';
        
        const length = input.length;
        const wordCount = input.split(/\s+/).length;
        const sentenceCount = input.split(/[.!?]+/).length;
        
        if (length > 1000 || wordCount > 200 || sentenceCount > 10) {
            return 'high';
        } else if (length > 200 || wordCount > 50 || sentenceCount > 3) {
            return 'medium';
        } else {
            return 'simple';
        }
    }

    generateCacheKey(req) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        return `${req.method}:${url.pathname}:${url.search}`;
    }

    cacheResponse(req, data) {
        const cacheKey = this.generateCacheKey(req);
        this.responseCache.set(cacheKey, {
            data: data,
            timestamp: Date.now()
        });

        // Clean old cache entries
        if (this.responseCache.size > 1000) {
            const entries = Array.from(this.responseCache.entries());
            entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
            const toDelete = entries.slice(0, 100);
            toDelete.forEach(([key]) => this.responseCache.delete(key));
        }
    }

    updateAverageResponseTime(duration) {
        const total = this.metrics.totalRequests;
        const current = this.metrics.averageResponseTime;
        this.metrics.averageResponseTime = ((current * (total - 1)) + duration) / total;
    }

    getMetrics() {
        return {
            ...this.metrics,
            successRate: this.metrics.totalRequests > 0 ? 
                (this.metrics.successfulRequests / this.metrics.totalRequests) * 100 : 0,
            cacheHitRate: this.metrics.totalRequests > 0 ? 
                (this.metrics.cacheHits / this.metrics.totalRequests) * 100 : 0,
            uptime: Date.now() - this.metrics.startTime
        };
    }

    async parseRequestBody(req) {
        return new Promise((resolve, reject) => {
            let body = '';
            req.on('data', chunk => body += chunk.toString());
            req.on('end', () => {
                try {
                    resolve(body ? JSON.parse(body) : {});
                } catch (error) {
                    reject(new Error('Invalid JSON in request body'));
                }
            });
            req.on('error', reject);
        });
    }

    // Start the gateway server
    start() {
        const server = http.createServer((req, res) => {
            this.handleRequest(req, res);
        });

        server.listen(this.config.port, () => {
            console.log(`🌐 Unified API Gateway running on http://localhost:${this.config.port}`);
            console.log(`📊 Intelligent routing between RawrZ AI and Fileless Agentic Model`);
            console.log(`🔗 Available endpoints: ${Object.keys(this.endpoints).length}`);
            console.log(`⚡ Features: Caching, Rate Limiting, Metrics, Health Checks`);
        });

        return server;
    }
}

// Export for use
module.exports = UnifiedGateway;

// CLI interface
if (require.main === module) {
    const gateway = new UnifiedGateway();
    const server = gateway.start();
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n🛑 Shutting down Unified API Gateway...');
        server.close(() => {
            console.log('✅ Gateway closed');
            process.exit(0);
        });
    });
}
