#!/usr/bin/env node

/**
 * Fileless Agentic Model - Web Interface
 * Provides viewable, interactive web interface for the fileless agentic model
 * Real-time dashboard, agent monitoring, and interactive operations
 */

const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');
const FilelessAgenticModel = require('./fileless-agentic-model');
const FilelessAgentOrchestrator = require('./fileless-agent-orchestrator');

class FilelessWebInterface {
    constructor(options = {}) {
        this.config = {
            port: options.port || 11441,
            apiPort: options.apiPort || 11440,
            staticPath: options.staticPath || path.join(__dirname, 'web-static'),
            enableWebSocket: options.enableWebSocket !== false,
            ...options
        };

        // Initialize core systems
        this.agenticModel = new FilelessAgenticModel();
        this.orchestrator = new FilelessAgentOrchestrator();
        
        // Web interface state
        this.sessions = new Map();
        this.activeConnections = new Set();
        this.realTimeData = {
            agents: new Map(),
            tasks: new Map(),
            knowledge: new Map(),
            metrics: {
                requests: 0,
                sessions: 0,
                startTime: Date.now()
            }
        };

        // Create static directory
        this.ensureStaticDirectory();
        this.createWebAssets();
    }

    ensureStaticDirectory() {
        if (!fs.existsSync(this.config.staticPath)) {
            fs.mkdirSync(this.config.staticPath, { recursive: true });
        }
    }

    createWebAssets() {
        // Create main HTML page
        this.createMainHTML();
        
        // Create CSS styles
        this.createCSS();
        
        // Create JavaScript client
        this.createClientJS();
        
        // Create dashboard components
        this.createDashboardHTML();
    }

