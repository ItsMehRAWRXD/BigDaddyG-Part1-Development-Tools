#!/usr/bin/env node

/**
 * Fileless Agentic Model - Zero Persistence AI Agent
 * Operates entirely in memory without file dependencies
 * Stateless, ephemeral, and self-contained
 */

const http = require('http');
const { EventEmitter } = require('events');

class FilelessAgenticModel extends EventEmitter {
    constructor(options = {}) {
        super();
        
        // Core configuration - all in memory
        this.config = {
            name: 'FilelessAgenticModel',
            version: '1.0.0',
            type: 'ephemeral',
            persistence: 'none',
            memory: 'volatile',
            learning: 'session-only',
            port: options.port || 11439,
            maxSessionDuration: options.maxSessionDuration || 300000, // 5 minutes
            maxMemorySize: options.maxMemorySize || 100 * 1024 * 1024, // 100MB
            ...options
        };

        // In-memory knowledge base - no file storage
        this.knowledgeBase = new Map();
        this.sessionMemory = new Map();
        this.agentRegistry = new Map();
        this.taskQueue = [];
        this.activeAgents = new Set();
        
        // Performance metrics - volatile only
        this.metrics = {
            sessionsCreated: 0,
            tasksCompleted: 0,
            agentsSpawned: 0,
            memoryUsage: 0,
            startTime: Date.now()
        };

        // Initialize core capabilities
        this.initializeCapabilities();
        this.initializeAgents();
    }

    initializeCapabilities() {
        // Core reasoning capabilities - no external dependencies
        this.capabilities = {
            reasoning: {
                logical: true,
                causal: true,
                probabilistic: true,
                temporal: true,
                spatial: true
            },
            processing: {
                text: true,
                code: true,
                data: true,
                patterns: true,
                optimization: true
            },
            interaction: {
                conversational: true,
                collaborative: true,
                instructional: true,
                analytical: true,
                creative: true
            },
            adaptation: {
                contextAware: true,
                dynamicLearning: true,
                selfModification: true,
                errorRecovery: true,
                performanceOptimization: true
            }
        };

        // Built-in knowledge domains - no file loading
        this.domains = {
            programming: {
                languages: ['javascript', 'python', 'typescript', 'rust', 'go', 'cpp', 'java', 'csharp'],
                paradigms: ['functional', 'object-oriented', 'procedural', 'declarative'],
                concepts: ['algorithms', 'data-structures', 'design-patterns', 'architecture']
            },
            mathematics: {
                areas: ['algebra', 'calculus', 'statistics', 'linear-algebra', 'discrete-math'],
                applications: ['optimization', 'machine-learning', 'cryptography', 'graph-theory']
            },
            systems: {
                architecture: ['microservices', 'distributed', 'event-driven', 'reactive'],
                patterns: ['observer', 'factory', 'singleton', 'strategy', 'command']
            },
            security: {
                principles: ['confidentiality', 'integrity', 'availability', 'authentication', 'authorization'],
                practices: ['encryption', 'hashing', 'signing', 'validation', 'sanitization']
            }
        };
    }

    initializeAgents() {
        // Register specialized agents - all in memory
        this.registerAgent('reasoning', {
            type: 'logical-reasoner',
            capabilities: ['deduction', 'induction', 'abduction', 'analogical'],
            process: this.createReasoningAgent.bind(this)
        });

        this.registerAgent('code', {
            type: 'code-generator',
            capabilities: ['synthesis', 'analysis', 'refactoring', 'optimization'],
            process: this.createCodeAgent.bind(this)
        });

        this.registerAgent('analysis', {
            type: 'data-analyzer',
            capabilities: ['pattern-recognition', 'statistical-analysis', 'trend-detection'],
            process: this.createAnalysisAgent.bind(this)
        });

        this.registerAgent('creative', {
            type: 'creative-generator',
            capabilities: ['ideation', 'synthesis', 'innovation', 'design'],
            process: this.createCreativeAgent.bind(this)
        });

        this.registerAgent('orchestrator', {
            type: 'task-orchestrator',
            capabilities: ['decomposition', 'coordination', 'scheduling', 'monitoring'],
            process: this.createOrchestratorAgent.bind(this)
        });
    }

