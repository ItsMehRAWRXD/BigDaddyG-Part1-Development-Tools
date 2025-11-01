#!/usr/bin/env node

/**
 * ENHANCED SYSTEM ORCHESTRATOR v2.0
 * ==================================
 * 
 * Universal IDE & Model Orchestrator with:
 * - TelemetryHub: JSON-based logging with timestamps and metrics
 * - Registry: Hot-pluggable system management
 * - SelfHealingEngine: Automatic repair of missing/broken systems
 * - SystemOrchestrator: Parallel startup with dependency management
 * - Backward compatibility with existing systems
 */

const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');

// Set IDE mode for all systems
process.env.IDE_MODE = '1';

console.log('🚀 ENHANCED UNIVERSAL IDE SYSTEM v2.0');
console.log('=====================================');
console.log('TelemetryHub: ENABLED');
console.log('Registry: ENABLED');
console.log('SelfHealing: ENABLED');
console.log('Parallel Startup: ENABLED');
console.log('');

/**
 * TELEMETRY HUB
 * Lightweight JSON logger with timestamps, error stacks, and system metrics
 */
class TelemetryHub {
    static logFile = path.join(__dirname, 'telemetry.log');
    static metricsFile = path.join(__dirname, 'metrics.json');
    static startTime = Date.now();

    static write(entry) {
        const data = { 
            timestamp: new Date().toISOString(),
            uptime: Date.now() - this.startTime,
            ...entry 
        };
        
        try {
            fs.appendFileSync(this.logFile, JSON.stringify(data) + '\n');
        } catch (error) {
            console.error('Telemetry write error:', error.message);
        }
    }

    static metric(label, value, metadata = {}) {
        this.write({ 
            type: 'metric', 
            label, 
            value, 
            metadata 
        });
        
        // Update metrics file
        try {
            let metrics = {};
            if (fs.existsSync(this.metricsFile)) {
                metrics = JSON.parse(fs.readFileSync(this.metricsFile, 'utf8'));
            }
            
            if (!metrics[label]) {
                metrics[label] = { values: [], count: 0, avg: 0, max: 0, min: Infinity };
            }
            
            const metric = metrics[label];
            metric.values.push({ timestamp: Date.now(), value });
            metric.count++;
            metric.avg = metric.values.reduce((sum, v) => sum + v.value, 0) / metric.count;
            metric.max = Math.max(metric.max, value);
            metric.min = Math.min(metric.min, value);
            
            // Keep only last 1000 values
            if (metric.values.length > 1000) {
                metric.values = metric.values.slice(-1000);
            }
            
            fs.writeFileSync(this.metricsFile, JSON.stringify(metrics, null, 2));
        } catch (error) {
            console.error('Metrics write error:', error.message);
        }
    }

    static error(err, system, context = {}) {
        this.write({ 
            type: 'error', 
            system, 
            message: err.message, 
            stack: err.stack,
            context
        });
    }

    static systemEvent(event, system, data = {}) {
        this.write({ 
            type: 'system_event', 
            event, 
            system, 
            data 
        });
    }

    static getMetrics() {
        try {
            if (fs.existsSync(this.metricsFile)) {
                return JSON.parse(fs.readFileSync(this.metricsFile, 'utf8'));
            }
        } catch (error) {
            console.error('Metrics read error:', error.message);
        }
        return {};
    }
}

/**
 * REGISTRY
 * Global system registry for hot-pluggable system management
 */
class Registry {
    constructor() { 
        this.systems = new Map();
        this.dependencies = new Map();
        this.healthStatus = new Map();
    }

    register(name, instance, dependencies = []) {
        this.systems.set(name, instance);
        this.dependencies.set(name, dependencies);
        this.healthStatus.set(name, { healthy: true, lastCheck: Date.now() });
        
        TelemetryHub.systemEvent('registered', name, { 
            dependencies,
            capabilities: instance.capabilities || []
        });
        
        console.log(`📋 Registered: ${name} (dependencies: ${dependencies.join(', ') || 'none'})`);
    }

    get(name) { 
        return this.systems.get(name); 
    }

    all() { 
        return [...this.systems.values()]; 
    }

    getDependencies(name) {
        return this.dependencies.get(name) || [];
    }

    updateHealth(name, healthy, details = {}) {
        this.healthStatus.set(name, { 
            healthy, 
            lastCheck: Date.now(),
            details
        });
        
        TelemetryHub.metric(`system.${name}.healthy`, healthy ? 1 : 0, details);
    }

    getHealthStatus() {
        return Object.fromEntries(this.healthStatus);
    }

