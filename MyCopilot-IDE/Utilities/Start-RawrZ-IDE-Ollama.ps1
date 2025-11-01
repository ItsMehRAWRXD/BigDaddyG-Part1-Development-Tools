#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    RawrZ IDE Glass with Real Ollama Integration (CORS-Free)
    
.DESCRIPTION
    Serves RawrZ-IDE-Glass.html from a local web server to bypass CORS restrictions.
    This allows the IDE to connect to your Ollama models running on localhost:11434.
    
.EXAMPLE
    .\Start-RawrZ-IDE-Ollama.ps1
    .\Start-RawrZ-IDE-Ollama.ps1 -Port 3005 -OpenBrowser
#>

param(
    [int]$Port = 3005,
    [switch]$OpenBrowser
)

$ErrorActionPreference = 'Stop'

Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                               ║" -ForegroundColor Cyan
Write-Host "║   🤖 RawrZ IDE Glass + Real Ollama (CORS-Free) 🤖            ║" -ForegroundColor Cyan
Write-Host "║                                                               ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check if Ollama is running
Write-Host "[CHECK] Testing Ollama connection..." -ForegroundColor Yellow
try {
    $ollamaTest = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 2
    $modelCount = $ollamaTest.models.Count
    Write-Host "[OK] ✅ Ollama is running with $modelCount models!" -ForegroundColor Green
    
    Write-Host "`n[MODELS] Available models:" -ForegroundColor Cyan
    $ollamaTest.models | Select-Object -First 10 | ForEach-Object {
        $sizeMB = [math]::Round($_.size / 1MB, 0)
        Write-Host "  • $($_.name) ($sizeMB MB)" -ForegroundColor White
    }
} catch {
    Write-Host "[WARNING] ⚠️  Ollama is NOT running!" -ForegroundColor Red
    Write-Host "[AUTO-START] Starting Ollama automatically..." -ForegroundColor Yellow
    
    try {
        # Check if ollama.exe exists
        $ollamaPath = Get-Command ollama -ErrorAction Stop
        
        # Start Ollama in background
        Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Hidden -ErrorAction Stop
        Write-Host "[WAIT] Waiting for Ollama to start (5 seconds)..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
        
        # Verify it started
        $ollamaTest = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 3
        $modelCount = $ollamaTest.models.Count
        Write-Host "[OK] ✅ Ollama started successfully with $modelCount models!" -ForegroundColor Green
        
        Write-Host "`n[MODELS] Available models:" -ForegroundColor Cyan
        $ollamaTest.models | Select-Object -First 10 | ForEach-Object {
            $sizeMB = [math]::Round($_.size / 1MB, 0)
            Write-Host "  • $($_.name) ($sizeMB MB)" -ForegroundColor White
        }
    } catch {
        Write-Host "[ERROR] ❌ Failed to start Ollama!" -ForegroundColor Red
        Write-Host "[TIP] Please start Ollama manually: ollama serve" -ForegroundColor Yellow
        Write-Host "[TIP] IDE will still work, but AI features will be disabled" -ForegroundColor Yellow
    }
}

Write-Host "`n[SERVER] Starting HTTP server on port $Port..." -ForegroundColor Cyan

# Create HTTP listener
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")

try {
    $listener.Start()
    Write-Host "[OK] ✅ Server started successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "╔═══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "║                                                               ║" -ForegroundColor Green
    Write-Host "║     🚀 RawrZ IDE Glass is now RUNNING! 🚀                    ║" -ForegroundColor Green
    Write-Host "║                                                               ║" -ForegroundColor Green
    Write-Host "╚═══════════════════════════════════════════════════════════════╝" -ForegroundColor Green
    Write-Host ""
    Write-Host "  URL: " -NoNewline -ForegroundColor Yellow
    Write-Host "http://localhost:$Port" -ForegroundColor White
    Write-Host "  Features: " -NoNewline -ForegroundColor Yellow
    Write-Host "Real Ollama AI, Streaming Responses, 91 Compilers" -ForegroundColor White
    Write-Host "  Status: " -NoNewline -ForegroundColor Yellow
    Write-Host "✅ CORS-Free (no browser restrictions!)" -ForegroundColor Green
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Gray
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
        $method = $request.HttpMethod
        
        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] $method $path" -ForegroundColor Gray
        
        # Serve the IDE HTML file
        if ($path -eq "/" -or $path -eq "/index.html") {
            try {
                $htmlContent = Get-Content "D:\RawrZ-IDE-Glass.html" -Raw -Encoding UTF8
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($htmlContent)
                $response.ContentType = "text/html; charset=utf-8"
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            } catch {
                $error = "Error loading RawrZ-IDE-Glass.html: $($_.Exception.Message)"
                Write-Host "[ERROR] $error" -ForegroundColor Red
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($error)
                $response.StatusCode = 500
                $response.ContentType = "text/plain"
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            }
        }
        # Proxy Ollama requests (bypass CORS)
        elseif ($path -eq "/ollama/generate") {
            try {
                $reader = New-Object System.IO.StreamReader($request.InputStream, $request.ContentEncoding)
                $body = $reader.ReadToEnd()
                
                Write-Host "[OLLAMA] Proxying request to localhost:11434..." -ForegroundColor Cyan
                
                # Forward to Ollama
                $ollamaResponse = Invoke-WebRequest -Uri "http://localhost:11434/api/generate" `
                    -Method POST `
                    -Body $body `
                    -ContentType "application/json" `
                    -TimeoutSec 60
                
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($ollamaResponse.Content)
                $response.ContentType = "application/json; charset=utf-8"
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
                
                Write-Host "[OLLAMA] ✅ Request completed" -ForegroundColor Green
            } catch {
                Write-Host "[OLLAMA] ❌ Error: $($_.Exception.Message)" -ForegroundColor Red
                $error = @{ error = $_.Exception.Message } | ConvertTo-Json
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($error)
                $response.StatusCode = 500
                $response.ContentType = "application/json"
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            }
        }
        # Check Ollama status
        elseif ($path -eq "/ollama/status") {
            try {
                $status = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 2
                $result = @{
                    status = "connected"
                    models = $status.models.Count
                } | ConvertTo-Json
                
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($result)
                $response.ContentType = "application/json; charset=utf-8"
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            } catch {
                $result = @{
                    status = "disconnected"
                    error = "Ollama not running on localhost:11434"
                } | ConvertTo-Json
                
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($result)
                $response.StatusCode = 503
                $response.ContentType = "application/json; charset=utf-8"
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            }
        }
        else {
            # 404 Not Found
            $html = "<h1>404 - Not Found</h1><p>Path: $path</p>"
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
    
    if ($_.Exception.Message -match "access.*denied|already.*use") {
        Write-Host ""
        Write-Host "[TIP] Port $Port is already in use or requires admin rights" -ForegroundColor Yellow
        Write-Host "[TIP] Try: .\Start-RawrZ-IDE-Ollama.ps1 -Port 8080" -ForegroundColor Yellow
    }
} finally {
    if ($listener.IsListening) {
        $listener.Stop()
    }
    $listener.Close()
}

