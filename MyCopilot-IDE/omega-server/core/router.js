/**
 * Omega IDE API Router
 * Central routing system for all API endpoints
 */

const express = require('express');
const rateLimit = require('express-rate-limit');
const Config = require('./config');
const Logger = require('./logger');

class APIRouter {
    constructor(services) {
        this.router = express.Router();
        this.services = services;
        this.setupMiddleware();
        this.setupRoutes();
    }
    
    setupMiddleware() {
        // Rate limiting
        const limiter = rateLimit({
            windowMs: Config.get('RATE_LIMIT_WINDOW'),
            max: Config.get('RATE_LIMIT_MAX'),
            message: {
                error: 'Too many requests',
                retryAfter: Math.ceil(Config.get('RATE_LIMIT_WINDOW') / 1000)
            },
            standardHeaders: true,
            legacyHeaders: false
        });
        
        this.router.use(limiter);
        
        // Request logging
        this.router.use((req, res, next) => {
            Logger.api(req.method, req.path, null, 0, {
                ip: req.ip,
                userAgent: req.get('User-Agent')
            });
            next();
        });
        
        // Response logging
        this.router.use((req, res, next) => {
            const start = Date.now();
            res.on('finish', () => {
                const duration = Date.now() - start;
                Logger.api(req.method, req.path, res.statusCode, duration);
            });
            next();
        });
    }
    
    setupRoutes() {
        // System routes
        this.router.get('/system/status', this.handleSystemStatus.bind(this));
        this.router.get('/system/health', this.handleSystemHealth.bind(this));
        this.router.get('/system/stats', this.handleSystemStats.bind(this));
        
        // AI routes
        this.router.post('/ai/generate', this.handleAIGenerate.bind(this));
        this.router.post('/ai/analyze', this.handleAIAnalyze.bind(this));
        this.router.get('/ai/models', this.handleAIModels.bind(this));
        this.router.post('/ai/models/select', this.handleAIModelSelect.bind(this));
        
        // Agent routes
        this.router.get('/agents', this.handleAgentsList.bind(this));
        this.router.get('/agents/:id', this.handleAgentGet.bind(this));
        this.router.post('/agents/run', this.handleAgentRun.bind(this));
        this.router.post('/agents/:id/run', this.handleAgentRunById.bind(this));
        this.router.get('/agents/:id/status', this.handleAgentStatus.bind(this));
        this.router.get('/agents/:id/history', this.handleAgentHistory.bind(this));
        
        // Code analysis routes
        this.router.post('/code/analyze', this.handleCodeAnalyze.bind(this));
        this.router.post('/code/bug-check', this.handleCodeBugCheck.bind(this));
        this.router.post('/code/refactor', this.handleCodeRefactor.bind(this));
        this.router.post('/code/optimize', this.handleCodeOptimize.bind(this));
        this.router.post('/code/security', this.handleCodeSecurity.bind(this));
        this.router.post('/code/document', this.handleCodeDocument.bind(this));
        this.router.post('/code/test', this.handleCodeTest.bind(this));
        
        // Planning and search routes
        this.router.post('/plan/create', this.handlePlanCreate.bind(this));
        this.router.get('/plan/:id', this.handlePlanGet.bind(this));
        this.router.post('/plan/:id/execute', this.handlePlanExecute.bind(this));
        this.router.post('/search/code', this.handleSearchCode.bind(this));
        this.router.post('/search/semantic', this.handleSearchSemantic.bind(this));
        this.router.post('/search/ai', this.handleSearchAI.bind(this));
        
        // Build system routes
        this.router.post('/build/compile', this.handleBuildCompile.bind(this));
        this.router.post('/build/package', this.handleBuildPackage.bind(this));
        this.router.post('/build/deploy', this.handleBuildDeploy.bind(this));
        this.router.get('/build/status/:id', this.handleBuildStatus.bind(this));
        this.router.get('/build/logs/:id', this.handleBuildLogs.bind(this));
        
        // Model management routes
        this.router.get('/models', this.handleModelsList.bind(this));
        this.router.post('/models/custom', this.handleModelCreate.bind(this));
        this.router.get('/models/custom/:id', this.handleModelGet.bind(this));
        this.router.post('/models/custom/:id/train', this.handleModelTrain.bind(this));
        this.router.delete('/models/custom/:id', this.handleModelDelete.bind(this));
        
        // Collaboration routes
        this.router.post('/collab/session', this.handleCollabCreateSession.bind(this));
        this.router.get('/collab/session/:id', this.handleCollabGetSession.bind(this));
        this.router.post('/collab/session/:id/join', this.handleCollabJoinSession.bind(this));
        this.router.post('/collab/session/:id/leave', this.handleCollabLeaveSession.bind(this));
        this.router.post('/collab/session/:id/file', this.handleCollabShareFile.bind(this));
        this.router.post('/collab/session/:id/chat', this.handleCollabChat.bind(this));
        
        // Usage tracking routes
        this.router.get('/usage', this.handleUsageGet.bind(this));
        this.router.get('/usage/stats', this.handleUsageStats.bind(this));
        this.router.get('/usage/models', this.handleUsageModels.bind(this));
        this.router.get('/usage/export', this.handleUsageExport.bind(this));
        
        // Error handling
        this.router.use(this.handleError.bind(this));
    }
    
