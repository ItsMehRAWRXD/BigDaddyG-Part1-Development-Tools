/**
 * Omega IDE Logger
 * Centralized logging system with multiple levels and outputs
 */

const winston = require('winston');
const path = require('path');
const fs = require('fs');

class Logger {
    constructor() {
        this.logger = null;
        this.initialize();
    }
    
    initialize() {
        // Ensure logs directory exists
        const logsDir = path.join(__dirname, '..', 'logs');
        if (!fs.existsSync(logsDir)) {
            fs.mkdirSync(logsDir, { recursive: true });
        }
        
        // Create logger instance
        this.logger = winston.createLogger({
            level: process.env.LOG_LEVEL || 'info',
            format: winston.format.combine(
                winston.format.timestamp({
                    format: 'YYYY-MM-DD HH:mm:ss'
                }),
                winston.format.errors({ stack: true }),
                winston.format.json()
            ),
            defaultMeta: { service: 'omega-ide' },
            transports: [
                // Console transport
                new winston.transports.Console({
                    format: winston.format.combine(
                        winston.format.colorize(),
                        winston.format.timestamp({
                            format: 'HH:mm:ss'
                        }),
                        winston.format.printf(({ timestamp, level, message, ...meta }) => {
                            const metaStr = Object.keys(meta).length ? JSON.stringify(meta, null, 2) : '';
                            return `${timestamp} [${level}]: ${message} ${metaStr}`;
                        })
                    )
                }),
                
                // File transport for all logs
                new winston.transports.File({
                    filename: path.join(logsDir, 'omega-ide.log'),
                    maxsize: 5242880, // 5MB
                    maxFiles: 5,
                    tailable: true
                }),
                
                // File transport for errors only
                new winston.transports.File({
                    filename: path.join(logsDir, 'error.log'),
                    level: 'error',
                    maxsize: 5242880, // 5MB
                    maxFiles: 5,
                    tailable: true
                })
            ]
        });
        
        // Handle uncaught exceptions
        this.logger.exceptions.handle(
            new winston.transports.File({
                filename: path.join(logsDir, 'exceptions.log')
            })
        );
        
        // Handle unhandled promise rejections
        this.logger.rejections.handle(
            new winston.transports.File({
                filename: path.join(logsDir, 'rejections.log')
            })
        );
    }
    
    // Logging methods
    error(message, ...args) {
        this.logger.error(message, ...args);
    }
    
    warn(message, ...args) {
        this.logger.warn(message, ...args);
    }
    
    info(message, ...args) {
        this.logger.info(message, ...args);
    }
    
    debug(message, ...args) {
        this.logger.debug(message, ...args);
    }
    
    verbose(message, ...args) {
        this.logger.verbose(message, ...args);
    }
    
    // Specialized logging methods
    api(method, path, statusCode, duration, ...args) {
        this.info(`API ${method} ${path} ${statusCode} ${duration}ms`, ...args);
    }
    
    ai(model, tokens, duration, ...args) {
        this.info(`AI ${model} ${tokens} tokens ${duration}ms`, ...args);
    }
    
    database(operation, table, duration, ...args) {
        this.info(`DB ${operation} ${table} ${duration}ms`, ...args);
    }
    
    websocket(event, clientId, ...args) {
        this.info(`WS ${event} ${clientId}`, ...args);
    }
    
    agent(agentId, task, result, ...args) {
        this.info(`Agent ${agentId} ${task} ${result}`, ...args);
    }
    
    collaboration(sessionId, event, ...args) {
        this.info(`Collab ${sessionId} ${event}`, ...args);
    }
    
    security(event, ip, ...args) {
        this.warn(`Security ${event} ${ip}`, ...args);
    }
    
    performance(operation, duration, ...args) {
        this.info(`Perf ${operation} ${duration}ms`, ...args);
    }
    
    // Utility methods
    setLevel(level) {
        this.logger.level = level;
    }
    
    getLevel() {
        return this.logger.level;
    }
    
    // Create child logger with additional context
    child(defaultMeta) {
        return this.logger.child(defaultMeta);
    }
    
    // Log with custom level
    log(level, message, ...args) {
        this.logger.log(level, message, ...args);
    }
    
    // Structured logging for metrics
    metric(name, value, tags = {}) {
        this.info(`Metric ${name}`, { value, tags, timestamp: new Date().toISOString() });
    }
    
    // Structured logging for events
    event(name, data = {}) {
        this.info(`Event ${name}`, { data, timestamp: new Date().toISOString() });
    }
    
    // Health check logging
    health(component, status, details = {}) {
        const level = status === 'healthy' ? 'info' : 'warn';
        this.log(level, `Health ${component} ${status}`, details);
    }
    
    // Request logging middleware
    requestLogger() {
        return (req, res, next) => {
            const start = Date.now();
            
            res.on('finish', () => {
                const duration = Date.now() - start;
                this.api(req.method, req.path, res.statusCode, duration, {
                    ip: req.ip,
                    userAgent: req.get('User-Agent'),
                    contentLength: res.get('Content-Length')
                });
            });
            
            next();
        };
    }
    
    // Error logging with stack trace
    logError(error, context = {}) {
        this.error('Error occurred', {
            message: error.message,
            stack: error.stack,
            context
        });
    }
    
    // Performance timing
    time(label) {
        const start = Date.now();
        return {
            end: () => {
                const duration = Date.now() - start;
                this.performance(label, duration);
                return duration;
            }
        };
    }
    
    // Batch logging for high-volume events
    batch(events) {
        events.forEach(event => {
            this.log(event.level, event.message, event.meta);
        });
    }
    
    // Log rotation (manual trigger)
    rotate() {
        // Winston handles rotation automatically, but this can be used for manual triggers
        this.info('Log rotation triggered');
    }
    
    // Get log statistics
    getStats() {
        // This would typically read from log files or a monitoring system
        return {
            level: this.getLevel(),
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            pid: process.pid
        };
    }
}

// Create singleton instance
const logger = new Logger();

// Export both class and instance
module.exports = logger;
module.exports.Logger = Logger;
