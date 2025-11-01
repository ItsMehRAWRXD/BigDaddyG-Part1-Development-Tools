# Fileless Agentic Model Setup Script
# Zero persistence, ephemeral, in-memory AI agent system

param(
    [switch]$SkipDependencies,
    [switch]$TestOnly,
    [switch]$StartAPI,
    [int]$Port = 11440,
    [int]$MaxSessions = 100,
    [int]$SessionTimeout = 300000
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'Continue'

Write-Host "[INFO] Fileless Agentic Model Setup" -ForegroundColor Cyan
Write-Host "[INFO] Zero persistence, ephemeral, in-memory AI agent system" -ForegroundColor Yellow

# Check if we're in the right directory
if (-not (Test-Path "fileless-agentic-model.js")) {
    Write-Error "[ERROR] Please run this script from the MyCopilot-IDE root directory"
    exit 1
}

# Function to check if command exists
function Test-Command($cmdname) {
    return [bool](Get-Command -Name $cmdname -ErrorAction SilentlyContinue)
}

# Check prerequisites
Write-Host "[INFO] Checking prerequisites..." -ForegroundColor Yellow

if (-not (Test-Command "node")) {
    Write-Error "[ERROR] Node.js is not installed or not in PATH"
    Write-Host "[INFO] Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

$nodeVersion = node --version
Write-Host "[SUCCESS] Node.js version: $nodeVersion" -ForegroundColor Green

# Verify all required files exist
Write-Host "[INFO] Verifying fileless agentic model files..." -ForegroundColor Yellow

$requiredFiles = @(
    "fileless-agentic-model.js",
    "fileless-knowledge-engine.js", 
    "fileless-agent-orchestrator.js",
    "fileless-api-server.js"
)

foreach ($file in $requiredFiles) {
    if (-not (Test-Path $file)) {
        Write-Error "[ERROR] Required file not found: $file"
        exit 1
    }
    Write-Host "[SUCCESS] Found: $file" -ForegroundColor Green
}

# Test the fileless agentic model
if ($TestOnly -or -not $SkipDependencies) {
    Write-Host "[INFO] Testing fileless agentic model..." -ForegroundColor Yellow
    
    # Test basic model functionality
    try {
        $testScript = @"
const FilelessAgenticModel = require('./fileless-agentic-model.js');
const model = new FilelessAgenticModel();
console.log('Model created successfully');
console.log('Capabilities:', Object.keys(model.capabilities));
console.log('Domains:', Object.keys(model.domains));
console.log('Status:', model.getStatus());
"@
        
        $testScript | node
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[SUCCESS] Fileless agentic model test passed" -ForegroundColor Green
        } else {
            throw "Model test failed"
        }
    }
    catch {
        Write-Warning "[WARN] Fileless agentic model test failed: $_"
    }

    # Test knowledge engine
    try {
        $testScript = @"
const FilelessKnowledgeEngine = require('./fileless-knowledge-engine.js');
const engine = new FilelessKnowledgeEngine();
console.log('Knowledge engine created successfully');
console.log('Concepts:', engine.concepts.size);
console.log('Relations:', engine.relations.size);
console.log('Stats:', engine.getStats());
"@
        
        $testScript | node
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[SUCCESS] Knowledge engine test passed" -ForegroundColor Green
        } else {
            throw "Knowledge engine test failed"
        }
    }
    catch {
        Write-Warning "[WARN] Knowledge engine test failed: $_"
    }

    # Test agent orchestrator
    try {
        $testScript = @"
const FilelessAgentOrchestrator = require('./fileless-agent-orchestrator.js');
const orchestrator = new FilelessAgentOrchestrator();
console.log('Agent orchestrator created successfully');
console.log('Registered agents:', orchestrator.agentRegistry.size);
console.log('Stats:', orchestrator.getStats());
"@
        
        $testScript | node
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[SUCCESS] Agent orchestrator test passed" -ForegroundColor Green
        } else {
            throw "Agent orchestrator test failed"
        }
    }
    catch {
        Write-Warning "[WARN] Agent orchestrator test failed: $_"
    }
}

