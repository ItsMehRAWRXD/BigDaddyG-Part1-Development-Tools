#!/usr/bin/env node

/**
 * Enhanced RawrZ AI Service Manager
 * Manages and orchestrates all RawrZ AI services including Fileless Agentic Model
 * Provides unified service management and intelligent routing
 */

const { spawn } = require('child_process');
const http = require('http');
const { EventEmitter } = require('events');

class EnhancedRawrZManager extends EventEmitter {
    constructor(options = {}) {
        super();
        
        this.config = {
            services: {
                modelServer: { 
                    port: 11438, 
                    script: 'servers/rawrz-model-server.js',
                    name: 'RawrZ Model Server',
                    type: 'model',
                    healthCheck: '/health'
                },
                filelessAgentic: { 
                    port: 11440, 
                    script: 'fileless-api-server.js',
                    name: 'Fileless Agentic Model',
                    type: 'agentic',
                    healthCheck: '/status'
                },
                memorySystem: {
                    port: 11442,
                    script: 'memory-system.js',
                    name: 'Memory System',
                    type: 'memory',
                    healthCheck: '/status'
                },
                unifiedGateway: { 
                    port: 11441, 
                    script: 'unified-gateway.js',
                    name: 'Unified API Gateway',
                    type: 'gateway',
                    healthCheck: '/health'
                }
            },
            ...options
        };

        this.processes = new Map();
        this.serviceStatus = new Map();
        this.routingRules = new Map();
        this.metrics = {
            requests: 0,
            routingDecisions: 0,
            startTime: Date.now()
        };

        this.initializeRoutingRules();
        this.initializeHealthChecks();
    }

    initializeRoutingRules() {
        // Intelligent routing rules for different types of requests
        this.routingRules.set('simple', {
            target: 'modelServer',
            conditions: ['input.length < 200', 'complexity === "simple"'],
            description: 'Simple tasks go to model server'
        });

        this.routingRules.set('complex', {
            target: 'filelessAgentic',
            conditions: ['input.length > 500', 'complexity === "high"', 'taskType === "multi-step"'],
            description: 'Complex tasks go to fileless agentic model'
        });

        this.routingRules.set('analysis', {
            target: 'filelessAgentic',
            conditions: ['taskType === "analyze"', 'taskType === "optimize"', 'taskType === "validate"'],
            description: 'Analysis tasks go to fileless agentic model'
        });

        this.routingRules.set('memory', {
            target: 'memorySystem',
            conditions: ['taskType === "memory"', 'persistence === "none"'],
            description: 'Memory-only tasks go to memory system'
        });

        this.routingRules.set('orchestration', {
            target: 'filelessAgentic',
            conditions: ['taskType === "orchestrate"', 'agents > 1'],
            description: 'Multi-agent orchestration goes to fileless agentic model'
        });
    }

    initializeHealthChecks() {
        // Initialize health check intervals
        setInterval(() => {
            this.checkAllServices();
        }, 30000); // Check every 30 seconds
    }

    async startAll() {
        console.log('🚀 Starting Enhanced RawrZ AI System...');
        console.log('📊 Integrating RawrZ AI with Fileless Agentic Model');
        console.log('');

        const startPromises = [];
        
        for (const [name, service] of Object.entries(this.config.services)) {
            if (name !== 'unifiedGateway') { // Start gateway last
                startPromises.push(this.startService(name, service));
            }
        }

        // Start all services in parallel
        await Promise.all(startPromises);

        // Start unified gateway last
        await this.startService('unifiedGateway', this.config.services.unifiedGateway);

        console.log('');
        console.log('✅ Enhanced RawrZ AI System Ready!');
        console.log('📊 RawrZ Model Server: http://localhost:11438');
        console.log('🎯 Fileless Agentic Model: http://localhost:11440');
        console.log('🧠 Memory System: http://localhost:11442');
        console.log('🌐 Unified Gateway: http://localhost:11441');
        console.log('');
        console.log('🔗 Integration Features:');
        console.log('  • Intelligent request routing');
        console.log('  • Multi-agent orchestration');
        console.log('  • Zero-persistence fileless operations');
        console.log('  • Dynamic learning and adaptation');
        console.log('  • Unified API interface');
        console.log('');

        this.emit('systemReady');
        return true;
    }