    // System endpoints
    async handleSystemStatus(req, res) {
        try {
            const status = await this.services.get('system').getStatus();
            res.json(status);
        } catch (error) {
            Logger.error('System status error:', error);
            res.status(500).json({ error: 'Failed to get system status' });
        }
    }
    
    async handleSystemHealth(req, res) {
        try {
            const health = await this.services.get('system').getHealth();
            res.json(health);
        } catch (error) {
            Logger.error('System health error:', error);
            res.status(500).json({ error: 'Failed to get system health' });
        }
    }
    
    async handleSystemStats(req, res) {
        try {
            const stats = await this.services.get('system').getStats();
            res.json(stats);
        } catch (error) {
            Logger.error('System stats error:', error);
            res.status(500).json({ error: 'Failed to get system stats' });
        }
    }
    
    // AI endpoints
    async handleAIGenerate(req, res) {
        try {
            const { prompt, options = {} } = req.body;
            if (!prompt) {
                return res.status(400).json({ error: 'Prompt is required' });
            }
            
            const result = await this.services.get('ai').generate(prompt, options);
            res.json(result);
        } catch (error) {
            Logger.error('AI generate error:', error);
            res.status(500).json({ error: 'Failed to generate AI response' });
        }
    }
    
    async handleAIAnalyze(req, res) {
        try {
            const { input, type = 'general' } = req.body;
            if (!input) {
                return res.status(400).json({ error: 'Input is required' });
            }
            
            const result = await this.services.get('ai').analyze(input, type);
            res.json(result);
        } catch (error) {
            Logger.error('AI analyze error:', error);
            res.status(500).json({ error: 'Failed to analyze input' });
        }
    }
    
    async handleAIModels(req, res) {
        try {
            const models = await this.services.get('ai').getAvailableModels();
            res.json(models);
        } catch (error) {
            Logger.error('AI models error:', error);
            res.status(500).json({ error: 'Failed to get AI models' });
        }
    }
    
    async handleAIModelSelect(req, res) {
        try {
            const { task, context } = req.body;
            const model = await this.services.get('ai').selectBestModel(task, context);
            res.json(model);
        } catch (error) {
            Logger.error('AI model select error:', error);
            res.status(500).json({ error: 'Failed to select AI model' });
        }
    }
    
    // Agent endpoints
    async handleAgentsList(req, res) {
        try {
            const agents = await this.services.get('agents').listAgents();
            res.json(agents);
        } catch (error) {
            Logger.error('Agents list error:', error);
            res.status(500).json({ error: 'Failed to list agents' });
        }
    }
    