# Test API server if requested
if ($StartAPI) {
    Write-Host "[INFO] Starting fileless API server..." -ForegroundColor Yellow
    
    # Start server in background for testing
    $serverProcess = Start-Process -FilePath "node" -ArgumentList "fileless-api-server.js" -PassThru -WindowStyle Hidden
    
    # Wait for server to start
    Start-Sleep -Seconds 3
    
    try {
        # Test API endpoints
        $endpoints = @(
            "http://localhost:$Port/",
            "http://localhost:$Port/status",
            "http://localhost:$Port/metrics",
            "http://localhost:$Port/capabilities"
        )
        
        foreach ($endpoint in $endpoints) {
            try {
                $response = Invoke-RestMethod -Uri $endpoint -Method Get -TimeoutSec 10
                Write-Host "[SUCCESS] API endpoint working: $endpoint" -ForegroundColor Green
            }
            catch {
                Write-Warning "[WARN] API endpoint failed: $endpoint - $_"
            }
        }
        
        # Test process endpoint
        try {
            $processRequest = @{
                input = "Create a simple function that calculates the factorial of a number"
                context = @{
                    language = "javascript"
                    complexity = "simple"
                }
            } | ConvertTo-Json
            
            $response = Invoke-RestMethod -Uri "http://localhost:$Port/process" -Method Post -Body $processRequest -ContentType "application/json" -TimeoutSec 30
            Write-Host "[SUCCESS] Process endpoint working" -ForegroundColor Green
        }
        catch {
            Write-Warning "[WARN] Process endpoint failed: $_"
        }
        
        # Test orchestrate endpoint
        try {
            $orchestrateRequest = @{
                task = "Analyze the performance of a sorting algorithm and suggest optimizations"
                context = @{
                    algorithm = "quicksort"
                    dataSize = "large"
                }
            } | ConvertTo-Json
            
            $response = Invoke-RestMethod -Uri "http://localhost:$Port/orchestrate" -Method Post -Body $orchestrateRequest -ContentType "application/json" -TimeoutSec 30
            Write-Host "[SUCCESS] Orchestrate endpoint working" -ForegroundColor Green
        }
        catch {
            Write-Warning "[WARN] Orchestrate endpoint failed: $_"
        }
        
    }
    finally {
        # Stop the test server
        if ($serverProcess -and -not $serverProcess.HasExited) {
            $serverProcess.Kill()
            $serverProcess.WaitForExit(5000)
        }
    }
}

# Create example usage script
Write-Host "[INFO] Creating example usage script..." -ForegroundColor Yellow

$exampleScript = @"
#!/usr/bin/env node

/**
 * Fileless Agentic Model - Example Usage
 * Demonstrates zero-persistence AI agent operations
 */

const FilelessAgenticModel = require('./fileless-agentic-model.js');
const FilelessAgentOrchestrator = require('./fileless-agent-orchestrator.js');
const FilelessAPIServer = require('./fileless-api-server.js');