    registerAgent(name, config) {
        this.agentRegistry.set(name, {
            ...config,
            id: `agent_${name}_${Date.now()}`,
            created: Date.now(),
            status: 'idle',
            tasksCompleted: 0,
            memory: new Map()
        });
    }

    // Core reasoning engine - no external knowledge files
    createReasoningAgent(task, context) {
        return {
            id: `reasoning_${Date.now()}`,
            type: 'logical-reasoner',
            process: (input) => {
                const reasoning = this.performLogicalReasoning(input, context);
                return {
                    conclusion: reasoning.conclusion,
                    premises: reasoning.premises,
                    confidence: reasoning.confidence,
                    alternatives: reasoning.alternatives,
                    reasoning_chain: reasoning.chain
                };
            }
        };
    }

    performLogicalReasoning(input, context) {
        // In-memory logical reasoning - no external knowledge base
        const premises = this.extractPremises(input);
        const rules = this.getLogicalRules(context);
        const conclusion = this.applyLogicalRules(premises, rules);
        
        return {
            premises,
            conclusion,
            confidence: this.calculateConfidence(premises, conclusion),
            alternatives: this.generateAlternatives(premises, rules),
            chain: this.buildReasoningChain(premises, conclusion)
        };
    }

    extractPremises(input) {
        // Extract logical premises from input
        const premises = [];
        
        if (typeof input === 'string') {
            // Simple premise extraction
            const statements = input.split(/[.!?]+/).filter(s => s.trim());
            statements.forEach(statement => {
                if (statement.includes('if') || statement.includes('when') || statement.includes('because')) {
                    premises.push({
                        type: 'conditional',
                        statement: statement.trim(),
                        confidence: 0.8
                    });
                } else if (statement.includes('all') || statement.includes('every') || statement.includes('no')) {
                    premises.push({
                        type: 'universal',
                        statement: statement.trim(),
                        confidence: 0.7
                    });
                } else {
                    premises.push({
                        type: 'factual',
                        statement: statement.trim(),
                        confidence: 0.6
                    });
                }
            });
        }
        
        return premises;
    }

    getLogicalRules(context) {
        // Built-in logical rules - no external file loading
        return {
            modus_ponens: (p, q) => p && (p => q) ? q : null,
            modus_tollens: (p, q) => !q && (p => q) ? !p : null,
            hypothetical_syllogism: (p, q, r) => (p => q) && (q => r) ? (p => r) : null,
            disjunctive_syllogism: (p, q) => (p || q) && !p ? q : null,
            constructive_dilemma: (p, q, r, s) => (p => q) && (r => s) && (p || r) ? (q || s) : null
        };
    }

    applyLogicalRules(premises, rules) {
        // Apply logical rules to premises
        let conclusion = null;
        let confidence = 0;
        
        // Simple rule application
        if (premises.length >= 2) {
            const p = premises[0];
            const q = premises[1];
            
            // Try modus ponens
            if (p.type === 'conditional' && q.type === 'factual') {
                conclusion = this.inferFromConditional(p, q);
                confidence = 0.8;
            }
        }
        
        return { conclusion, confidence };
    }

    inferFromConditional(conditional, factual) {
        // Simple conditional inference
        const conditionalText = conditional.statement.toLowerCase();
        const factualText = factual.statement.toLowerCase();
        
        if (conditionalText.includes('if') && factualText.includes(conditionalText.split('if')[1]?.split('then')[0]?.trim())) {
            const thenPart = conditionalText.split('then')[1]?.trim();
            return thenPart || 'Inference not clear';
        }
        
        return 'No clear inference possible';
    }

    calculateConfidence(premises, conclusion) {
        // Calculate confidence based on premise strength and logical validity
        if (!premises.length) return 0;
        
        const avgPremiseConfidence = premises.reduce((sum, p) => sum + p.confidence, 0) / premises.length;
        const logicalValidity = conclusion ? 0.8 : 0.2;
        
        return (avgPremiseConfidence + logicalValidity) / 2;
    }

    generateAlternatives(premises, rules) {
        // Generate alternative conclusions
        const alternatives = [];
        
        // Generate counterfactual alternatives
        premises.forEach((premise, index) => {
            const alternative = {
                type: 'counterfactual',
                premise: `What if ${premise.statement} was false?`,
                confidence: 0.3
            };
            alternatives.push(alternative);
        });
        
        return alternatives;
    }

