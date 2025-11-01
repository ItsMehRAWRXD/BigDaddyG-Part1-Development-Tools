#!/usr/bin/env node

/**
 * Memory System - Truly Fileless, Ephemeral Intelligence
 * Exists entirely in memory with no file dependencies
 * No external files, no persistence, no specific naming
 */

const http = require('http');
const { EventEmitter } = require('events');

class MemorySystem extends EventEmitter {
    constructor(options = {}) {
        super();
        
        // Pure memory configuration - no external files
        this.memory = {
            port: options.port || 11442,
            maxMemory: options.maxMemory || 100 * 1024 * 1024, // 100MB
            sessionTimeout: options.sessionTimeout || 300000, // 5 minutes
            maxSessions: options.maxSessions || 100
        };

        // In-memory knowledge - no external knowledge files
        this.knowledge = new Map();
        this.processors = new Map();
        this.sessions = new Map();
        this.patterns = new Map();
        
        // Performance tracking - volatile only
        this.metrics = {
            operations: 0,
            sessions: 0,
            memoryUsage: 0,
            startTime: Date.now()
        };

        this.initializeProcessors();
        this.initializeKnowledge();
    }

    initializeProcessors() {
        // In-memory processors - no external processor files
        this.processors.set('analyze', {
            name: 'analyze',
            process: (input, context) => this.analyzeInput(input, context)
        });

        this.processors.set('generate', {
            name: 'generate', 
            process: (input, context) => this.generateOutput(input, context)
        });

        this.processors.set('reason', {
            name: 'reason',
            process: (input, context) => this.reasonAbout(input, context)
        });

        this.processors.set('optimize', {
            name: 'optimize',
            process: (input, context) => this.optimizeInput(input, context)
        });

        this.processors.set('validate', {
            name: 'validate',
            process: (input, context) => this.validateInput(input, context)
        });

        this.processors.set('transform', {
            name: 'transform',
            process: (input, context) => this.transformInput(input, context)
        });
    }

    initializeKnowledge() {
        // Built-in knowledge - no external knowledge files
        const coreKnowledge = {
            'logic': {
                type: 'concept',
                properties: ['reasoning', 'deduction', 'inference'],
                strength: 1.0
            },
            'pattern': {
                type: 'concept', 
                properties: ['recognition', 'matching', 'similarity'],
                strength: 1.0
            },
            'optimization': {
                type: 'concept',
                properties: ['efficiency', 'improvement', 'enhancement'],
                strength: 1.0
            },
            'validation': {
                type: 'concept',
                properties: ['verification', 'checking', 'confirmation'],
                strength: 1.0
            },
            'transformation': {
                type: 'concept',
                properties: ['change', 'conversion', 'modification'],
                strength: 1.0
            }
        };

        for (const [key, knowledge] of Object.entries(coreKnowledge)) {
            this.knowledge.set(key, {
                ...knowledge,
                created: Date.now(),
                accessed: Date.now(),
                count: 0
            });
        }
    }

    // Core processing methods - all in memory
    analyzeInput(input, context = {}) {
        const analysis = {
            type: 'analysis',
            input: input,
            context: context,
            timestamp: Date.now(),
            results: []
        };

        // Pattern analysis
        const patterns = this.findPatterns(input);
        analysis.results.push({
            type: 'patterns',
            data: patterns,
            confidence: this.calculateConfidence(patterns)
        });

        // Structure analysis
        const structure = this.analyzeStructure(input);
        analysis.results.push({
            type: 'structure',
            data: structure,
            confidence: this.calculateConfidence(structure)
        });

        // Content analysis
        const content = this.analyzeContent(input);
        analysis.results.push({
            type: 'content',
            data: content,
            confidence: this.calculateConfidence(content)
        });

        // Learn from analysis
        this.learnFromAnalysis(input, analysis);

        return analysis;
    }

    generateOutput(input, context = {}) {
        const generation = {
            type: 'generation',
            input: input,
            context: context,
            timestamp: Date.now(),
            output: '',
            confidence: 0
        };

        // Determine generation type
        const genType = this.determineGenerationType(input, context);
        
        switch (genType) {
            case 'code':
                generation.output = this.generateCode(input, context);
                break;
            case 'text':
                generation.output = this.generateText(input, context);
                break;
            case 'data':
                generation.output = this.generateData(input, context);
                break;
            default:
                generation.output = this.generateGeneric(input, context);
        }

        generation.confidence = this.calculateConfidence(generation.output);
        
        // Learn from generation
        this.learnFromGeneration(input, generation);

        return generation;
    }

