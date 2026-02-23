#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Complete RawrZ IDE Launcher - One Command to Rule Them All
    
.DESCRIPTION
    Launches the complete RawrZ autonomous IDE ecosystem including:
    - Glassquill web interface
    - 36-language compiler backend
    - AI inference cluster
    - Cursor/Amazon Q agent integration
    - Real-time monitoring dashboard
    - Quill.exe chameleon text integration
    
.EXAMPLE
    .\Launch-RawrZ-Complete.ps1
    
.EXAMPLE
    .\Launch-RawrZ-Complete.ps1 -Profile Full -OpenBrowser
    
.EXAMPLE
    .\Launch-RawrZ-Complete.ps1 -Profile Quick -Theme chameleon
#>

param(
    [ValidateSet('Quick','Full','Cluster','Development')]
    [string]$Profile = 'Quick',
    
    [ValidateSet('dark','light','chameleon')]
    [string]$Theme = 'dark',
    
    [switch]$OpenBrowser,
    [switch]$ShowDashboard,
    [switch]$InstallExtensions,
    [switch]$QuillIntegration,
    [int]$Port = 3003
)

$ErrorActionPreference = 'Stop'

# ============================================================================
# PROFILE CONFIGURATIONS
# ============================================================================

$Profiles = @{
    Quick = @{
        Name = "Quick Start"
        Description = "Instant startup with offline AI (no downloads)"
        EnableAI = $false
        StartCluster = $false
        EstimatedTime = "< 10 seconds"
        DiskSpace = "0 MB"
    }
    Full = @{
        Name = "Full Offline AI"
        Description = "Single GGUF model with real inference"
        EnableAI = $true
        StartCluster = $false
        EstimatedTime = "< 1 minute"
        DiskSpace = "~2 GB"
    }
    Cluster = @{
        Name = "AI Cluster"
        Description = "5-model load-balanced cluster"
        EnableAI = $true
        StartCluster = $true
        EstimatedTime = "~2 minutes"
        DiskSpace = "~15 GB"
    }
    Development = @{
        Name = "Development Mode"
        Description = "All features + debug logging"
        EnableAI = $true
        StartCluster = $false
        DevMode = $true
        EstimatedTime = "< 30 seconds"
        DiskSpace = "~2 GB"
    }
}

# ============================================================================
# STARTUP SEQUENCE
# ============================================================================

function Show-LaunchBanner {
    Clear-Host
    Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║     ██████╗  █████╗ ██╗    ██╗██████╗ ███████╗    ██╗██████╗ ███████╗   ║
║     ██╔══██╗██╔══██╗██║    ██║██╔══██╗╚══███╔╝    ██║██╔══██╗██╔════╝   ║
║     ██████╔╝███████║██║ █╗ ██║██████╔╝  ███╔╝     ██║██║  ██║█████╗     ║
║     ██╔══██╗██╔══██║██║███╗██║██╔══██╗ ███╔╝      ██║██║  ██║██╔══╝     ║
║     ██║  ██║██║  ██║╚███╔███╔╝██║  ██║███████╗    ██║██████╔╝███████╗   ║
║     ╚═╝  ╚═╝╚═╝  ╚═╝ ╚══╝╚══╝ ╚═╝  ╚═╝╚══════╝    ╚═╝╚═════╝ ╚══════╝   ║
║                                                                           ║
║              Complete Autonomous Development Environment                  ║
║                    One Command • Zero Config • Pure Power                ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan
}

function Show-ProfileInfo {
    $config = $Profiles[$Profile]
    
    Write-Host "[PROFILE] $($config.Name)" -ForegroundColor Yellow
    Write-Host "          $($config.Description)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "[SETUP]   Estimated time: $($config.EstimatedTime)" -ForegroundColor Cyan
    Write-Host "          Disk space: $($config.DiskSpace)" -ForegroundColor Cyan
    Write-Host "          Theme: $Theme" -ForegroundColor Cyan
    Write-Host ""
}

