#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    RawrZ System Dashboard - Real-time status of entire autonomous ecosystem
    
.DESCRIPTION
    Visual dashboard showing:
    - All components and their status
    - AI brain availability
    - Agentic layer status
    - Model downloads
    - Server health
    - Quick actions
    
.EXAMPLE
    .\Show-RawrZ-Dashboard.ps1
    
.EXAMPLE
    .\Show-RawrZ-Dashboard.ps1 -Compact
#>

param(
    [switch]$Compact,           # Compact view
    [switch]$Watch,             # Continuous monitoring
    [int]$RefreshSeconds = 5    # Refresh interval for -Watch
)

$ErrorActionPreference = 'SilentlyContinue'

function Get-FileStatus {
    param($Path)
    if (Test-Path $Path) {
        $file = Get-Item $Path
        @{
            Exists = $true
            Size = $file.Length
            Lines = (Get-Content $Path -ErrorAction SilentlyContinue | Measure-Object -Line).Lines
            Modified = $file.LastWriteTime
        }
    } else {
        @{ Exists = $false }
    }
}

function Get-ServerStatus {
    param($Port, $Name)
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:$Port/health" -TimeoutSec 2 -ErrorAction Stop
        @{ Online = $true; Port = $Port; Name = $Name; Response = $response.StatusCode }
    } catch {
        @{ Online = $false; Port = $Port; Name = $Name }
    }
}