    createMainHTML() {
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Fileless Agentic Model - Web Interface</title>
    <link rel="stylesheet" href="/static/style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body>
    <div id="app">
        <!-- Header -->
        <header class="header">
            <div class="header-content">
                <h1><i class="fas fa-brain"></i> Fileless Agentic Model</h1>
                <div class="header-stats">
                    <span class="stat"><i class="fas fa-memory"></i> <span id="memory-usage">0 MB</span></span>
                    <span class="stat"><i class="fas fa-users"></i> <span id="active-sessions">0</span></span>
                    <span class="stat"><i class="fas fa-robot"></i> <span id="active-agents">0</span></span>
                    <span class="stat"><i class="fas fa-clock"></i> <span id="uptime">00:00:00</span></span>
                </div>
            </div>
        </header>

        <!-- Navigation -->
        <nav class="nav">
            <div class="nav-content">
                <button class="nav-btn active" data-tab="dashboard">
                    <i class="fas fa-tachometer-alt"></i> Dashboard
                </button>
                <button class="nav-btn" data-tab="agents">
                    <i class="fas fa-robot"></i> Agents
                </button>
                <button class="nav-btn" data-tab="tasks">
                    <i class="fas fa-tasks"></i> Tasks
                </button>
                <button class="nav-btn" data-tab="knowledge">
                    <i class="fas fa-brain"></i> Knowledge
                </button>
                <button class="nav-btn" data-tab="interactive">
                    <i class="fas fa-play"></i> Interactive
                </button>
                <button class="nav-btn" data-tab="api">
                    <i class="fas fa-code"></i> API
                </button>
            </div>
        </nav>

        <!-- Main Content -->
        <main class="main">
            <!-- Dashboard Tab -->
            <div id="dashboard" class="tab-content active">
                <div class="dashboard-grid">
                    <div class="card">
                        <h3><i class="fas fa-chart-line"></i> System Overview</h3>
                        <div class="metric-grid">
                            <div class="metric">
                                <span class="metric-label">Total Requests</span>
                                <span class="metric-value" id="total-requests">0</span>
                            </div>
                            <div class="metric">
                                <span class="metric-label">Active Sessions</span>
                                <span class="metric-value" id="dashboard-sessions">0</span>
                            </div>
                            <div class="metric">
                                <span class="metric-label">Tasks Completed</span>
                                <span class="metric-value" id="tasks-completed">0</span>
                            </div>
                            <div class="metric">
                                <span class="metric-label">Knowledge Items</span>
                                <span class="metric-value" id="knowledge-items">0</span>
                            </div>
                        </div>
                    </div>

                    <div class="card">
                        <h3><i class="fas fa-robot"></i> Agent Status</h3>
                        <div id="agent-status-grid" class="agent-grid">
                            <!-- Agent status cards will be populated here -->
                        </div>
                    </div>

                    <div class="card">
                        <h3><i class="fas fa-chart-pie"></i> Performance Metrics</h3>
                        <div class="chart-container">
                            <canvas id="performance-chart" width="400" height="200"></canvas>
                        </div>
                    </div>

                    <div class="card">
                        <h3><i class="fas fa-history"></i> Recent Activity</h3>
                        <div id="recent-activity" class="activity-list">
                            <!-- Recent activity will be populated here -->
                        </div>
                    </div>
                </div>
            </div>

            <!-- Agents Tab -->
            <div id="agents" class="tab-content">
                <div class="agents-container">
                    <div class="card">
                        <h3><i class="fas fa-robot"></i> Agent Registry</h3>
                        <div id="agent-registry" class="agent-registry">
                            <!-- Agent registry will be populated here -->
                        </div>
                    </div>
                    
                    <div class="card">
                        <h3><i class="fas fa-cogs"></i> Agent Configuration</h3>
                        <div class="config-panel">
                            <div class="config-group">
                                <label>Coordination Strategy:</label>
                                <select id="coordination-strategy">
                                    <option value="hierarchical">Hierarchical</option>
                                    <option value="peer_to_peer">Peer-to-Peer</option>
                                    <option value="market_based">Market-Based</option>
                                    <option value="swarm">Swarm</option>
                                    <option value="hybrid">Hybrid</option>
                                </select>
                            </div>
                            <div class="config-group">
                                <label>Max Concurrent Tasks:</label>
                                <input type="number" id="max-concurrent-tasks" value="10" min="1" max="50">
                            </div>
                            <button class="btn btn-primary" onclick="updateConfiguration()">
                                <i class="fas fa-save"></i> Update Configuration
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tasks Tab -->
            <div id="tasks" class="tab-content">
                <div class="tasks-container">
                    <div class="card">
                        <h3><i class="fas fa-tasks"></i> Task Management</h3>
                        <div class="task-controls">
                            <button class="btn btn-primary" onclick="createNewTask()">
                                <i class="fas fa-plus"></i> New Task
                            </button>
                            <button class="btn btn-secondary" onclick="refreshTasks()">
                                <i class="fas fa-refresh"></i> Refresh
                            </button>
                        </div>
                        <div id="task-list" class="task-list">
                            <!-- Task list will be populated here -->
                        </div>
                    </div>
                    
                    <div class="card">
                        <h3><i class="fas fa-chart-bar"></i> Task Analytics</h3>
                        <div class="analytics-grid">
                            <div class="analytics-item">
                                <span class="analytics-label">Success Rate</span>
                                <span class="analytics-value" id="success-rate">0%</span>
                            </div>
                            <div class="analytics-item">
                                <span class="analytics-label">Avg Duration</span>
                                <span class="analytics-value" id="avg-duration">0ms</span>
                            </div>
                            <div class="analytics-item">
                                <span class="analytics-label">Active Tasks</span>
                                <span class="analytics-value" id="active-tasks">0</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Knowledge Tab -->
            <div id="knowledge" class="tab-content">
                <div class="knowledge-container">
                    <div class="card">
                        <h3><i class="fas fa-brain"></i> Knowledge Base</h3>
                        <div class="knowledge-controls">
                            <input type="text" id="knowledge-query" placeholder="Query knowledge base..." class="input">
                            <button class="btn btn-primary" onclick="queryKnowledge()">
                                <i class="fas fa-search"></i> Query
                            </button>
                            <button class="btn btn-secondary" onclick="exportKnowledge()">
                                <i class="fas fa-download"></i> Export
                            </button>
                        </div>
                        <div id="knowledge-results" class="knowledge-results">
                            <!-- Knowledge query results will be populated here -->
                        </div>
                    </div>
                    
                    <div class="card">
                        <h3><i class="fas fa-project-diagram"></i> Knowledge Graph</h3>
                        <div id="knowledge-graph" class="graph-container">
                            <!-- Knowledge graph visualization will be rendered here -->
                        </div>
                    </div>
                </div>
            </div>

            <!-- Interactive Tab -->
            <div id="interactive" class="tab-content">
                <div class="interactive-container">
                    <div class="card">
                        <h3><i class="fas fa-play"></i> Interactive Agent Operations</h3>
                        <div class="interactive-panel">
                            <div class="input-group">
                                <label>Input:</label>
                                <textarea id="interactive-input" placeholder="Enter your request here..." rows="4"></textarea>
                            </div>
                            <div class="input-group">
                                <label>Context (JSON):</label>
                                <textarea id="interactive-context" placeholder='{"language": "javascript", "complexity": "medium"}' rows="2"></textarea>
                            </div>
                            <div class="input-group">
                                <label>Operation Type:</label>
                                <select id="operation-type">
                                    <option value="process">Process</option>
                                    <option value="orchestrate">Orchestrate</option>
                                    <option value="analyze">Analyze</option>
                                    <option value="generate">Generate</option>
                                    <option value="optimize">Optimize</option>
                                    <option value="validate">Validate</option>
                                </select>
                            </div>
                            <button class="btn btn-primary" onclick="executeInteractive()">
                                <i class="fas fa-play"></i> Execute
                            </button>
                        </div>
                    </div>
                    
                    <div class="card">
                        <h3><i class="fas fa-terminal"></i> Results</h3>
                        <div id="interactive-results" class="results-container">
                            <!-- Results will be displayed here -->
                        </div>
                    </div>
                </div>
            </div>

            <!-- API Tab -->
            <div id="api" class="tab-content">
                <div class="api-container">
                    <div class="card">
                        <h3><i class="fas fa-code"></i> API Documentation</h3>
                        <div class="api-docs">
                            <h4>Available Endpoints:</h4>
                            <div class="endpoint-list">
                                <div class="endpoint">
                                    <span class="method get">GET</span>
                                    <span class="path">/api/status</span>
                                    <span class="description">Get system status</span>
                                </div>
                                <div class="endpoint">
                                    <span class="method post">POST</span>
                                    <span class="path">/api/process</span>
                                    <span class="description">Process input</span>
                                </div>
                                <div class="endpoint">
                                    <span class="method post">POST</span>
                                    <span class="path">/api/orchestrate</span>
                                    <span class="description">Orchestrate tasks</span>
                                </div>
                                <div class="endpoint">
                                    <span class="method get">GET</span>
                                    <span class="path">/api/agents</span>
                                    <span class="description">List agents</span>
                                </div>
                                <div class="endpoint">
                                    <span class="method get">GET</span>
                                    <span class="path">/api/knowledge</span>
                                    <span class="description">Query knowledge</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card">
                        <h3><i class="fas fa-terminal"></i> API Testing</h3>
                        <div class="api-tester">
                            <div class="input-group">
                                <label>Endpoint:</label>
                                <select id="api-endpoint">
                                    <option value="/api/status">GET /api/status</option>
                                    <option value="/api/process">POST /api/process</option>
                                    <option value="/api/orchestrate">POST /api/orchestrate</option>
                                    <option value="/api/agents">GET /api/agents</option>
                                    <option value="/api/knowledge">GET /api/knowledge</option>
                                </select>
                            </div>
                            <div class="input-group">
                                <label>Request Body (JSON):</label>
                                <textarea id="api-body" placeholder='{"input": "test input"}' rows="4"></textarea>
                            </div>
                            <button class="btn btn-primary" onclick="testAPI()">
                                <i class="fas fa-play"></i> Test API
                            </button>
                            <div id="api-response" class="api-response">
                                <!-- API response will be displayed here -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>

        <!-- Footer -->
        <footer class="footer">
            <div class="footer-content">
                <span>Fileless Agentic Model - Zero Persistence AI System</span>
                <span id="connection-status" class="connection-status">
                    <i class="fas fa-circle"></i> Connected
                </span>
            </div>
        </footer>
    </div>

    <script src="/static/client.js"></script>
</body>
</html>`;

        fs.writeFileSync(path.join(this.config.staticPath, 'index.html'), html);
    }

    createCSS() {
        const css = `/* Fileless Agentic Model - Web Interface Styles */

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    color: #333;
}

#app {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
}