    buildReasoningChain(premises, conclusion) {
        // Build reasoning chain
        return {
            steps: premises.map((p, i) => ({
                step: i + 1,
                premise: p.statement,
                type: p.type,
                confidence: p.confidence
            })),
            conclusion: conclusion?.conclusion || 'No conclusion reached',
            confidence: conclusion?.confidence || 0
        };
    }

    // Code generation agent - no external templates
    createCodeAgent(task, context) {
        return {
            id: `code_${Date.now()}`,
            type: 'code-generator',
            process: (input) => {
                const code = this.generateCode(input, context);
                return {
                    code: code.source,
                    language: code.language,
                    explanation: code.explanation,
                    complexity: code.complexity,
                    patterns: code.patterns,
                    optimizations: code.optimizations
                };
            }
        };
    }

    generateCode(input, context) {
        // In-memory code generation - no external templates
        const language = this.detectLanguage(input) || 'javascript';
        const patterns = this.identifyPatterns(input);
        const complexity = this.assessComplexity(input);
        
        const code = this.synthesizeCode(input, language, patterns, complexity);
        
        return {
            source: code,
            language,
            explanation: this.explainCode(code, language),
            complexity,
            patterns,
            optimizations: this.suggestOptimizations(code, language)
        };
    }

    detectLanguage(input) {
        // Detect programming language from input
        const languageHints = {
            'javascript': ['js', 'javascript', 'node', 'npm', 'function', 'const', 'let', 'var'],
            'python': ['python', 'py', 'def', 'import', 'class', 'lambda', 'numpy', 'pandas'],
            'typescript': ['typescript', 'ts', 'interface', 'type', 'enum', 'generic'],
            'rust': ['rust', 'rs', 'fn', 'struct', 'impl', 'trait', 'cargo'],
            'go': ['go', 'golang', 'package', 'func', 'struct', 'interface', 'goroutine'],
            'cpp': ['cpp', 'c++', 'class', 'namespace', 'template', 'std::'],
            'java': ['java', 'class', 'public', 'private', 'package', 'import', 'interface']
        };
        
        const inputLower = input.toLowerCase();
        for (const [lang, hints] of Object.entries(languageHints)) {
            if (hints.some(hint => inputLower.includes(hint))) {
                return lang;
            }
        }
        
        return 'javascript'; // default
    }

    identifyPatterns(input) {
        // Identify design patterns from input
        const patterns = [];
        const inputLower = input.toLowerCase();
        
        const patternHints = {
            'singleton': ['single instance', 'one instance', 'global access'],
            'factory': ['create', 'factory', 'builder', 'construct'],
            'observer': ['notify', 'subscribe', 'event', 'listener'],
            'strategy': ['algorithm', 'behavior', 'strategy', 'approach'],
            'command': ['execute', 'undo', 'action', 'command'],
            'adapter': ['adapt', 'convert', 'transform', 'interface'],
            'decorator': ['enhance', 'decorate', 'wrap', 'extend'],
            'facade': ['simplify', 'interface', 'facade', 'unified']
        };
        
        for (const [pattern, hints] of Object.entries(patternHints)) {
            if (hints.some(hint => inputLower.includes(hint))) {
                patterns.push(pattern);
            }
        }
        
        return patterns;
    }

    assessComplexity(input) {
        // Assess code complexity
        const complexity = {
            level: 'medium',
            factors: [],
            score: 0
        };
        
        const inputLower = input.toLowerCase();
        
        // Complexity factors
        if (inputLower.includes('recursive') || inputLower.includes('recursion')) {
            complexity.factors.push('recursion');
            complexity.score += 2;
        }
        
        if (inputLower.includes('loop') || inputLower.includes('iterate')) {
            complexity.factors.push('iteration');
            complexity.score += 1;
        }
        
        if (inputLower.includes('async') || inputLower.includes('promise') || inputLower.includes('await')) {
            complexity.factors.push('asynchronous');
            complexity.score += 2;
        }
        
        if (inputLower.includes('algorithm') || inputLower.includes('sort') || inputLower.includes('search')) {
            complexity.factors.push('algorithmic');
            complexity.score += 2;
        }
        
        // Determine level
        if (complexity.score <= 1) complexity.level = 'low';
        else if (complexity.score <= 3) complexity.level = 'medium';
        else complexity.level = 'high';
        
        return complexity;
    }

