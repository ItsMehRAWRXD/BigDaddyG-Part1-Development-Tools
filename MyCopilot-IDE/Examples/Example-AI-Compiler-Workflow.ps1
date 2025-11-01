#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Example workflow: AI + Compiler + Execution
    
.DESCRIPTION
    Demonstrates complete integration of RawrZ-ChatGPT with compiler ecosystem
#>

param(
    [ValidateSet('Python', 'Rust', 'Go', 'JavaScript')]
    [string]$Language = 'Python'
)

$ErrorActionPreference = 'Stop'

Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║     AI-DRIVEN COMPILATION WORKFLOW DEMO                   ║
║  ChatGPT → Generate → Compile → Execute                  ║
╚═══════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

Write-Host "[STEP 1] Generating code with AI..." -ForegroundColor Yellow
Write-Host ""

# Generate code with AI
$prompt = switch ($Language) {
    'Python' { "python" }
    'Rust' { "rust" }
    'Go' { "go" }
    'JavaScript' { "javascript" }
}

$code = .\RawrZ-ChatGPT.ps1 -Prompt $prompt

Write-Host "[AI Response]" -ForegroundColor Cyan
Write-Host $code -ForegroundColor White
Write-Host ""

# Save to file
$extension = switch ($Language) {
    'Python' { '.py' }
    'Rust' { '.rs' }
    'Go' { '.go' }
    'JavaScript' { '.js' }
}

$sourceFile = Join-Path $PSScriptRoot "ai_generated_code$extension"
$code | Set-Content $sourceFile

Write-Host "[STEP 2] Saved code to: $sourceFile" -ForegroundColor Yellow
Write-Host ""

Write-Host "[STEP 3] Compiling with Real-Execution-Engine..." -ForegroundColor Yellow
Write-Host ""

# Check if Real-Execution-Engine exists
if (Test-Path ".\Real-Execution-Engine.ps1") {
    try {
        .\Real-Execution-Engine.ps1 -SourceFile $sourceFile -Language $Language.ToLower()
        Write-Host ""
        Write-Host "[SUCCESS] Compilation and execution complete!" -ForegroundColor Green
    } catch {
        Write-Host "[ERROR] Execution failed: $_" -ForegroundColor Red
    }
} else {
    Write-Host "[WARNING] Real-Execution-Engine.ps1 not found - skipping execution" -ForegroundColor Yellow
    Write-Host "[INFO] Generated code is saved in: $sourceFile" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "[STEP 4] Cleanup" -ForegroundColor Yellow

# Ask before cleanup
Write-Host "Delete generated file? (Y/N): " -NoNewline -ForegroundColor Yellow
$response = Read-Host

if ($response -eq 'Y' -or $response -eq 'y') {
    Remove-Item $sourceFile -Force
    Write-Host "[INFO] Cleaned up generated file" -ForegroundColor Gray
} else {
    Write-Host "[INFO] Keeping file: $sourceFile" -ForegroundColor Gray
}

Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  WORKFLOW COMPLETE                                        ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "What just happened:" -ForegroundColor Yellow
Write-Host "  1. AI generated $Language code" -ForegroundColor White
Write-Host "  2. Code saved to file" -ForegroundColor White
Write-Host "  3. Real-Execution-Engine compiled & ran it" -ForegroundColor White
Write-Host "  4. Cleanup (optional)" -ForegroundColor White
Write-Host ""
Write-Host "This is the power of RawrZ ecosystem:" -ForegroundColor Cyan
Write-Host "  AI + Compilers + Execution = Complete automation" -ForegroundColor White
Write-Host ""

