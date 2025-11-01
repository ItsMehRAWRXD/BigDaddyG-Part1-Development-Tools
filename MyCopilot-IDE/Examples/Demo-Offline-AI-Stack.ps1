#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Demo: Complete Offline AI Stack
.DESCRIPTION
    Demonstrates the 4-tier AI architecture from cloud to offline,
    including the new MAX Downloader for GGUF models.
#>

param(
    [switch]$QuickDemo
)

$ErrorActionPreference = 'Stop'

Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║           COMPLETE OFFLINE AI STACK DEMO                                  ║
║                                                                           ║
║  4-Tier Architecture: Cloud → Local → Offline → Scripted                 ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# ============================================================================
# DEMO 1: Show AI Tier Architecture
# ============================================================================

Write-Host "`n[DEMO 1] AI Tier Architecture" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] Your RawrZ OS has 4 AI tiers:" -ForegroundColor Cyan

Write-Host "`n  [TIER 1] OpenAI API" -ForegroundColor White
Write-Host "    Status: " -NoNewline -ForegroundColor Gray
if ($env:OPENAI_API_KEY) {
    Write-Host "AVAILABLE" -ForegroundColor Green
    Write-Host "    Latency: 200-500ms | Quality: Excellent" -ForegroundColor Gray
} else {
    Write-Host "NOT CONFIGURED" -ForegroundColor Yellow
    Write-Host "    Set `$env:OPENAI_API_KEY to enable" -ForegroundColor Gray
}

Write-Host "`n  [TIER 2] Ollama Local" -ForegroundColor White
Write-Host "    Status: " -NoNewline -ForegroundColor Gray
if (Get-Command ollama -ErrorAction SilentlyContinue) {
    Write-Host "AVAILABLE" -ForegroundColor Green
    Write-Host "    Latency: 100-300ms | Quality: Very Good" -ForegroundColor Gray
} else {
    Write-Host "NOT INSTALLED" -ForegroundColor Yellow
    Write-Host "    Install from https://ollama.com" -ForegroundColor Gray
}

Write-Host "`n  [TIER 3] MAX Downloader (Offline GGUF)" -ForegroundColor White
Write-Host "    Status: " -NoNewline -ForegroundColor Gray
if (Test-Path ".\RawrZ-MAX-Downloader.ps1") {
    Write-Host "AVAILABLE" -ForegroundColor Green
    Write-Host "    Latency: varies | Quality: Good" -ForegroundColor Gray
    Write-Host "    Models: llama3.2, mistral, phi3, codellama" -ForegroundColor Gray
} else {
    Write-Host "NOT FOUND" -ForegroundColor Red
}

Write-Host "`n  [TIER 4] Scripted Brain" -ForegroundColor Magenta
Write-Host "    Status: ALWAYS AVAILABLE" -ForegroundColor Green
Write-Host "    Latency: <5ms | Quality: Basic" -ForegroundColor Gray
Write-Host "    100% Offline | Zero Dependencies" -ForegroundColor Gray

Start-Sleep -Seconds 2

# ============================================================================
# DEMO 2: Scripted Brain (Always Works)
# ============================================================================

Write-Host "`n`n[DEMO 2] Tier 4: Scripted Brain" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] Testing scripted brain (always available)..." -ForegroundColor Cyan

Write-Host "`n[PROMPT] " -NoNewline -ForegroundColor Gray
Write-Host "Write fibonacci in rust" -ForegroundColor White

& .\RawrZ-ChatGPT.ps1 -Prompt "Write fibonacci in rust" -Model "scripted"

Start-Sleep -Seconds 2

Write-Host "`n[PROMPT] " -NoNewline -ForegroundColor Gray
Write-Host "Tell me a joke" -ForegroundColor White

& .\RawrZ-ChatGPT.ps1 -Prompt "Tell me a joke" -Model "scripted"

Start-Sleep -Seconds 2

# ============================================================================
# DEMO 3: MAX Downloader Overview
# ============================================================================

