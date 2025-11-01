/**
 * UNIFIED AI ECOSYSTEM
 * Integrates all existing AI components with Model Factory
 * Creates a complete AI development and management system
 * Ties together: Local AI, Self-Training, Database, Model Analyzer, Master AI, Compact AI, Self-Building AI, and Model Factory
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Import all existing AI components
const { LocalModelTrainer } = require('./local-model-trainer');
const { LocalCodebaseAI } = require('./local-codebase-ai');
const { AIDatabaseSystem } = require('./ai-database-system');
const { IntelligentAISystem } = require('./intelligent-ai-system');
const { AIModelAnalyzer } = require('./ai-model-analyzer');
const { MasterAISystem } = require('./master-ai-system');
const { CompactIntelligenceEngine } = require('./compact-intelligence-engine');
const { SelfBuildingAI } = require('./self-building-ai');
const { ModelCompiler } = require('./model-compiler');
const { ModelFactory } = require('./model-factory');

class UnifiedAIEcosystem {
    constructor() {
        console.log('[UNIFIED AI ECOSYSTEM] Initializing complete AI ecosystem...');
        
        this.components = new Map();
        this.models = new Map();
        this.trainingData = new Map();
        this.analysisResults = new Map();
        this.ecosystemStatus = 'initializing';
        
        this.initialize();
    }
    
    async initialize() {
        console.log('[UNIFIED AI ECOSYSTEM] Setting up integrated AI components...');
        
        try {
            // Initialize all AI components
            await this.initializeComponents();
            
            // Set up inter-component communication
            await this.setupCommunication();
            
            // Initialize the ecosystem
            await this.initializeEcosystem();
            
            this.ecosystemStatus = 'ready';
            console.log('[UNIFIED AI ECOSYSTEM] ✅ Complete AI ecosystem ready');
            
        } catch (error) {
            console.error('[UNIFIED AI ECOSYSTEM] Initialization failed:', error);
            this.ecosystemStatus = 'error';
            throw error;
        }
    }
    
    async initializeComponents() {
        console.log('[UNIFIED AI ECOSYSTEM] Initializing AI components...');
        
        // Initialize Local Model Trainer
        this.components.set('localTrainer', new LocalModelTrainer());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Local Model Trainer initialized');
        
        // Initialize Local Codebase AI
        this.components.set('localCodebaseAI', new LocalCodebaseAI());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Local Codebase AI initialized');
        
        // Initialize Self-Training AI
        this.components.set('selfTrainingAI', new SelfTrainingAI());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Self-Training AI initialized');
        
        // Initialize AI Database System
        this.components.set('aiDatabase', new AIDatabaseSystem());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ AI Database System initialized');
        
        // Initialize Intelligent AI System
        this.components.set('intelligentAI', new IntelligentAISystem());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Intelligent AI System initialized');
        
        // Initialize AI Model Analyzer
        this.components.set('modelAnalyzer', new AIModelAnalyzer());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ AI Model Analyzer initialized');
        
        // Initialize Master AI System
        this.components.set('masterAI', new MasterAISystem());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Master AI System initialized');
        
        // Initialize Compact Intelligence Engine
        this.components.set('compactAI', new CompactIntelligenceEngine());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Compact Intelligence Engine initialized');
        
        // Initialize Self-Building AI
        this.components.set('selfBuildingAI', new SelfBuildingAI());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Self-Building AI initialized');
        
        // Initialize Model Compiler
        this.components.set('modelCompiler', new ModelCompiler());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Model Compiler initialized');
        
        // Initialize Model Factory
        this.components.set('modelFactory', new ModelFactory());
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Model Factory initialized');
    }
    
    async setupCommunication() {
        console.log('[UNIFIED AI ECOSYSTEM] Setting up inter-component communication...');
        
        // Set up event system for component communication
        this.eventSystem = {
            events: new Map(),
            
            emit: (event, data) => {
                if (this.eventSystem.events.has(event)) {
                    const listeners = this.eventSystem.events.get(event);
                    listeners.forEach(listener => {
                        try {
                            listener(data);
                        } catch (error) {
                            console.error(`[UNIFIED AI ECOSYSTEM] Event listener error for ${event}:`, error);
                        }
                    });
                }
            },
            
            on: (event, listener) => {
                if (!this.eventSystem.events.has(event)) {
                    this.eventSystem.events.set(event, []);
                }
                this.eventSystem.events.get(event).push(listener);
            },
            
            off: (event, listener) => {
                if (this.eventSystem.events.has(event)) {
                    const listeners = this.eventSystem.events.get(event);
                    const index = listeners.indexOf(listener);
                    if (index > -1) {
                        listeners.splice(index, 1);
                    }
                }
            }
        };
        
        // Set up component communication
        this.setupComponentCommunication();
        
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Inter-component communication established');
    }
    
    setupComponentCommunication() {
        // Local Trainer -> Database
        this.eventSystem.on('trainingComplete', (data) => {
            this.components.get('aiDatabase').storeTrainingResult(data);
        });
        
        // Model Analyzer -> Master AI
        this.eventSystem.on('analysisComplete', (data) => {
            this.components.get('masterAI').receiveAnalysis(data);
        });
        
        // Model Factory -> Self-Building AI
        this.eventSystem.on('modelCreated', (data) => {
            this.components.get('selfBuildingAI').learnFromModel(data);
        });
        
        // Compact AI -> Model Factory
        this.eventSystem.on('optimizationComplete', (data) => {
            this.components.get('modelFactory').applyOptimization(data);
        });
        
        // Master AI -> All Components
        this.eventSystem.on('masterCommand', (data) => {
            this.executeMasterCommand(data);
        });
    }
    
    async initializeEcosystem() {
        console.log('[UNIFIED AI ECOSYSTEM] Initializing ecosystem...');
        
        // Initialize the D:\ codebase as knowledge base
        await this.initializeKnowledgeBase();
        
        // Set up model management
        await this.setupModelManagement();
        
        // Initialize training pipelines
        await this.setupTrainingPipelines();
        
        // Set up analysis workflows
        await this.setupAnalysisWorkflows();
        
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Ecosystem initialization complete');
    }
    
    async initializeKnowledgeBase() {
        console.log('[UNIFIED AI ECOSYSTEM] Initializing knowledge base from D:\\ codebase...');
        
        try {
            // Use Local Codebase AI to scan the D:\ drive
            const codebaseAI = this.components.get('localCodebaseAI');
            const knowledgeBase = await codebaseAI.scanCodebase('D:\\');
            
            // Store in AI Database
            const aiDatabase = this.components.get('aiDatabase');
            await aiDatabase.storeKnowledgeBase(knowledgeBase);
            
            console.log('[UNIFIED AI ECOSYSTEM] ✅ Knowledge base initialized with', knowledgeBase.totalFiles, 'files');
            
        } catch (error) {
            console.error('[UNIFIED AI ECOSYSTEM] Knowledge base initialization failed:', error);
        }
    }
    
    async setupModelManagement() {
        console.log('[UNIFIED AI ECOSYSTEM] Setting up model management...');
        
        // Create model registry
        this.modelRegistry = {
            models: new Map(),
            
            register: (model) => {
                this.modelRegistry.models.set(model.id, model);
                this.eventSystem.emit('modelRegistered', model);
            },
            
            get: (id) => {
                return this.modelRegistry.models.get(id);
            },
            
            list: () => {
                return Array.from(this.modelRegistry.models.values());
            },
            
            remove: (id) => {
                this.modelRegistry.models.delete(id);
                this.eventSystem.emit('modelRemoved', id);
            }
        };
        
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Model management system ready');
    }
    
    async setupTrainingPipelines() {
        console.log('[UNIFIED AI ECOSYSTEM] Setting up training pipelines...');
        
        // Create training pipeline manager
        this.trainingPipeline = {
            pipelines: new Map(),
            
            createPipeline: (name, config) => {
                const pipeline = {
                    id: crypto.randomUUID(),
                    name: name,
                    config: config,
                    status: 'created',
                    steps: [],
                    results: null
                };
                
                this.trainingPipeline.pipelines.set(pipeline.id, pipeline);
                return pipeline;
            },
            
            executePipeline: async (pipelineId) => {
                const pipeline = this.trainingPipeline.pipelines.get(pipelineId);
                if (!pipeline) {
                    throw new Error(`Pipeline ${pipelineId} not found`);
                }
                
                pipeline.status = 'running';
                console.log(`[UNIFIED AI ECOSYSTEM] Executing training pipeline: ${pipeline.name}`);
                
                try {
                    // Execute pipeline steps
                    for (const step of pipeline.steps) {
                        await this.executeTrainingStep(step, pipeline);
                    }
                    
                    pipeline.status = 'completed';
                    this.eventSystem.emit('pipelineComplete', pipeline);
                    
                } catch (error) {
                    pipeline.status = 'failed';
                    pipeline.error = error.message;
                    this.eventSystem.emit('pipelineFailed', pipeline);
                    throw error;
                }
            },
            
            addStep: (pipelineId, step) => {
                const pipeline = this.trainingPipeline.pipelines.get(pipelineId);
                if (pipeline) {
                    pipeline.steps.push(step);
                }
            }
        };
        
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Training pipelines ready');
    }
    
    async setupAnalysisWorkflows() {
        console.log('[UNIFIED AI ECOSYSTEM] Setting up analysis workflows...');
        
        // Create analysis workflow manager
        this.analysisWorkflow = {
            workflows: new Map(),
            
            createWorkflow: (name, config) => {
                const workflow = {
                    id: crypto.randomUUID(),
                    name: name,
                    config: config,
                    status: 'created',
                    steps: [],
                    results: null
                };
                
                this.analysisWorkflow.workflows.set(workflow.id, workflow);
                return workflow;
            },
            
            executeWorkflow: async (workflowId) => {
                const workflow = this.analysisWorkflow.workflows.get(workflowId);
                if (!workflow) {
                    throw new Error(`Workflow ${workflowId} not found`);
                }
                
                workflow.status = 'running';
                console.log(`[UNIFIED AI ECOSYSTEM] Executing analysis workflow: ${workflow.name}`);
                
                try {
                    // Execute workflow steps
                    for (const step of workflow.steps) {
                        await this.executeAnalysisStep(step, workflow);
                    }
                    
                    workflow.status = 'completed';
                    this.eventSystem.emit('workflowComplete', workflow);
                    
                } catch (error) {
                    workflow.status = 'failed';
                    workflow.error = error.message;
                    this.eventSystem.emit('workflowFailed', workflow);
                    throw error;
                }
            },
            
            addStep: (workflowId, step) => {
                const workflow = this.analysisWorkflow.workflows.get(workflowId);
                if (workflow) {
                    workflow.steps.push(step);
                }
            }
        };
        
        console.log('[UNIFIED AI ECOSYSTEM] ✅ Analysis workflows ready');
    }
    
    // ===== MAIN ECOSYSTEM METHODS =====
    
    async createCustomModel(specification) {
        console.log('[UNIFIED AI ECOSYSTEM] Creating custom model with full ecosystem integration...');
        
        try {
            // Use Model Factory to create the model
            const modelFactory = this.components.get('modelFactory');
            const model = await modelFactory.createModel(specification);
            
            // Register model in ecosystem
            this.modelRegistry.register(model);
            
            // Analyze the model with Model Analyzer
            const modelAnalyzer = this.components.get('modelAnalyzer');
            const analysis = await modelAnalyzer.analyzeModel(model);
            
            // Store analysis results
            this.analysisResults.set(model.id, analysis);
            
            // Let Master AI learn from the new model
            const masterAI = this.components.get('masterAI');
            await masterAI.learnFromModel(model, analysis);
            
            // Optimize with Compact AI
            const compactAI = this.components.get('compactAI');
            const optimization = await compactAI.optimizeModel(model);
            
            // Apply optimization
            if (optimization) {
                model.optimized = true;
                model.optimization = optimization;
            }
            
            console.log('[UNIFIED AI ECOSYSTEM] ✅ Custom model created and integrated');
            return model;
            
        } catch (error) {
            console.error('[UNIFIED AI ECOSYSTEM] Custom model creation failed:', error);
            throw error;
        }
    }
    
    async trainModelWithEcosystem(modelId, trainingData, options = {}) {
        console.log('[UNIFIED AI ECOSYSTEM] Training model with full ecosystem...');
        
        try {
            const model = this.modelRegistry.get(modelId);
            if (!model) {
                throw new Error(`Model ${modelId} not found`);
            }
            
            // Create training pipeline
            const pipeline = this.trainingPipeline.createPipeline(`Training_${model.name}`, options);
            
            // Add training steps
            this.trainingPipeline.addStep(pipeline.id, {
                type: 'preprocess',
                component: 'localCodebaseAI',
                action: 'preprocessData',
                data: trainingData
            });
            
            this.trainingPipeline.addStep(pipeline.id, {
                type: 'train',
                component: 'modelFactory',
                action: 'trainModel',
                modelId: modelId,
                data: trainingData
            });
            
            this.trainingPipeline.addStep(pipeline.id, {
                type: 'analyze',
                component: 'modelAnalyzer',
                action: 'analyzeTraining',
                modelId: modelId
            });
            
            this.trainingPipeline.addStep(pipeline.id, {
                type: 'optimize',
                component: 'compactAI',
                action: 'optimizeTrainedModel',
                modelId: modelId
            });
            
            // Execute pipeline
            await this.trainingPipeline.executePipeline(pipeline.id);
            
            // Store results in database
            const aiDatabase = this.components.get('aiDatabase');
            await aiDatabase.storeTrainingResults(modelId, pipeline.results);
            
            console.log('[UNIFIED AI ECOSYSTEM] ✅ Model training completed with ecosystem');
            return pipeline.results;
            
        } catch (error) {
            console.error('[UNIFIED AI ECOSYSTEM] Model training failed:', error);
            throw error;
        }
    }
    
    async analyzeModelWithEcosystem(modelId) {
        console.log('[UNIFIED AI ECOSYSTEM] Analyzing model with full ecosystem...');
        
        try {
            const model = this.modelRegistry.get(modelId);
            if (!model) {
                throw new Error(`Model ${modelId} not found`);
            }
            
            // Create analysis workflow
            const workflow = this.analysisWorkflow.createWorkflow(`Analysis_${model.name}`, {});
            
            // Add analysis steps
            this.analysisWorkflow.addStep(workflow.id, {
                type: 'structure',
                component: 'modelAnalyzer',
                action: 'analyzeStructure',
                modelId: modelId
            });
            
            this.analysisWorkflow.addStep(workflow.id, {
                type: 'performance',
                component: 'modelAnalyzer',
                action: 'analyzePerformance',
                modelId: modelId
            });
            
            this.analysisWorkflow.addStep(workflow.id, {
                type: 'optimization',
                component: 'compactAI',
                action: 'analyzeOptimization',
                modelId: modelId
            });
            
            this.analysisWorkflow.addStep(workflow.id, {
                type: 'improvement',
                component: 'masterAI',
                action: 'suggestImprovements',
                modelId: modelId
            });
            
            // Execute workflow
            await this.analysisWorkflow.executeWorkflow(workflow.id);
            
            // Store analysis results
            this.analysisResults.set(modelId, workflow.results);
            
            console.log('[UNIFIED AI ECOSYSTEM] ✅ Model analysis completed with ecosystem');
            return workflow.results;
            
        } catch (error) {
            console.error('[UNIFIED AI ECOSYSTEM] Model analysis failed:', error);
            throw error;
        }
    }
    
    async generateCodeWithEcosystem(prompt, options = {}) {
        console.log('[UNIFIED AI ECOSYSTEM] Generating code with full ecosystem...');
        
        try {
            // Use multiple AI components for code generation
            const results = {};
            
            // Local Codebase AI
            const localCodebaseAI = this.components.get('localCodebaseAI');
            results.localCodebase = await localCodebaseAI.generateCode(prompt, options);
            
            // Self-Training AI
            const selfTrainingAI = this.components.get('selfTrainingAI');
            results.selfTraining = await selfTrainingAI.generateCode(prompt, options);
            
            // Intelligent AI System
            const intelligentAI = this.components.get('intelligentAI');
            results.intelligent = await intelligentAI.generateCode(prompt, options);
            
            // Master AI System
            const masterAI = this.components.get('masterAI');
            results.master = await masterAI.generateCode(prompt, options);
            
            // Compact AI
            const compactAI = this.components.get('compactAI');
            results.compact = await compactAI.generateCode(prompt, options);
            
            // Combine and optimize results
            const combinedResult = await this.combineCodeResults(results);
            
            console.log('[UNIFIED AI ECOSYSTEM] ✅ Code generation completed with ecosystem');
            return combinedResult;
            
        } catch (error) {
            console.error('[UNIFIED AI ECOSYSTEM] Code generation failed:', error);
            throw error;
        }
    }
    
    async buildModelFromScratch(specification) {
        console.log('[UNIFIED AI ECOSYSTEM] Building model from scratch with ecosystem...');
        
        try {
            // Use Self-Building AI to create the model
            const selfBuildingAI = this.components.get('selfBuildingAI');
            const model = await selfBuildingAI.buildModel(specification);
            
            // Compile the model
            const modelCompiler = this.components.get('modelCompiler');
            const compiledModel = await modelCompiler.compileModel(model);
            
            // Register in ecosystem
            this.modelRegistry.register(compiledModel);
            
            // Analyze and optimize
            await this.analyzeModelWithEcosystem(compiledModel.id);
            
            console.log('[UNIFIED AI ECOSYSTEM] ✅ Model built from scratch with ecosystem');
            return compiledModel;
            
        } catch (error) {
            console.error('[UNIFIED AI ECOSYSTEM] Model building failed:', error);
            throw error;
        }
    }
    
    // ===== HELPER METHODS =====
    
    async executeTrainingStep(step, pipeline) {
        console.log(`[UNIFIED AI ECOSYSTEM] Executing training step: ${step.type}`);
        
        const component = this.components.get(step.component);
        if (!component) {
            throw new Error(`Component ${step.component} not found`);
        }
        
        const result = await component[step.action](step.data);
        pipeline.results = pipeline.results || {};
        pipeline.results[step.type] = result;
        
        return result;
    }
    
    async executeAnalysisStep(step, workflow) {
        console.log(`[UNIFIED AI ECOSYSTEM] Executing analysis step: ${step.type}`);
        
        const component = this.components.get(step.component);
        if (!component) {
            throw new Error(`Component ${step.component} not found`);
        }
        
        const result = await component[step.action](step.data);
        workflow.results = workflow.results || {};
        workflow.results[step.type] = result;
        
        return result;
    }
    
    async executeMasterCommand(command) {
        console.log(`[UNIFIED AI ECOSYSTEM] Executing master command: ${command.type}`);
        
        // Execute command across relevant components
        for (const [name, component] of this.components) {
            if (component.executeCommand) {
                try {
                    await component.executeCommand(command);
                } catch (error) {
                    console.error(`[UNIFIED AI ECOSYSTEM] Command execution failed for ${name}:`, error);
                }
            }
        }
    }
    
    async combineCodeResults(results) {
        // Combine results from multiple AI components
        const combined = {
            code: '',
            explanations: [],
            optimizations: [],
            suggestions: [],
            confidence: 0
        };
        
        // Combine code from all sources
        const codeSources = Object.values(results).filter(r => r && r.code);
        if (codeSources.length > 0) {
            combined.code = codeSources[0].code; // Use first result as base
            combined.confidence = codeSources.length / 5; // Confidence based on agreement
        }
        
        // Combine explanations
        Object.values(results).forEach(result => {
            if (result && result.explanation) {
                combined.explanations.push(result.explanation);
            }
        });
        
        // Combine optimizations
        Object.values(results).forEach(result => {
            if (result && result.optimizations) {
                combined.optimizations.push(...result.optimizations);
            }
        });
        
        // Combine suggestions
        Object.values(results).forEach(result => {
            if (result && result.suggestions) {
                combined.suggestions.push(...result.suggestions);
            }
        });
        
        return combined;
    }
    
    // ===== ECOSYSTEM STATUS AND STATISTICS =====
    
    getEcosystemStatus() {
        return {
            status: this.ecosystemStatus,
            components: Array.from(this.components.keys()),
            models: this.modelRegistry.list().length,
            trainingPipelines: this.trainingPipeline.pipelines.size,
            analysisWorkflows: this.analysisWorkflow.workflows.size,
            totalSpace: this.calculateTotalSpace(),
            lastActivity: Date.now()
        };
    }
    
    calculateTotalSpace() {
        let totalSpace = 0;
        
        // Calculate space from models
        this.modelRegistry.list().forEach(model => {
            totalSpace += model.size || 0;
        });
        
        // Calculate space from components
        this.components.forEach(component => {
            if (component.getSize) {
                totalSpace += component.getSize();
            }
        });
        
        return totalSpace;
    }
    
    getEcosystemStatistics() {
        return {
            ecosystem: this.getEcosystemStatus(),
            components: this.getComponentStatistics(),
            models: this.getModelStatistics(),
            performance: this.getPerformanceStatistics()
        };
    }
    
    getComponentStatistics() {
        const stats = {};
        
        this.components.forEach((component, name) => {
            stats[name] = {
                status: component.status || 'active',
                lastActivity: component.lastActivity || Date.now(),
                operations: component.operations || 0,
                errors: component.errors || 0
            };
        });
        
        return stats;
    }
    
    getModelStatistics() {
        const models = this.modelRegistry.list();
        
        return {
            total: models.length,
            byType: this.groupModelsByType(models),
            bySize: this.groupModelsBySize(models),
            byStatus: this.groupModelsByStatus(models)
        };
    }
    
    getPerformanceStatistics() {
        return {
            averageResponseTime: this.calculateAverageResponseTime(),
            successRate: this.calculateSuccessRate(),
            throughput: this.calculateThroughput(),
            resourceUsage: this.calculateResourceUsage()
        };
    }
    
    groupModelsByType(models) {
        const groups = {};
        models.forEach(model => {
            groups[model.type] = (groups[model.type] || 0) + 1;
        });
        return groups;
    }
    
    groupModelsBySize(models) {
        const groups = { small: 0, medium: 0, large: 0, xlarge: 0 };
        models.forEach(model => {
            const size = model.size || 0;
            if (size < 1024 * 1024) groups.small++;
            else if (size < 100 * 1024 * 1024) groups.medium++;
            else if (size < 1024 * 1024 * 1024) groups.large++;
            else groups.xlarge++;
        });
        return groups;
    }
    
    groupModelsByStatus(models) {
        const groups = {};
        models.forEach(model => {
            groups[model.status] = (groups[model.status] || 0) + 1;
        });
        return groups;
    }
    
    calculateAverageResponseTime() {
        // Calculate average response time across all components
        let totalTime = 0;
        let count = 0;
        
        this.components.forEach(component => {
            if (component.averageResponseTime) {
                totalTime += component.averageResponseTime;
                count++;
            }
        });
        
        return count > 0 ? totalTime / count : 0;
    }
    
    calculateSuccessRate() {
        // Calculate success rate across all components
        let totalOperations = 0;
        let successfulOperations = 0;
        
        this.components.forEach(component => {
            if (component.operations) {
                totalOperations += component.operations;
                successfulOperations += (component.operations - (component.errors || 0));
            }
        });
        
        return totalOperations > 0 ? (successfulOperations / totalOperations) * 100 : 0;
    }
    
    calculateThroughput() {
        // Calculate throughput (operations per second)
        const now = Date.now();
        const oneHourAgo = now - (60 * 60 * 1000);
        
        let operationsInLastHour = 0;
        this.components.forEach(component => {
            if (component.operationsInLastHour) {
                operationsInLastHour += component.operationsInLastHour;
            }
        });
        
        return operationsInLastHour / 3600; // operations per second
    }
    
    calculateResourceUsage() {
        return {
            memory: process.memoryUsage(),
            cpu: process.cpuUsage(),
            disk: this.calculateTotalSpace()
        };
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { UnifiedAIEcosystem };
} else if (typeof window !== 'undefined') {
    window.UnifiedAIEcosystem = UnifiedAIEcosystem;
}

console.log('[UNIFIED AI ECOSYSTEM] ✅ Unified AI Ecosystem loaded - Complete AI development system');