    reasonAbout(input, context = {}) {
        const reasoning = {
            type: 'reasoning',
            input: input,
            context: context,
            timestamp: Date.now(),
            premises: [],
            conclusion: null,
            confidence: 0
        };

        // Extract premises
        reasoning.premises = this.extractPremises(input);
        
        // Apply logical rules
        const rules = this.getLogicalRules();
        reasoning.conclusion = this.applyRules(reasoning.premises, rules);
        
        // Calculate confidence
        reasoning.confidence = this.calculateReasoningConfidence(reasoning);

        // Learn from reasoning
        this.learnFromReasoning(input, reasoning);

        return reasoning;
    }

    optimizeInput(input, context = {}) {
        const optimization = {
            type: 'optimization',
            input: input,
            context: context,
            timestamp: Date.now(),
            optimizations: [],
            improved: input,
            improvement: 0
        };

        // Identify optimization opportunities
        const opportunities = this.identifyOptimizations(input, context);
        
        // Apply optimizations
        for (const opportunity of opportunities) {
            const optimized = this.applyOptimization(input, opportunity);
            optimization.optimizations.push({
                type: opportunity.type,
                original: input,
                optimized: optimized,
                improvement: this.calculateImprovement(input, optimized)
            });
        }

        // Select best optimization
        if (optimization.optimizations.length > 0) {
            const best = optimization.optimizations.reduce((best, current) => 
                current.improvement > best.improvement ? current : best
            );
            optimization.improved = best.optimized;
            optimization.improvement = best.improvement;
        }

        // Learn from optimization
        this.learnFromOptimization(input, optimization);

        return optimization;
    }

    validateInput(input, context = {}) {
        const validation = {
            type: 'validation',
            input: input,
            context: context,
            timestamp: Date.now(),
            valid: true,
            issues: [],
            score: 100
        };

        // Check structure
        const structureIssues = this.validateStructure(input);
        validation.issues.push(...structureIssues);

        // Check content
        const contentIssues = this.validateContent(input);
        validation.issues.push(...contentIssues);

        // Check context
        const contextIssues = this.validateContext(input, context);
        validation.issues.push(...contextIssues);

        // Calculate validation score
        validation.valid = validation.issues.length === 0;
        validation.score = Math.max(0, 100 - (validation.issues.length * 10));

        // Learn from validation
        this.learnFromValidation(input, validation);

        return validation;
    }

    transformInput(input, context = {}) {
        const transformation = {
            type: 'transformation',
            input: input,
            context: context,
            timestamp: Date.now(),
            transformations: [],
            result: input
        };

        // Determine transformation type
        const transformType = this.determineTransformationType(input, context);
        
        // Apply transformations
        switch (transformType) {
            case 'format':
                transformation.result = this.transformFormat(input, context);
                break;
            case 'structure':
                transformation.result = this.transformStructure(input, context);
                break;
            case 'content':
                transformation.result = this.transformContent(input, context);
                break;
            default:
                transformation.result = this.transformGeneric(input, context);
        }

        transformation.transformations.push({
            type: transformType,
            original: input,
            transformed: transformation.result
        });

        // Learn from transformation
        this.learnFromTransformation(input, transformation);

        return transformation;
    }

    // Pattern recognition - no external pattern files
    findPatterns(input) {
        const patterns = [];
        
        // Text patterns
        if (typeof input === 'string') {
            // Repetition patterns
            const words = input.toLowerCase().split(/\s+/);
            const wordCounts = new Map();
            words.forEach(word => {
                wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
            });
            
            for (const [word, count] of wordCounts.entries()) {
                if (count > 1) {
                    patterns.push({
                        type: 'repetition',
                        pattern: word,
                        frequency: count,
                        strength: count / words.length
                    });
                }
            }

            // Sequence patterns
            for (let i = 0; i < words.length - 2; i++) {
                const sequence = words.slice(i, i + 3).join(' ');
                patterns.push({
                    type: 'sequence',
                    pattern: sequence,
                    position: i,
                    strength: 0.5
                });
            }
        }

        return patterns;
    }