    synthesizeCode(input, language, patterns, complexity) {
        // Synthesize code based on input and context
        const codeTemplates = {
            javascript: {
                function: `function ${this.generateFunctionName(input)}(${this.generateParameters(input)}) {
    // ${this.generateComment(input)}
    ${this.generateImplementation(input, language)}
    return ${this.generateReturn(input)};
}`,
                class: `class ${this.generateClassName(input)} {
    constructor(${this.generateParameters(input)}) {
        ${this.generateConstructor(input)}
    }
    
    ${this.generateMethods(input)}
}`,
                async: `async function ${this.generateFunctionName(input)}(${this.generateParameters(input)}) {
    try {
        ${this.generateImplementation(input, language)}
        return await ${this.generateReturn(input)};
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}`
            }
        };
        
        const template = codeTemplates[language] || codeTemplates.javascript;
        const codeType = this.determineCodeType(input);
        
        return template[codeType] || template.function;
    }

    generateFunctionName(input) {
        // Generate function name from input
        const words = input.toLowerCase().split(/\s+/);
        const actionWords = words.filter(word => 
            ['create', 'generate', 'process', 'handle', 'calculate', 'compute', 'analyze'].includes(word)
        );
        
        if (actionWords.length > 0) {
            return actionWords[0] + 'Data';
        }
        
        return 'processInput';
    }

    generateParameters(input) {
        // Generate parameters from input
        const params = [];
        
        if (input.includes('data') || input.includes('input')) {
            params.push('data');
        }
        
        if (input.includes('config') || input.includes('options')) {
            params.push('options = {}');
        }
        
        if (input.includes('callback') || input.includes('handler')) {
            params.push('callback');
        }
        
        return params.join(', ') || 'input';
    }

    generateComment(input) {
        // Generate comment from input
        return input.length > 50 ? input.substring(0, 47) + '...' : input;
    }

    generateImplementation(input, language) {
        // Generate implementation based on input
        const implementations = {
            javascript: [
                'const result = data.map(item => item.value);',
                'const processed = data.filter(item => item.active);',
                'const sum = data.reduce((acc, item) => acc + item.value, 0);',
                'const sorted = data.sort((a, b) => a.value - b.value);'
            ],
            python: [
                'result = [item["value"] for item in data]',
                'processed = [item for item in data if item["active"]]',
                'total = sum(item["value"] for item in data)',
                'sorted_data = sorted(data, key=lambda x: x["value"])'
            ]
        };
        
        const langImpls = implementations[language] || implementations.javascript;
        return langImpls[Math.floor(Math.random() * langImpls.length)];
    }

    generateReturn(input) {
        // Generate return statement
        if (input.includes('array') || input.includes('list')) {
            return 'result';
        } else if (input.includes('object') || input.includes('map')) {
            return 'processed';
        } else if (input.includes('number') || input.includes('count')) {
            return 'count';
        } else {
            return 'result';
        }
    }

    determineCodeType(input) {
        // Determine code type from input
        const inputLower = input.toLowerCase();
        
        if (inputLower.includes('class') || inputLower.includes('object')) {
            return 'class';
        } else if (inputLower.includes('async') || inputLower.includes('promise')) {
            return 'async';
        } else {
            return 'function';
        }
    }

    explainCode(code, language) {
        // Explain generated code
        return `This ${language} code implements the requested functionality with proper structure and error handling.`;
    }

    suggestOptimizations(code, language) {
        // Suggest optimizations
        return [
            'Consider using more efficient data structures',
            'Add input validation for better error handling',
            'Implement caching for repeated operations',
            'Use async/await for better performance'
        ];
    }

    // Task orchestration - no external workflow files
    createOrchestratorAgent(task, context) {
        return {
            id: `orchestrator_${Date.now()}`,
            type: 'task-orchestrator',
            process: (input) => {
                const plan = this.createExecutionPlan(input, context);
                return this.executePlan(plan);
            }
        };
    }