function Test-Prerequisites {
    Write-Host "[CHECK] Validating prerequisites..." -ForegroundColor Cyan
    
    $checks = @()
    
    # PowerShell version
    if ($PSVersionTable.PSVersion.Major -ge 7) {
        $checks += @{Name='PowerShell Core'; Status='OK'; Value=$PSVersionTable.PSVersion}
    } else {
        $checks += @{Name='PowerShell Core'; Status='FAIL'; Value='Requires PS 7+'}
    }
    
    # Core files
    $coreFiles = @(
        'RawrZ-IDE-Complete.ps1',
        'RawrZ-Agent.ps1',
        'RawrZ-ChatGPT.ps1'
    )
    
    foreach ($file in $coreFiles) {
        if (Test-Path (Join-Path $PSScriptRoot $file)) {
            $checks += @{Name=$file; Status='OK'; Value='Found'}
        } else {
            $checks += @{Name=$file; Status='FAIL'; Value='Missing'}
        }
    }
    
    # Compilers
    $compilerCount = (Get-ChildItem "$PSScriptRoot\Pure-*-Compiler.ps1" -ErrorAction SilentlyContinue).Count
    if ($compilerCount -gt 0) {
        $checks += @{Name='Compilers'; Status='OK'; Value="$compilerCount found"}
    } else {
        $checks += @{Name='Compilers'; Status='WARN'; Value='None found'}
    }
    
    # Display results
    foreach ($check in $checks) {
        $color = switch ($check.Status) {
            'OK' { 'Green' }
            'WARN' { 'Yellow' }
            'FAIL' { 'Red' }
        }
        
        Write-Host "  [$($check.Status)] " -NoNewline -ForegroundColor $color
        Write-Host "$($check.Name) " -NoNewline -ForegroundColor White
        Write-Host "($($check.Value))" -ForegroundColor Gray
    }
    
    Write-Host ""
    
    # Check for failures
    $failures = $checks | Where-Object { $_.Status -eq 'FAIL' }
    if ($failures) {
        Write-Error "Prerequisites not met. Please ensure all required files are present."
        exit 1
    }
}

function Start-IDEComponents {
    $config = $Profiles[$Profile]
    
    Write-Host "[LAUNCH] Starting IDE components..." -ForegroundColor Cyan
    Write-Host ""
    
    # Build command
    $cmd = Join-Path $PSScriptRoot "RawrZ-IDE-Complete.ps1"
    $ideArgs = @(
        "-Port", $Port,
        "-Theme", $Theme
    )
    
    if ($config.EnableAI) {
        $ideArgs += "-EnableAI"
    }
    
    if ($config.StartCluster) {
        $ideArgs += "-StartCluster"
    }
    
    if ($config.DevMode) {
        $ideArgs += "-DevMode"
    }
    
    if ($InstallExtensions) {
        $ideArgs += "-InstallExtensions"
    }
    
    # Launch IDE
    Write-Host "[EXEC] Starting RawrZ IDE..." -ForegroundColor Yellow
    Write-Host "       Command: $cmd $($ideArgs -join ' ')" -ForegroundColor Gray
    Write-Host ""
    
    # Start in new window if not showing dashboard
    if (-not $ShowDashboard) {
        $allArgs = @("-NoExit", "-File", $cmd) + $ideArgs
        Start-Process pwsh -ArgumentList $allArgs
        
        # Wait for IDE to be ready
        Write-Host "[WAIT] Waiting for IDE to initialize..." -ForegroundColor Cyan
        Start-Sleep -Seconds 5
        
        # Check if running
        $timeout = 30
        $elapsed = 0
        $ready = $false
        
        while ($elapsed -lt $timeout -and -not $ready) {
            try {
                $resp = Invoke-WebRequest -Uri "http://localhost:$Port" -TimeoutSec 1 -UseBasicParsing -ErrorAction Stop
                if ($resp.StatusCode -eq 200) {
                    $ready = $true
                    break
                }
            } catch {
                Start-Sleep -Seconds 1
                $elapsed++
            }
        }
        
        if ($ready) {
            Write-Host "[READY] IDE is online!" -ForegroundColor Green
        } else {
            Write-Warning "[WARN] IDE may still be starting..."
        }
        
    } else {
        # Run inline with dashboard
        & $cmd @ideArgs
    }
}

function Start-QuillIntegration {
    if (-not $QuillIntegration) { return }
    
    Write-Host ""
    Write-Host "[QUILL] Integrating chameleon text engine..." -ForegroundColor Cyan
    
    $quillBridge = Join-Path $PSScriptRoot "Glassquill-Bridge.ps1"
    
    if (Test-Path $quillBridge) {
        Start-Process pwsh -ArgumentList "-NoExit", "-File", $quillBridge, "-Port", ($Port + 10)
        Write-Host "[QUILL] Bridge started on port $($Port + 10)" -ForegroundColor Green
    } else {
        Write-Warning "[QUILL] Bridge script not found, skipping..."
    }
}