/* Header */
.header {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    padding: 1rem 0;
    box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
}

.header-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.header h1 {
    color: #4a5568;
    font-size: 1.8rem;
    font-weight: 600;
}

.header h1 i {
    color: #667eea;
    margin-right: 0.5rem;
}

.header-stats {
    display: flex;
    gap: 2rem;
}

.stat {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #718096;
    font-size: 0.9rem;
}

.stat i {
    color: #667eea;
}

/* Navigation */
.nav {
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    padding: 0.5rem 0;
}

.nav-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
    display: flex;
    gap: 0.5rem;
}

.nav-btn {
    background: none;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    color: #718096;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.nav-btn:hover {
    background: rgba(102, 126, 234, 0.1);
    color: #667eea;
}

.nav-btn.active {
    background: #667eea;
    color: white;
}

/* Main Content */
.main {
    flex: 1;
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem;
    width: 100%;
}

.tab-content {
    display: none;
}

.tab-content.active {
    display: block;
}

/* Cards */
.card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 12px;
    padding: 1.5rem;
    margin-bottom: 1.5rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.card h3 {
    color: #4a5568;
    margin-bottom: 1rem;
    font-size: 1.2rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.card h3 i {
    color: #667eea;
}

/* Dashboard Grid */
.dashboard-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1.5rem;
}

.metric-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
}