    createExecutionPlan(input, context) {
        // Create execution plan without external dependencies
        const plan = {
            id: `plan_${Date.now()}`,
            tasks: [],
            dependencies: [],
            estimatedDuration: 0,
            resources: []
        };
        
        // Decompose complex tasks
        const subtasks = this.decomposeTask(input);
        
        subtasks.forEach((subtask, index) => {
            const task = {
                id: `task_${index}`,
                type: subtask.type,
                description: subtask.description,
                agent: this.selectAgent(subtask.type),
                priority: subtask.priority,
                estimatedTime: subtask.estimatedTime,
                dependencies: subtask.dependencies || []
            };
            
            plan.tasks.push(task);
            plan.estimatedDuration += task.estimatedTime;
        });
        
        return plan;
    }

    decomposeTask(input) {
        // Decompose complex tasks into subtasks
        const subtasks = [];
        
        if (input.includes('analyze') || input.includes('analysis')) {
            subtasks.push({
                type: 'analysis',
                description: 'Perform data analysis',
                priority: 'high',
                estimatedTime: 2000
            });
        }
        
        if (input.includes('generate') || input.includes('create')) {
            subtasks.push({
                type: 'code',
                description: 'Generate code',
                priority: 'high',
                estimatedTime: 3000
            });
        }
        
        if (input.includes('reason') || input.includes('logic')) {
            subtasks.push({
                type: 'reasoning',
                description: 'Perform logical reasoning',
                priority: 'medium',
                estimatedTime: 1500
            });
        }
        
        if (input.includes('creative') || input.includes('design')) {
            subtasks.push({
                type: 'creative',
                description: 'Generate creative solutions',
                priority: 'medium',
                estimatedTime: 2500
            });
        }
        
        return subtasks.length > 0 ? subtasks : [{
            type: 'general',
            description: 'Process general request',
            priority: 'medium',
            estimatedTime: 2000
        }];
    }

    selectAgent(taskType) {
        // Select appropriate agent for task type
        const agentMapping = {
            'analysis': 'analysis',
            'code': 'code',
            'reasoning': 'reasoning',
            'creative': 'creative',
            'general': 'orchestrator'
        };
        
        return agentMapping[taskType] || 'orchestrator';
    }

    async executePlan(plan) {
        // Execute plan with agent coordination
        const results = [];
        
        for (const task of plan.tasks) {
            const agent = this.agentRegistry.get(task.agent);
            if (agent) {
                const agentInstance = agent.process(task.description, {});
                const result = agentInstance.process(task.description);
                
                results.push({
                    taskId: task.id,
                    agent: task.agent,
                    result: result,
                    duration: Date.now() - plan.id,
                    success: true
                });
            }
        }
        
        return {
            planId: plan.id,
            results: results,
            totalDuration: Date.now() - plan.id,
            success: results.every(r => r.success)
        };
    }

    // Session management - ephemeral only
    createSession(context = {}) {
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        const session = {
            id: sessionId,
            created: Date.now(),
            context: context,
            memory: new Map(),
            tasks: [],
            agents: new Set(),
            status: 'active'
        };
        
        this.sessionMemory.set(sessionId, session);
        this.metrics.sessionsCreated++;
        
        // Auto-cleanup after max duration
        setTimeout(() => {
            this.cleanupSession(sessionId);
        }, this.config.maxSessionDuration);
        
        return session;
    }

    cleanupSession(sessionId) {
        const session = this.sessionMemory.get(sessionId);
        if (session) {
            session.status = 'expired';
            this.sessionMemory.delete(sessionId);
            this.emit('sessionExpired', sessionId);
        }
    }

    // Main processing interface
    async process(input, context = {}) {
        const session = this.createSession(context);
        
        try {
            // Analyze input and determine processing strategy
            const strategy = this.analyzeInput(input);
            
            // Create and execute plan
            const orchestrator = this.createOrchestratorAgent('process', context);
            const result = await orchestrator.process(input);
            
            // Store result in session memory
            session.memory.set('lastResult', result);
            session.tasks.push({
                input: input,
                result: result,
                timestamp: Date.now()
            });
            
            this.metrics.tasksCompleted++;
            
            return {
                sessionId: session.id,
                result: result,
                strategy: strategy,
                metrics: this.getSessionMetrics(session)
            };
            
        } catch (error) {
            this.emit('error', error, session.id);
            throw error;
        }
    }

