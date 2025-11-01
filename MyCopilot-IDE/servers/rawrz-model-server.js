const http = require('http');
const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Pure serverless - no external dependencies

class RawRZModelServer {
    constructor() {
        this.port = 11438;
        this.requestCount = 0;
        this.modelStats = new Map();
        this.iamCache = new Map();
        this.awsCredentials = null;
        
        // YOUR CUSTOM MODEL CONFIGURATION - ADJUST THESE PATHS!
        this.models = {
            'your-custom-model': {
                type: 'custom', // Your custom model type
                command: this.detectModelType(), // Auto-detect assembly or Python
                args: this.getModelArgs(), // Auto-detect arguments
                workingDir: path.join(__dirname, '../models/your-custom-model'),
                env: this.getModelEnv(),
                timeout: 30000 // 30 seconds
            },
            'codellama': {
                type: 'ollama',
                command: 'ollama',
                args: ['run', 'codellama'],
                workingDir: './models',
                timeout: 45000
            },
            'deepseek-coder': {
                type: 'ollama', 
                command: 'ollama',
                args: ['run', 'deepseek-coder'],
                workingDir: './models',
                timeout: 45000
            },
            'mock-model': {
                type: 'mock',
                command: 'node',
                args: [path.join(__dirname, 'mock-model.js')],
                workingDir: __dirname,
                timeout: 5000
            }
        };

        this.loadModelStats();
    }

    // Auto-detect model type (assembly or Python)
    detectModelType() {
        const assemblyPath = path.join(__dirname, '../models/your-custom-model/generate.exe');
        const pythonPath = path.join(__dirname, '../models/your-custom-model/generate.py');
        
        if (fs.existsSync(assemblyPath)) {
            console.log('[MODEL] Using pure assembly model (generate.exe)');
            return assemblyPath;
        } else if (fs.existsSync(pythonPath)) {
            console.log('[MODEL] Using Python model (generate.py)');
            return 'python';
        } else {
            console.log('[MODEL] No custom model found, using fallback');
            return 'python';
        }
    }

    // Get model arguments based on type
    getModelArgs() {
        const assemblyPath = path.join(__dirname, '../models/your-custom-model/generate.exe');
        const pythonPath = path.join(__dirname, '../models/your-custom-model/generate.py');
        
        if (fs.existsSync(assemblyPath)) {
            return []; // Assembly executable takes no arguments
        } else if (fs.existsSync(pythonPath)) {
            return [pythonPath];
        } else {
            return [pythonPath]; // Fallback
        }
    }

    // Get model environment variables
    getModelEnv() {
        const assemblyPath = path.join(__dirname, '../models/your-custom-model/generate.exe');
        const pythonPath = path.join(__dirname, '../models/your-custom-model/generate.py');
        
        if (fs.existsSync(assemblyPath)) {
            return {
                // Assembly doesn't need special environment variables
                MODEL_TYPE: 'assembly'
            };
        } else if (fs.existsSync(pythonPath)) {
            return {
                PYTHONPATH: path.join(__dirname, '../models/your-custom-model'),
                MODEL_PATH: path.join(__dirname, '../models/your-custom-model'),
                PYTHONIOENCODING: 'utf-8',
                MODEL_TYPE: 'python'
            };
        } else {
            return {
                PYTHONPATH: path.join(__dirname, '../models/your-custom-model'),
                MODEL_PATH: path.join(__dirname, '../models/your-custom-model'),
                PYTHONIOENCODING: 'utf-8',
                MODEL_TYPE: 'fallback'
            };
        }
    }

    async initializeAWS() {
        try {
            // Check AWS credentials and initialize IAM awareness
            const credentials = await sts.getCallerIdentity().promise();
            this.awsCredentials = credentials;
            console.log(`[INFO] AWS IAM awareness initialized for account: ${credentials.Account}`);
            console.log(`[INFO] User/Role: ${credentials.Arn}`);
        } catch (error) {
            console.warn(`[WARN] AWS credentials not available: ${error.message}`);
            console.log(`[INFO] Running without IAM awareness - local mode only`);
        }
    }