    async handleAgentGet(req, res) {
        try {
            const { id } = req.params;
            const agent = await this.services.get('agents').getAgent(id);
            if (!agent) {
                return res.status(404).json({ error: 'Agent not found' });
            }
            res.json(agent);
        } catch (error) {
            Logger.error('Agent get error:', error);
            res.status(500).json({ error: 'Failed to get agent' });
        }
    }
    
    async handleAgentRun(req, res) {
        try {
            const { agentId, taskType, input, options = {} } = req.body;
            if (!agentId || !taskType || !input) {
                return res.status(400).json({ error: 'agentId, taskType, and input are required' });
            }
            
            const result = await this.services.get('agents').runAgent(agentId, taskType, input, options);
            res.json(result);
        } catch (error) {
            Logger.error('Agent run error:', error);
            res.status(500).json({ error: 'Failed to run agent' });
        }
    }
    
    async handleAgentRunById(req, res) {
        try {
            const { id } = req.params;
            const { taskType, input, options = {} } = req.body;
            if (!taskType || !input) {
                return res.status(400).json({ error: 'taskType and input are required' });
            }
            
            const result = await this.services.get('agents').runAgent(id, taskType, input, options);
            res.json(result);
        } catch (error) {
            Logger.error('Agent run by ID error:', error);
            res.status(500).json({ error: 'Failed to run agent' });
        }
    }
    
    async handleAgentStatus(req, res) {
        try {
            const { id } = req.params;
            const status = await this.services.get('agents').getAgentStatus(id);
            if (!status) {
                return res.status(404).json({ error: 'Agent not found' });
            }
            res.json(status);
        } catch (error) {
            Logger.error('Agent status error:', error);
            res.status(500).json({ error: 'Failed to get agent status' });
        }
    }
    
    async handleAgentHistory(req, res) {
        try {
            const { id } = req.params;
            const { limit = 10, offset = 0 } = req.query;
            const history = await this.services.get('agents').getAgentHistory(id, { limit, offset });
            res.json(history);
        } catch (error) {
            Logger.error('Agent history error:', error);
            res.status(500).json({ error: 'Failed to get agent history' });
        }
    }
    
    // Code analysis endpoints
    async handleCodeAnalyze(req, res) {
        try {
            const { code, language, options = {} } = req.body;
            if (!code || !language) {
                return res.status(400).json({ error: 'code and language are required' });
            }
            
            const result = await this.services.get('code').analyze(code, language, options);
            res.json(result);
        } catch (error) {
            Logger.error('Code analyze error:', error);
            res.status(500).json({ error: 'Failed to analyze code' });
        }
    }
    
    async handleCodeBugCheck(req, res) {
        try {
            const { code, language } = req.body;
            if (!code || !language) {
                return res.status(400).json({ error: 'code and language are required' });
            }
            
            const result = await this.services.get('code').bugCheck(code, language);
            res.json(result);
        } catch (error) {
            Logger.error('Code bug check error:', error);
            res.status(500).json({ error: 'Failed to check for bugs' });
        }
    }
    
    async handleCodeRefactor(req, res) {
        try {
            const { code, language, options = {} } = req.body;
            if (!code || !language) {
                return res.status(400).json({ error: 'code and language are required' });
            }
            
            const result = await this.services.get('code').refactor(code, language, options);
            res.json(result);
        } catch (error) {
            Logger.error('Code refactor error:', error);
            res.status(500).json({ error: 'Failed to refactor code' });
        }
    }
    
    async handleCodeOptimize(req, res) {
        try {
            const { code, language, options = {} } = req.body;
            if (!code || !language) {
                return res.status(400).json({ error: 'code and language are required' });
            }
            
            const result = await this.services.get('code').optimize(code, language, options);
            res.json(result);
        } catch (error) {
            Logger.error('Code optimize error:', error);
            res.status(500).json({ error: 'Failed to optimize code' });
        }
    }
    