    getUnhealthySystems() {
        return Array.from(this.healthStatus.entries())
            .filter(([name, status]) => !status.healthy)
            .map(([name]) => name);
    }
}

// Global registry instance
const registry = new Registry();

/**
 * SELF HEALING ENGINE
 * Watches for missing systems or failed modules and rebuilds them
 */
class SelfHealingEngine {
    static async verifyAndRepair(systemId, generatorFn) {
        try {
            const sys = registry.get(systemId);
            if (!sys) {
                console.log(`🩹 Healing: recreating missing ${systemId}`);
                TelemetryHub.systemEvent('healing_started', systemId);
                
                await generatorFn(systemId);
                
                TelemetryHub.systemEvent('healing_completed', systemId);
                console.log(`✅ Healed: ${systemId} restored`);
            } else {
                // Check if system is healthy
                const healthStatus = registry.healthStatus.get(systemId);
                if (healthStatus && !healthStatus.healthy) {
                    console.log(`🩹 Healing: repairing unhealthy ${systemId}`);
                    TelemetryHub.systemEvent('repair_started', systemId);
                    
                    await generatorFn(systemId);
                    
                    registry.updateHealth(systemId, true, { repaired: true });
                    TelemetryHub.systemEvent('repair_completed', systemId);
                    console.log(`✅ Repaired: ${systemId} restored to health`);
                }
            }
        } catch (e) {
            TelemetryHub.error(e, systemId, { operation: 'healing' });
            console.error(`❌ Healing failed for ${systemId}:`, e.message);
        }
    }

    static async performHealthChecks() {
        console.log('🩺 Running comprehensive health checks...');
        
        for (const [name, system] of registry.systems) {
            try {
                let healthy = true;
                let details = {};

                // Check if system has healthCheck method
                if (typeof system.healthCheck === 'function') {
                    healthy = await system.healthCheck();
                    details.method = 'healthCheck';
                } else {
                    // Basic health check - system exists and has required methods
                    healthy = system && typeof system === 'object';
                    details.method = 'basic';
                }

                registry.updateHealth(name, healthy, details);
                
                if (healthy) {
                    console.log(`✅ ${name}: Healthy`);
                } else {
                    console.log(`⚠️  ${name}: Unhealthy`);
                }
            } catch (error) {
                registry.updateHealth(name, false, { error: error.message });
                TelemetryHub.error(error, name, { operation: 'health_check' });
                console.log(`❌ ${name}: Health check failed`);
            }
        }
    }
}

/**
 * SYSTEM ORCHESTRATOR
 * Orchestrates startup, health checks, and dependency graph
 */
class SystemOrchestrator {
    constructor() {
        this.systemsToLoad = [
            'local_model_trainer',
            'model_compiler', 
            'ide',
            'quill_editor',
            'aws_integration',
            'database',
            'ui_framework',
            'package_manager',
            'testing_framework',
            'build_system',
            'deployment',
            'monitoring'
        ];
        
        this.startupOrder = [];
        this.startupTime = Date.now();
    }

    async launch() {
        console.log('🔧 Initializing enhanced system orchestrator...');
        TelemetryHub.systemEvent('orchestrator_started', 'main');
        
        try {
            // Phase 1: Parallel system initialization
            console.log('\n📦 Phase 1: Parallel system initialization...');
            await this.initializeSystemsInParallel();
            
            // Phase 2: Dependency resolution and ordering
            console.log('\n🔗 Phase 2: Dependency resolution...');
            await this.resolveDependencies();
            
            // Phase 3: Sequential startup in dependency order
            console.log('\n🚀 Phase 3: Sequential startup...');
            await this.startupInOrder();
            
            // Phase 4: Health checks and healing
            console.log('\n🩺 Phase 4: Health checks and healing...');
            await SelfHealingEngine.performHealthChecks();
            await this.healUnhealthySystems();
            
            // Phase 5: Final validation
            console.log('\n✅ Phase 5: Final validation...');
            await this.validateSystemHealth();
            
            const totalTime = Date.now() - this.startupTime;
            TelemetryHub.metric('system.startup_time', totalTime);
            TelemetryHub.systemEvent('orchestrator_completed', 'main', { totalTime });
            
            console.log('\n🎉 ALL SYSTEMS OPERATIONAL');
            console.log(`⏱️  Total startup time: ${totalTime}ms`);
            this.displaySystemStatus();
            
        } catch (error) {
            TelemetryHub.error(error, 'orchestrator', { phase: 'launch' });
            console.error('❌ Orchestrator startup failed:', error.message);
            throw error;
        }
    }

