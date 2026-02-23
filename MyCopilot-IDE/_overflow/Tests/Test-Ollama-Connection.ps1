#!/usr/bin/env pwsh
# Test-Ollama-Connection.ps1
# Quick test to verify Ollama is responding correctly

$ErrorActionPreference = 'Continue'

Write-Host "[INFO] Testing Ollama Connection..." -ForegroundColor Cyan
Write-Host ""

# Test 1: Check if Ollama is running
Write-Host "[TEST 1] Checking Ollama process..." -ForegroundColor Yellow
$ollamaProcess = Get-Process -Name ollama -ErrorAction SilentlyContinue
if ($ollamaProcess) {
    Write-Host "[SUCCESS] Ollama is running (PID: $($ollamaProcess.Id))" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Ollama process not found" -ForegroundColor Red
    Write-Host "[ACTION] Run: D:\Start-Ollama-With-CORS.ps1" -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Test 2: Check API connection
Write-Host "[TEST 2] Testing API endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get
    $modelCount = $response.models.Count
    Write-Host "[SUCCESS] API responding - $modelCount models available" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "[INFO] Available coding models:" -ForegroundColor Cyan
    $response.models | Where-Object { $_.name -like "*code*" -or $_.name -like "*llama*" -or $_.name -like "*qwen*" } | 
        Select-Object -First 5 | ForEach-Object {
        $sizeGB = [math]::Round($_.size / 1GB, 1)
        Write-Host "  - $($_.name) ($sizeGB GB)" -ForegroundColor White
    }
} catch {
    Write-Host "[ERROR] Cannot connect to API: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Test 3: Test a simple generation
Write-Host "[TEST 3] Testing code generation..." -ForegroundColor Yellow
$testModel = "qwen2.5-coder:latest"

$body = @{
    model = $testModel
    prompt = "Write a simple hello world in one line of C#"
    stream = $false
    options = @{
        temperature = 0.7
        num_predict = 100
    }
} | ConvertTo-Json

try {
    Write-Host "[INFO] Sending test prompt to $testModel..." -ForegroundColor Cyan
    $genResponse = Invoke-RestMethod -Uri "http://localhost:11434/api/generate" -Method Post -Body $body -ContentType "application/json"
    
    Write-Host "[SUCCESS] Model responded!" -ForegroundColor Green
    Write-Host ""
    Write-Host "[RESPONSE]" -ForegroundColor Cyan
    Write-Host $genResponse.response -ForegroundColor White
    Write-Host ""
    Write-Host "[SUCCESS] All tests passed! IDE should work correctly." -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Generation failed: $_" -ForegroundColor Red
    Write-Host "[INFO] Model might still be loading, try again in a moment" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "  OLLAMA CONNECTION TEST COMPLETE" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""
Write-Host "[NEXT] Open D:\RawrZ-IDE-Glass-Ollama.html in your browser" -ForegroundColor Green

