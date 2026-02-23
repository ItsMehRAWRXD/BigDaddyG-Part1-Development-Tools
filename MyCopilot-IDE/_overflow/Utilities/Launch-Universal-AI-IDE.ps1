#Requires -Version 5.1
<#
.SYNOPSIS
    Launch MyCopilot++ IDE with Universal AI Support
    
.DESCRIPTION
    Starts:
    - Ollama service (if available)
    - Universal Chat Proxy (if Node.js available)
    - Terminal backend
    - MyCopilot++ IDE
    
.EXAMPLE
    pwsh Launch-Universal-AI-IDE.ps1
#>

$ErrorActionPreference = 'Stop'

# Track what we started (for cleanup)
$script:startedServices = @{
    Ollama = $false
    ChatProxy = $false
    TerminalBackend = $false
}

$script:ollamaProcess = $null
$script:proxyJob = $null
$script:backendJob = $null

Write-Host @"

╔══════════════════════════════════════════════════════════════════════╗
║     MyCopilot++ IDE - Universal AI Edition                           ║
║     Cursor-Style Agentic Coding with Ollama + Web Chat               ║
╚══════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# ──────────────── 1. Check Ollama ────────────────
Write-Host "[1/5] Checking Ollama..." -ForegroundColor Yellow

$ollamaRunning = $false
try {
    $null = Invoke-RestMethod -Uri 'http://localhost:11434/api/tags' -TimeoutSec 2 -ErrorAction Stop
    Write-Host "  [SUCCESS] Ollama is running" -ForegroundColor Green
    $ollamaRunning = $true
} catch {
    Write-Host "  [INFO] Ollama not running (that's OK for web-only)" -ForegroundColor Gray
    
    if (Get-Command ollama -ErrorAction SilentlyContinue) {
        Write-Host "  [INFO] Starting Ollama service..." -ForegroundColor Yellow
        $script:ollamaProcess = Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Hidden -PassThru
        Start-Sleep -Seconds 3
        
        try {
            $null = Invoke-RestMethod -Uri 'http://localhost:11434/api/tags' -TimeoutSec 2 -ErrorAction Stop
            Write-Host "  [SUCCESS] Ollama started" -ForegroundColor Green
            $ollamaRunning = $true
            $script:startedServices.Ollama = $true
        } catch {
            Write-Host "  [WARNING] Ollama failed to start" -ForegroundColor Yellow
            if ($script:ollamaProcess) {
                Stop-Process -Id $script:ollamaProcess.Id -Force -ErrorAction SilentlyContinue
                $script:ollamaProcess = $null
            }
        }
    } else {
        Write-Host "  [INFO] Ollama not installed. Install from https://ollama.ai" -ForegroundColor Gray
    }
}

# ──────────────── 2. Check Chat Proxy ────────────────
Write-Host "`n[2/5] Checking Universal Chat Proxy..." -ForegroundColor Yellow

$proxyRunning = $false

try {
    $null = Invoke-RestMethod -Uri 'http://localhost:3030/health' -TimeoutSec 2 -ErrorAction Stop
    Write-Host "  [SUCCESS] Chat Proxy is running (externally)" -ForegroundColor Green
    $proxyRunning = $true
} catch {
    Write-Host "  [INFO] Chat Proxy not running" -ForegroundColor Gray
    
    if ((Get-Command node -ErrorAction SilentlyContinue) -and (Test-Path ".\Universal-Chat-Proxy.js")) {
        Write-Host "  [INFO] Starting Chat Proxy..." -ForegroundColor Yellow
        
        $script:proxyJob = Start-Job -ScriptBlock {
            Set-Location $using:PSScriptRoot
            node Universal-Chat-Proxy.js 2>&1
        }
        
        Start-Sleep -Seconds 4
        
        try {
            $null = Invoke-RestMethod -Uri 'http://localhost:3030/health' -TimeoutSec 2 -ErrorAction Stop
            Write-Host "  [SUCCESS] Chat Proxy started" -ForegroundColor Green
            $proxyRunning = $true
            $script:startedServices.ChatProxy = $true
        } catch {
            Write-Host "  [WARNING] Chat Proxy failed to start" -ForegroundColor Yellow
            Write-Host "  [INFO] Run manually: node Universal-Chat-Proxy.js" -ForegroundColor Gray
            if ($script:proxyJob) {
                Stop-Job -Job $script:proxyJob -ErrorAction SilentlyContinue
                Remove-Job -Job $script:proxyJob -Force -ErrorAction SilentlyContinue
                $script:proxyJob = $null
            }
        }
    } else {
        Write-Host "  [INFO] Node.js or proxy script not found" -ForegroundColor Gray
        Write-Host "  [INFO] To enable web AI:" -ForegroundColor Gray
        Write-Host "        1. Install Node.js" -ForegroundColor Gray
        Write-Host "        2. Run: npm install" -ForegroundColor Gray
        Write-Host "        3. Run: node Universal-Chat-Proxy.js" -ForegroundColor Gray
    }
}