function Show-CompletionMessage {
    Write-Host ""
    Write-Host @"
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║                      🎉 RAWRZ IDE IS RUNNING! 🎉                          ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Green

    Write-Host "[ACCESS] Web IDE:       http://localhost:$Port" -ForegroundColor Cyan
    Write-Host "[ACCESS] API Backend:   http://localhost:$($Port + 1)" -ForegroundColor Cyan
    
    if ($Profiles[$Profile].EnableAI) {
        Write-Host "[ACCESS] AI Brain:      http://localhost:11437" -ForegroundColor Cyan
    }
    
    if ($QuillIntegration) {
        Write-Host "[ACCESS] Quill Bridge:  http://localhost:$($Port + 10)" -ForegroundColor Cyan
    }
    
    Write-Host ""
    Write-Host "[FEATURES] Available:" -ForegroundColor Yellow
    Write-Host "  - 36 language compilers" -ForegroundColor White
    Write-Host "  - Real-time code execution" -ForegroundColor White
    Write-Host "  - AI-powered code analysis" -ForegroundColor White
    Write-Host "  - Autonomous error fixing" -ForegroundColor White
    Write-Host "  - Self-healing toolchain" -ForegroundColor White
    Write-Host "  - 100% offline capable" -ForegroundColor White
    Write-Host ""
    
    Write-Host "[SHORTCUTS] Quick actions:" -ForegroundColor Yellow
    Write-Host "  Ctrl+Shift+B  - Compile & Run" -ForegroundColor Gray
    Write-Host "  Ctrl+Shift+A  - Ask AI" -ForegroundColor Gray
    Write-Host "  Ctrl+Shift+D  - Show Dashboard" -ForegroundColor Gray
    Write-Host ""
    
    if ($OpenBrowser) {
        Write-Host "[BROWSER] Opening web IDE..." -ForegroundColor Cyan
        Start-Process "http://localhost:$Port"
    } else {
        Write-Host "[INFO] Open http://localhost:$Port in your browser to start coding!" -ForegroundColor Cyan
    }
    
    Write-Host ""
    Write-Host "[INFO] IDE is running in the background. Close the PowerShell window to stop." -ForegroundColor Gray
    Write-Host ""
}

function Show-QuickHelp {
    Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║                          RAWRZ IDE QUICK HELP                             ║
╚═══════════════════════════════════════════════════════════════════════════╝

[PROFILES]
  Quick        - Instant start, offline mode (no downloads)
  Full         - Real AI inference with single GGUF model (~2 GB)
  Cluster      - 5-model AI cluster for maximum power (~15 GB)
  Development  - All features + debug mode

[USAGE]
  .\Launch-RawrZ-Complete.ps1 -Profile Quick -OpenBrowser
  .\Launch-RawrZ-Complete.ps1 -Profile Full -Theme chameleon
  .\Launch-RawrZ-Complete.ps1 -Profile Cluster -QuillIntegration

[THEMES]
  dark      - Dark theme (default)
  light     - Light theme
  chameleon - Dynamic color-shifting theme

[OPTIONS]
  -OpenBrowser         Open web IDE in default browser
  -ShowDashboard       Show monitoring dashboard
  -InstallExtensions   Install Cursor/VS Code extensions
  -QuillIntegration    Enable Quill.exe chameleon text
  -Port                Custom port (default: 3003)

[COMPONENTS]
  Web IDE:      http://localhost:3003
  API Backend:  http://localhost:3004
  AI Brain:     http://localhost:11437
  Dashboard:    .\Show-RawrZ-Dashboard.ps1 -Watch

"@ -ForegroundColor Cyan
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================

Show-LaunchBanner

# Show help if requested
if ($args -contains '-h' -or $args -contains '--help' -or $args -contains '-Help') {
    Show-QuickHelp
    exit 0
}

Show-ProfileInfo
Test-Prerequisites
Start-IDEComponents
Start-QuillIntegration
Show-CompletionMessage

# Keep window open if not showing dashboard
if (-not $ShowDashboard) {
    Write-Host "[MONITOR] Press Ctrl+C to view options, or close this window to stop IDE" -ForegroundColor Gray
    
    try {
        while ($true) {
            Start-Sleep -Seconds 1
        }
    } catch {
        Write-Host "`n[STOP] Use 'Get-Process pwsh | Where-Object CommandLine -like '*RawrZ*' | Stop-Process' to stop all IDE processes" -ForegroundColor Yellow
    }
}