.metric {
    text-align: center;
    padding: 1rem;
    background: rgba(102, 126, 234, 0.1);
    border-radius: 8px;
}

.metric-label {
    display: block;
    color: #718096;
    font-size: 0.8rem;
    margin-bottom: 0.5rem;
}

.metric-value {
    display: block;
    color: #4a5568;
    font-size: 1.5rem;
    font-weight: 600;
}

/* Agent Grid */
.agent-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.agent-card {
    padding: 1rem;
    background: rgba(102, 126, 234, 0.05);
    border-radius: 8px;
    border-left: 4px solid #667eea;
}

.agent-name {
    font-weight: 600;
    color: #4a5568;
    margin-bottom: 0.5rem;
}

.agent-status {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
}

.status-indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #48bb78;
}

.status-indicator.inactive {
    background: #e53e3e;
}

/* Buttons */
.btn {
    background: #667eea;
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.9rem;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
}

.btn:hover {
    background: #5a67d8;
    transform: translateY(-1px);
}

.btn-secondary {
    background: #718096;
}

.btn-secondary:hover {
    background: #4a5568;
}

/* Inputs */
.input, textarea, select {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 0.9rem;
    transition: border-color 0.3s ease;
}

.input:focus, textarea:focus, select:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.input-group {
    margin-bottom: 1rem;
}

.input-group label {
    display: block;
    margin-bottom: 0.5rem;
    color: #4a5568;
    font-weight: 500;
}

/* Task List */
.task-list {
    max-height: 400px;
    overflow-y: auto;
}

.task-item {
    padding: 1rem;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 0.5rem;
    background: rgba(102, 126, 234, 0.02);
}

.task-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
}

.task-title {
    font-weight: 600;
    color: #4a5568;
}

.task-status {
    padding: 0.25rem 0.75rem;
    border-radius: 12px;
    font-size: 0.8rem;
    font-weight: 500;
}

.task-status.completed {
    background: #c6f6d5;
    color: #22543d;
}

.task-status.running {
    background: #bee3f8;
    color: #2a4365;
}

.task-status.failed {
    background: #fed7d7;
    color: #742a2a;
}

/* Knowledge Results */
.knowledge-results {
    max-height: 400px;
    overflow-y: auto;
}

.knowledge-item {
    padding: 1rem;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 0.5rem;
    background: rgba(102, 126, 234, 0.02);
}

.knowledge-concept {
    font-weight: 600;
    color: #4a5568;
    margin-bottom: 0.5rem;
}

.knowledge-properties {
    color: #718096;
    font-size: 0.9rem;
}

/* Results Container */
.results-container {
    max-height: 500px;
    overflow-y: auto;
    background: #f7fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 1rem;
    font-family: 'Courier New', monospace;
    font-size: 0.9rem;
    white-space: pre-wrap;
}

/* API Documentation */
.endpoint-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.endpoint {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem;
    background: rgba(102, 126, 234, 0.05);
    border-radius: 8px;
}

.method {
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-size: 0.8rem;
    font-weight: 600;
    min-width: 60px;
    text-align: center;
}

.method.get {
    background: #c6f6d5;
    color: #22543d;
}

.method.post {
    background: #bee3f8;
    color: #2a4365;
}

.path {
    font-family: 'Courier New', monospace;
    color: #4a5568;
    font-weight: 500;
}

.description {
    color: #718096;
    flex: 1;
}

/* API Response */
.api-response {
    margin-top: 1rem;
    padding: 1rem;
    background: #f7fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-family: 'Courier New', monospace;
    font-size: 0.9rem;
    white-space: pre-wrap;
    max-height: 300px;
    overflow-y: auto;
}

/* Activity List */
.activity-list {
    max-height: 300px;
    overflow-y: auto;
}

.activity-item {
    padding: 0.75rem;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.activity-item:last-child {
    border-bottom: none;
}

.activity-text {
    color: #4a5568;
    font-size: 0.9rem;
}

.activity-time {
    color: #718096;
    font-size: 0.8rem;
}

/* Chart Container */
.chart-container {
    position: relative;
    height: 200px;
}

/* Connection Status */
.connection-status {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: #48bb78;
    font-size: 0.9rem;
}

.connection-status.disconnected {
    color: #e53e3e;
}

.connection-status i {
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
}

/* Footer */
.footer {
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(10px);
    border-top: 1px solid rgba(255, 255, 255, 0.2);
    padding: 1rem 0;
    margin-top: auto;
}

.footer-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #718096;
    font-size: 0.9rem;
}