# ──────────────── 3. Check Terminal Backend ────────────────
Write-Host "`n[3/5] Checking terminal backend..." -ForegroundColor Yellow

$backendRunning = $false

try {
    $null = Invoke-RestMethod -Uri 'http://localhost:3031/health' -TimeoutSec 2 -ErrorAction Stop
    Write-Host "  [SUCCESS] Terminal backend ready (externally)" -ForegroundColor Green
    $backendRunning = $true
} catch {
    if ((Get-Command node -ErrorAction SilentlyContinue) -and (Test-Path ".\terminal-backend.js")) {
        Write-Host "  [INFO] Starting terminal backend..." -ForegroundColor Yellow
        
        $script:backendJob = Start-Job -ScriptBlock {
            Set-Location $using:PSScriptRoot
            node terminal-backend.js 2>&1
        }
        
        Start-Sleep -Seconds 2
        
        try {
            $null = Invoke-RestMethod -Uri 'http://localhost:3031/health' -TimeoutSec 1 -ErrorAction Stop
            Write-Host "  [SUCCESS] Terminal backend started" -ForegroundColor Green
            $backendRunning = $true
            $script:startedServices.TerminalBackend = $true
        } catch {
            Write-Host "  [INFO] Terminal backend starting (fallback mode available)" -ForegroundColor Gray
            # Keep the job running, backend might still work
        }
    } else {
        Write-Host "  [INFO] Terminal backend not available (fallback mode OK)" -ForegroundColor Gray
    }
}

# ──────────────── 4. Status Summary ────────────────
Write-Host "`n[4/5] AI Status Summary:" -ForegroundColor Yellow

Write-Host "  Local AI (Ollama):    " -NoNewline
if ($ollamaRunning) {
    Write-Host "ONLINE ✓" -ForegroundColor Green
} else {
    Write-Host "OFFLINE (install from https://ollama.ai)" -ForegroundColor Gray
}

Write-Host "  Web AI (Chat Proxy):  " -NoNewline
if ($proxyRunning) {
    Write-Host "ONLINE ✓" -ForegroundColor Green
} else {
    Write-Host "OFFLINE (run: node Universal-Chat-Proxy.js)" -ForegroundColor Gray
}

Write-Host "  Terminal Backend:     " -NoNewline
if ($backendRunning) {
    Write-Host "ONLINE ✓" -ForegroundColor Green
} else {
    Write-Host "FALLBACK MODE" -ForegroundColor Gray
}

# ──────────────── 5. Launch IDE ────────────────
Write-Host "`n[5/5] Launching MyCopilot++ IDE..." -ForegroundColor Yellow

$htmlPath = ".\MyCopilot-IDE-Complete.html"