    start() {
        const server = http.createServer(async (req, res) => {
            this.requestCount++;
            
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET');
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

            if (req.method === 'OPTIONS') {
                res.end();
                return;
            }

            if (req.method === 'GET' && req.url === '/health') {
                res.end(JSON.stringify({ 
                    status: 'healthy', 
                    requests: this.requestCount,
                    models: Object.keys(this.models) 
                }));
                return;
            }

            if (req.method === 'GET' && req.url === '/stats') {
                res.end(JSON.stringify(this.getStats()));
                return;
            }

            if (req.method === 'GET' && req.url === '/iam/status') {
                res.end(JSON.stringify(this.getIAMStatus()));
                return;
            }

            if (req.method === 'GET' && req.url.startsWith('/iam/analyze/')) {
                const roleName = req.url.split('/')[3];
                await this.handleIAMAnalysis(req, res, roleName);
                return;
            }

            if (req.method === 'POST' && req.url === '/generate') {
                await this.handleGenerate(req, res);
            } else {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: 'Not found' }));
            }
        });

        server.listen(this.port, () => {
            console.log(`🤖 RawrZ Model Server running on http://localhost:${this.port}`);
            console.log(`📊 Available models: ${Object.keys(this.models).join(', ')}`);
            console.log(`🔧 Primary model: your-custom-model`);
        });

        // Save stats on exit
        process.on('SIGINT', () => {
            this.saveModelStats();
            process.exit(0);
        });
    }

    async handleGenerate(req, res) {
        const startTime = Date.now();
        let body = '';
        
        req.on('data', chunk => body += chunk.toString());
        req.on('end', async () => {
            try {
                const { 
                    prompt, 
                    model = 'your-custom-model', 
                    temperature = 0.7, 
                    max_tokens = 2000,
                    task = 'generate',
                    language = 'text'
                } = JSON.parse(body);
                
                if (!prompt) {
                    throw new Error('Prompt is required');
                }

                console.log(`🎯 Generation request: ${model} for ${task} (${language})`);
                console.log(`📝 Prompt length: ${prompt.length} chars`);
                
                const completion = await this.callModel(model, prompt, temperature, max_tokens, task);
                
                const responseTime = Date.now() - startTime;
                
                // Update statistics
                this.updateModelStats(model, task, true, responseTime, completion.length);
                
                res.end(JSON.stringify({
                    completion,
                    model,
                    task,
                    language,
                    response_time_ms: responseTime,
                    confidence: this.calculateConfidence(completion, task),
                    tokens_used: Math.ceil(completion.length / 4) // Rough estimate
                }));
                
                console.log(`✅ Generation completed in ${responseTime}ms`);
                
            } catch (error) {
                const responseTime = Date.now() - startTime;
                const model = JSON.parse(body)?.model || 'unknown';
                
                // Update error statistics
                this.updateModelStats(model, 'error', false, responseTime, 0);
                
                console.error('❌ Generation error:', error);
                res.statusCode = 500;
                res.end(JSON.stringify({ 
                    error: error.message,
                    model,
                    response_time_ms: responseTime
                }));
            }
        });
    }

    async callModel(modelName, prompt, temperature, maxTokens, task) {
        const modelConfig = this.models[modelName];
        if (!modelConfig) {
            throw new Error(`Model not found: ${modelName}. Available: ${Object.keys(this.models).join(', ')}`);
        }

        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error(`Model timeout after ${modelConfig.timeout}ms`));
            }, modelConfig.timeout);

            try {
                if (modelConfig.type === 'mock') {
                    // Use mock model for testing
                    clearTimeout(timeout);
                    resolve(this.mockModelGeneration(prompt, task));
                    return;
                }

                const process = spawn(modelConfig.command, modelConfig.args, {
                    cwd: modelConfig.workingDir,
                    env: { ...process.env, ...modelConfig.env },
                    stdio: ['pipe', 'pipe', 'pipe']
                });

                let output = '';
                let error = '';

                process.stdout.on('data', (data) => {
                    output += data.toString();
                });

                process.stderr.on('data', (data) => {
                    error += data.toString();
                });

                process.on('close', (code) => {
                    clearTimeout(timeout);
                    
                    if (code === 0) {
                        resolve(output.trim());
                    } else {
                        reject(new Error(`Model process failed (code ${code}): ${error}`));
                    }
                });

                process.on('error', (err) => {
                    clearTimeout(timeout);
                    reject(new Error(`Model process error: ${err.message}`));
                });

                // Send prompt to model with task context
                const enhancedPrompt = this.enhancePromptForModel(prompt, task, temperature, maxTokens);
                process.stdin.write(enhancedPrompt + '\n');
                process.stdin.end();

            } catch (error) {
                clearTimeout(timeout);
                reject(error);
            }
        });
    }

    enhancePromptForModel(prompt, task, temperature, maxTokens) {
        // Enhance the prompt with model-specific instructions and IAM context
        const enhancedPrompt = {
            prompt: prompt,
            task: task,
            parameters: {
                temperature: temperature,
                max_tokens: maxTokens,
                top_p: 0.9,
                frequency_penalty: 0.1,
                presence_penalty: 0.1
            },
            timestamp: new Date().toISOString(),
            iam_context: this.getIAMContext()
        };

        // Add IAM-aware instructions for security-related tasks
        if (task.includes('security') || task.includes('iam') || task.includes('aws')) {
            enhancedPrompt.iam_instructions = {
                security_awareness: true,
                permission_validation: true,
                best_practices: true,
                compliance_checking: true
            };
        }

        return JSON.stringify(enhancedPrompt);
    }

    getIAMContext() {
        if (!this.awsCredentials) {
            return {
                available: false,
                mode: 'local_only',
                message: 'AWS credentials not configured'
            };
        }

        return {
            available: true,
            account_id: this.awsCredentials.Account,
            user_arn: this.awsCredentials.Arn,
            user_id: this.awsCredentials.UserId,
            mode: 'iam_aware'
        };
    }

    mockModelGeneration(prompt, task) {
        // Mock model for testing - REPLACE WITH YOUR ACTUAL MODEL!
        const responses = {
            'generate': `// Generated by RawrZ Mock Model
function generatedCode(input) {
    // TODO: Implement based on requirements
    console.log("RawrZ powered generation!");
    return input * 2;
}`,
            'refactor': `// Refactored by RawrZ
function optimizedCode(input) {
    // Optimized implementation
    return input * 2;
}`,
            'explain': `This code appears to be a function that processes input. 
Key patterns: functional programming, simple arithmetic.
Potential improvements: add error handling, input validation.`
        };
        
        return responses[task] || `// RawrZ ${task} completion\n// Task completed successfully\n${prompt.split('"""')[1] || prompt}`;
    }

    calculateConfidence(completion, task) {
        // Simple confidence calculation based on completion characteristics
        let confidence = 0.7; // Base confidence
        
        if (completion.length > 50) confidence += 0.1;
        if (completion.includes('function') || completion.includes('class')) confidence += 0.1;
        if (!completion.includes('TODO') && !completion.includes('FIXME')) confidence += 0.1;
        if (task === 'explain' && completion.length > 100) confidence += 0.1;
        
        return Math.min(confidence, 0.95);
    }

    updateModelStats(model, task, success, responseTime, outputLength) {
        const key = `${model}_${task}`;
        const stats = this.modelStats.get(key) || {
            model,
            task,
            requests: 0,
            successes: 0,
            totalResponseTime: 0,
            totalOutputLength: 0,
            lastUpdated: new Date().toISOString()
        };
        
        stats.requests++;
        if (success) {
            stats.successes++;
            stats.totalResponseTime += responseTime;
            stats.totalOutputLength += outputLength;
        }
        stats.lastUpdated = new Date().toISOString();
        
        this.modelStats.set(key, stats);
        this.saveModelStats();
    }

    getStats() {
        const stats = {};
        for (const [key, data] of this.modelStats.entries()) {
            stats[key] = {
                ...data,
                successRate: data.requests > 0 ? (data.successes / data.requests) * 100 : 0,
                avgResponseTime: data.successes > 0 ? Math.round(data.totalResponseTime / data.successes) : 0,
                avgOutputLength: data.successes > 0 ? Math.round(data.totalOutputLength / data.successes) : 0
            };
        }
        
        return {
            totalRequests: this.requestCount,
            models: Object.keys(this.models),
            modelStats: stats,
            serverUptime: process.uptime()
        };
    }

    loadModelStats() {
        try {
            const statsPath = path.join(__dirname, 'model-stats.json');
            if (fs.existsSync(statsPath)) {
                const data = fs.readFileSync(statsPath, 'utf8');
                const parsed = JSON.parse(data);
                this.modelStats = new Map(Object.entries(parsed.modelStats || {}));
                this.requestCount = parsed.totalRequests || 0;
            }
        } catch (error) {
            console.warn('Could not load model statistics:', error);
        }
    }

    saveModelStats() {
        try {
            const statsPath = path.join(__dirname, 'model-stats.json');
            const data = {
                totalRequests: this.requestCount,
                modelStats: Object.fromEntries(this.modelStats),
                savedAt: new Date().toISOString()
            };
            fs.writeFileSync(statsPath, JSON.stringify(data, null, 2));
        } catch (error) {
            console.warn('Could not save model statistics:', error);
        }
    }

    getIAMStatus() {
        return {
            available: !!this.awsCredentials,
            credentials: this.awsCredentials ? {
                account_id: this.awsCredentials.Account,
                user_arn: this.awsCredentials.Arn,
                user_id: this.awsCredentials.UserId
            } : null,
            cache_size: this.iamCache.size,
            timestamp: new Date().toISOString()
        };
    }

    async handleIAMAnalysis(req, res, roleName) {
        try {
            if (!this.awsCredentials) {
                res.statusCode = 503;
                res.end(JSON.stringify({ 
                    error: 'AWS credentials not available',
                    message: 'IAM analysis requires valid AWS credentials'
                }));
                return;
            }

            const analysis = await this.analyzeIAMRole(roleName);
            res.end(JSON.stringify(analysis));
        } catch (error) {
            console.error('IAM analysis error:', error);
            res.statusCode = 500;
            res.end(JSON.stringify({ 
                error: error.message,
                role: roleName
            }));
        }
    }

    async analyzeIAMRole(roleName) {
        const cacheKey = `role_${roleName}`;
        
        // Check cache first
        if (this.iamCache.has(cacheKey)) {
            const cached = this.iamCache.get(cacheKey);
            if (Date.now() - cached.timestamp < 300000) { // 5 minutes cache
                return cached.data;
            }
        }

        try {
            // Get role details
            const role = await iam.getRole({ RoleName: roleName }).promise();
            
            // Get attached policies
            const attachedPolicies = await iam.listAttachedRolePolicies({ RoleName: roleName }).promise();
            
            // Get inline policies
            const inlinePolicies = await iam.listRolePolicies({ RoleName: roleName }).promise();
            
            // Analyze trust policy
            const trustPolicy = JSON.parse(role.Role.AssumeRolePolicyDocument);
            
            const analysis = {
                role_name: roleName,
                role_arn: role.Role.Arn,
                created_date: role.Role.CreateDate,
                max_session_duration: role.Role.MaxSessionDuration,
                trust_policy: trustPolicy,
                attached_policies: attachedPolicies.AttachedPolicies,
                inline_policies: inlinePolicies.PolicyNames,
                security_analysis: {
                    overly_permissive: this.checkOverlyPermissive(trustPolicy),
                    cross_account_access: this.checkCrossAccountAccess(trustPolicy),
                    external_principals: this.checkExternalPrincipals(trustPolicy),
                    recommendations: this.generateSecurityRecommendations(role.Role, trustPolicy)
                },
                analyzed_at: new Date().toISOString()
            };

            // Cache the result
            this.iamCache.set(cacheKey, {
                data: analysis,
                timestamp: Date.now()
            });

            return analysis;
        } catch (error) {
            throw new Error(`Failed to analyze IAM role ${roleName}: ${error.message}`);
        }
    }

    checkOverlyPermissive(trustPolicy) {
        const issues = [];
        
        // Check for wildcard principals
        if (trustPolicy.Statement) {
            trustPolicy.Statement.forEach((statement, index) => {
                if (statement.Principal && statement.Principal.AWS === '*') {
                    issues.push(`Statement ${index}: Wildcard principal allows any AWS account`);
                }
                if (statement.Principal && statement.Principal.Service === '*') {
                    issues.push(`Statement ${index}: Wildcard service principal`);
                }
            });
        }
        
        return issues;
    }

    checkCrossAccountAccess(trustPolicy) {
        const crossAccount = [];
        const currentAccount = this.awsCredentials?.Account;
        
        if (trustPolicy.Statement) {
            trustPolicy.Statement.forEach((statement, index) => {
                if (statement.Principal && statement.Principal.AWS) {
                    const principals = Array.isArray(statement.Principal.AWS) 
                        ? statement.Principal.AWS 
                        : [statement.Principal.AWS];
                    
                    principals.forEach(principal => {
                        if (typeof principal === 'string' && principal.includes('arn:aws:iam::') && !principal.includes(currentAccount)) {
                            crossAccount.push(`Statement ${index}: Cross-account access to ${principal}`);
                        }
                    });
                }
            });
        }
        
        return crossAccount;
    }

    checkExternalPrincipals(trustPolicy) {
        const external = [];
        
        if (trustPolicy.Statement) {
            trustPolicy.Statement.forEach((statement, index) => {
                if (statement.Principal && statement.Principal.Federated) {
                    external.push(`Statement ${index}: External identity provider access`);
                }
                if (statement.Principal && statement.Principal.CanonicalUser) {
                    external.push(`Statement ${index}: Canonical user access`);
                }
            });
        }
        
        return external;
    }

    generateSecurityRecommendations(role, trustPolicy) {
        const recommendations = [];
        
        // Check for wildcard actions
        if (trustPolicy.Statement) {
            trustPolicy.Statement.forEach((statement, index) => {
                if (statement.Action === '*' || (Array.isArray(statement.Action) && statement.Action.includes('*'))) {
                    recommendations.push(`Statement ${index}: Consider restricting actions to specific permissions`);
                }
            });
        }
        
        // Check for resource wildcards
        if (trustPolicy.Statement) {
            trustPolicy.Statement.forEach((statement, index) => {
                if (statement.Resource === '*' || (Array.isArray(statement.Resource) && statement.Resource.includes('*'))) {
                    recommendations.push(`Statement ${index}: Consider restricting resources to specific ARNs`);
                }
            });
        }
        
        // Check session duration
        if (role.MaxSessionDuration > 3600) {
            recommendations.push('Consider reducing max session duration for better security');
        }
        
        return recommendations;
    }
}

// Start server
const server = new RawRZModelServer();
server.start();