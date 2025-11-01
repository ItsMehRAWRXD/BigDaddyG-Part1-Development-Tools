/* ide-health-monitor.js - IDE Health Monitor */

const express = require('express');
const http = require('http');
const { exec } = require('child_process');
const util = require('util');

const execPromise = util.promisify(exec);

class IDEHealthMonitor {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.port = 8082;
        this.services = new Map();
        this.healthChecks = new Map();
        this.isMonitoring = false;
    }

    initialize() {
        console.log('Initializing IDE Health Monitor...');
        
        this.app.use(express.json());
        this.app.use(express.static(__dirname));
        
        // Health endpoint
        this.app.get('/health', (req, res) => {
            res.json({
                status: 'ok',
                services: Object.fromEntries(this.services),
                monitoring: this.isMonitoring,
                timestamp: Date.now()
            });
        });
        
        // Service status endpoint
        this.app.get('/services', (req, res) => {
            res.json({
                services: Object.fromEntries(this.services),
                timestamp: Date.now()
            });
        });
        
        // Start monitoring endpoint
        this.app.post('/start-monitoring', (req, res) => {
            this.startMonitoring();
            res.json({ message: 'Monitoring started', timestamp: Date.now() });
        });
        
        // Stop monitoring endpoint
        this.app.post('/stop-monitoring', (req, res) => {
            this.stopMonitoring();
            res.json({ message: 'Monitoring stopped', timestamp: Date.now() });
        });
        
        // Restart service endpoint
        this.app.post('/restart-service', (req, res) => {
            const { serviceName } = req.body;
            this.restartService(serviceName);
            res.json({ message: `Service ${serviceName} restart requested`, timestamp: Date.now() });
        });
        
        this.server.listen(this.port, () => {
            console.log(`IDE Health Monitor running on port ${this.port}`);
            this.registerDefaultServices();
            this.startMonitoring();
        });
    }
    
    registerDefaultServices() {
        // Register default services
        this.services.set('backend', {
            name: 'Backend Server',
            port: 8080,
            healthUrl: 'http://localhost:8080/health',
            status: 'unknown',
            lastCheck: null,
            restartCommand: 'cd D:\\amazonq-ide && node server.js'
        });
        
        this.services.set('websocket-bridge', {
            name: 'WebSocket Bridge',
            port: 8081,
            healthUrl: 'http://localhost:8081/health',
            status: 'unknown',
            lastCheck: null,
            restartCommand: 'node D:\\cursor-websocket-bridge.js'
        });
        
        this.services.set('health-monitor', {
            name: 'Health Monitor',
            port: 8082,
            healthUrl: 'http://localhost:8082/health',
            status: 'healthy',
            lastCheck: Date.now(),
            restartCommand: 'node D:\\ide-health-monitor.js'
        });
    }
    
    startMonitoring() {
        if (this.isMonitoring) {
            console.log('Monitoring already active');
            return;
        }
        
        this.isMonitoring = true;
        console.log('Starting health monitoring...');
        
        // Check services every 5 seconds
        this.monitoringInterval = setInterval(() => {
            this.checkAllServices();
        }, 5000);
        
        // Initial check
        this.checkAllServices();
    }
    
    stopMonitoring() {
        if (!this.isMonitoring) {
            console.log('Monitoring not active');
            return;
        }
        
        this.isMonitoring = false;
        console.log('Stopping health monitoring...');
        
        if (this.monitoringInterval) {
            clearInterval(this.monitoringInterval);
            this.monitoringInterval = null;
        }
    }
    
    async checkAllServices() {
        console.log('Checking all services...');
        
        for (const [serviceName, service] of this.services) {
            await this.checkService(serviceName, service);
        }
    }
    
    async checkService(serviceName, service) {
        try {
            const response = await fetch(service.healthUrl, {
                method: 'GET',
                timeout: 3000
            });
            
            if (response.ok) {
                service.status = 'healthy';
                service.lastCheck = Date.now();
                console.log(`Service ${serviceName} is healthy`);
            } else {
                service.status = 'unhealthy';
                service.lastCheck = Date.now();
                console.warn(`Service ${serviceName} is unhealthy (${response.status})`);
                this.handleUnhealthyService(serviceName, service);
            }
        } catch (error) {
            service.status = 'down';
            service.lastCheck = Date.now();
            console.error(`Service ${serviceName} is down:`, error.message);
            this.handleUnhealthyService(serviceName, service);
        }
    }
    
    handleUnhealthyService(serviceName, service) {
        console.log(`Handling unhealthy service: ${serviceName}`);
        
        // Don't restart the health monitor itself
        if (serviceName === 'health-monitor') {
            return;
        }
        
        // Attempt to restart the service
        this.restartService(serviceName);
    }
    
    async restartService(serviceName) {
        const service = this.services.get(serviceName);
        if (!service) {
            console.error(`Service ${serviceName} not found`);
            return;
        }
        
        console.log(`Restarting service: ${serviceName}`);
        
        try {
            // Kill existing processes on the port
            await this.killProcessOnPort(service.port);
            
            // Wait a moment
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Start the service
            if (service.restartCommand) {
                exec(service.restartCommand, (error, stdout, stderr) => {
                    if (error) {
                        console.error(`Failed to restart ${serviceName}:`, error);
                    } else {
                        console.log(`Service ${serviceName} restarted successfully`);
                    }
                });
            }
        } catch (error) {
            console.error(`Error restarting service ${serviceName}:`, error);
        }
    }
    
    async killProcessOnPort(port) {
        try {
            // Windows command to kill process on port
            const command = `netstat -ano | findstr :${port} | for /f "tokens=5" %a in ('more') do taskkill /F /PID %a`;
            await execPromise(command);
        } catch (error) {
            // Ignore errors - process might not exist
            console.log(`No process found on port ${port}`);
        }
    }
    
    getServiceStatus(serviceName) {
        return this.services.get(serviceName);
    }
    
    getAllServicesStatus() {
        return Object.fromEntries(this.services);
    }
    
    shutdown() {
        console.log('Shutting down IDE Health Monitor...');
        this.stopMonitoring();
        this.server.close(() => {
            console.log('IDE Health Monitor shut down');
        });
    }
}

// Start the health monitor
const healthMonitor = new IDEHealthMonitor();
healthMonitor.initialize();

// Handle graceful shutdown
process.on('SIGINT', () => {
    healthMonitor.shutdown();
    process.exit(0);
});

process.on('SIGTERM', () => {
    healthMonitor.shutdown();
    process.exit(0);
});

module.exports = IDEHealthMonitor;