    async handleCodeSecurity(req, res) {
        try {
            const { code, language } = req.body;
            if (!code || !language) {
                return res.status(400).json({ error: 'code and language are required' });
            }
            
            const result = await this.services.get('code').securityAnalysis(code, language);
            res.json(result);
        } catch (error) {
            Logger.error('Code security error:', error);
            res.status(500).json({ error: 'Failed to analyze security' });
        }
    }
    
    async handleCodeDocument(req, res) {
        try {
            const { code, language, options = {} } = req.body;
            if (!code || !language) {
                return res.status(400).json({ error: 'code and language are required' });
            }
            
            const result = await this.services.get('code').generateDocumentation(code, language, options);
            res.json(result);
        } catch (error) {
            Logger.error('Code document error:', error);
            res.status(500).json({ error: 'Failed to generate documentation' });
        }
    }
    
    async handleCodeTest(req, res) {
        try {
            const { code, language, options = {} } = req.body;
            if (!code || !language) {
                return res.status(400).json({ error: 'code and language are required' });
            }
            
            const result = await this.services.get('code').generateTests(code, language, options);
            res.json(result);
        } catch (error) {
            Logger.error('Code test error:', error);
            res.status(500).json({ error: 'Failed to generate tests' });
        }
    }
    
    // Planning and search endpoints
    async handlePlanCreate(req, res) {
        try {
            const { goal, context, constraints = {} } = req.body;
            if (!goal) {
                return res.status(400).json({ error: 'goal is required' });
            }
            
            const result = await this.services.get('system').createPlan(goal, context, constraints);
            res.json(result);
        } catch (error) {
            Logger.error('Plan create error:', error);
            res.status(500).json({ error: 'Failed to create plan' });
        }
    }
    
    async handlePlanGet(req, res) {
        try {
            const { id } = req.params;
            const plan = await this.services.get('system').getPlan(id);
            if (!plan) {
                return res.status(404).json({ error: 'Plan not found' });
            }
            res.json(plan);
        } catch (error) {
            Logger.error('Plan get error:', error);
            res.status(500).json({ error: 'Failed to get plan' });
        }
    }
    
    async handlePlanExecute(req, res) {
        try {
            const { id } = req.params;
            const { options = {} } = req.body;
            
            const result = await this.services.get('system').executePlan(id, options);
            res.json(result);
        } catch (error) {
            Logger.error('Plan execute error:', error);
            res.status(500).json({ error: 'Failed to execute plan' });
        }
    }
    
    async handleSearchCode(req, res) {
        try {
            const { query, codebase, options = {} } = req.body;
            if (!query) {
                return res.status(400).json({ error: 'query is required' });
            }
            
            const result = await this.services.get('system').searchCode(query, codebase, options);
            res.json(result);
        } catch (error) {
            Logger.error('Search code error:', error);
            res.status(500).json({ error: 'Failed to search code' });
        }
    }
    
    async handleSearchSemantic(req, res) {
        try {
            const { query, context, options = {} } = req.body;
            if (!query) {
                return res.status(400).json({ error: 'query is required' });
            }
            
            const result = await this.services.get('system').searchSemantic(query, context, options);
            res.json(result);
        } catch (error) {
            Logger.error('Search semantic error:', error);
            res.status(500).json({ error: 'Failed to perform semantic search' });
        }
    }
    
    async handleSearchAI(req, res) {
        try {
            const { query, context, options = {} } = req.body;
            if (!query) {
                return res.status(400).json({ error: 'query is required' });
            }
            
            const result = await this.services.get('ai').search(query, context, options);
            res.json(result);
        } catch (error) {
            Logger.error('Search AI error:', error);
            res.status(500).json({ error: 'Failed to perform AI search' });
        }
    }
    