if (-not $QuickDemo) {
    Write-Host "`n`n[DEMO 3] Tier 3: MAX Downloader" -ForegroundColor Yellow
    Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

    Write-Host "`n[INFO] MAX Downloader provides offline GGUF models" -ForegroundColor Cyan

    Write-Host "`n[CATALOG] Available models:" -ForegroundColor Yellow
    Write-Host "  - llama3.2:3b-q4_0   (2.0 GB) - Llama 3.2 3B quantized" -ForegroundColor White
    Write-Host "  - llama3.2:3b-q8_0   (3.8 GB) - Llama 3.2 3B higher quality" -ForegroundColor White
    Write-Host "  - mistral:7b-q4_0    (3.8 GB) - Mistral 7B" -ForegroundColor White
    Write-Host "  - phi3:3.8b-q4_0     (2.2 GB) - Phi-3 Medium" -ForegroundColor White
    Write-Host "  - codellama:7b-q4_0  (3.8 GB) - CodeLlama 7B" -ForegroundColor White

    Write-Host "`n[WORKFLOW] How to use MAX Downloader:" -ForegroundColor Yellow
    Write-Host "  Step 1: Download model (one-time)" -ForegroundColor Cyan
    Write-Host "    .\RawrZ-MAX-Downloader.ps1 -Model llama3.2:3b-q4_0" -ForegroundColor Gray
    Write-Host "    (Downloads ~2GB, resume-aware, shows progress)" -ForegroundColor DarkGray
    
    Write-Host "`n  Step 2: Serve model (offline forever)" -ForegroundColor Cyan
    Write-Host "    .\RawrZ-MAX-Downloader.ps1 -Serve -Model llama3.2:3b-q4_0" -ForegroundColor Gray
    Write-Host "    (Starts Ollama-compatible server on localhost:11434)" -ForegroundColor DarkGray
    
    Write-Host "`n  Step 3: Chat with model" -ForegroundColor Cyan
    Write-Host "    .\RawrZ-ChatGPT.ps1 -Prompt 'your question'" -ForegroundColor Gray
    Write-Host "    (Automatically uses MAX server if Ollama not available)" -ForegroundColor DarkGray

    Start-Sleep -Seconds 2
}

# ============================================================================
# DEMO 4: Fallback Chain in Action
# ============================================================================

Write-Host "`n`n[DEMO 4] Fallback Chain in Action" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] Testing automatic fallback..." -ForegroundColor Cyan

Write-Host "`n[TEST] Asking: 'What is RawrZ OS?'" -ForegroundColor White

& .\RawrZ-ChatGPT.ps1 -Prompt "What is RawrZ OS?"

Write-Host "`n[INFO] Response came from: " -NoNewline -ForegroundColor Gray
if ($env:OPENAI_API_KEY) {
    Write-Host "Tier 1 (OpenAI)" -ForegroundColor Green
} elseif (Get-Command ollama -ErrorAction SilentlyContinue) {
    Write-Host "Tier 2 (Ollama)" -ForegroundColor Yellow
} else {
    Write-Host "Tier 4 (Scripted)" -ForegroundColor Magenta
}

Start-Sleep -Seconds 2

# ============================================================================
# DEMO 5: Integration with Narrator
# ============================================================================

Write-Host "`n`n[DEMO 5] AI-Narrated Build" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] Building a project with AI narration..." -ForegroundColor Cyan

& .\RawrZ-Narrator.ps1 -Event Build -Project "DemoApp" -Language "Rust" -Script {
    Write-Host "[BUILD] Step 1: Analyzing dependencies..." -ForegroundColor Gray
    Start-Sleep -Milliseconds 500
    Write-Host "[BUILD] Step 2: Compiling source files..." -ForegroundColor Gray
    Start-Sleep -Milliseconds 500
    Write-Host "[BUILD] Step 3: Linking binary..." -ForegroundColor Gray
    Start-Sleep -Milliseconds 500
    Write-Host "[SUCCESS] Build completed!" -ForegroundColor Green
}