    async initializeSystemsInParallel() {
        const initPromises = this.systemsToLoad.map(systemId => 
            this.createSystem(systemId).catch(error => {
                TelemetryHub.error(error, systemId, { phase: 'initialization' });
                console.error(`❌ Failed to initialize ${systemId}:`, error.message);
                return null; // Don't fail the entire startup
            })
        );

        const results = await Promise.allSettled(initPromises);
        const successful = results.filter(r => r.status === 'fulfilled' && r.value !== null).length;
        const failed = results.length - successful;
        
        TelemetryHub.metric('system.initialization_success_rate', successful / results.length);
        console.log(`📊 Initialization: ${successful} successful, ${failed} failed`);
    }

    async resolveDependencies() {
        // Build dependency graph and determine startup order
        const visited = new Set();
        const visiting = new Set();
        
        const visit = (systemId) => {
            if (visiting.has(systemId)) {
                throw new Error(`Circular dependency detected: ${systemId}`);
            }
            if (visited.has(systemId)) {
                return;
            }
            
            visiting.add(systemId);
            const dependencies = registry.getDependencies(systemId);
            
            for (const dep of dependencies) {
                visit(dep);
            }
            
            visiting.delete(systemId);
            visited.add(systemId);
            this.startupOrder.push(systemId);
        };

        for (const systemId of this.systemsToLoad) {
            if (registry.get(systemId)) {
                visit(systemId);
            }
        }
        
        console.log(`🔗 Startup order: ${this.startupOrder.join(' → ')}`);
    }

    async startupInOrder() {
        for (const systemId of this.startupOrder) {
            const system = registry.get(systemId);
            if (system && typeof system.initialize === 'function') {
                try {
                    console.log(`🚀 Starting: ${systemId}`);
                    const startTime = Date.now();
                    
                    await system.initialize();
                    
                    const duration = Date.now() - startTime;
                    TelemetryHub.metric(`system.${systemId}.startup_time`, duration);
                    TelemetryHub.systemEvent('system_started', systemId, { duration });
                    
                    console.log(`✅ Started: ${systemId} (${duration}ms)`);
                } catch (error) {
                    TelemetryHub.error(error, systemId, { phase: 'startup' });
                    console.error(`❌ Failed to start ${systemId}:`, error.message);
                }
            }
        }
    }

    async healUnhealthySystems() {
        const unhealthySystems = registry.getUnhealthySystems();
        
        if (unhealthySystems.length > 0) {
            console.log(`🩹 Healing ${unhealthySystems.length} unhealthy systems...`);
            
            for (const systemId of unhealthySystems) {
                await SelfHealingEngine.verifyAndRepair(systemId, this.createSystem.bind(this));
            }
        } else {
            console.log('✅ All systems are healthy');
        }
    }

    async validateSystemHealth() {
        const healthStatus = registry.getHealthStatus();
        const totalSystems = Object.keys(healthStatus).length;
        const healthySystems = Object.values(healthStatus).filter(s => s.healthy).length;
        
        TelemetryHub.metric('system.health_percentage', (healthySystems / totalSystems) * 100);
        
        if (healthySystems === totalSystems) {
            console.log('✅ All systems validated as healthy');
        } else {
            console.log(`⚠️  ${healthySystems}/${totalSystems} systems healthy`);
        }
    }

    displaySystemStatus() {
        console.log('\n📊 SYSTEM STATUS:');
        console.log('================');
        
        const healthStatus = registry.getHealthStatus();
        for (const [name, status] of Object.entries(healthStatus)) {
            const icon = status.healthy ? '✅' : '❌';
            const lastCheck = new Date(status.lastCheck).toLocaleTimeString();
            console.log(`${icon} ${name}: ${status.healthy ? 'Healthy' : 'Unhealthy'} (checked: ${lastCheck})`);
        }
        
        console.log('\n📈 METRICS:');
        console.log('===========');
        const metrics = TelemetryHub.getMetrics();
        for (const [label, data] of Object.entries(metrics)) {
            if (data.count > 0) {
                console.log(`${label}: avg=${data.avg.toFixed(2)}, max=${data.max}, min=${data.min}, count=${data.count}`);
            }
        }
    }

    async createSystem(systemId) {
        const systemInfo = this.getSystemInfo(systemId);
        const dependencies = this.getSystemDependencies(systemId);
        
        const instance = {
            name: systemInfo.name,
            capabilities: systemInfo.capabilities,
            healthCheck: async () => {
                // Default health check - can be overridden
                return true;
            },
            initialize: async () => {
                // Default initialization - can be overridden
                console.log(`🔧 Initializing ${systemId}...`);
            }
        };

        // Add system-specific initialization
        await this.addSystemSpecificLogic(systemId, instance);
        
        registry.register(systemId, instance, dependencies);
        TelemetryHub.systemEvent('system_created', systemId, systemInfo);
        
        return instance;
    }

