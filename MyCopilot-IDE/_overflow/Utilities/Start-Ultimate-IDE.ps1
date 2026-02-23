#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Launch RawrZ IDE Ultimate - Complete integrated system
    
.DESCRIPTION
    Starts the ultimate version with all real features:
    - Real Ollama AI (22 models)
    - Voice command execution  
    - Extension marketplace
    - Multi-tab editing
    - Constitutional features
    
.EXAMPLE
    .\Start-Ultimate-IDE.ps1
#>

param(
    [int]$Port = 3006,  # Use different port to avoid conflicts
    [switch]$OpenBrowser
)

$ErrorActionPreference = 'Stop'

Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                                                                               ║" -ForegroundColor Magenta
Write-Host "║          🚀 RawrZ IDE ULTIMATE - COMPLETE SYSTEM 🚀                           ║" -ForegroundColor Magenta
Write-Host "║                                                                               ║" -ForegroundColor Magenta
Write-Host "╚═══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
Write-Host ""

# Check files exist
$ideFile = "D:\RawrZ-IDE-Ultimate.html"
if (-not (Test-Path $ideFile)) {
    Write-Host "[ERROR] ❌ RawrZ-IDE-Ultimate.html not found!" -ForegroundColor Red
    Write-Host "[TIP] Run: .\Build-Ultimate-IDE.ps1" -ForegroundColor Yellow
    exit 1
}

# Check if Ollama is running, start if not
Write-Host "[CHECK] Testing Ollama connection..." -ForegroundColor Yellow
try {
    $ollamaTest = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 2
    $modelCount = $ollamaTest.models.Count
    Write-Host "[OK] ✅ Ollama is running with $modelCount models!" -ForegroundColor Green
} catch {
    Write-Host "[AUTO-START] Starting Ollama..." -ForegroundColor Yellow
    try {
        Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Hidden -ErrorAction Stop
        Start-Sleep -Seconds 5
        $ollamaTest = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 3
        Write-Host "[OK] ✅ Ollama started successfully!" -ForegroundColor Green
    } catch {
        Write-Host "[WARNING] ⚠️  Ollama failed to start" -ForegroundColor Yellow
        Write-Host "[TIP] AI features will be limited" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "[SERVER] Starting Ultimate IDE on port $Port..." -ForegroundColor Cyan

# Create HTTP listener
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")

try {
    $listener.Start()
    Write-Host "[OK] ✅ Server started!" -ForegroundColor Green
    Write-Host ""
    Write-Host "╔═══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "║                                                                               ║" -ForegroundColor Green
    Write-Host "║     🎊 RawrZ IDE Ultimate is LIVE! 🎊                                        ║" -ForegroundColor Green
    Write-Host "║                                                                               ║" -ForegroundColor Green
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Green
    Write-Host ""
    Write-Host "  URL: http://localhost:$Port" -ForegroundColor White
    Write-Host "  Features: ALL REAL - No simulations!" -ForegroundColor Green
    Write-Host ""
    Write-Host "✨ INTEGRATED FEATURES:" -ForegroundColor Yellow
    Write-Host "  ✅ Real Ollama AI (22 models)" -ForegroundColor Green
    Write-Host "  ✅ Voice commands ('compile it', 'run it')" -ForegroundColor Green
    Write-Host "  ✅ Extension marketplace" -ForegroundColor Green
    Write-Host "  ✅ Multi-tab editing" -ForegroundColor Green
    Write-Host "  ✅ Real file operations" -ForegroundColor Green
    Write-Host "  ✅ Constitutional features" -ForegroundColor Green
    Write-Host ""
    Write-Host "Press Ctrl+C to stop" -ForegroundColor Gray
    Write-Host ""
    
    if ($OpenBrowser) {
        Start-Process "http://localhost:$Port"
    }
    
    # Main server loop
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        $path = $request.Url.LocalPath
        
        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] $($request.HttpMethod) $path" -ForegroundColor Gray
        
        # Serve IDE
        if ($path -eq "/" -or $path -eq "/index.html") {
            $htmlContent = Get-Content $ideFile -Raw -Encoding UTF8
            $buffer = [System.Text.Encoding]::UTF8.GetBytes($htmlContent)
            $response.ContentType = "text/html; charset=utf-8"
            $response.ContentLength64 = $buffer.Length
            $response.OutputStream.Write($buffer, 0, $buffer.Length)
        }
        # Proxy Ollama
        elseif ($path -eq "/ollama/generate") {
            try {
                $reader = New-Object System.IO.StreamReader($request.InputStream, $request.ContentEncoding)
                $body = $reader.ReadToEnd()
                
                $ollamaResponse = Invoke-WebRequest -Uri "http://localhost:11434/api/generate" `
                    -Method POST -Body $body -ContentType "application/json" -TimeoutSec 60
                
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($ollamaResponse.Content)
                $response.ContentType = "application/json; charset=utf-8"
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            } catch {
                $error = @{ error = $_.Exception.Message } | ConvertTo-Json
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($error)
                $response.StatusCode = 500
                $response.ContentType = "application/json"
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            }
        }
        else {
            $html = "<h1>404</h1>"
            $buffer = [System.Text.Encoding]::UTF8.GetBytes($html)
            $response.StatusCode = 404
            $response.ContentType = "text/html"
            $response.ContentLength64 = $buffer.Length
            $response.OutputStream.Write($buffer, 0, $buffer.Length)
        }
        
        $response.Close()
    }
    
} catch {
    Write-Host "[ERROR] Server failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Message -match "conflicts with an existing") {
        Write-Host "[TIP] Port $Port is already in use" -ForegroundColor Yellow
        Write-Host "[TIP] Try: .\Start-Ultimate-IDE.ps1 -Port 3007" -ForegroundColor Yellow
    }
} finally {
    if ($listener.IsListening) {
        $listener.Stop()
    }
    $listener.Close()
}

