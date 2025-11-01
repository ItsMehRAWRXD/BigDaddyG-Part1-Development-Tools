#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Launch MyCopilot++ IDE Complete Edition

.DESCRIPTION
    Launches IDE with:
    - Embedded Ollama wrapper
    - Auto-detection of existing models
    - No need to run ollama serve
    - All features integrated
#>

$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  MyCopilot++ IDE - Complete Edition Launcher" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Check for Ollama models
Write-Host "[1/3] Checking for Ollama models..." -ForegroundColor Yellow
$ollamaPath = "$env:USERPROFILE\.ollama\models"

if (Test-Path $ollamaPath) {
    $models = @()
    Get-ChildItem -Path $ollamaPath -Directory -ErrorAction SilentlyContinue | ForEach-Object {
        $models += $_.Name
    }
    
    if ($models.Count -gt 0) {
        Write-Host "  [SUCCESS] Found $($models.Count) downloaded models:" -ForegroundColor Green
        $models | ForEach-Object {
            Write-Host "    - $_" -ForegroundColor Gray
        }
    } else {
        Write-Host "  [INFO] No models found in $ollamaPath" -ForegroundColor Yellow
    }
} else {
    Write-Host "  [INFO] Ollama directory not found" -ForegroundColor Yellow
    Write-Host "  [INFO] Will use embedded simulated models" -ForegroundColor Gray
}

# Check if Ollama is running
Write-Host "`n[2/3] Checking Ollama service..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri 'http://localhost:11434/api/tags' -Method Get -TimeoutSec 2 -ErrorAction Stop
    Write-Host "  [SUCCESS] Ollama is running with $($response.models.Count) active models" -ForegroundColor Green
} catch {
    Write-Host "  [INFO] Ollama not running (that's OK!)" -ForegroundColor Yellow
    Write-Host "  [INFO] IDE will use embedded wrapper" -ForegroundColor Gray
}

# Start terminal backend
Write-Host "`n[3/4] Starting terminal backend..." -ForegroundColor Yellow
$backendScript = "D:\terminal-backend.js"
$backendJob = $null

# Check if Node.js is available
$nodeAvailable = $null -ne (Get-Command node -ErrorAction SilentlyContinue)

if ($nodeAvailable -and (Test-Path $backendScript)) {
    # Start Node.js backend in background
    $backendJob = Start-Job -ScriptBlock {
        param($scriptPath)
        Set-Location (Split-Path $scriptPath)
        node $scriptPath 2>&1
    } -ArgumentList $backendScript
    
    Write-Host "  [SUCCESS] Terminal backend started (Job ID: $($backendJob.Id))" -ForegroundColor Green
    Start-Sleep -Seconds 2  # Give backend time to start
    
    # Verify it's running
    try {
        $testResponse = Invoke-RestMethod -Uri 'http://localhost:3030/health' -Method Get -TimeoutSec 2 -ErrorAction Stop
        Write-Host "  [SUCCESS] Terminal backend is responsive" -ForegroundColor Green
    } catch {
        Write-Host "  [WARNING] Terminal backend may not be fully ready" -ForegroundColor Yellow
    }
} else {
    if (-not $nodeAvailable) {
        Write-Host "  [WARNING] Node.js not found" -ForegroundColor Yellow
    } else {
        Write-Host "  [WARNING] terminal-backend.js not found" -ForegroundColor Yellow
    }
    Write-Host "  [INFO] Terminal will run in fallback mode" -ForegroundColor Gray
}

# Launch IDE
Write-Host "`n[4/4] Launching MyCopilot++ IDE..." -ForegroundColor Yellow
$htmlPath = "D:\MyCopilot-IDE-Complete.html"

if (Test-Path $htmlPath) {
    # Start the HTML in default browser
    $process = Start-Process $htmlPath -PassThru
    Write-Host "  [SUCCESS] IDE launched!" -ForegroundColor Green
    
    # Register cleanup handler
    $cleanup = {
        if ($backendJob) {
            Write-Host "`n[CLEANUP] Stopping terminal backend..." -ForegroundColor Yellow
            Stop-Job -Job $backendJob -ErrorAction SilentlyContinue
            Remove-Job -Job $backendJob -Force -ErrorAction SilentlyContinue
            Write-Host "  [SUCCESS] Terminal backend stopped" -ForegroundColor Green
        }
    }
    
    # Register cleanup on script exit
    $null = Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action $cleanup
    
} else {
    Write-Host "  [ERROR] IDE file not found: $htmlPath" -ForegroundColor Red
    
    # Cleanup backend if it was started
    if ($backendJob) {
        Stop-Job -Job $backendJob
        Remove-Job -Job $backendJob
    }
    
    exit 1
}

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  MyCopilot++ IDE Features" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan

Write-Host "`n[FIXED] Text Direction:" -ForegroundColor Green
Write-Host "  - All text renders LEFT-TO-RIGHT" -ForegroundColor White
Write-Host "  - No more backwards text in chameleon mode" -ForegroundColor White
Write-Host "  - Proper unicode bidirectional handling" -ForegroundColor White

Write-Host "`n[NEW] AI Features:" -ForegroundColor Green
Write-Host "  - Ctrl+Alt+B: Toggle AI pane" -ForegroundColor White
Write-Host "  - Multiple chat tabs (up to 10)" -ForegroundColor White
Write-Host "  - Agent/Plan/Ask modes" -ForegroundColor White
Write-Host "  - Embedded Ollama wrapper (no external service needed)" -ForegroundColor White
Write-Host "  - Auto-detects downloaded models" -ForegroundColor White

Write-Host "`n[NEW] Settings Panel:" -ForegroundColor Green
Write-Host "  - General: System notifications, tray icon, completion sound" -ForegroundColor White
Write-Host "  - Editor: Font size, tab size, word wrap, auto-save" -ForegroundColor White
Write-Host "  - AI: Default mode, text size, context options" -ForegroundColor White
Write-Host "  - Keys: All keyboard shortcuts" -ForegroundColor White
Write-Host "  - Import VS Code settings" -ForegroundColor White

Write-Host "`n[NEW] Advanced Features:" -ForegroundColor Green
Write-Host "  - To-do list integration" -ForegroundColor White
Write-Host "  - Queue messages" -ForegroundColor White
Write-Host "  - Usage summary" -ForegroundColor White
Write-Host "  - Custom modes" -ForegroundColor White
Write-Host "  - Full folder context" -ForegroundColor White
Write-Host "  - Web search tools" -ForegroundColor White
Write-Host "  - Hierarchical cursor" -ForegroundColor White

Write-Host "`nKeyboard Shortcuts:" -ForegroundColor Yellow
Write-Host "  Ctrl+Alt+B     - Toggle AI pane" -ForegroundColor Gray
Write-Host "  Ctrl+Shift+T   - New chat tab" -ForegroundColor Gray
Write-Host "  Ctrl+S         - Save file" -ForegroundColor Gray
Write-Host "  Ctrl+Shift+B   - Compile" -ForegroundColor Gray
Write-Host "  Ctrl+Shift+R   - Run" -ForegroundColor Gray

Write-Host "`nModel Management:" -ForegroundColor Yellow
Write-Host "  - Models detected from: $ollamaPath" -ForegroundColor Gray
Write-Host "  - No need to run 'ollama serve'" -ForegroundColor Gray
Write-Host "  - Embedded wrapper handles everything" -ForegroundColor Gray
Write-Host "  - Simulated mode for offline use" -ForegroundColor Gray

Write-Host "`nFiat Compilatio!" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