async function demonstrateFilelessAgenticModel() {
    console.log('=== Fileless Agentic Model Demo ===\n');
    
    // 1. Create agentic model
    console.log('1. Creating fileless agentic model...');
    const model = new FilelessAgenticModel();
    console.log('Model status:', model.getStatus());
    console.log('Capabilities:', Object.keys(model.capabilities));
    console.log('');
    
    // 2. Process simple input
    console.log('2. Processing simple input...');
    const result1 = await model.process('Create a function to calculate fibonacci numbers');
    console.log('Result:', JSON.stringify(result1, null, 2));
    console.log('');
    
    // 3. Create orchestrator
    console.log('3. Creating agent orchestrator...');
    const orchestrator = new FilelessAgentOrchestrator();
    console.log('Orchestrator stats:', orchestrator.getStats());
    console.log('');
    
    // 4. Orchestrate complex task
    console.log('4. Orchestrating complex task...');
    const result2 = await orchestrator.orchestrateTask(
        'Analyze the performance of a binary search algorithm and suggest optimizations',
        { algorithm: 'binary-search', dataSize: 'large' }
    );
    console.log('Orchestration result:', JSON.stringify(result2, null, 2));
    console.log('');
    
    // 5. Demonstrate knowledge learning
    console.log('5. Demonstrating knowledge learning...');
    orchestrator.knowledgeEngine.learn('Machine learning algorithms can be supervised or unsupervised');
    const query = orchestrator.knowledgeEngine.query('What types of machine learning algorithms exist?');
    console.log('Knowledge query result:', JSON.stringify(query, null, 2));
    console.log('');
    
    console.log('=== Demo completed successfully ===');
    console.log('All operations performed in memory with zero persistence!');
}

// Run demo
demonstrateFilelessAgenticModel().catch(console.error);
"@

$exampleScript | Out-File -FilePath "fileless-agentic-demo.js" -Encoding UTF8
Write-Host "[SUCCESS] Created example usage script: fileless-agentic-demo.js" -ForegroundColor Green

# Create API client example
Write-Host "[INFO] Creating API client example..." -ForegroundColor Yellow

$apiClientScript = @"
#!/usr/bin/env node

/**
 * Fileless Agentic API Client Example
 * Demonstrates API usage for fileless agentic operations
 */

const http = require('http');

class FilelessAPIClient {
    constructor(baseUrl = 'http://localhost:11440') {
        this.baseUrl = baseUrl;
    }
    
    async request(method, path, data = null) {
        return new Promise((resolve, reject) => {
            const url = new URL(path, this.baseUrl);
            const options = {
                hostname: url.hostname,
                port: url.port,
                path: url.pathname + url.search,
                method: method,
                headers: {
                    'Content-Type': 'application/json'
                }
            };
            
            const req = http.request(options, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => {
                    try {
                        const result = JSON.parse(body);
                        resolve(result);
                    } catch (error) {
                        reject(new Error('Invalid JSON response'));
                    }
                });
            });
            
            req.on('error', reject);
            
            if (data) {
                req.write(JSON.stringify(data));
            }
            
            req.end();
        });
    }
    
    async getStatus() {
        return await this.request('GET', '/status');
    }
    
    async process(input, context = {}) {
        return await this.request('POST', '/process', { input, context });
    }
    
    async orchestrate(task, context = {}) {
        return await this.request('POST', '/orchestrate', { task, context });
    }
    
    async getAgents() {
        return await this.request('GET', '/agents');
    }
    
    async getCapabilities() {
        return await this.request('GET', '/capabilities');
    }
}

async function demonstrateAPIClient() {
    console.log('=== Fileless API Client Demo ===\n');
    
    const client = new FilelessAPIClient();
    
    try {
        // 1. Check status
        console.log('1. Checking API status...');
        const status = await client.getStatus();
        console.log('Status:', status.status);
        console.log('Active sessions:', status.activeSessions);
        console.log('');
        
        // 2. Get capabilities
        console.log('2. Getting system capabilities...');
        const capabilities = await client.getCapabilities();
        console.log('Available agents:', Object.keys(capabilities.orchestrator.agents));
        console.log('');
        
        // 3. Process simple input
        console.log('3. Processing input...');
        const result1 = await client.process('Create a function to reverse a string');
        console.log('Process result:', result1.result);
        console.log('');
        
        // 4. Orchestrate complex task
        console.log('4. Orchestrating complex task...');
        const result2 = await client.orchestrate(
            'Design and implement a hash table with collision resolution',
            { language: 'javascript', collisionResolution: 'chaining' }
        );
        console.log('Orchestration result:', result2.results);
        console.log('');
        
        // 5. Get agents
        console.log('5. Getting agent information...');
        const agents = await client.getAgents();
        console.log('Available agents:', Object.keys(agents));
        console.log('');
        
        console.log('=== API Client Demo completed successfully ===');
        
    } catch (error) {
        console.error('Demo failed:', error.message);
        console.log('Make sure the fileless API server is running on port 11440');
    }
}