    async startService(name, service) {
        return new Promise((resolve, reject) => {
            console.log(`🔄 Starting ${service.name}...`);

            const child = spawn('node', [service.script], {
                stdio: ['pipe', 'pipe', 'pipe'],
                cwd: process.cwd()
            });

            this.processes.set(name, child);
            this.serviceStatus.set(name, { status: 'starting', startTime: Date.now() });

            let started = false;

            child.stdout.on('data', (data) => {
                const output = data.toString();
                console.log(`[${service.name}] ${output.trim()}`);
                
                if (!started && (output.includes('listening') || output.includes('running') || output.includes('ready'))) {
                    started = true;
                    this.serviceStatus.set(name, { 
                        status: 'running', 
                        startTime: Date.now(),
                        pid: child.pid
                    });
                    console.log(`✅ ${service.name} started on port ${service.port}`);
                    resolve();
                }
            });

            child.stderr.on('data', (data) => {
                console.error(`[${service.name}] ERROR: ${data.toString().trim()}`);
            });

            child.on('error', (error) => {
                console.error(`❌ Failed to start ${service.name}:`, error.message);
                this.serviceStatus.set(name, { status: 'error', error: error.message });
                reject(error);
            });

            child.on('exit', (code) => {
                if (code !== 0) {
                    console.error(`❌ ${service.name} exited with code ${code}`);
                    this.serviceStatus.set(name, { status: 'stopped', exitCode: code });
                }
            });

            // Timeout after 30 seconds
            setTimeout(() => {
                if (!started) {
                    console.error(`⏰ Timeout starting ${service.name}`);
                    this.serviceStatus.set(name, { status: 'timeout' });
                    reject(new Error(`Timeout starting ${service.name}`));
                }
            }, 30000);
        });
    }

    async stopService(name) {
        const process = this.processes.get(name);
        if (process) {
            console.log(`🛑 Stopping ${name}...`);
            process.kill('SIGTERM');
            
            // Wait for graceful shutdown
            await new Promise((resolve) => {
                process.on('exit', resolve);
                setTimeout(resolve, 5000); // Force kill after 5 seconds
            });
            
            this.processes.delete(name);
            this.serviceStatus.set(name, { status: 'stopped' });
            console.log(`✅ ${name} stopped`);
        }
    }

    async stopAll() {
        console.log('🛑 Stopping Enhanced RawrZ AI System...');
        
        const stopPromises = [];
        for (const name of this.processes.keys()) {
            stopPromises.push(this.stopService(name));
        }
        
        await Promise.all(stopPromises);
        console.log('✅ All services stopped');
    }

    async checkAllServices() {
        const healthPromises = [];
        
        for (const [name, service] of Object.entries(this.config.services)) {
            if (this.serviceStatus.get(name)?.status === 'running') {
                healthPromises.push(this.checkServiceHealth(name, service));
            }
        }
        
        await Promise.all(healthPromises);
    }

    async checkServiceHealth(name, service) {
        try {
            const response = await this.makeHealthCheckRequest(service.port, service.healthCheck);
            if (response.ok) {
                this.serviceStatus.set(name, { 
                    ...this.serviceStatus.get(name),
                    lastHealthCheck: Date.now(),
                    healthy: true
                });
            } else {
                this.serviceStatus.set(name, { 
                    ...this.serviceStatus.get(name),
                    lastHealthCheck: Date.now(),
                    healthy: false
                });
            }
        } catch (error) {
            this.serviceStatus.set(name, { 
                ...this.serviceStatus.get(name),
                lastHealthCheck: Date.now(),
                healthy: false,
                error: error.message
            });
        }
    }

    makeHealthCheckRequest(port, path) {
        return new Promise((resolve, reject) => {
            const req = http.request({
                hostname: 'localhost',
                port: port,
                path: path,
                method: 'GET',
                timeout: 5000
            }, (res) => {
                resolve(res);
            });

            req.on('error', reject);
            req.on('timeout', () => reject(new Error('Health check timeout')));
            req.end();
        });
    }

    // Intelligent routing logic
    determineTarget(request) {
        const { input, taskType, complexity, agents, persistence } = request;
        
        this.metrics.routingDecisions++;

        // Check routing rules in order of specificity
        for (const [ruleName, rule] of this.routingRules.entries()) {
            if (this.matchesRule(request, rule)) {
                console.log(`🎯 Routing to ${rule.target} (${ruleName}): ${rule.description}`);
                return rule.target;
            }
        }

        // Default routing based on input characteristics
        if (input && input.length > 500) {
            console.log('🎯 Routing to filelessAgentic (default: complex input)');
            return 'filelessAgentic';
        } else {
            console.log('🎯 Routing to modelServer (default: simple input)');
            return 'modelServer';
        }
    }

    matchesRule(request, rule) {
        const { input, taskType, complexity, agents, persistence } = request;
        
        return rule.conditions.some(condition => {
            try {
                // Simple condition evaluation
                if (condition.includes('input.length < 200')) {
                    return input && input.length < 200;
                }
                if (condition.includes('input.length > 500')) {
                    return input && input.length > 500;
                }
                if (condition.includes('complexity === "simple"')) {
                    return complexity === 'simple';
                }
                if (condition.includes('complexity === "high"')) {
                    return complexity === 'high';
                }
                if (condition.includes('taskType === "multi-step"')) {
                    return taskType === 'multi-step';
                }
                if (condition.includes('taskType === "analyze"')) {
                    return taskType === 'analyze';
                }
                if (condition.includes('taskType === "optimize"')) {
                    return taskType === 'optimize';
                }
                if (condition.includes('taskType === "validate"')) {
                    return taskType === 'validate';
                }
                if (condition.includes('taskType === "orchestrate"')) {
                    return taskType === 'orchestrate';
                }
                if (condition.includes('agents > 1')) {
                    return agents && agents > 1;
                }
                if (condition.includes('persistence === "none"')) {
                    return persistence === 'none';
                }
                return false;
            } catch (error) {
                return false;
            }
        });
    }