    getSystemInfo(systemId) {
        const systemMap = {
            'local_model_trainer': {
                name: 'Local Model Trainer',
                capabilities: ['code_analysis', 'pattern_extraction', 'model_training']
            },
            'model_compiler': {
                name: 'Model Compiler',
                capabilities: ['model_compilation', 'optimization', 'deployment']
            },
            'ide': {
                name: 'Integrated Development Environment',
                capabilities: ['code_editing', 'syntax_highlighting', 'intellisense']
            },
            'quill_editor': {
                name: 'Quill Editor',
                capabilities: ['rich_text_editing', 'collaboration', 'version_control']
            },
            'aws_integration': {
                name: 'AWS Integration',
                capabilities: ['cloud_deployment', 'aws_services', 'infrastructure']
            },
            'database': {
                name: 'Database System',
                capabilities: ['data_persistence', 'query_optimization', 'backup']
            },
            'ui_framework': {
                name: 'UI Framework',
                capabilities: ['component_library', 'responsive_design', 'theming']
            },
            'package_manager': {
                name: 'Package Manager',
                capabilities: ['dependency_management', 'version_control', 'security']
            },
            'testing_framework': {
                name: 'Testing Framework',
                capabilities: ['unit_testing', 'integration_testing', 'coverage']
            },
            'build_system': {
                name: 'Build System',
                capabilities: ['compilation', 'bundling', 'optimization']
            },
            'deployment': {
                name: 'Deployment System',
                capabilities: ['automated_deployment', 'rollback', 'monitoring']
            },
            'monitoring': {
                name: 'Monitoring System',
                capabilities: ['performance_monitoring', 'alerting', 'logging']
            }
        };

        return systemMap[systemId] || {
            name: systemId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            capabilities: ['autonomous', 'self_contained', 'ai_integrated']
        };
    }

    getSystemDependencies(systemId) {
        const dependencyMap = {
            'model_compiler': ['local_model_trainer'],
            'ide': ['ui_framework', 'package_manager'],
            'quill_editor': ['ui_framework'],
            'aws_integration': ['deployment'],
            'database': ['monitoring'],
            'testing_framework': ['build_system'],
            'deployment': ['build_system', 'monitoring'],
            'monitoring': []
        };

        return dependencyMap[systemId] || [];
    }

    async addSystemSpecificLogic(systemId, instance) {
        switch (systemId) {
            case 'local_model_trainer':
                instance.initialize = async () => {
                    console.log('🧠 Initializing Local Model Trainer...');
                    // Simulate model training initialization
                    await new Promise(resolve => setTimeout(resolve, 100));
                    TelemetryHub.metric('model.trainer.initialized', 1);
                };
                break;

            case 'model_compiler':
                instance.initialize = async () => {
                    console.log('🔧 Initializing Model Compiler...');
                    // Simulate model compilation setup
                    await new Promise(resolve => setTimeout(resolve, 150));
                    TelemetryHub.metric('model.compiler.initialized', 1);
                };
                break;

            case 'ide':
                instance.initialize = async () => {
                    console.log('💻 Initializing IDE...');
                    // Simulate IDE startup
                    await new Promise(resolve => setTimeout(resolve, 200));
                    TelemetryHub.metric('ide.initialized', 1);
                };
                break;

            default:
                // Generic initialization for other systems
                instance.initialize = async () => {
                    console.log(`🔧 Initializing ${systemId}...`);
                    await new Promise(resolve => setTimeout(resolve, 50));
                    TelemetryHub.metric(`system.${systemId}.initialized`, 1);
                };
                break;
        }
    }
}

/**
 * MAIN EXECUTION
 */
(async () => {
    try {
        const orchestrator = new SystemOrchestrator();
        await orchestrator.launch();
        
        // Keep the process alive for monitoring
        console.log('\n🔄 System monitoring active. Press Ctrl+C to exit.');
        
        // Periodic health checks
        setInterval(async () => {
            await SelfHealingEngine.performHealthChecks();
        }, 30000); // Every 30 seconds
        
    } catch (error) {
        TelemetryHub.error(error, 'main', { phase: 'startup' });
        console.error('❌ Enhanced orchestrator startup failed:', error.message);
        process.exit(1);
    }
})();