/* Responsive Design */
@media (max-width: 768px) {
    .header-content {
        flex-direction: column;
        gap: 1rem;
    }
    
    .header-stats {
        flex-wrap: wrap;
        justify-content: center;
    }
    
    .nav-content {
        flex-wrap: wrap;
    }
    
    .dashboard-grid {
        grid-template-columns: 1fr;
    }
    
    .main {
        padding: 1rem;
    }
    
    .footer-content {
        flex-direction: column;
        gap: 0.5rem;
    }
}

/* Loading States */
.loading {
    opacity: 0.6;
    pointer-events: none;
}

.spinner {
    display: inline-block;
    width: 20px;
    height: 20px;
    border: 3px solid rgba(102, 126, 234, 0.3);
    border-radius: 50%;
    border-top-color: #667eea;
    animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

/* Success/Error States */
.success {
    color: #48bb78;
}

.error {
    color: #e53e3e;
}

.warning {
    color: #ed8936;
}

/* Animations */
.fade-in {
    animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}

.slide-in {
    animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
    from { transform: translateX(-20px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
}`;

        fs.writeFileSync(path.join(this.config.staticPath, 'style.css'), css);
    }

    createClientJS() {
        const js = `// Fileless Agentic Model - Web Interface Client

class FilelessWebClient {
    constructor() {
        this.apiBase = '/api';
        this.wsConnection = null;
        this.isConnected = false;
        this.updateInterval = null;
        
        this.initialize();
    }

    initialize() {
        this.setupEventListeners();
        this.connectWebSocket();
        this.startPeriodicUpdates();
        this.loadInitialData();
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Auto-resize textareas
        document.querySelectorAll('textarea').forEach(textarea => {
            textarea.addEventListener('input', () => {
                textarea.style.height = 'auto';
                textarea.style.height = textarea.scrollHeight + 'px';
            });
        });
    }

    connectWebSocket() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = \`\${protocol}//\${window.location.host}/ws\`;
        
        try {
            this.wsConnection = new WebSocket(wsUrl);
            
            this.wsConnection.onopen = () => {
                this.isConnected = true;
                this.updateConnectionStatus(true);
                console.log('WebSocket connected');
            };
            
            this.wsConnection.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleWebSocketMessage(data);
            };
            
            this.wsConnection.onclose = () => {
                this.isConnected = false;
                this.updateConnectionStatus(false);
                console.log('WebSocket disconnected');
                
                // Reconnect after 3 seconds
                setTimeout(() => this.connectWebSocket(), 3000);
            };
            
            this.wsConnection.onerror = (error) => {
                console.error('WebSocket error:', error);
            };
        } catch (error) {
            console.error('Failed to connect WebSocket:', error);
        }
    }

    handleWebSocketMessage(data) {
        switch (data.type) {
            case 'metrics':
                this.updateMetrics(data.data);
                break;
            case 'agent_update':
                this.updateAgentStatus(data.data);
                break;
            case 'task_update':
                this.updateTaskStatus(data.data);
                break;
            case 'knowledge_update':
                this.updateKnowledge(data.data);
                break;
            case 'activity':
                this.addActivity(data.data);
                break;
        }
    }

    updateConnectionStatus(connected) {
        const status = document.getElementById('connection-status');
        if (connected) {
            status.className = 'connection-status';
            status.innerHTML = '<i class="fas fa-circle"></i> Connected';
        } else {
            status.className = 'connection-status disconnected';
            status.innerHTML = '<i class="fas fa-circle"></i> Disconnected';
        }
    }

    switchTab(tabName) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(\`[data-tab="\${tabName}"]\`).classList.add('active');

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        // Load tab-specific data
        this.loadTabData(tabName);
    }

    loadTabData(tabName) {
        switch (tabName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'agents':
                this.loadAgentsData();
                break;
            case 'tasks':
                this.loadTasksData();
                break;
            case 'knowledge':
                this.loadKnowledgeData();
                break;
            case 'interactive':
                // Interactive tab doesn't need pre-loading
                break;
            case 'api':
                // API tab doesn't need pre-loading
                break;
        }
    }

    async loadInitialData() {
        await this.loadDashboardData();
        await this.loadAgentsData();
    }

    async loadDashboardData() {
        try {
            const response = await fetch(\`\${this.apiBase}/status\`);
            const data = await response.json();
            this.updateDashboardMetrics(data);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        }
    }

    async loadAgentsData() {
        try {
            const response = await fetch(\`\${this.apiBase}/agents\`);
            const agents = await response.json();
            this.updateAgentRegistry(agents);
        } catch (error) {
            console.error('Failed to load agents data:', error);
        }
    }

    async loadTasksData() {
        try {
            const response = await fetch(\`\${this.apiBase}/tasks\`);
            const data = await response.json();
            this.updateTaskList(data.tasks || []);
        } catch (error) {
            console.error('Failed to load tasks data:', error);
        }
    }

    async loadKnowledgeData() {
        try {
            const response = await fetch(\`\${this.apiBase}/knowledge?q=*\`);
            const data = await response.json();
            this.updateKnowledgeResults(data);
        } catch (error) {
            console.error('Failed to load knowledge data:', error);
        }
    }

    updateDashboardMetrics(data) {
        // Update header stats
        document.getElementById('memory-usage').textContent = this.formatBytes(data.memory?.usage || 0);
        document.getElementById('active-sessions').textContent = data.activeSessions || 0;
        document.getElementById('active-agents').textContent = data.agenticModel?.agents || 0;
        document.getElementById('uptime').textContent = this.formatDuration(data.uptime || 0);

        // Update dashboard metrics
        document.getElementById('total-requests').textContent = data.metrics?.requestsProcessed || 0;
        document.getElementById('dashboard-sessions').textContent = data.activeSessions || 0;
        document.getElementById('tasks-completed').textContent = data.orchestrator?.tasksCompleted || 0;
        document.getElementById('knowledge-items').textContent = data.orchestrator?.knowledgeStats?.concepts || 0;
    }

    updateAgentRegistry(agents) {
        const container = document.getElementById('agent-registry');
        container.innerHTML = '';

        Object.entries(agents).forEach(([name, agent]) => {
            const agentCard = document.createElement('div');
            agentCard.className = 'agent-card';
            agentCard.innerHTML = \`
                <div class="agent-name">\${name}</div>
                <div class="agent-status">
                    <span class="status-indicator \${agent.status === 'active' ? '' : 'inactive'}"></span>
                    <span>\${agent.status}</span>
                </div>
                <div class="agent-metrics">
                    <small>Tasks: \${agent.tasksCompleted || 0}</small>
                    <small>Success: \${Math.round((agent.performance?.successRate || 0) * 100)}%</small>
                </div>
            \`;
            container.appendChild(agentCard);
        });
    }

    updateTaskList(tasks) {
        const container = document.getElementById('task-list');
        container.innerHTML = '';

        tasks.forEach(task => {
            const taskItem = document.createElement('div');
            taskItem.className = 'task-item';
            taskItem.innerHTML = \`
                <div class="task-header">
                    <span class="task-title">\${task.description || 'Untitled Task'}</span>
                    <span class="task-status \${task.status}">\${task.status}</span>
                </div>
                <div class="task-details">
                    <small>Duration: \${this.formatDuration(task.duration || 0)}</small>
                    <small>Agents: \${task.agents?.length || 0}</small>
                </div>
            \`;
            container.appendChild(taskItem);
        });
    }

    updateKnowledgeResults(data) {
        const container = document.getElementById('knowledge-results');
        container.innerHTML = '';

        if (data.answers && data.answers.length > 0) {
            data.answers.forEach(answer => {
                const item = document.createElement('div');
                item.className = 'knowledge-item';
                item.innerHTML = \`
                    <div class="knowledge-concept">\${answer.content}</div>
                    <div class="knowledge-properties">
                        Type: \${answer.type} | Confidence: \${Math.round(answer.confidence * 100)}%
                    </div>
                \`;
                container.appendChild(item);
            });
        } else {
            container.innerHTML = '<p>No knowledge found. Try learning something first!</p>';
        }
    }

    startPeriodicUpdates() {
        this.updateInterval = setInterval(() => {
            this.loadDashboardData();
        }, 5000); // Update every 5 seconds
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    formatDuration(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) {
            return \`\${hours}:\${(minutes % 60).toString().padStart(2, '0')}:\${(seconds % 60).toString().padStart(2, '0')}\`;
        } else if (minutes > 0) {
            return \`\${minutes}:\${(seconds % 60).toString().padStart(2, '0')}\`;
        } else {
            return \`\${seconds}s\`;
        }
    }

    addActivity(activity) {
        const container = document.getElementById('recent-activity');
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item fade-in';
        activityItem.innerHTML = \`
            <span class="activity-text">\${activity.message}</span>
            <span class="activity-time">\${new Date(activity.timestamp).toLocaleTimeString()}</span>
        \`;
        
        container.insertBefore(activityItem, container.firstChild);
        
        // Keep only last 10 activities
        while (container.children.length > 10) {
            container.removeChild(container.lastChild);
        }
    }
}

// Global functions for interactive elements
async function executeInteractive() {
    const input = document.getElementById('interactive-input').value;
    const contextText = document.getElementById('interactive-context').value;
    const operationType = document.getElementById('operation-type').value;
    
    if (!input.trim()) {
        alert('Please enter some input');
        return;
    }
    
    const context = contextText.trim() ? JSON.parse(contextText) : {};
    const resultsContainer = document.getElementById('interactive-results');
    
    resultsContainer.innerHTML = '<div class="spinner"></div> Processing...';
    
    try {
        let response;
        if (operationType === 'process') {
            response = await fetch('/api/process', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ input, context })
            });
        } else if (operationType === 'orchestrate') {
            response = await fetch('/api/orchestrate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ task: input, context })
            });
        } else {
            response = await fetch(\`/api/\${operationType}\`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ input, context })
            });
        }
        
        const result = await response.json();
        resultsContainer.innerHTML = JSON.stringify(result, null, 2);
    } catch (error) {
        resultsContainer.innerHTML = \`Error: \${error.message}\`;
    }
}

async function queryKnowledge() {
    const query = document.getElementById('knowledge-query').value;
    if (!query.trim()) {
        alert('Please enter a query');
        return;
    }
    
    const resultsContainer = document.getElementById('knowledge-results');
    resultsContainer.innerHTML = '<div class="spinner"></div> Querying...';
    
    try {
        const response = await fetch(\`/api/knowledge?q=\${encodeURIComponent(query)}\`);
        const result = await response.json();
        
        const container = document.getElementById('knowledge-results');
        container.innerHTML = '';
        
        if (result.answers && result.answers.length > 0) {
            result.answers.forEach(answer => {
                const item = document.createElement('div');
                item.className = 'knowledge-item fade-in';
                item.innerHTML = \`
                    <div class="knowledge-concept">\${answer.content}</div>
                    <div class="knowledge-properties">
                        Type: \${answer.type} | Confidence: \${Math.round(answer.confidence * 100)}%
                    </div>
                \`;
                container.appendChild(item);
            });
        } else {
            container.innerHTML = '<p>No results found for your query.</p>';
        }
    } catch (error) {
        document.getElementById('knowledge-results').innerHTML = \`Error: \${error.message}\`;
    }
}

async function testAPI() {
    const endpoint = document.getElementById('api-endpoint').value;
    const bodyText = document.getElementById('api-body').value;
    const responseContainer = document.getElementById('api-response');
    
    responseContainer.innerHTML = '<div class="spinner"></div> Testing...';
    
    try {
        const options = {
            method: endpoint.startsWith('POST') ? 'POST' : 'GET',
            headers: { 'Content-Type': 'application/json' }
        };
        
        if (bodyText.trim() && endpoint.startsWith('POST')) {
            options.body = bodyText;
        }
        
        const response = await fetch(\`/api\${endpoint.split(' ')[1]}\`, options);
        const result = await response.json();
        
        responseContainer.innerHTML = JSON.stringify(result, null, 2);
    } catch (error) {
        responseContainer.innerHTML = \`Error: \${error.message}\`;
    }
}

function createNewTask() {
    const input = prompt('Enter task description:');
    if (input) {
        // Implementation for creating new task
        console.log('Creating new task:', input);
    }
}

function refreshTasks() {
    window.client.loadTasksData();
}

function updateConfiguration() {
    const strategy = document.getElementById('coordination-strategy').value;
    const maxTasks = document.getElementById('max-concurrent-tasks').value;
    
    // Implementation for updating configuration
    console.log('Updating configuration:', { strategy, maxTasks });
}

function exportKnowledge() {
    // Implementation for exporting knowledge
    console.log('Exporting knowledge...');
}

// Initialize client when page loads
let client;
document.addEventListener('DOMContentLoaded', () => {
    client = new FilelessWebClient();
});`;

        fs.writeFileSync(path.join(this.config.staticPath, 'client.js'), js);
    }

    createDashboardHTML() {
        // Additional dashboard components can be created here
        const dashboardHTML = `<!-- Additional dashboard components -->`;
        fs.writeFileSync(path.join(this.config.staticPath, 'dashboard.html'), dashboardHTML);
    }

    // HTTP server for web interface
    start() {
        const server = http.createServer((req, res) => {
            this.handleRequest(req, res);
        });

        server.listen(this.config.port, () => {
            console.log(`[INFO] Fileless Web Interface running on http://localhost:${this.config.port}`);
            console.log(`[INFO] Viewable interface for fileless agentic model`);
            console.log(`[INFO] Real-time dashboard and interactive operations`);
        });

        return server;
    }

    async handleRequest(req, res) {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const pathname = url.pathname;

        // Serve static files
        if (pathname.startsWith('/static/')) {
            this.serveStaticFile(req, res, pathname);
            return;
        }

        // API endpoints
        if (pathname.startsWith('/api/')) {
            await this.handleAPIRequest(req, res, pathname);
            return;
        }

        // WebSocket upgrade
        if (pathname === '/ws' && req.headers.upgrade === 'websocket') {
            this.handleWebSocketUpgrade(req, res);
            return;
        }

        // Serve main page
        if (pathname === '/' || pathname === '/index.html') {
            this.serveMainPage(req, res);
            return;
        }

        // 404
        res.statusCode = 404;
        res.end('Not found');
    }

    serveStaticFile(req, res, pathname) {
        const filePath = path.join(this.config.staticPath, pathname.replace('/static/', ''));
        
        if (fs.existsSync(filePath)) {
            const ext = path.extname(filePath);
            const contentType = this.getContentType(ext);
            
            res.setHeader('Content-Type', contentType);
            res.end(fs.readFileSync(filePath));
        } else {
            res.statusCode = 404;
            res.end('File not found');
        }
    }

    serveMainPage(req, res) {
        const indexPath = path.join(this.config.staticPath, 'index.html');
        res.setHeader('Content-Type', 'text/html');
        res.end(fs.readFileSync(indexPath));
    }

    async handleAPIRequest(req, res, pathname) {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');

        try {
            const apiPath = pathname.replace('/api', '');
            
            switch (apiPath) {
                case '/status':
                    res.end(JSON.stringify(this.getSystemStatus()));
                    break;
                    
                case '/agents':
                    res.end(JSON.stringify(this.orchestrator.getAgentStats()));
                    break;
                    
                case '/process':
                    if (req.method === 'POST') {
                        const body = await this.parseRequestBody(req);
                        const result = await this.agenticModel.process(body.input, body.context);
                        res.end(JSON.stringify(result));
                    } else {
                        res.statusCode = 405;
                        res.end(JSON.stringify({ error: 'Method not allowed' }));
                    }
                    break;
                    
                case '/orchestrate':
                    if (req.method === 'POST') {
                        const body = await this.parseRequestBody(req);
                        const result = await this.orchestrator.orchestrateTask(body.task, body.context);
                        res.end(JSON.stringify(result));
                    } else {
                        res.statusCode = 405;
                        res.end(JSON.stringify({ error: 'Method not allowed' }));
                    }
                    break;
                    
                case '/knowledge':
                    if (req.method === 'GET') {
                        const query = url.searchParams.get('q');
                        const result = this.orchestrator.knowledgeEngine.query(query || '*');
                        res.end(JSON.stringify(result));
                    } else {
                        res.statusCode = 405;
                        res.end(JSON.stringify({ error: 'Method not allowed' }));
                    }
                    break;
                    
                default:
                    res.statusCode = 404;
                    res.end(JSON.stringify({ error: 'API endpoint not found' }));
            }
        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: error.message }));
        }
    }

    handleWebSocketUpgrade(req, res) {
        // WebSocket implementation would go here
        // For now, just send a 501 Not Implemented
        res.statusCode = 501;
        res.end('WebSocket not implemented yet');
    }

    getSystemStatus() {
        return {
            status: 'healthy',
            uptime: Date.now() - this.realTimeData.metrics.startTime,
            activeSessions: this.sessions.size,
            memory: {
                usage: this.calculateMemoryUsage()
            },
            agenticModel: this.agenticModel.getStatus(),
            orchestrator: this.orchestrator.getStats(),
            metrics: this.realTimeData.metrics
        };
    }

    calculateMemoryUsage() {
        // Rough memory usage calculation
        let usage = 0;
        
        // Sessions
        for (const [id, session] of this.sessions.entries()) {
            usage += JSON.stringify(session).length * 2;
        }
        
        // Knowledge base
        usage += this.orchestrator.knowledgeEngine.concepts.size * 100;
        usage += this.orchestrator.knowledgeEngine.relations.size * 100;
        
        return usage;
    }

    getContentType(ext) {
        const types = {
            '.html': 'text/html',
            '.css': 'text/css',
            '.js': 'application/javascript',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.gif': 'image/gif',
            '.svg': 'image/svg+xml'
        };
        return types[ext] || 'text/plain';
    }

    async parseRequestBody(req) {
        return new Promise((resolve, reject) => {
            let body = '';
            req.on('data', chunk => body += chunk.toString());
            req.on('end', () => {
                try {
                    resolve(JSON.parse(body));
                } catch (error) {
                    reject(error);
                }
            });
        });
    }
}

// Export for use
module.exports = FilelessWebInterface;

// CLI interface
if (require.main === module) {
    const webInterface = new FilelessWebInterface();
    const server = webInterface.start();
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        console.log('\n[INFO] Shutting down fileless web interface...');
        server.close(() => {
            console.log('[INFO] Web interface closed');
            process.exit(0);
        });
    });
}