    async routeRequest(request) {
        const target = this.determineTarget(request);
        const service = this.config.services[target];
        
        if (!service) {
            throw new Error(`Unknown service target: ${target}`);
        }

        if (this.serviceStatus.get(target)?.status !== 'running') {
            throw new Error(`Service ${target} is not running`);
        }

        this.metrics.requests++;

        // Forward request to target service
        return await this.forwardRequest(service.port, request);
    }

    async forwardRequest(port, request) {
        return new Promise((resolve, reject) => {
            const postData = JSON.stringify(request);
            
            const options = {
                hostname: 'localhost',
                port: port,
                path: '/process',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(postData)
                },
                timeout: 30000
            };

            const req = http.request(options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(data);
                        resolve(result);
                    } catch (error) {
                        reject(new Error('Invalid JSON response'));
                    }
                });
            });

            req.on('error', reject);
            req.on('timeout', () => reject(new Error('Request timeout')));
            req.write(postData);
            req.end();
        });
    }

    getSystemStatus() {
        const status = {
            system: {
                uptime: Date.now() - this.metrics.startTime,
                requests: this.metrics.requests,
                routingDecisions: this.metrics.routingDecisions
            },
            services: {}
        };

        for (const [name, service] of Object.entries(this.config.services)) {
            const serviceStatus = this.serviceStatus.get(name);
            status.services[name] = {
                name: service.name,
                port: service.port,
                type: service.type,
                status: serviceStatus?.status || 'unknown',
                healthy: serviceStatus?.healthy || false,
                startTime: serviceStatus?.startTime,
                lastHealthCheck: serviceStatus?.lastHealthCheck,
                pid: serviceStatus?.pid
            };
        }

        return status;
    }

    getRoutingRules() {
        return Array.from(this.routingRules.entries()).map(([name, rule]) => ({
            name,
            target: rule.target,
            conditions: rule.conditions,
            description: rule.description
        }));
    }

    // Service management commands
    async restartService(name) {
        console.log(`🔄 Restarting ${name}...`);
        await this.stopService(name);
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
        await this.startService(name, this.config.services[name]);
    }

    async getServiceLogs(name, lines = 50) {
        // This would typically read from log files
        // For now, return a placeholder
        return {
            service: name,
            logs: [`Service ${name} logs would be displayed here`],
            lines: lines
        };
    }

    // Configuration management
    updateRoutingRule(ruleName, newRule) {
        this.routingRules.set(ruleName, newRule);
        console.log(`✅ Updated routing rule: ${ruleName}`);
    }

    addRoutingRule(ruleName, rule) {
        this.routingRules.set(ruleName, rule);
        console.log(`✅ Added routing rule: ${ruleName}`);
    }

    removeRoutingRule(ruleName) {
        this.routingRules.delete(ruleName);
        console.log(`✅ Removed routing rule: ${ruleName}`);
    }
}

// CLI interface
if (require.main === module) {
    const manager = new EnhancedRawrZManager();
    
    const command = process.argv[2];
    
    switch (command) {
        case 'start':
            manager.startAll().catch(console.error);
            break;
            
        case 'stop':
            manager.stopAll().catch(console.error);
            break;
            
        case 'status':
            console.log(JSON.stringify(manager.getSystemStatus(), null, 2));
            break;
            
        case 'rules':
            console.log(JSON.stringify(manager.getRoutingRules(), null, 2));
            break;
            
        case 'restart':
            const serviceName = process.argv[3];
            if (serviceName) {
                manager.restartService(serviceName).catch(console.error);
            } else {
                console.log('Usage: node enhanced-service-manager.js restart <service-name>');
            }
            break;
            
        default:
            console.log('Enhanced RawrZ AI Service Manager');
            console.log('');
            console.log('Usage:');
            console.log('  node enhanced-service-manager.js start    - Start all services');
            console.log('  node enhanced-service-manager.js stop     - Stop all services');
            console.log('  node enhanced-service-manager.js status   - Show system status');
            console.log('  node enhanced-service-manager.js rules    - Show routing rules');
            console.log('  node enhanced-service-manager.js restart <service> - Restart specific service');
            break;
    }
    
    // Graceful shutdown
    process.on('SIGINT', async () => {
        console.log('\n🛑 Shutting down Enhanced RawrZ AI System...');
        await manager.stopAll();
        process.exit(0);
    });
}

module.exports = EnhancedRawrZManager;