Write-Host "`n[INFO] Narration provided by: " -NoNewline -ForegroundColor Gray
if ($env:OPENAI_API_KEY) {
    Write-Host "Tier 1 (OpenAI)" -ForegroundColor Green
} elseif (Get-Command ollama -ErrorAction SilentlyContinue) {
    Write-Host "Tier 2 (Ollama)" -ForegroundColor Yellow
} else {
    Write-Host "Tier 4 (Scripted)" -ForegroundColor Magenta
}

# ============================================================================
# DEMO 6: Model Listing API
# ============================================================================

if (-not $QuickDemo) {
    Write-Host "`n`n[DEMO 6] Ollama-Compatible API" -ForegroundColor Yellow
    Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

    Write-Host "`n[INFO] Starting ChatGPT server..." -ForegroundColor Cyan

    $serverJob = Start-Job -ScriptBlock {
        Set-Location $using:PSScriptRoot
        & .\RawrZ-ChatGPT.ps1 -Serve -Port 11438
    }

    Start-Sleep -Seconds 3

    Write-Host "[INFO] Testing model listing endpoint..." -ForegroundColor Cyan

    try {
        $models = Invoke-RestMethod -Uri "http://localhost:11438/api/tags"
        
        Write-Host "`n[MODELS] Available models:" -ForegroundColor Green
        foreach ($model in $models.models) {
            Write-Host "  - $($model.name)" -ForegroundColor White
            Write-Host "    Size: $([math]::Round($model.size / 1KB, 2)) KB" -ForegroundColor Gray
            Write-Host "    Digest: $($model.digest)" -ForegroundColor DarkGray
        }
    }
    catch {
        Write-Warning "Server test failed (may not be an error): $_"
    }
    finally {
        Write-Host "`n[INFO] Stopping server..." -ForegroundColor Gray
        Stop-Job $serverJob
        Remove-Job $serverJob
    }
}

# ============================================================================
# SUMMARY
# ============================================================================

Write-Host "`n`n" -NoNewline
Write-Host "╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "║                        DEMO COMPLETE!                                     ║" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

Write-Host "`n[SUMMARY] 4-Tier AI Architecture:" -ForegroundColor Yellow
Write-Host "  [✓] Tier 1: OpenAI API (cloud, best quality)" -ForegroundColor Green
Write-Host "  [✓] Tier 2: Ollama Local (local, very good)" -ForegroundColor Green
Write-Host "  [✓] Tier 3: MAX Downloader (offline GGUF, good)" -ForegroundColor Green
Write-Host "  [✓] Tier 4: Scripted Brain (always works, basic)" -ForegroundColor Green

Write-Host "`n[BENEFITS] Why This Matters:" -ForegroundColor Yellow
Write-Host "  [✓] 100% uptime (always has a fallback)" -ForegroundColor Green
Write-Host "  [✓] Works offline (tiers 3 & 4)" -ForegroundColor Green
Write-Host "  [✓] Zero lock-in (own your models)" -ForegroundColor Green
Write-Host "  [✓] Automatic fallback (no configuration)" -ForegroundColor Green
Write-Host "  [✓] Cost-effective (use local when possible)" -ForegroundColor Green

Write-Host "`n[NEXT STEPS] Getting Started:" -ForegroundColor Yellow
Write-Host "  1. Chat now:      .\RawrZ-ChatGPT.ps1 -Prompt 'hello'" -ForegroundColor Gray
Write-Host "  2. Download GGUF: .\RawrZ-MAX-Downloader.ps1 -Model llama3.2:3b-q4_0" -ForegroundColor Gray
Write-Host "  3. Serve offline: .\RawrZ-MAX-Downloader.ps1 -Serve -Model llama3.2:3b-q4_0" -ForegroundColor Gray
Write-Host "  4. Narrate build: .\RawrZ-Narrator.ps1 -Event Build -Script { ... }" -ForegroundColor Gray

Write-Host "`n[SUCCESS] Your OS now thinks at 4 levels - from cloud to embedded!" -ForegroundColor Green
Write-Host ""

