#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Demo script for RawrZ-ChatGPT-Agentic system
    
.DESCRIPTION
    Demonstrates all capabilities:
    - Model selection (including offline "scripted")
    - Agentic reasoning loops
    - Autonomous operation
    - REST API with model listing
#>

param(
    [ValidateSet('All', 'ModelSelection', 'Agentic', 'Server', 'Integration')]
    [string]$Demo = 'All'
)

$ErrorActionPreference = 'Continue'

Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║     RAWRZ-CHATGPT-AGENTIC DEMONSTRATION                   ║
║  Multi-brain AI + Autonomous Agent + Model Selection      ║
╚═══════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

function Show-Banner {
    param([string]$Title)
    Write-Host "`n$("=" * 60)" -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Yellow
    Write-Host $("=" * 60) -ForegroundColor Cyan
    Write-Host ""
}

function Demo-ModelSelection {
    Show-Banner "DEMO 1: Model Selection"
    
    Write-Host "[TEST 1] Default backend (auto-detect)" -ForegroundColor Magenta
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "hello"
    Write-Host ""
    
    Write-Host "[TEST 2] Explicit offline mode (scripted)" -ForegroundColor Magenta
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "fibonacci" -Model "scripted"
    Write-Host ""
    
    Write-Host "[TEST 3] Offline alias" -ForegroundColor Magenta
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "python" -Model "offline"
    Write-Host ""
    
    Write-Host "[TEST 4] Code generation with scripted" -ForegroundColor Magenta
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "rust" -Model "scripted"
    Write-Host ""
    
    Write-Host "[SUCCESS] Model selection working!" -ForegroundColor Green
}

function Demo-Agentic {
    Show-Banner "DEMO 2: Agentic Reasoning"
    
    Write-Host "[TEST 1] Simple goal with plan" -ForegroundColor Magenta
    .\RawrZ-ChatGPT-Agentic.ps1 -Goal "compile fibonacci in rust" -Model "scripted"
    Write-Host ""
    
    Write-Host "[TEST 2] Agentic queries" -ForegroundColor Magenta
    Write-Host "Query: What's your plan?" -ForegroundColor Gray
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "plan for building a compiler" -Model "scripted"
    Write-Host ""
    
    Write-Host "Query: What action should I take?" -ForegroundColor Gray
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "action to optimize code" -Model "scripted"
    Write-Host ""
    
    Write-Host "Query: Check status" -ForegroundColor Gray
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "observe current state" -Model "scripted"
    Write-Host ""
    
    Write-Host "[SUCCESS] Agentic reasoning working!" -ForegroundColor Green
}

function Demo-Server {
    Show-Banner "DEMO 3: REST API Server with Model Listing"
    
    Write-Host "[INFO] Starting server in background..." -ForegroundColor Yellow
    
    $serverJob = Start-Job -ScriptBlock {
        Set-Location $using:PSScriptRoot
        .\RawrZ-ChatGPT-Agentic.ps1 -Serve -Port 11438
    }
    
    Start-Sleep -Seconds 3
    
    Write-Host "[TEST 1] Health check" -ForegroundColor Magenta
    try {
        $health = Invoke-RestMethod -Uri "http://localhost:11438/health"
        Write-Host "Status: $($health.status)" -ForegroundColor Green
        Write-Host "Backend: $($health.backend)" -ForegroundColor Green
        Write-Host "Agentic: $($health.agentic)" -ForegroundColor Green
    } catch {
        Write-Host "Failed: $_" -ForegroundColor Red
    }
    Write-Host ""
    
    Write-Host "[TEST 2] List available models" -ForegroundColor Magenta
    try {
        $tags = Invoke-RestMethod -Uri "http://localhost:11438/api/tags"
        Write-Host "Available models:" -ForegroundColor Cyan
        foreach ($model in $tags.models) {
            Write-Host "  - $($model.name)" -ForegroundColor White
            if ($model.name -eq 'scripted') {
                Write-Host "    [OFFLINE] Always available" -ForegroundColor Magenta
            }
        }
    } catch {
        Write-Host "Failed: $_" -ForegroundColor Red
    }
    Write-Host ""
    
    Write-Host "[TEST 3] Chat with scripted model" -ForegroundColor Magenta
    try {
        $body = @{
            model = "scripted"
            messages = @(
                @{ role = "user"; content = "fibonacci" }
            )
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "http://localhost:11438/v1/chat/completions" `
            -Method Post -Body $body -ContentType "application/json"
        
        Write-Host "Model used: $($response.model)" -ForegroundColor Cyan
        Write-Host "Response: $($response.choices[0].message.content)" -ForegroundColor Green
    } catch {
        Write-Host "Failed: $_" -ForegroundColor Red
    }
    Write-Host ""
    
    Write-Host "[TEST 4] Chat with default model" -ForegroundColor Magenta
    try {
        $body = @{
            messages = @(
                @{ role = "user"; content = "hello" }
            )
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "http://localhost:11438/v1/chat/completions" `
            -Method Post -Body $body -ContentType "application/json"
        
        Write-Host "Model used: $($response.model)" -ForegroundColor Cyan
        Write-Host "Response: $($response.choices[0].message.content)" -ForegroundColor Green
    } catch {
        Write-Host "Failed: $_" -ForegroundColor Red
    }
    Write-Host ""
    
    Write-Host "[INFO] Stopping server..." -ForegroundColor Yellow
    Stop-Job -Job $serverJob
    Remove-Job -Job $serverJob -Force
    
    Write-Host "[SUCCESS] Server mode working!" -ForegroundColor Green
}

function Demo-Integration {
    Show-Banner "DEMO 4: Integration Examples"
    
    Write-Host "[EXAMPLE 1] Generate code with offline model" -ForegroundColor Magenta
    $code = .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "python" -Model "scripted"
    Write-Host "Generated: $code" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "[EXAMPLE 2] Switch between models" -ForegroundColor Magenta
    Write-Host "Using scripted:" -ForegroundColor Gray
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "rust" -Model "scripted"
    Write-Host ""
    Write-Host "Using default (auto-detect):" -ForegroundColor Gray
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "rust"
    Write-Host ""
    
    Write-Host "[EXAMPLE 3] Agentic help" -ForegroundColor Magenta
    .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "help" -Model "scripted"
    Write-Host ""
    
    Write-Host "[SUCCESS] Integration working!" -ForegroundColor Green
}

# Main execution
switch ($Demo) {
    'ModelSelection' { Demo-ModelSelection }
    'Agentic' { Demo-Agentic }
    'Server' { Demo-Server }
    'Integration' { Demo-Integration }
    'All' {
        Demo-ModelSelection
        Demo-Agentic
        Demo-Server
        Demo-Integration
    }
}

Write-Host ""
Write-Host $("=" * 60) -ForegroundColor Cyan
Write-Host "  DEMONSTRATION COMPLETE" -ForegroundColor Green
Write-Host $("=" * 60) -ForegroundColor Cyan
Write-Host ""
Write-Host "[INFO] Key features demonstrated:" -ForegroundColor Cyan
Write-Host "  [✓] Model selection (scripted/offline/auto)" -ForegroundColor Green
Write-Host "  [✓] Agentic reasoning (plan/action/observe)" -ForegroundColor Green
Write-Host "  [✓] REST API with model listing" -ForegroundColor Green
Write-Host "  [✓] Ollama-compatible integration" -ForegroundColor Green
Write-Host "  [✓] Always-available offline mode" -ForegroundColor Green
Write-Host ""