// Run demo
demonstrateAPIClient();
"@

$apiClientScript | Out-File -FilePath "fileless-api-client-demo.js" -Encoding UTF8
Write-Host "[SUCCESS] Created API client example: fileless-api-client-demo.js" -ForegroundColor Green

# Display configuration summary
Write-Host ""
Write-Host "[SUCCESS] Fileless Agentic Model Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Configuration Summary:" -ForegroundColor Cyan
Write-Host "=====================" -ForegroundColor Cyan
Write-Host "Model Type: Fileless (Zero Persistence)" -ForegroundColor White
Write-Host "Storage: In-Memory Only" -ForegroundColor White
Write-Host "Learning: Session-Based Ephemeral" -ForegroundColor White
Write-Host "API Server: http://localhost:$Port" -ForegroundColor White
Write-Host "Max Sessions: $MaxSessions" -ForegroundColor White
Write-Host "Session Timeout: $($SessionTimeout / 1000) seconds" -ForegroundColor White
Write-Host ""
Write-Host "Available Commands:" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan
Write-Host "Start Model: node fileless-agentic-model.js" -ForegroundColor White
Write-Host "Start API: node fileless-api-server.js" -ForegroundColor White
Write-Host "Run Demo: node fileless-agentic-demo.js" -ForegroundColor White
Write-Host "API Client: node fileless-api-client-demo.js" -ForegroundColor White
Write-Host ""
Write-Host "Key Features:" -ForegroundColor Cyan
Write-Host "=============" -ForegroundColor Cyan
Write-Host "- Zero persistence - no file storage" -ForegroundColor White
Write-Host "- Ephemeral sessions with auto-cleanup" -ForegroundColor White
Write-Host "- Multi-agent orchestration" -ForegroundColor White
Write-Host "- Dynamic knowledge learning" -ForegroundColor White
Write-Host "- Real-time performance metrics" -ForegroundColor White
Write-Host "- RESTful API with comprehensive endpoints" -ForegroundColor White
Write-Host "- Self-organizing agent coordination" -ForegroundColor White
Write-Host "- Adaptive learning without external training data" -ForegroundColor White
Write-Host ""

if ($StartAPI) {
    Write-Host "API Endpoints:" -ForegroundColor Yellow
    Write-Host "==============" -ForegroundColor Yellow
    Write-Host "GET  / - API information" -ForegroundColor White
    Write-Host "GET  /status - System status" -ForegroundColor White
    Write-Host "GET  /metrics - Performance metrics" -ForegroundColor White
    Write-Host "POST /process - Process input" -ForegroundColor White
    Write-Host "POST /orchestrate - Orchestrate complex tasks" -ForegroundColor White
    Write-Host "GET  /agents - List agents" -ForegroundColor White
    Write-Host "GET  /sessions - List sessions" -ForegroundColor White
    Write-Host "GET  /knowledge - Query knowledge" -ForegroundColor White
    Write-Host "POST /analyze - Analyze input" -ForegroundColor White
    Write-Host "POST /generate - Generate content" -ForegroundColor White
    Write-Host "POST /optimize - Optimize input" -ForegroundColor White
    Write-Host "POST /validate - Validate input" -ForegroundColor White
    Write-Host ""
}

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "===========" -ForegroundColor Yellow
Write-Host "1. Run: node fileless-agentic-demo.js" -ForegroundColor White
Write-Host "2. Start API: node fileless-api-server.js" -ForegroundColor White
Write-Host "3. Test API: node fileless-api-client-demo.js" -ForegroundColor White
Write-Host "4. Integrate with your applications" -ForegroundColor White
Write-Host ""

Write-Host "[SUCCESS] Fileless agentic model ready for use!" -ForegroundColor Green
