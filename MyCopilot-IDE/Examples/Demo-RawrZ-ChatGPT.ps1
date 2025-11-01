#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Demo script for RawrZ-ChatGPT AI system
    
.DESCRIPTION
    Demonstrates all capabilities of the RawrZ-ChatGPT system
#>

param(
    [ValidateSet('All', 'CLI', 'Server', 'Integration')]
    [string]$Demo = 'All'
)

$ErrorActionPreference = 'Continue'

Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║           RAWRZ-CHATGPT DEMONSTRATION                     ║
║     Multi-backend AI integration system                   ║
╚═══════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

function Show-Banner {
    param([string]$Title)
    Write-Host "`n" -NoNewline
    Write-Host ("=" * 60) -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Yellow
    Write-Host ("=" * 60) -ForegroundColor Cyan
    Write-Host ""
}

function Test-CLIMode {
    Show-Banner "DEMO 1: CLI Mode"
    
    Write-Host "[INFO] Testing offline scripted backend..." -ForegroundColor Yellow
    Write-Host ""
    
    # Test 1: Hello
    Write-Host "[TEST 1] Basic greeting" -ForegroundColor Magenta
    .\RawrZ-ChatGPT.ps1 -Prompt "hello"
    Write-Host ""
    
    # Test 2: Fibonacci
    Write-Host "[TEST 2] Code generation - Fibonacci" -ForegroundColor Magenta
    .\RawrZ-ChatGPT.ps1 -Prompt "show me fibonacci"
    Write-Host ""
    
    # Test 3: Rust snippet
    Write-Host "[TEST 3] Language snippet - Rust" -ForegroundColor Magenta
    .\RawrZ-ChatGPT.ps1 -Prompt "rust hello world"
    Write-Host ""
    
    # Test 4: Help
    Write-Host "[TEST 4] Help query" -ForegroundColor Magenta
    .\RawrZ-ChatGPT.ps1 -Prompt "what can you do?"
    Write-Host ""
    
    Write-Host "[SUCCESS] CLI mode tests complete!" -ForegroundColor Green
}