    // Build system endpoints
    async handleBuildCompile(req, res) {
        try {
            const { source, language, options = {} } = req.body;
            if (!source || !language) {
                return res.status(400).json({ error: 'source and language are required' });
            }
            
            const result = await this.services.get('system').compile(source, language, options);
            res.json(result);
        } catch (error) {
            Logger.error('Build compile error:', error);
            res.status(500).json({ error: 'Failed to compile' });
        }
    }
    
    async handleBuildPackage(req, res) {
        try {
            const { files, type, options = {} } = req.body;
            if (!files || !type) {
                return res.status(400).json({ error: 'files and type are required' });
            }
            
            const result = await this.services.get('system').package(files, type, options);
            res.json(result);
        } catch (error) {
            Logger.error('Build package error:', error);
            res.status(500).json({ error: 'Failed to package' });
        }
    }
    
    async handleBuildDeploy(req, res) {
        try {
            const { package, target, options = {} } = req.body;
            if (!package || !target) {
                return res.status(400).json({ error: 'package and target are required' });
            }
            
            const result = await this.services.get('system').deploy(package, target, options);
            res.json(result);
        } catch (error) {
            Logger.error('Build deploy error:', error);
            res.status(500).json({ error: 'Failed to deploy' });
        }
    }
    
    async handleBuildStatus(req, res) {
        try {
            const { id } = req.params;
            const status = await this.services.get('system').getBuildStatus(id);
            if (!status) {
                return res.status(404).json({ error: 'Build not found' });
            }
            res.json(status);
        } catch (error) {
            Logger.error('Build status error:', error);
            res.status(500).json({ error: 'Failed to get build status' });
        }
    }
    
    async handleBuildLogs(req, res) {
        try {
            const { id } = req.params;
            const { limit = 100 } = req.query;
            const logs = await this.services.get('system').getBuildLogs(id, { limit });
            res.json(logs);
        } catch (error) {
            Logger.error('Build logs error:', error);
            res.status(500).json({ error: 'Failed to get build logs' });
        }
    }
    
    // Model management endpoints
    async handleModelsList(req, res) {
        try {
            const models = await this.services.get('models').listModels();
            res.json(models);
        } catch (error) {
            Logger.error('Models list error:', error);
            res.status(500).json({ error: 'Failed to list models' });
        }
    }
    
    async handleModelCreate(req, res) {
        try {
            const { name, config, dataset } = req.body;
            if (!name || !config) {
                return res.status(400).json({ error: 'name and config are required' });
            }
            
            const result = await this.services.get('models').createModel(name, config, dataset);
            res.json(result);
        } catch (error) {
            Logger.error('Model create error:', error);
            res.status(500).json({ error: 'Failed to create model' });
        }
    }
    
    async handleModelGet(req, res) {
        try {
            const { id } = req.params;
            const model = await this.services.get('models').getModel(id);
            if (!model) {
                return res.status(404).json({ error: 'Model not found' });
            }
            res.json(model);
        } catch (error) {
            Logger.error('Model get error:', error);
            res.status(500).json({ error: 'Failed to get model' });
        }
    }
    
    async handleModelTrain(req, res) {
        try {
            const { id } = req.params;
            const { dataset, options = {} } = req.body;
            
            const result = await this.services.get('models').trainModel(id, dataset, options);
            res.json(result);
        } catch (error) {
            Logger.error('Model train error:', error);
            res.status(500).json({ error: 'Failed to train model' });
        }
    }
    
    async handleModelDelete(req, res) {
        try {
            const { id } = req.params;
            await this.services.get('models').deleteModel(id);
            res.json({ success: true });
        } catch (error) {
            Logger.error('Model delete error:', error);
            res.status(500).json({ error: 'Failed to delete model' });
        }
    }
    
    // Collaboration endpoints
    async handleCollabCreateSession(req, res) {
        try {
            const { name, description } = req.body;
            if (!name) {
                return res.status(400).json({ error: 'name is required' });
            }
            
            const result = await this.services.get('collab').createSession(name, description);
            res.json(result);
        } catch (error) {
            Logger.error('Collab create session error:', error);
            res.status(500).json({ error: 'Failed to create session' });
        }
    }
    
