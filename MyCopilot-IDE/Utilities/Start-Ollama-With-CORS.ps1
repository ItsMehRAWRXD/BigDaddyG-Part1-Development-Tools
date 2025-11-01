#!/usr/bin/env pwsh
# Start-Ollama-With-CORS.ps1
# Starts Ollama with CORS enabled for browser-based IDEs

$ErrorActionPreference = 'Stop'

Write-Host "[INFO] Starting Ollama with CORS enabled..." -ForegroundColor Cyan
Write-Host "[INFO] This allows browser-based IDEs to connect to Ollama" -ForegroundColor Cyan
Write-Host ""

# Check if Ollama is installed
try {
    $ollamaPath = Get-Command ollama -ErrorAction Stop
    Write-Host "[SUCCESS] Ollama found at: $($ollamaPath.Source)" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Ollama not found!" -ForegroundColor Red
    Write-Host "[INFO] Download from: https://ollama.ai" -ForegroundColor Yellow
    exit 1
}

# Kill any existing Ollama processes
Write-Host "[INFO] Stopping any existing Ollama processes..." -ForegroundColor Cyan
Get-Process -Name ollama -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

# Set CORS environment variable
Write-Host "[INFO] Setting OLLAMA_ORIGINS to allow all origins (*)" -ForegroundColor Cyan
$env:OLLAMA_ORIGINS = "*"

# Check for installed models
Write-Host "[INFO] Checking for installed models..." -ForegroundColor Cyan
try {
    $models = ollama list 2>&1
    Write-Host $models -ForegroundColor White
} catch {
    Write-Host "[WARNING] Could not list models yet" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "  OLLAMA SERVER WITH CORS ENABLED" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""
Write-Host "[INFO] Server will be available at: http://localhost:11434" -ForegroundColor Green
Write-Host "[INFO] CORS Origins: * (all)" -ForegroundColor Green
Write-Host ""
Write-Host "[INFO] To install models, open a new terminal and run:" -ForegroundColor Yellow
Write-Host "  ollama pull codellama" -ForegroundColor White
Write-Host "  ollama pull qwen2.5-coder" -ForegroundColor White
Write-Host "  ollama pull deepseek-coder" -ForegroundColor White
Write-Host ""
Write-Host "[INFO] Press Ctrl+C to stop the server" -ForegroundColor Cyan
Write-Host ""
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""

# Start Ollama server
Write-Host "[STARTING] Ollama server..." -ForegroundColor Green
ollama serve