if (Test-Path $htmlPath) {
    $process = Start-Process $htmlPath -PassThru
    Write-Host "  [SUCCESS] IDE launched!" -ForegroundColor Green
    
    # Comprehensive cleanup handler
    $cleanup = {
        Write-Host "`n╔══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
        Write-Host "║              CLEANING UP SERVICES                        ║" -ForegroundColor Cyan
        Write-Host "╚══════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
        
        $cleaned = $false
        
        # Stop Ollama (only if we started it)
        if ($script:startedServices.Ollama -and $script:ollamaProcess) {
            Write-Host "`n[CLEANUP] Stopping Ollama service..." -ForegroundColor Yellow
            try {
                Stop-Process -Id $script:ollamaProcess.Id -Force -ErrorAction Stop
                Write-Host "  [SUCCESS] Ollama stopped" -ForegroundColor Green
                $cleaned = $true
            } catch {
                Write-Host "  [WARNING] Ollama already stopped" -ForegroundColor Gray
            }
        } elseif ($script:startedServices.Ollama) {
            Write-Host "`n[INFO] Ollama was started but process handle lost" -ForegroundColor Gray
        }
        
        # Stop Chat Proxy (only if we started it)
        if ($script:startedServices.ChatProxy -and $script:proxyJob) {
            Write-Host "`n[CLEANUP] Stopping Chat Proxy..." -ForegroundColor Yellow
            try {
                Stop-Job -Job $script:proxyJob -ErrorAction Stop
                Remove-Job -Job $script:proxyJob -Force -ErrorAction Stop
                Write-Host "  [SUCCESS] Chat Proxy stopped" -ForegroundColor Green
                $cleaned = $true
            } catch {
                Write-Host "  [WARNING] Chat Proxy already stopped" -ForegroundColor Gray
            }
        }
        
        # Stop Terminal Backend (only if we started it)
        if ($script:startedServices.TerminalBackend -and $script:backendJob) {
            Write-Host "`n[CLEANUP] Stopping Terminal backend..." -ForegroundColor Yellow
            try {
                Stop-Job -Job $script:backendJob -ErrorAction Stop
                Remove-Job -Job $script:backendJob -Force -ErrorAction Stop
                Write-Host "  [SUCCESS] Terminal backend stopped" -ForegroundColor Green
                $cleaned = $true
            } catch {
                Write-Host "  [WARNING] Terminal backend already stopped" -ForegroundColor Gray
            }
        }
        
        if (-not $cleaned) {
            Write-Host "`n[INFO] No services to clean up (all external)" -ForegroundColor Gray
        }
        
        Write-Host "`n[CLEANUP] Complete! Safe to close window." -ForegroundColor Cyan
    }
    
    # Register cleanup handlers for ALL exit scenarios
    $null = Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action $cleanup
    
    # Trap Ctrl+C and other termination signals
    $null = Register-EngineEvent PowerShell.Exiting -Action {
        & $cleanup
    }
    
    Write-Host @"

╔══════════════════════════════════════════════════════════════════════╗
║                         IDE READY!                                   ║
╚══════════════════════════════════════════════════════════════════════╝

[FEATURES ENABLED]
  $(if ($ollamaRunning) { "✓" } else { "✗" }) Local Ollama AI
  $(if ($proxyRunning) { "✓" } else { "✗" }) Web Chat Proxy (ChatGPT, Claude, Kimi, etc.)
  $(if ($backendRunning) { "✓" } else { "✗" }) Terminal Backend

[KEYBOARD SHORTCUTS]
  Ctrl+K         Inline Edit (like Cursor)
  Ctrl+L         Open AI Chat
  Ctrl+I         Composer Mode
  Ctrl+Alt+B     Toggle AI Pane
  Ctrl+Shift+L   Scan Workspace

[AI PROVIDERS]
  Local:  qwen2.5-coder, codellama, deepseek-coder
  Web:    ChatGPT, Claude, Kimi, Gemini, Perplexity

[QUICK START]
  1. Press Ctrl+Alt+B to open AI pane
  2. Select provider (Ollama or Web)
  3. Try: "Explain this code" or Ctrl+K for inline edit

[DOCUMENTATION]
  See: MYCOPILOT-UNIVERSAL-AI-GUIDE.md

"@ -ForegroundColor Cyan

    Write-Host "[INFO] Press Ctrl+C to stop all services and exit" -ForegroundColor Gray
    Write-Host "[INFO] Keep this window open while using the IDE" -ForegroundColor Yellow
    Write-Host "[INFO] Services will auto-stop when you close the IDE`n" -ForegroundColor Yellow
    
    # Monitor browser and cleanup on exit
    try {
        while ($true) {
            Start-Sleep -Seconds 3
            
            # Check if browser is still running
            try {
                if ($process.HasExited) {
                    Write-Host "`n[INFO] IDE closed by user - initiating cleanup..." -ForegroundColor Gray
                    break
                }
            } catch {
                # Process handle invalid, assume closed
                Write-Host "`n[INFO] IDE process ended - initiating cleanup..." -ForegroundColor Gray
                break
            }
            
            # Verify services are still running (if we started them)
            if ($script:startedServices.Ollama -and $script:ollamaProcess) {
                try {
                    if ($script:ollamaProcess.HasExited) {
                        Write-Host "`n[WARNING] Ollama stopped unexpectedly" -ForegroundColor Yellow
                        $script:ollamaProcess = $null
                    }
                } catch {}
            }
            
            if ($script:startedServices.ChatProxy -and $script:proxyJob) {
                $jobState = (Get-Job -Id $script:proxyJob.Id -ErrorAction SilentlyContinue).State
                if ($jobState -eq 'Failed' -or $jobState -eq 'Stopped') {
                    Write-Host "`n[WARNING] Chat Proxy stopped unexpectedly" -ForegroundColor Yellow
                }
            }
        }
    } catch {
        Write-Host "`n[ERROR] Monitoring loop interrupted: $_" -ForegroundColor Red
    } finally {
        # ALWAYS run cleanup
        & $cleanup
    }
    
} else {
    Write-Host "  [ERROR] IDE file not found: $htmlPath" -ForegroundColor Red
    Write-Host "  [INFO] Make sure MyCopilot-IDE-Complete.html exists" -ForegroundColor Gray
    exit 1
}