    analyzeStructure(input) {
        const structure = {
            type: 'structure',
            elements: [],
            complexity: 'medium',
            organization: 'linear'
        };

        if (typeof input === 'string') {
            // Analyze text structure
            const sentences = input.split(/[.!?]+/).filter(s => s.trim());
            structure.elements = sentences.map((sentence, index) => ({
                type: 'sentence',
                content: sentence.trim(),
                position: index,
                length: sentence.length
            }));

            // Determine complexity
            if (sentences.length > 10) structure.complexity = 'high';
            else if (sentences.length < 3) structure.complexity = 'low';

            // Determine organization
            if (input.includes('first') && input.includes('second')) {
                structure.organization = 'sequential';
            } else if (input.includes('however') || input.includes('but')) {
                structure.organization = 'contrastive';
            } else if (input.includes('because') || input.includes('therefore')) {
                structure.organization = 'causal';
            }
        }

        return structure;
    }

    analyzeContent(input) {
        const content = {
            type: 'content',
            topics: [],
            sentiment: 'neutral',
            complexity: 'medium'
        };

        if (typeof input === 'string') {
            const inputLower = input.toLowerCase();
            
            // Topic analysis
            const topics = ['technology', 'science', 'business', 'education', 'health', 'entertainment'];
            topics.forEach(topic => {
                if (inputLower.includes(topic)) {
                    content.topics.push(topic);
                }
            });

            // Sentiment analysis
            const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful'];
            const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'disappointing'];
            
            const positiveCount = positiveWords.filter(word => inputLower.includes(word)).length;
            const negativeCount = negativeWords.filter(word => inputLower.includes(word)).length;
            
            if (positiveCount > negativeCount) content.sentiment = 'positive';
            else if (negativeCount > positiveCount) content.sentiment = 'negative';

            // Complexity analysis
            const wordCount = input.split(/\s+/).length;
            if (wordCount > 100) content.complexity = 'high';
            else if (wordCount < 20) content.complexity = 'low';
        }

