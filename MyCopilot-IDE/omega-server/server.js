#!/usr/bin/env node

/**
 * Omega IDE Server - Complete Edition
 * Phase 1: Foundation - Omega API Core
 * 
 * This is the main server entry point that orchestrates all IDE services.
 * Built with Express, Socket.IO, and SQLite for complete functionality.
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

// Core modules
const Database = require('./core/database');
const Logger = require('./core/logger');
const Config = require('./core/config');
const Router = require('./core/router');

// API modules
const AIService = require('./api/ai');
const AgentService = require('./api/agents');
const CodeService = require('./api/code');
const CollabService = require('./api/collab');
const ModelService = require('./api/models');
const UsageService = require('./api/usage');
const SystemService = require('./api/system');

class OmegaServer {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.io = socketIo(this.server, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        
        this.port = Config.get('PORT', 3001);
        this.host = Config.get('HOST', 'localhost');
        this.isProduction = process.env.NODE_ENV === 'production';
        
        this.services = new Map();
        this.initialized = false;
        
        Logger.info('Omega IDE Server initializing...');
        this.initialize();
    }
    
    async initialize() {
        try {
            // Initialize database first
            await this.initializeDatabase();
            
            // Setup middleware
            this.setupMiddleware();
            
            // Initialize services
            await this.initializeServices();
            
            // Setup routes
            this.setupRoutes();
            
            // Setup WebSocket
            this.setupWebSocket();
            
            // Setup error handling
            this.setupErrorHandling();
            
            // Start server
            await this.start();
            
            this.initialized = true;
            Logger.info('Omega IDE Server fully initialized and ready');
            
        } catch (error) {
            Logger.error('Failed to initialize Omega Server:', error);
            process.exit(1);
        }
    }
    
    async initializeDatabase() {
        Logger.info('Initializing database...');
        this.db = new Database();
        await this.db.initialize();
        Logger.info('Database initialized successfully');
    }
    
    setupMiddleware() {
        Logger.info('Setting up middleware...');
        
        // Security middleware
        this.app.use(helmet({
            contentSecurityPolicy: false, // Disable for development
            crossOriginEmbedderPolicy: false
        }));
        
        // CORS
        this.app.use(cors({
            origin: Config.get('CORS_ORIGIN', '*'),
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
        }));
        
        // Compression
        this.app.use(compression());
        
        // Logging
        if (!this.isProduction) {
            this.app.use(morgan('dev'));
        } else {
            this.app.use(morgan('combined'));
        }
        
        // Body parsing
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));
        
        // Static files
        this.app.use('/static', express.static(path.join(__dirname, 'public')));
        
        Logger.info('Middleware setup complete');
    }
    
    async initializeServices() {
        Logger.info('Initializing services...');
        
        // Initialize all services
        this.services.set('ai', new AIService(this.db, this.io));
        this.services.set('agents', new AgentService(this.db, this.io));
        this.services.set('code', new CodeService(this.db, this.io));
        this.services.set('collab', new CollabService(this.db, this.io));
        this.services.set('models', new ModelService(this.db, this.io));
        this.services.set('usage', new UsageService(this.db, this.io));
        this.services.set('system', new SystemService(this.db, this.io));
        
        // Initialize each service
        for (const [name, service] of this.services) {
            try {
                await service.initialize();
                Logger.info(`Service '${name}' initialized successfully`);
            } catch (error) {
                Logger.error(`Failed to initialize service '${name}':`, error);
                throw error;
            }
        }
        
        Logger.info('All services initialized successfully');
    }
    
    setupRoutes() {
        Logger.info('Setting up routes...');
        
        // Create router
        const router = new Router(this.services);
        
        // Health check endpoint
        this.app.get('/health', (req, res) => {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                uptime: process.uptime(),
                version: require('./package.json').version,
                services: Array.from(this.services.keys())
            });
        });
        
        // API routes
        this.app.use('/api', router.getRouter());
        
        // Serve IDE frontend
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'public', 'index.html'));
        });
        
        // Catch-all for SPA routing
        this.app.get('*', (req, res) => {
            res.sendFile(path.join(__dirname, 'public', 'index.html'));
        });
        
        Logger.info('Routes setup complete');
    }
    
    setupWebSocket() {
        Logger.info('Setting up WebSocket...');
        
        this.io.on('connection', (socket) => {
            Logger.info(`Client connected: ${socket.id}`);
            
            // Handle collaboration events
            socket.on('join-session', (data) => {
                this.services.get('collab').handleJoinSession(socket, data);
            });
            
            socket.on('leave-session', (data) => {
                this.services.get('collab').handleLeaveSession(socket, data);
            });
            
            socket.on('file-change', (data) => {
                this.services.get('collab').handleFileChange(socket, data);
            });
            
            socket.on('cursor-update', (data) => {
                this.services.get('collab').handleCursorUpdate(socket, data);
            });
            
            socket.on('chat-message', (data) => {
                this.services.get('collab').handleChatMessage(socket, data);
            });
            
            socket.on('disconnect', () => {
                Logger.info(`Client disconnected: ${socket.id}`);
                this.services.get('collab').handleDisconnect(socket);
            });
        });
        
        Logger.info('WebSocket setup complete');
    }
    
    setupErrorHandling() {
        // Global error handler
        this.app.use((err, req, res, next) => {
            Logger.error('Unhandled error:', err);
            
            if (res.headersSent) {
                return next(err);
            }
            
            res.status(500).json({
                error: 'Internal Server Error',
                message: this.isProduction ? 'Something went wrong' : err.message,
                timestamp: new Date().toISOString()
            });
        });
        
        // 404 handler
        this.app.use((req, res) => {
            res.status(404).json({
                error: 'Not Found',
                message: `Route ${req.method} ${req.path} not found`,
                timestamp: new Date().toISOString()
            });
        });
    }
    
    async start() {
        return new Promise((resolve, reject) => {
            this.server.listen(this.port, this.host, (err) => {
                if (err) {
                    Logger.error('Failed to start server:', err);
                    reject(err);
                } else {
                    Logger.info(`Omega IDE Server running on http://${this.host}:${this.port}`);
                    Logger.info('Available endpoints:');
                    Logger.info('  GET  /health - Health check');
                    Logger.info('  GET  /api/system/status - System status');
                    Logger.info('  POST /api/ai/generate - AI generation');
                    Logger.info('  GET  /api/agents - List agents');
                    Logger.info('  POST /api/agents/run - Run agent');
                    Logger.info('  POST /api/code/analyze - Code analysis');
                    Logger.info('  GET  /api/models - List models');
                    Logger.info('  GET  /api/usage - Usage statistics');
                    Logger.info('  WebSocket / - Real-time collaboration');
                    resolve();
                }
            });
        });
    }
    
    async stop() {
        Logger.info('Stopping Omega IDE Server...');
        
        // Close WebSocket
        this.io.close();
        
        // Close HTTP server
        this.server.close();
        
        // Close database
        if (this.db) {
            await this.db.close();
        }
        
        Logger.info('Omega IDE Server stopped');
    }
    
    getService(name) {
        return this.services.get(name);
    }
    
    isReady() {
        return this.initialized;
    }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
    Logger.info('Received SIGINT, shutting down gracefully...');
    if (global.omegaServer) {
        await global.omegaServer.stop();
    }
    process.exit(0);
});

process.on('SIGTERM', async () => {
    Logger.info('Received SIGTERM, shutting down gracefully...');
    if (global.omegaServer) {
        await global.omegaServer.stop();
    }
    process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    Logger.error('Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    Logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

// Start server
if (require.main === module) {
    const server = new OmegaServer();
    global.omegaServer = server;
}

module.exports = OmegaServer;