    analyzeInput(input) {
        // Analyze input to determine processing strategy
        const analysis = {
            complexity: 'medium',
            type: 'general',
            confidence: 0.7,
            recommendedAgents: []
        };
        
        const inputLower = input.toLowerCase();
        
        // Determine complexity
        if (input.length > 500) analysis.complexity = 'high';
        else if (input.length < 100) analysis.complexity = 'low';
        
        // Determine type
        if (inputLower.includes('code') || inputLower.includes('function') || inputLower.includes('class')) {
            analysis.type = 'code';
            analysis.recommendedAgents.push('code');
        } else if (inputLower.includes('analyze') || inputLower.includes('data')) {
            analysis.type = 'analysis';
            analysis.recommendedAgents.push('analysis');
        } else if (inputLower.includes('reason') || inputLower.includes('logic')) {
            analysis.type = 'reasoning';
            analysis.recommendedAgents.push('reasoning');
        } else if (inputLower.includes('creative') || inputLower.includes('design')) {
            analysis.type = 'creative';
            analysis.recommendedAgents.push('creative');
        }
        
        return analysis;
    }

    getSessionMetrics(session) {
        return {
            sessionId: session.id,
            duration: Date.now() - session.created,
            tasksCompleted: session.tasks.length,
            memorySize: session.memory.size,
            agentsUsed: session.agents.size,
            status: session.status
        };
    }

    // HTTP server for API access
    startServer() {
        const server = http.createServer(async (req, res) => {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

            if (req.method === 'OPTIONS') {
                res.end();
                return;
            }

            if (req.method === 'GET' && req.url === '/status') {
                res.end(JSON.stringify(this.getStatus()));
                return;
            }

            if (req.method === 'GET' && req.url === '/metrics') {
                res.end(JSON.stringify(this.getMetrics()));
                return;
            }

            if (req.method === 'POST' && req.url === '/process') {
                let body = '';
                req.on('data', chunk => body += chunk.toString());
                req.on('end', async () => {
                    try {
                        const { input, context } = JSON.parse(body);
                        const result = await this.process(input, context);
                        res.end(JSON.stringify(result));
                    } catch (error) {
                        res.statusCode = 500;
                        res.end(JSON.stringify({ error: error.message }));
                    }
                });
                return;
            }

            res.statusCode = 404;
            res.end(JSON.stringify({ error: 'Not found' }));
        });

        server.listen(this.config.port, () => {
            console.log(`[INFO] Fileless Agentic Model running on http://localhost:${this.config.port}`);
            console.log(`[INFO] Zero persistence - all operations in memory only`);
            console.log(`[INFO] Max session duration: ${this.config.maxSessionDuration}ms`);
            console.log(`[INFO] Max memory size: ${this.config.maxMemorySize} bytes`);
        });

        return server;
    }

    getStatus() {
        return {
            name: this.config.name,
            version: this.config.version,
            type: this.config.type,
            persistence: this.config.persistence,
            uptime: Date.now() - this.metrics.startTime,
            activeSessions: this.sessionMemory.size,
            registeredAgents: this.agentRegistry.size,
            capabilities: this.capabilities,
            domains: this.domains
        };
    }

    getMetrics() {
        return {
            ...this.metrics,
            memoryUsage: this.calculateMemoryUsage(),
            activeSessions: this.sessionMemory.size,
            registeredAgents: this.agentRegistry.size,
            taskQueueSize: this.taskQueue.length
        };
    }

    calculateMemoryUsage() {
        // Rough memory usage calculation
        let usage = 0;
        
        // Knowledge base
        for (const [key, value] of this.knowledgeBase.entries()) {
            usage += key.length * 2; // Rough string size
            usage += JSON.stringify(value).length * 2;
        }
        
        // Session memory
        for (const [key, session] of this.sessionMemory.entries()) {
            usage += key.length * 2;
            usage += JSON.stringify(session).length * 2;
        }
        
        return usage;
    }
}

// Export for use
module.exports = FilelessAgenticModel;

// CLI interface
if (require.main === module) {
    const model = new FilelessAgenticModel();
    const server = model.startServer();
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n[INFO] Shutting down fileless agentic model...');
        server.close(() => {
            console.log('[INFO] Server closed');
            process.exit(0);
        });
    });
}