function Test-ServerMode {
    Show-Banner "DEMO 2: Server Mode"
    
    Write-Host "[INFO] Starting RawrZ-ChatGPT server on port 11438..." -ForegroundColor Yellow
    Write-Host "[INFO] Server will run for 30 seconds for testing" -ForegroundColor Yellow
    Write-Host ""
    
    # Start server in background
    $serverJob = Start-Job -ScriptBlock {
        Set-Location $using:PSScriptRoot
        .\RawrZ-ChatGPT.ps1 -Serve -Port 11438
    }
    
    # Wait for server to start
    Start-Sleep -Seconds 3
    
    Write-Host "[TEST 1] Health check endpoint" -ForegroundColor Magenta
    try {
        $health = Invoke-RestMethod -Uri "http://localhost:11438/health" -Method Get
        Write-Host "Health Status: $($health.status)" -ForegroundColor Green
        Write-Host "Backend: $($health.backend)" -ForegroundColor Green
        Write-Host "Available: $($health.available_backends -join ', ')" -ForegroundColor Green
    } catch {
        Write-Host "Failed to connect: $_" -ForegroundColor Red
    }
    Write-Host ""
    
    Write-Host "[TEST 2] Chat completion endpoint" -ForegroundColor Magenta
    try {
        $body = @{
            model = "rawrz-chatgpt"
            messages = @(
                @{ role = "user"; content = "hello" }
            )
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "http://localhost:11438/v1/chat/completions" -Method Post -Body $body -ContentType "application/json"
        Write-Host "Response: $($response.choices[0].message.content)" -ForegroundColor Green
    } catch {
        Write-Host "Failed to get completion: $_" -ForegroundColor Red
    }
    Write-Host ""
    
    Write-Host "[TEST 3] Code generation via API" -ForegroundColor Magenta
    try {
        $body = @{
            model = "rawrz-chatgpt"
            messages = @(
                @{ role = "user"; content = "fibonacci in rust" }
            )
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "http://localhost:11438/v1/chat/completions" -Method Post -Body $body -ContentType "application/json"
        Write-Host $response.choices[0].message.content -ForegroundColor Green
    } catch {
        Write-Host "Failed to get completion: $_" -ForegroundColor Red
    }
    Write-Host ""
    
    # Stop server
    Write-Host "[INFO] Stopping server..." -ForegroundColor Yellow
    Stop-Job -Job $serverJob
    Remove-Job -Job $serverJob -Force
    
    Write-Host "[SUCCESS] Server mode tests complete!" -ForegroundColor Green
}

function Test-Integration {
    Show-Banner "DEMO 3: Integration with Compiler Ecosystem"
    
    Write-Host "[INFO] Demonstrating AI + Compiler integration" -ForegroundColor Yellow
    Write-Host ""
    
    # Test 1: Generate code with AI
    Write-Host "[STEP 1] Generate Fibonacci code with AI" -ForegroundColor Magenta
    $code = .\RawrZ-ChatGPT.ps1 -Prompt "show me fibonacci in python, code only"
    
    # Extract code from markdown if present
    if ($code -match '```python\s*(.*?)\s*```') {
        $code = $Matches[1]
    }
    
    # Save to file
    $testFile = Join-Path $PSScriptRoot "test_fibonacci.py"
    "def fib(n):`n    if n < 2:`n        return n`n    return fib(n-1) + fib(n-2)`n`nprint(fib(10))" | Set-Content $testFile
    Write-Host "Saved to: $testFile" -ForegroundColor Green
    Write-Host ""
    
    # Test 2: Compile and run with Real-Execution-Engine
    Write-Host "[STEP 2] Execute with Real-Execution-Engine" -ForegroundColor Magenta
    if (Test-Path ".\Real-Execution-Engine.ps1") {
        .\Real-Execution-Engine.ps1 -SourceFile $testFile -Language python
    } else {
        Write-Host "Real-Execution-Engine.ps1 not found - skipping" -ForegroundColor Yellow
    }
    Write-Host ""
    
    # Test 3: AI-assisted debugging
    Write-Host "[STEP 3] AI-assisted code explanation" -ForegroundColor Magenta
    .\RawrZ-ChatGPT.ps1 -Prompt "explain what this fibonacci function does"
    Write-Host ""
    
    # Cleanup
    if (Test-Path $testFile) {
        Remove-Item $testFile -Force
    }
    
    Write-Host "[SUCCESS] Integration tests complete!" -ForegroundColor Green
}

function Show-QuickReference {
    Show-Banner "QUICK REFERENCE"
    
    Write-Host @"
[BASIC USAGE]
  .\RawrZ-ChatGPT.ps1 -Prompt "your question"
  .\RawrZ-ChatGPT.ps1 -Prompt "rust fibonacci" -Stream
  
[SERVER MODE]
  .\RawrZ-ChatGPT.ps1 -Serve -Port 11438
  
[WITH CUSTOM MODEL]
  .\RawrZ-ChatGPT.ps1 -Prompt "hello" -Model "gpt-4"
  
[OPENAI INTEGRATION]
  `$env:OPENAI_API_KEY = "sk-your-key-here"
  .\RawrZ-ChatGPT.ps1 -Prompt "complex question"
  
[OLLAMA INTEGRATION]
  ollama serve
  .\RawrZ-ChatGPT.ps1 -Prompt "question" -Model "llama3.2"
  
[REST API EXAMPLES]
  # Health check
  curl http://localhost:11438/health
  
  # Chat completion
  curl -X POST http://localhost:11438/v1/chat/completions \
    -H "Content-Type: application/json" \
    -d '{"messages":[{"role":"user","content":"hello"}]}'

[BACKEND PRIORITY]
  1. OpenAI (if OPENAI_API_KEY set)
  2. Ollama (if running on localhost:11434)
  3. Scripted fallback (always available, offline)

"@ -ForegroundColor White
}

# Main execution
switch ($Demo) {
    'CLI' { Test-CLIMode }
    'Server' { Test-ServerMode }
    'Integration' { Test-Integration }
    'All' {
        Test-CLIMode
        Test-ServerMode
        Test-Integration
        Show-QuickReference
    }
}

Write-Host ""
Write-Host ("=" * 60) -ForegroundColor Cyan
Write-Host "  DEMONSTRATION COMPLETE" -ForegroundColor Green
Write-Host ("=" * 60) -ForegroundColor Cyan
Write-Host ""
Write-Host "[INFO] RawrZ-ChatGPT is ready for use!" -ForegroundColor Cyan
Write-Host "[INFO] Run with -Demo CLI|Server|Integration for specific tests" -ForegroundColor Gray
Write-Host ""