    async handleCollabGetSession(req, res) {
        try {
            const { id } = req.params;
            const session = await this.services.get('collab').getSession(id);
            if (!session) {
                return res.status(404).json({ error: 'Session not found' });
            }
            res.json(session);
        } catch (error) {
            Logger.error('Collab get session error:', error);
            res.status(500).json({ error: 'Failed to get session' });
        }
    }
    
    async handleCollabJoinSession(req, res) {
        try {
            const { id } = req.params;
            const { participantInfo } = req.body;
            
            const result = await this.services.get('collab').joinSession(id, participantInfo);
            res.json(result);
        } catch (error) {
            Logger.error('Collab join session error:', error);
            res.status(500).json({ error: 'Failed to join session' });
        }
    }
    
    async handleCollabLeaveSession(req, res) {
        try {
            const { id } = req.params;
            const { participantId } = req.body;
            
            await this.services.get('collab').leaveSession(id, participantId);
            res.json({ success: true });
        } catch (error) {
            Logger.error('Collab leave session error:', error);
            res.status(500).json({ error: 'Failed to leave session' });
        }
    }
    
    async handleCollabShareFile(req, res) {
        try {
            const { id } = req.params;
            const { filePath, content } = req.body;
            
            await this.services.get('collab').shareFile(id, filePath, content);
            res.json({ success: true });
        } catch (error) {
            Logger.error('Collab share file error:', error);
            res.status(500).json({ error: 'Failed to share file' });
        }
    }
    
    async handleCollabChat(req, res) {
        try {
            const { id } = req.params;
            const { participantId, message } = req.body;
            
            const result = await this.services.get('collab').sendChatMessage(id, participantId, message);
            res.json(result);
        } catch (error) {
            Logger.error('Collab chat error:', error);
            res.status(500).json({ error: 'Failed to send chat message' });
        }
    }
    
    // Usage tracking endpoints
    async handleUsageGet(req, res) {
        try {
            const { userId, period = 'daily' } = req.query;
            const usage = await this.services.get('usage').getUsage(userId, period);
            res.json(usage);
        } catch (error) {
            Logger.error('Usage get error:', error);
            res.status(500).json({ error: 'Failed to get usage' });
        }
    }
    
    async handleUsageStats(req, res) {
        try {
            const { period = 'daily', groupBy = 'model' } = req.query;
            const stats = await this.services.get('usage').getStats(period, groupBy);
            res.json(stats);
        } catch (error) {
            Logger.error('Usage stats error:', error);
            res.status(500).json({ error: 'Failed to get usage stats' });
        }
    }
    
    async handleUsageModels(req, res) {
        try {
            const { period = 'daily' } = req.query;
            const models = await this.services.get('usage').getModelUsage(period);
            res.json(models);
        } catch (error) {
            Logger.error('Usage models error:', error);
            res.status(500).json({ error: 'Failed to get model usage' });
        }
    }
    
    async handleUsageExport(req, res) {
        try {
            const { format = 'json', period = 'all' } = req.query;
            const exportData = await this.services.get('usage').exportUsage(format, period);
            
            if (format === 'csv') {
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', 'attachment; filename="usage.csv"');
                res.send(exportData);
            } else {
                res.json(exportData);
            }
        } catch (error) {
            Logger.error('Usage export error:', error);
            res.status(500).json({ error: 'Failed to export usage' });
        }
    }
    
    // Error handling
    handleError(error, req, res, next) {
        Logger.error('API Error:', {
            error: error.message,
            stack: error.stack,
            method: req.method,
            path: req.path,
            body: req.body
        });
        
        res.status(error.status || 500).json({
            error: error.message || 'Internal Server Error',
            timestamp: new Date().toISOString()
        });
    }
    
    getRouter() {
        return this.router;
    }
}

module.exports = APIRouter;