function Show-Dashboard {
    Clear-Host
    
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    
    Write-Host @"

╔═══════════════════════════════════════════════════════════════════╗
║                    RAWRZ SYSTEM DASHBOARD                         ║
║                  Autonomous AI Ecosystem Status                   ║
╚═══════════════════════════════════════════════════════════════════╝

[TIMESTAMP] $timestamp

"@ -ForegroundColor Cyan

    # ============================================================================
    # CORE COMPONENTS
    # ============================================================================
    
    Write-Host "[CORE COMPONENTS]" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    $components = @(
        @{ Name = "RawrZ-Agent.ps1"; Description = "Master agent logic" },
        @{ Name = "RawrZ-AgentInjector.ps1"; Description = "Shim layer generator" },
        @{ Name = "RawrZ-ChatGPT.ps1"; Description = "4-tier AI fallback" },
        @{ Name = "RawrZ-ChatGPT-Agentic.ps1"; Description = "Agentic AI system" },
        @{ Name = "RawrZ-MAX-Downloader.ps1"; Description = "GGUF model manager" },
        @{ Name = "RawrZ-MAX-Inference.ps1"; Description = "Real inference engine" },
        @{ Name = "RawrZ-MAX-Cluster.ps1"; Description = "Multi-model cluster" },
        @{ Name = "RawrZ-Complete-Integration.ps1"; Description = "One-command setup" }
    )
    
    foreach ($comp in $components) {
        $status = Get-FileStatus -Path "$PSScriptRoot\$($comp.Name)"
        if ($status.Exists) {
            $sizeKB = [math]::Round($status.Size / 1KB, 1)
            Write-Host "  [OK] " -NoNewline -ForegroundColor Green
            Write-Host "$($comp.Name.PadRight(35)) " -NoNewline -ForegroundColor White
            Write-Host "$($status.Lines) lines, $sizeKB KB" -ForegroundColor Gray
            if (-not $Compact) {
                Write-Host "       $($comp.Description)" -ForegroundColor DarkGray
            }
        } else {
            Write-Host "  [--] " -NoNewline -ForegroundColor Red
            Write-Host "$($comp.Name.PadRight(35)) " -NoNewline -ForegroundColor White
            Write-Host "NOT FOUND" -ForegroundColor Red
        }
    }
    
    Write-Host ""
    
    # ============================================================================
    # AI BRAINS
    # ============================================================================
    
    Write-Host "[AI BRAINS]" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    $brains = @(
        @{ Port = 11437; Name = "MAX Local"; Description = "Offline GGUF inference" },
        @{ Port = 11438; Name = "ChatGPT Bridge"; Description = "OpenAI/Ollama proxy" },
        @{ Port = 11439; Name = "MAX Cluster"; Description = "5-model load balancer" },
        @{ Port = 11434; Name = "MAX Inference"; Description = "Single model server" }
    )
    
    foreach ($brain in $brains) {
        $status = Get-ServerStatus -Port $brain.Port -Name $brain.Name
        if ($status.Online) {
            Write-Host "  [ON] " -NoNewline -ForegroundColor Green
            Write-Host "Port $($brain.Port) " -NoNewline -ForegroundColor White
            Write-Host "- $($brain.Name.PadRight(20))" -NoNewline -ForegroundColor Cyan
            Write-Host " ONLINE" -ForegroundColor Green
        } else {
            Write-Host "  [--] " -NoNewline -ForegroundColor DarkGray
            Write-Host "Port $($brain.Port) " -NoNewline -ForegroundColor White
            Write-Host "- $($brain.Name.PadRight(20))" -NoNewline -ForegroundColor Gray
            Write-Host " offline" -ForegroundColor DarkGray
        }
        if (-not $Compact) {
            Write-Host "       $($brain.Description)" -ForegroundColor DarkGray
        }
    }
    
    Write-Host ""
    
    # ============================================================================
    # OFFLINE MODE
    # ============================================================================
    
    Write-Host "[OFFLINE MODE]" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    $scriptedStatus = Get-FileStatus -Path "$PSScriptRoot\RawrZ-ChatGPT.ps1"
    if ($scriptedStatus.Exists) {
        Write-Host "  [OK] " -NoNewline -ForegroundColor Green
        Write-Host "Scripted fallback      " -NoNewline -ForegroundColor White
        Write-Host "ALWAYS AVAILABLE" -ForegroundColor Green
        if (-not $Compact) {
            Write-Host "       Rule-based patterns, instant response, zero dependencies" -ForegroundColor DarkGray
        }
    }
    
    Write-Host ""
    
    # ============================================================================
    # AGENTIC LAYER
    # ============================================================================
    
    Write-Host "[AGENTIC LAYER]" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    # Check for Universal tools
    $universalTools = Get-ChildItem -Path $PSScriptRoot -Filter "Universal-*.ps1" -File -ErrorAction SilentlyContinue
    $agenticProxies = Get-ChildItem -Path $PSScriptRoot -Filter "*.Agent.ps1" -File -ErrorAction SilentlyContinue
    $aliasFile = Get-FileStatus -Path "$PSScriptRoot\RawrZ-Agentic-Aliases.ps1"
    
    Write-Host "  Universal tools found: $($universalTools.Count)" -ForegroundColor White
    Write-Host "  Agentic proxies:       $($agenticProxies.Count)" -ForegroundColor $(if ($agenticProxies.Count -gt 0) { "Green" } else { "Yellow" })
    Write-Host "  Alias file:            $(if ($aliasFile.Exists) { 'Present' } else { 'Not created' })" -ForegroundColor $(if ($aliasFile.Exists) { "Green" } else { "Yellow" })
    
    if ($agenticProxies.Count -eq 0) {
        Write-Host "`n  [ACTION] Run: .\RawrZ-AgentInjector.ps1" -ForegroundColor Yellow
    } else {
        Write-Host "  [OK] " -NoNewline -ForegroundColor Green
        Write-Host "Agentic layer active on $($agenticProxies.Count) tools" -ForegroundColor Green
    }
    
    Write-Host ""
    
    # ============================================================================
    # MODELS
    # ============================================================================
    
    Write-Host "[DOWNLOADED MODELS]" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    $modelPaths = @(
        "$PSScriptRoot\models",
        "$PSScriptRoot\max-cluster"
    )
    
    $totalModels = 0
    $totalSize = 0
    
    foreach ($modelPath in $modelPaths) {
        if (Test-Path $modelPath) {
            $models = Get-ChildItem -Path $modelPath -Filter "*.gguf" -File -ErrorAction SilentlyContinue
            foreach ($model in $models) {
                $totalModels++
                $totalSize += $model.Length
                $sizeGB = [math]::Round($model.Length / 1GB, 2)
                Write-Host "  [OK] " -NoNewline -ForegroundColor Green
                Write-Host "$($model.Name.PadRight(40))" -NoNewline -ForegroundColor White
                Write-Host " $sizeGB GB" -ForegroundColor Cyan
            }
        }
    }
    
    if ($totalModels -eq 0) {
        Write-Host "  [--] No models downloaded yet" -ForegroundColor Yellow
        Write-Host "  [ACTION] Run: .\RawrZ-MAX-Downloader.ps1 -Model llama3.2:3b-q4_0" -ForegroundColor Yellow
    } else {
        $totalSizeGB = [math]::Round($totalSize / 1GB, 2)
        Write-Host "`n  Total: $totalModels models, $totalSizeGB GB" -ForegroundColor Cyan
    }
    
    Write-Host ""
    
    # ============================================================================
    # DOCUMENTATION
    # ============================================================================
    
    Write-Host "[DOCUMENTATION]" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    $docs = @(
        "RAWRZ-MASTER-SUMMARY.md",
        "RAWRZ-QUICKSTART-5-MINUTES.md",
        "MAX-INFERENCE-COMPLETE.md",
        "MAX-DOWNLOADER-GUIDE.md",
        "COMPLETE-AI-ECOSYSTEM-SUMMARY.txt"
    )
    
    $docsFound = 0
    foreach ($doc in $docs) {
        $status = Get-FileStatus -Path "$PSScriptRoot\$doc"
        if ($status.Exists) {
            $docsFound++
            if (-not $Compact) {
                $sizeKB = [math]::Round($status.Size / 1KB, 1)
                Write-Host "  [OK] " -NoNewline -ForegroundColor Green
                Write-Host "$($doc.PadRight(40))" -NoNewline -ForegroundColor White
                Write-Host " $sizeKB KB" -ForegroundColor Gray
            }
        }
    }
    
    Write-Host "  Documentation files: $docsFound/$($docs.Count)" -ForegroundColor Cyan
    
    Write-Host ""
    
    # ============================================================================
    # SYSTEM HEALTH
    # ============================================================================
    
    Write-Host "[SYSTEM HEALTH]" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    # PowerShell version
    Write-Host "  PowerShell: $($PSVersionTable.PSVersion.ToString())" -ForegroundColor White
    
    # OS
    $os = if ($IsWindows) { "Windows" } elseif ($IsLinux) { "Linux" } else { "macOS" }
    Write-Host "  Platform:   $os" -ForegroundColor White
    
    # Check for llama.dll
    $llamaDll = if ($IsWindows) { "llama.dll" } elseif ($IsLinux) { "libllama.so" } else { "libllama.dylib" }
    $hasLlama = Test-Path "$PSScriptRoot\$llamaDll"
    Write-Host "  Native AI:  $(if ($hasLlama) { 'Available (llama.cpp)' } else { 'Not installed (optional)' })" -ForegroundColor $(if ($hasLlama) { "Green" } else { "Yellow" })
    
    # Disk space
    $drive = (Get-Item $PSScriptRoot).PSDrive
    if ($drive) {
        $freeGB = [math]::Round($drive.Free / 1GB, 2)
        Write-Host "  Disk free:  $freeGB GB" -ForegroundColor $(if ($freeGB -gt 10) { "Green" } elseif ($freeGB -gt 5) { "Yellow" } else { "Red" })
    }
    
    Write-Host ""
    
    # ============================================================================
    # QUICK ACTIONS
    # ============================================================================
    
    Write-Host "[QUICK ACTIONS]" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    $actions = @()
    
    if ($agenticProxies.Count -eq 0 -and $universalTools.Count -gt 0) {
        $actions += @{ Cmd = ".\RawrZ-AgentInjector.ps1"; Desc = "Inject agentic layer" }
    }
    
    if ($totalModels -eq 0) {
        $actions += @{ Cmd = ".\RawrZ-MAX-Downloader.ps1 -Model llama3.2:3b-q4_0"; Desc = "Download model (2 GB)" }
    }
    
    $maxServer = Get-ServerStatus -Port 11437 -Name "MAX"
    if (-not $maxServer.Online -and $totalModels -gt 0) {
        $actions += @{ Cmd = ".\RawrZ-MAX-Inference.ps1 -Serve -Model <model>"; Desc = "Start MAX server" }
    }
    
    if ($actions.Count -eq 0) {
        Write-Host "  [OK] System fully operational!" -ForegroundColor Green
        Write-Host "  Use: . .\RawrZ-Agentic-Aliases.ps1" -ForegroundColor Cyan
        Write-Host "  Then: Universal-Build-System MyApp Rust" -ForegroundColor Cyan
    } else {
        foreach ($action in $actions) {
            Write-Host "  [TODO] " -NoNewline -ForegroundColor Yellow
            Write-Host "$($action.Desc)" -ForegroundColor White
            Write-Host "         $($action.Cmd)" -ForegroundColor Gray
        }
    }
    
    Write-Host ""
    
    # ============================================================================
    # STATUS SUMMARY
    # ============================================================================
    
    $componentsOK = ($components | Where-Object { (Get-FileStatus "$PSScriptRoot\$($_.Name)").Exists }).Count
    $brainsOnline = ($brains | Where-Object { (Get-ServerStatus -Port $_.Port -Name $_.Name).Online }).Count
    $agenticReady = $agenticProxies.Count -gt 0
    $modelsReady = $totalModels -gt 0
    
    $readiness = 0
    $readiness += if ($componentsOK -eq $components.Count) { 25 } else { 0 }
    $readiness += if ($brainsOnline -gt 0) { 25 } else { 0 }
    $readiness += if ($agenticReady) { 25 } else { 0 }
    $readiness += if ($modelsReady) { 25 } else { 0 }
    
    Write-Host "╔═══════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║                        READINESS SCORE                            ║" -ForegroundColor Cyan
    Write-Host "╚═══════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
    
    $color = if ($readiness -ge 75) { "Green" } elseif ($readiness -ge 50) { "Yellow" } else { "Red" }
    
    Write-Host "`n  Components:  $componentsOK/$($components.Count)" -ForegroundColor White
    Write-Host "  AI Brains:   $brainsOnline/$($brains.Count) online" -ForegroundColor White
    Write-Host "  Agentic:     $(if ($agenticReady) { 'Enabled' } else { 'Not enabled' })" -ForegroundColor White
    Write-Host "  Models:      $totalModels downloaded" -ForegroundColor White
    
    Write-Host "`n  Overall: $readiness% ready" -ForegroundColor $color
    
    if ($readiness -eq 100) {
        Write-Host "`n  [SUCCESS] System is fully operational!" -ForegroundColor Green
    } elseif ($readiness -ge 50) {
        Write-Host "`n  [PROGRESS] System partially ready" -ForegroundColor Yellow
    } else {
        Write-Host "`n  [SETUP] Complete setup steps above" -ForegroundColor Yellow
    }
    
    Write-Host ""
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================

if ($Watch) {
    Write-Host "[INFO] Starting dashboard in watch mode (refresh every $RefreshSeconds seconds)" -ForegroundColor Cyan
    Write-Host "[INFO] Press Ctrl+C to stop" -ForegroundColor Gray
    Write-Host ""
    
    while ($true) {
        Show-Dashboard
        Start-Sleep -Seconds $RefreshSeconds
    }
}
else {
    Show-Dashboard
    
    Write-Host "[INFO] Run with -Watch to monitor in real-time" -ForegroundColor Gray
    Write-Host ""
}

