#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Starts the OmegaBuild Integrated IDE with PowerShell backend

.DESCRIPTION
    Launches a local HTTP server that connects the HTML IDE to the actual
    OmegaBuild.psm1 module for real compilation of all 37 languages.

.EXAMPLE
    .\Start-OmegaBuild-IDE.ps1
    
.EXAMPLE
    .\Start-OmegaBuild-IDE.ps1 -Port 3007 -OpenBrowser
#>

param(
    [int]$Port = 3007,
    [switch]$OpenBrowser
)

$ErrorActionPreference = 'Stop'

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "🕯️  OmegaBuild IDE Launcher" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if OmegaBuild module exists
$modulePath = "D:\OmegaBuild.psm1"
if (-not (Test-Path $modulePath)) {
    Write-Host "[ERROR] OmegaBuild.psm1 not found at $modulePath" -ForegroundColor Red
    Write-Host "[INFO] Please ensure OmegaBuild.psm1 exists in D:\" -ForegroundColor Yellow
    exit 1
}

Write-Host "[SUCCESS] Found OmegaBuild.psm1" -ForegroundColor Green

# Import OmegaBuild module
try {
    Import-Module $modulePath -Force
    Write-Host "[SUCCESS] OmegaBuild module loaded - 37 languages ready" -ForegroundColor Green
}
catch {
    Write-Host "[ERROR] Failed to load OmegaBuild module: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Check if HTML IDE exists
$htmlPath = "D:\RawrZ-IDE-OmegaBuild-Integrated.html"
if (-not (Test-Path $htmlPath)) {
    Write-Host "[ERROR] IDE HTML file not found at $htmlPath" -ForegroundColor Red
    exit 1
}

Write-Host "[SUCCESS] Found IDE HTML file" -ForegroundColor Green
Write-Host ""

# Create HTTP server
Write-Host "[STARTING] HTTP Server on port $Port..." -ForegroundColor Yellow

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")

try {
    $listener.Start()
    Write-Host "[SUCCESS] Server started successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "==================================" -ForegroundColor Cyan
    Write-Host "  IDE URL: http://localhost:$Port" -ForegroundColor White
    Write-Host "==================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "[INFO] Press Ctrl+C to stop the server" -ForegroundColor Yellow
    Write-Host ""
    
    # Open browser if requested
    if ($OpenBrowser) {
        Start-Process "http://localhost:$Port"
        Write-Host "[BROWSER] Opened IDE in default browser" -ForegroundColor Green
        Write-Host ""
    }
    
    # Server loop with timeout to allow Ctrl+C
    while ($listener.IsListening) {
        try {
            # Check for pending connections with timeout
            if ($listener.IsListening) {
                # Use async pattern with timeout
                $contextTask = $listener.GetContextAsync()
                $timeout = [TimeSpan]::FromMilliseconds(500)
                
                if ($contextTask.Wait($timeout)) {
                    $context = $contextTask.Result
                    $request = $context.Request
                    $response = $context.Response
                }
                else {
                    # No connection, check if we should continue
                    continue
                }
            }
            else {
                break
            }
        }
        catch [System.Net.HttpListenerException] {
            # Listener was stopped
            break
        }
        catch {
            Write-Host "[WARNING] Connection error: $($_.Exception.Message)" -ForegroundColor Yellow
            continue
        }
        
        $timestamp = Get-Date -Format "HH:mm:ss"
        Write-Host "[$timestamp] " -NoNewline -ForegroundColor Gray
        Write-Host "$($request.HttpMethod) $($request.Url.PathAndQuery)" -ForegroundColor Cyan
        
        # Route handling
        if ($request.Url.AbsolutePath -eq '/' -or $request.Url.AbsolutePath -eq '/index.html') {
            # Serve IDE HTML
            $content = Get-Content $htmlPath -Raw -Encoding UTF8
            $buffer = [System.Text.Encoding]::UTF8.GetBytes($content)
            $response.ContentType = 'text/html; charset=utf-8'
            $response.ContentLength64 = $buffer.Length
            $response.OutputStream.Write($buffer, 0, $buffer.Length)
        }
        elseif ($request.Url.AbsolutePath -eq '/api/compile' -and $request.HttpMethod -eq 'POST') {
            # Handle compilation request
            try {
                $reader = New-Object System.IO.StreamReader($request.InputStream)
                $body = $reader.ReadToEnd() | ConvertFrom-Json
                
                $language = $body.language
                $code = $body.code
                $filename = $body.filename
                
                Write-Host "  [COMPILE] Language: $language, File: $filename" -ForegroundColor Yellow
                
                # Save code to temporary file
                $tempFile = "D:\temp_$([DateTime]::Now.Ticks).$language"
                $code | Out-File -FilePath $tempFile -Encoding UTF8
                
                # Compile with OmegaBuild
                try {
                    $result = Build-Language $tempFile -Force -ErrorAction Stop
                    $success = $true
                    $message = "Compilation successful"
                    $output = $result | Out-String
                    Write-Host "  [SUCCESS] Compilation completed" -ForegroundColor Green
                }
                catch {
                    $success = $false
                    $message = $_.Exception.Message
                    $output = $_.Exception.Message
                    Write-Host "  [ERROR] Compilation failed: $message" -ForegroundColor Red
                }
                finally {
                    # Cleanup temp file
                    if (Test-Path $tempFile) {
                        Remove-Item $tempFile -Force -ErrorAction SilentlyContinue
                    }
                }
                
                # Return result
                $resultJson = @{
                    success = $success
                    message = $message
                    output = $output
                    timestamp = [DateTime]::UtcNow.ToString('o')
                } | ConvertTo-Json
                
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($resultJson)
                $response.ContentType = 'application/json; charset=utf-8'
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            }
            catch {
                Write-Host "  [ERROR] API error: $($_.Exception.Message)" -ForegroundColor Red
                $errorJson = @{ error = $_.Exception.Message } | ConvertTo-Json
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($errorJson)
                $response.StatusCode = 500
                $response.ContentType = 'application/json'
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            }
        }
        elseif ($request.Url.AbsolutePath -eq '/api/logs') {
            # Return Archivum Omega logs
            try {
                $logs = Get-ChildItem "D:\bin\.omega\*.json" -ErrorAction SilentlyContinue | 
                    Sort-Object LastWriteTime -Descending | 
                    Select-Object -First 20 | 
                    ForEach-Object { Get-Content $_.FullName | ConvertFrom-Json }
                
                $logsJson = $logs | ConvertTo-Json
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($logsJson)
                $response.ContentType = 'application/json; charset=utf-8'
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            }
            catch {
                $errorJson = @{ error = $_.Exception.Message } | ConvertTo-Json
                $buffer = [System.Text.Encoding]::UTF8.GetBytes($errorJson)
                $response.StatusCode = 500
                $response.ContentType = 'application/json'
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
            }
        }
        else {
            # 404 Not Found
            $response.StatusCode = 404
            $buffer = [System.Text.Encoding]::UTF8.GetBytes("404 - Not Found")
            $response.OutputStream.Write($buffer, 0, $buffer.Length)
        }
        
        $response.Close()
    }
}
catch {
    Write-Host "[ERROR] Server error: $($_.Exception.Message)" -ForegroundColor Red
}
finally {
    if ($listener.IsListening) {
        $listener.Stop()
        Write-Host ""
        Write-Host "[STOPPED] Server shut down" -ForegroundColor Yellow
    }
    $listener.Close()
}

