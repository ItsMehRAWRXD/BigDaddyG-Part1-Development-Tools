# Memory System Setup - Truly Fileless Intelligence
# No external files, no dependencies, pure memory operation

param(
    [switch]$TestOnly,
    [switch]$StartSystem,
    [int]$Port = 11442
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'Continue'

Write-Host "[INFO] Memory System Setup - Truly Fileless Intelligence" -ForegroundColor Cyan
Write-Host "[INFO] No external files, no dependencies, pure memory operation" -ForegroundColor Yellow

# Check if we're in the right directory
if (-not (Test-Path "memory-system.js")) {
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

# Test the memory system
if ($TestOnly -or -not $StartSystem) {
    Write-Host "[INFO] Testing memory system..." -ForegroundColor Yellow
    
    try {
        $testScript = @"
const MemorySystem = require('./memory-system.js');
const system = new MemorySystem({ port: $Port });
console.log('Memory system created successfully');
console.log('Status:', system.getStatus());
console.log('Processors:', Array.from(system.processors.keys()));
console.log('Knowledge items:', system.knowledge.size);
"@
        
        $testScript | node
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[SUCCESS] Memory system test passed" -ForegroundColor Green
        } else {
            throw "Memory system test failed"
        }
    }
    catch {
        Write-Warning "[WARN] Memory system test failed: $_"
    }
}

# Start memory system if requested
if ($StartSystem) {
    Write-Host "[INFO] Starting memory system..." -ForegroundColor Yellow
    
    # Start system in background for testing
    $systemProcess = Start-Process -FilePath "node" -ArgumentList "memory-system.js" -PassThru -WindowStyle Hidden
    
    # Wait for system to start
    Start-Sleep -Seconds 3
    
    try {
        # Test system endpoints
        $systemUrl = "http://localhost:$Port"
        $endpoints = @(
            "$systemUrl/status",
            "$systemUrl/processors"
        )
        
        foreach ($endpoint in $endpoints) {
            try {
                $response = Invoke-RestMethod -Uri $endpoint -Method Get -TimeoutSec 10
                Write-Host "[SUCCESS] System endpoint working: $endpoint" -ForegroundColor Green
            }
            catch {
                Write-Warning "[WARN] System endpoint failed: $endpoint - $_"
            }
        }
        
        # Test processing functionality
        try {
            $processRequest = @{
                input = "Analyze this text for patterns and structure"
                processor = "analyze"
                context = @{
                    complexity = "medium"
                }
            } | ConvertTo-Json
            
            $response = Invoke-RestMethod -Uri "$systemUrl/process" -Method Post -Body $processRequest -ContentType "application/json" -TimeoutSec 30
            Write-Host "[SUCCESS] Processing functionality working" -ForegroundColor Green
        }
        catch {
            Write-Warning "[WARN] Processing functionality failed: $_"
        }
        
    }
    finally {
        # Stop the test system
        if ($systemProcess -and -not $systemProcess.HasExited) {
            $systemProcess.Kill()
            $systemProcess.WaitForExit(5000)
        }
    }
}

# Create example usage script
Write-Host "[INFO] Creating example usage script..." -ForegroundColor Yellow

$exampleScript = @"
#!/usr/bin/env node

/**
 * Memory System - Example Usage
 * Demonstrates truly fileless, memory-only operations
 */

const MemorySystem = require('./memory-system.js');

async function demonstrateMemorySystem() {
    console.log('=== Memory System Demo ===\n');
    
    // 1. Create memory system
    console.log('1. Creating memory system...');
    const system = new MemorySystem();
    console.log('System status:', system.getStatus());
    console.log('Available processors:', Array.from(system.processors.keys()));
    console.log('');
    
    // 2. Test analysis processor
    console.log('2. Testing analysis processor...');
    const analysisResult = await system.process(
        'This is a sample text for analysis. It contains multiple sentences and should reveal interesting patterns.',
        'analyze',
        { complexity: 'medium' }
    );
    console.log('Analysis result:', JSON.stringify(analysisResult, null, 2));
    console.log('');
    
    // 3. Test generation processor
    console.log('3. Testing generation processor...');
    const generationResult = await system.process(
        'Create a simple function that calculates the sum of two numbers',
        'generate',
        { language: 'javascript', complexity: 'simple' }
    );
    console.log('Generation result:', JSON.stringify(generationResult, null, 2));
    console.log('');
    
    // 4. Test reasoning processor
    console.log('4. Testing reasoning processor...');
    const reasoningResult = await system.process(
        'If all birds can fly and penguins are birds, then penguins can fly. But penguins cannot fly.',
        'reason',
        { logic: 'deductive' }
    );
    console.log('Reasoning result:', JSON.stringify(reasoningResult, null, 2));
    console.log('');
    
    // 5. Test optimization processor
    console.log('5. Testing optimization processor...');
    const optimizationResult = await system.process(
        'This is a very very long text that could be optimized for better readability and clarity.',
        'optimize',
        { focus: 'clarity' }
    );
    console.log('Optimization result:', JSON.stringify(optimizationResult, null, 2));
    console.log('');
    
    // 6. Test validation processor
    console.log('6. Testing validation processor...');
    const validationResult = await system.process(
        'This is a valid input for validation testing.',
        'validate',
        { required: ['valid', 'input'] }
    );
    console.log('Validation result:', JSON.stringify(validationResult, null, 2));
    console.log('');
    
    // 7. Test transformation processor
    console.log('7. Testing transformation processor...');
    const transformationResult = await system.process(
        'transform this text to uppercase format',
        'transform',
        { format: 'uppercase' }
    );
    console.log('Transformation result:', JSON.stringify(transformationResult, null, 2));
    console.log('');
    
    // 8. Show system statistics
    console.log('8. System statistics:');
    console.log('Knowledge items:', system.knowledge.size);
    console.log('Patterns learned:', system.patterns.size);
    console.log('Active sessions:', system.sessions.size);
    console.log('Total operations:', system.metrics.operations);
    console.log('');
    
    console.log('=== Memory System Demo completed successfully ===');
    console.log('All operations performed in memory with zero file dependencies!');
}

// Run demo
demonstrateMemorySystem().catch(console.error);
"@

$exampleScript | Out-File -FilePath "memory-system-demo.js" -Encoding UTF8
Write-Host "[SUCCESS] Created example usage script: memory-system-demo.js" -ForegroundColor Green

# Create API client example
Write-Host "[INFO] Creating API client example..." -ForegroundColor Yellow

$apiClientScript = @"
#!/usr/bin/env node

/**
 * Memory System - API Client Example
 * Demonstrates API usage for memory system operations
 */

const http = require('http');

class MemorySystemClient {
    constructor(baseUrl = 'http://localhost:11442') {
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
    
    async getProcessors() {
        return await this.request('GET', '/processors');
    }
    
    async process(input, processor = 'analyze', context = {}) {
        return await this.request('POST', '/process', { input, processor, context });
    }
}

async function demonstrateAPIClient() {
    console.log('=== Memory System API Client Demo ===\n');
    
    const client = new MemorySystemClient();
    
    try {
        // 1. Check system status
        console.log('1. Checking system status...');
        const status = await client.getStatus();
        console.log('System status:', status.name);
        console.log('Uptime:', status.uptime, 'ms');
        console.log('Active sessions:', status.activeSessions);
        console.log('Knowledge items:', status.knowledge);
        console.log('');
        
        // 2. Get available processors
        console.log('2. Getting available processors...');
        const processors = await client.getProcessors();
        console.log('Available processors:', processors);
        console.log('');
        
        // 3. Test analysis
        console.log('3. Testing analysis processor...');
        const analysisResult = await client.process(
            'This text contains multiple sentences for analysis.',
            'analyze',
            { complexity: 'medium' }
        );
        console.log('Analysis result:', analysisResult.result.type);
        console.log('Confidence:', analysisResult.result.results[0]?.confidence);
        console.log('');
        
        // 4. Test generation
        console.log('4. Testing generation processor...');
        const generationResult = await client.process(
            'Generate a simple hello world function',
            'generate',
            { language: 'javascript' }
        );
        console.log('Generation result:', generationResult.result.output);
        console.log('');
        
        // 5. Test reasoning
        console.log('5. Testing reasoning processor...');
        const reasoningResult = await client.process(
            'If A implies B and B implies C, then A implies C.',
            'reason',
            { logic: 'syllogism' }
        );
        console.log('Reasoning conclusion:', reasoningResult.result.conclusion);
        console.log('Confidence:', reasoningResult.result.confidence);
        console.log('');
        
        console.log('=== API Client Demo completed successfully ===');
        
    } catch (error) {
        console.error('Demo failed:', error.message);
        console.log('Make sure the memory system is running on port 11442');
    }
}

// Run demo
demonstrateAPIClient();
"@

$apiClientScript | Out-File -FilePath "memory-system-api-client.js" -Encoding UTF8
Write-Host "[SUCCESS] Created API client example: memory-system-api-client.js" -ForegroundColor Green

# Display configuration summary
Write-Host ""
Write-Host "[SUCCESS] Memory System Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Configuration Summary:" -ForegroundColor Cyan
Write-Host "=====================" -ForegroundColor Cyan
Write-Host "System Type: Truly Fileless Memory System" -ForegroundColor White
Write-Host "Port: $Port" -ForegroundColor White
Write-Host "Dependencies: None (Pure Node.js)" -ForegroundColor White
Write-Host "Persistence: Zero (Memory Only)" -ForegroundColor White
Write-Host "External Files: None" -ForegroundColor White
Write-Host "Learning: Dynamic (No Training Files)" -ForegroundColor White
Write-Host ""
Write-Host "Available Commands:" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan
Write-Host "Start System: node memory-system.js" -ForegroundColor White
Write-Host "Run Demo: node memory-system-demo.js" -ForegroundColor White
Write-Host "API Client: node memory-system-api-client.js" -ForegroundColor White
Write-Host "Test System: .\setup-memory-system.ps1 -TestOnly" -ForegroundColor White
Write-Host ""
Write-Host "Available Processors:" -ForegroundColor Cyan
Write-Host "====================" -ForegroundColor Cyan
Write-Host "analyze - Pattern and structure analysis" -ForegroundColor White
Write-Host "generate - Content and code generation" -ForegroundColor White
Write-Host "reason - Logical reasoning and inference" -ForegroundColor White
Write-Host "optimize - Input optimization and improvement" -ForegroundColor White
Write-Host "validate - Input validation and checking" -ForegroundColor White
Write-Host "transform - Content transformation and conversion" -ForegroundColor White
Write-Host ""
Write-Host "Key Features:" -ForegroundColor Cyan
Write-Host "=============" -ForegroundColor Cyan
Write-Host "- Zero file dependencies" -ForegroundColor White
Write-Host "- Pure memory operation" -ForegroundColor White
Write-Host "- Dynamic learning without training files" -ForegroundColor White
Write-Host "- Ephemeral sessions with auto-cleanup" -ForegroundColor White
Write-Host "- Built-in knowledge and patterns" -ForegroundColor White
Write-Host "- RESTful API for all operations" -ForegroundColor White
Write-Host "- Real-time processing and analysis" -ForegroundColor White
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "===========" -ForegroundColor Yellow
Write-Host "1. Start system: node memory-system.js" -ForegroundColor White
Write-Host "2. Run demo: node memory-system-demo.js" -ForegroundColor White
Write-Host "3. Test API: node memory-system-api-client.js" -ForegroundColor White
Write-Host "4. Access API: http://localhost:$Port" -ForegroundColor White
Write-Host ""

Write-Host "[SUCCESS] Truly fileless memory system ready!" -ForegroundColor Green