        return content;
    }

    // Generation methods - no external templates
    determineGenerationType(input, context) {
        const inputLower = input.toLowerCase();
        
        if (inputLower.includes('code') || inputLower.includes('function') || inputLower.includes('program')) {
            return 'code';
        } else if (inputLower.includes('data') || inputLower.includes('table') || inputLower.includes('list')) {
            return 'data';
        } else {
            return 'text';
        }
    }

    generateCode(input, context) {
        const language = context.language || 'javascript';
        const complexity = context.complexity || 'medium';
        
        // Simple code generation based on input
        if (input.includes('function')) {
            return `function ${this.generateFunctionName(input)}() {
    // Generated function based on: ${input}
    return "Hello from generated function";
}`;
        } else if (input.includes('class')) {
            return `class ${this.generateClassName(input)} {
    constructor() {
        // Generated class based on: ${input}
    }
}`;
        } else {
            return `// Generated code based on: ${input}
const result = "Generated output";
console.log(result);`;
        }
    }

    generateText(input, context) {
        // Simple text generation
        return `Generated text based on: ${input}\n\nThis is a generated response that addresses the input request. The content is created dynamically based on the provided input and context.`;
    }

    generateData(input, context) {
        // Simple data generation
        return {
            type: 'generated_data',
            input: input,
            timestamp: Date.now(),
            data: [
                { id: 1, value: 'Generated item 1' },
                { id: 2, value: 'Generated item 2' },
                { id: 3, value: 'Generated item 3' }
            ]
        };
    }

    generateGeneric(input, context) {
        return {
            type: 'generic_output',
            input: input,
            context: context,
            output: `Generic output for: ${input}`,
            timestamp: Date.now()
        };
    }

    generateFunctionName(input) {
        const words = input.toLowerCase().split(/\s+/);
        const actionWords = words.filter(word => 
            ['create', 'generate', 'process', 'handle', 'calculate'].includes(word)
        );
        return actionWords.length > 0 ? actionWords[0] + 'Function' : 'generatedFunction';
    }

    generateClassName(input) {
        const words = input.toLowerCase().split(/\s+/);
        const nounWords = words.filter(word => 
            ['class', 'object', 'entity', 'model'].includes(word)
        );
        return nounWords.length > 0 ? nounWords[0] + 'Class' : 'GeneratedClass';
    }

    // Reasoning methods - no external logic files
    extractPremises(input) {
        const premises = [];
        
        if (typeof input === 'string') {
            const statements = input.split(/[.!?]+/).filter(s => s.trim());
            statements.forEach(statement => {
                if (statement.includes('if') || statement.includes('when')) {
                    premises.push({
                        type: 'conditional',
                        statement: statement.trim(),
                        confidence: 0.8
                    });
                } else if (statement.includes('all') || statement.includes('every')) {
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

    getLogicalRules() {
        return {
            modus_ponens: (p, q) => p && (p => q) ? q : null,
            modus_tollens: (p, q) => !q && (p => q) ? !p : null,
            hypothetical_syllogism: (p, q, r) => (p => q) && (q => r) ? (p => r) : null
        };
    }

    applyRules(premises, rules) {
        if (premises.length >= 2) {
            const p = premises[0];
            const q = premises[1];
            
            // Simple rule application
            if (p.type === 'conditional' && q.type === 'factual') {
                return this.inferFromConditional(p, q);
            }
        }
        
        return 'No clear conclusion from available premises';
    }

    inferFromConditional(conditional, factual) {
        const conditionalText = conditional.statement.toLowerCase();
        const factualText = factual.statement.toLowerCase();
        
        if (conditionalText.includes('if') && factualText.includes(conditionalText.split('if')[1]?.split('then')[0]?.trim())) {
            const thenPart = conditionalText.split('then')[1]?.trim();
            return thenPart || 'Inference not clear';
        }
        
        return 'No clear inference possible';
    }

    calculateReasoningConfidence(reasoning) {
        if (!reasoning.premises.length) return 0;
        
        const avgPremiseConfidence = reasoning.premises.reduce((sum, p) => sum + p.confidence, 0) / reasoning.premises.length;
        const logicalValidity = reasoning.conclusion ? 0.8 : 0.2;
        
        return (avgPremiseConfidence + logicalValidity) / 2;
    }

    // Optimization methods - no external optimization files
    identifyOptimizations(input, context) {
        const opportunities = [];
        
        if (typeof input === 'string') {
            // Length optimization
            if (input.length > 1000) {
                opportunities.push({
                    type: 'length',
                    description: 'Input is very long, consider shortening',
                    potential: 0.3
                });
            }
            
            // Clarity optimization
            if (input.includes('very') || input.includes('really')) {
                opportunities.push({
                    type: 'clarity',
                    description: 'Remove unnecessary intensifiers',
                    potential: 0.2
                });
            }
            
            // Structure optimization
            if (!input.includes('.') && input.length > 100) {
                opportunities.push({
                    type: 'structure',
                    description: 'Add punctuation for better structure',
                    potential: 0.4
                });
            }
        }
        
        return opportunities;
    }

    applyOptimization(input, opportunity) {
        switch (opportunity.type) {
            case 'length':
                return input.length > 500 ? input.substring(0, 500) + '...' : input;
            case 'clarity':
                return input.replace(/\b(very|really)\s+/g, '');
            case 'structure':
                return input.replace(/([a-z])([A-Z])/g, '$1. $2');
            default:
                return input;
        }
    }

    calculateImprovement(original, optimized) {
        // Simple improvement calculation
        const originalLength = original.length;
        const optimizedLength = optimized.length;
        
        if (originalLength === 0) return 0;
        
        const lengthImprovement = Math.abs(originalLength - optimizedLength) / originalLength;
        const clarityImprovement = this.calculateClarityImprovement(original, optimized);
        
        return (lengthImprovement + clarityImprovement) / 2;
    }

    calculateClarityImprovement(original, optimized) {
        // Simple clarity improvement calculation
        const originalWords = original.split(/\s+/).length;
        const optimizedWords = optimized.split(/\s+/).length;
        
        if (originalWords === 0) return 0;
        
        return Math.abs(originalWords - optimizedWords) / originalWords;
    }

    // Validation methods - no external validation files
    validateStructure(input) {
        const issues = [];
        
        if (typeof input === 'string') {
            if (input.length === 0) {
                issues.push({
                    type: 'structure',
                    message: 'Input is empty',
                    severity: 'high'
                });
            }
            
            if (input.length > 10000) {
                issues.push({
                    type: 'structure',
                    message: 'Input is too long',
                    severity: 'medium'
                });
            }
            
            if (!input.trim()) {
                issues.push({
                    type: 'structure',
                    message: 'Input contains only whitespace',
                    severity: 'high'
                });
            }
        }
        
        return issues;
    }

    validateContent(input, context = {}) {
        const issues = [];
        
        if (typeof input === 'string') {
            // Check for potentially harmful content
            const harmfulPatterns = ['<script', 'javascript:', 'eval('];
            harmfulPatterns.forEach(pattern => {
                if (input.toLowerCase().includes(pattern)) {
                    issues.push({
                        type: 'content',
                        message: `Potentially harmful pattern detected: ${pattern}`,
                        severity: 'high'
                    });
                }
            });
            
            // Check for required content based on context
            if (context.required && context.required.length > 0) {
                context.required.forEach(required => {
                    if (!input.toLowerCase().includes(required.toLowerCase())) {
                        issues.push({
                            type: 'content',
                            message: `Required content missing: ${required}`,
                            severity: 'medium'
                        });
                    }
                });
            }
        }
        
        return issues;
    }

    validateContext(input, context) {
        const issues = [];
        
        // Validate context structure
        if (context && typeof context !== 'object') {
            issues.push({
                type: 'context',
                message: 'Context must be an object',
                severity: 'high'
            });
        }
        
        // Validate specific context properties
        if (context.language && typeof context.language !== 'string') {
            issues.push({
                type: 'context',
                message: 'Language must be a string',
                severity: 'medium'
            });
        }
        
        return issues;
    }

    // Transformation methods - no external transformation files
    determineTransformationType(input, context) {
        if (context.format) return 'format';
        if (context.structure) return 'structure';
        if (context.content) return 'content';
        return 'generic';
    }

    transformFormat(input, context) {
        const format = context.format || 'text';
        
        switch (format) {
            case 'json':
                return JSON.stringify({ content: input, timestamp: Date.now() });
            case 'xml':
                return `<content>${input}</content>`;
            case 'html':
                return `<p>${input}</p>`;
            default:
                return input;
        }
    }

    transformStructure(input, context) {
        const structure = context.structure || 'linear';
        
        switch (structure) {
            case 'list':
                return input.split(/[.!?]+/).filter(s => s.trim()).map((s, i) => `${i + 1}. ${s.trim()}`).join('\n');
            case 'paragraphs':
                return input.split(/[.!?]+/).filter(s => s.trim()).join('\n\n');
            default:
                return input;
        }
    }

    transformContent(input, context) {
        const content = context.content || 'original';
        
        switch (content) {
            case 'uppercase':
                return input.toUpperCase();
            case 'lowercase':
                return input.toLowerCase();
            case 'title':
                return input.replace(/\b\w/g, l => l.toUpperCase());
            default:
                return input;
        }
    }

    transformGeneric(input, context) {
        return {
            original: input,
            transformed: input,
            context: context,
            timestamp: Date.now()
        };
    }

    // Learning methods - no external learning files
    learnFromAnalysis(input, analysis) {
        // Learn patterns from analysis
        analysis.results.forEach(result => {
            if (result.type === 'patterns') {
                result.data.forEach(pattern => {
                    const key = `pattern_${pattern.type}_${pattern.pattern}`;
                    if (this.patterns.has(key)) {
                        const existing = this.patterns.get(key);
                        existing.count++;
                        existing.strength = Math.min(existing.strength + 0.1, 1.0);
                    } else {
                        this.patterns.set(key, {
                            type: pattern.type,
                            pattern: pattern.pattern,
                            count: 1,
                            strength: 0.5,
                            created: Date.now()
                        });
                    }
                });
            }
        });
    }

    learnFromGeneration(input, generation) {
        // Learn from successful generations
        if (generation.confidence > 0.7) {
            const key = `generation_${this.hashInput(input)}`;
            this.knowledge.set(key, {
                type: 'generation',
                input: input,
                output: generation.output,
                confidence: generation.confidence,
                created: Date.now(),
                accessed: Date.now(),
                count: 1
            });
        }
    }

    learnFromReasoning(input, reasoning) {
        // Learn from reasoning chains
        if (reasoning.confidence > 0.6) {
            const key = `reasoning_${this.hashInput(input)}`;
            this.knowledge.set(key, {
                type: 'reasoning',
                input: input,
                premises: reasoning.premises,
                conclusion: reasoning.conclusion,
                confidence: reasoning.confidence,
                created: Date.now(),
                accessed: Date.now(),
                count: 1
            });
        }
    }

    learnFromOptimization(input, optimization) {
        // Learn from optimization results
        if (optimization.improvement > 0.1) {
            const key = `optimization_${this.hashInput(input)}`;
            this.knowledge.set(key, {
                type: 'optimization',
                input: input,
                optimizations: optimization.optimizations,
                improvement: optimization.improvement,
                created: Date.now(),
                accessed: Date.now(),
                count: 1
            });
        }
    }

    learnFromValidation(input, validation) {
        // Learn from validation results
        const key = `validation_${this.hashInput(input)}`;
        this.knowledge.set(key, {
            type: 'validation',
            input: input,
            valid: validation.valid,
            issues: validation.issues,
            score: validation.score,
            created: Date.now(),
            accessed: Date.now(),
            count: 1
        });
    }

    learnFromTransformation(input, transformation) {
        // Learn from transformations
        const key = `transformation_${this.hashInput(input)}`;
        this.knowledge.set(key, {
            type: 'transformation',
            input: input,
            transformations: transformation.transformations,
            result: transformation.result,
            created: Date.now(),
            accessed: Date.now(),
            count: 1
        });
    }

    // Utility methods
    hashInput(input) {
        // Simple hash function for input
        let hash = 0;
        const str = String(input);
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash).toString(36);
    }

    calculateConfidence(data) {
        // Simple confidence calculation
        if (Array.isArray(data)) {
            return Math.min(data.length / 10, 1.0);
        } else if (typeof data === 'object') {
            return Object.keys(data).length / 10;
        } else {
            return 0.5;
        }
    }

    // Session management - ephemeral only
    createSession(context = {}) {
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        const session = {
            id: sessionId,
            created: Date.now(),
            context: context,
            operations: [],
            status: 'active'
        };
        
        this.sessions.set(sessionId, session);
        this.metrics.sessions++;
        
        // Auto-cleanup after timeout
        setTimeout(() => {
            this.cleanupSession(sessionId);
        }, this.memory.sessionTimeout);
        
        return session;
    }

    cleanupSession(sessionId) {
        const session = this.sessions.get(sessionId);
        if (session) {
            session.status = 'expired';
            this.sessions.delete(sessionId);
            this.emit('sessionExpired', sessionId);
        }
    }

    // Main processing interface
    async process(input, processor = 'analyze', context = {}) {
        const session = this.createSession(context);
        
        try {
            const processorObj = this.processors.get(processor);
            if (!processorObj) {
                throw new Error(`Unknown processor: ${processor}`);
            }

            const result = await processorObj.process(input, context);
            
            // Store in session
            session.operations.push({
                processor: processor,
                input: input,
                result: result,
                timestamp: Date.now()
            });
            
            this.metrics.operations++;
            
            return {
                sessionId: session.id,
                processor: processor,
                result: result,
                metrics: this.getSessionMetrics(session)
            };
            
        } catch (error) {
            this.emit('error', error, session.id);
            throw error;
        }
    }

    getSessionMetrics(session) {
        return {
            sessionId: session.id,
            duration: Date.now() - session.created,
            operations: session.operations.length,
            status: session.status
        };
    }

    // HTTP server for API access
    start() {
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

            if (req.method === 'GET' && req.url === '/processors') {
                res.end(JSON.stringify(Array.from(this.processors.keys())));
                return;
            }

            if (req.method === 'POST' && req.url === '/process') {
                let body = '';
                req.on('data', chunk => body += chunk.toString());
                req.on('end', async () => {
                    try {
                        const { input, processor = 'analyze', context } = JSON.parse(body);
                        const result = await this.process(input, processor, context);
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

        server.listen(this.memory.port, () => {
            console.log(`[INFO] Memory System running on http://localhost:${this.memory.port}`);
            console.log(`[INFO] Truly fileless - no external files or dependencies`);
            console.log(`[INFO] Available processors: ${Array.from(this.processors.keys()).join(', ')}`);
        });

        return server;
    }

    getStatus() {
        return {
            name: 'Memory System',
            type: 'fileless',
            persistence: 'none',
            uptime: Date.now() - this.metrics.startTime,
            activeSessions: this.sessions.size,
            processors: Array.from(this.processors.keys()),
            knowledge: this.knowledge.size,
            patterns: this.patterns.size,
            metrics: this.metrics
        };
    }
}

// Export for use
module.exports = MemorySystem;

// CLI interface
if (require.main === module) {
    const system = new MemorySystem();
    const server = system.start();
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n[INFO] Shutting down memory system...');
        server.close(() => {
            console.log('[INFO] Server closed');
            process.exit(0);
        });
    });
}
