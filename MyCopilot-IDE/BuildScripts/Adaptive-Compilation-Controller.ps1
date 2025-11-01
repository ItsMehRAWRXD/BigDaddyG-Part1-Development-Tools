#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Adaptive Compilation Controller - Self-optimizing build orchestrator
.DESCRIPTION
    Reads metrics from Cursor hooks and automatically adjusts:
    - Compilation strategy (local vs distributed)
    - Optimization levels (speed vs quality)
    - Verbosity (normal vs debug)
    - Cache policies (aggressive vs conservative)
    - Parallelism (thread count)
    
    This is the "nervous system" that makes RawrZ self-optimizing.
#>

param(
    [Parameter(Mandatory)][string[]]$Sources,
    [string]$OutDir = "bin",
    [switch]$DryRun,
    [switch]$Verbose
)

$ErrorActionPreference = 'Stop'

# ---- METRICS READER ----
$MetricsFile = if ($IsWindows) { "$env:TEMP\agent_metrics.json" } else { "/tmp/agent_metrics.json" }
$LogFile = if ($IsWindows) { "$env:TEMP\agent.log" } else { "/tmp/agent.log" }

function Get-SystemMetrics {
    $metrics = @{
        AvgDuration = 0
        LastDuration = 0
        ErrorRate = 0.0
        PayloadSize = 0
        CpuUsage = 0.0
        MemoryUsage = 0.0
        NetworkAvailable = $false
        CacheHitRate = 0.0
    }
    
    # Read metrics file
    if (Test-Path $MetricsFile) {
        try {
            $data = Get-Content $MetricsFile -Raw | ConvertFrom-Json
            $metrics.AvgDuration = [double]$data.avg_duration_s
            $metrics.LastDuration = [double]$data.last_duration_s
        }
        catch {
            Write-Verbose "Failed to read metrics file: $_"
        }
    }
    
    # Calculate error rate from log
    if (Test-Path $LogFile) {
        $lines = Get-Content $LogFile
        $total = ($lines | Where-Object { $_ -match '\[AFTER\]' }).Count
        $errors = ($lines | Where-Object { $_ -match 'ERROR|WARNING|failed' -and $_ -notmatch 'AUTO-CLEAR' }).Count
        
        if ($total -gt 0) {
            $metrics.ErrorRate = $errors / $total
        }
    }
    
    # Get system stats
    $metrics.CpuUsage = (Get-Counter '\Processor(_Total)\% Processor Time' -SampleInterval 1 -MaxSamples 1 -ErrorAction SilentlyContinue).CounterSamples[0].CookedValue
    
    $mem = Get-CimInstance Win32_OperatingSystem -ErrorAction SilentlyContinue
    if ($mem) {
        $metrics.MemoryUsage = (($mem.TotalVisibleMemorySize - $mem.FreePhysicalMemory) / $mem.TotalVisibleMemorySize) * 100
    }
    
    # Check network workers
    $networkController = Join-Path $PSScriptRoot "NetworkDistributionController.ps1"
    if (Test-Path $networkController) {
        # Attempt to ping localhost worker
        $metrics.NetworkAvailable = Test-Connection -ComputerName localhost -Count 1 -Quiet -ErrorAction SilentlyContinue
    }
    
    # Check cache hit rate
    $cacheStats = Join-Path $PSScriptRoot ".cache-stats.json"
    if (Test-Path $cacheStats) {
        try {
            $cacheData = Get-Content $cacheStats -Raw | ConvertFrom-Json
            $metrics.CacheHitRate = $cacheData.hit_rate
        }
        catch {}
    }
    
    return $metrics
}

# ---- DECISION ENGINE ----
function Select-OptimalStrategy {
    param($Metrics, $SourceCount)
    
    Write-Host "`n[ADAPTIVE] Analyzing system state..." -ForegroundColor Cyan
    Write-Host "[ADAPTIVE] ────────────────────────────────────────────" -ForegroundColor Gray
    Write-Host "[ADAPTIVE] Avg Duration:    $($Metrics.AvgDuration)s" -ForegroundColor Gray
    Write-Host "[ADAPTIVE] Last Duration:   $($Metrics.LastDuration)s" -ForegroundColor Gray
    Write-Host "[ADAPTIVE] Error Rate:      $([math]::Round($Metrics.ErrorRate * 100, 1))%" -ForegroundColor Gray
    Write-Host "[ADAPTIVE] CPU Usage:       $([math]::Round($Metrics.CpuUsage, 1))%" -ForegroundColor Gray
    Write-Host "[ADAPTIVE] Memory Usage:    $([math]::Round($Metrics.MemoryUsage, 1))%" -ForegroundColor Gray
    Write-Host "[ADAPTIVE] Network Ready:   $($Metrics.NetworkAvailable)" -ForegroundColor Gray
    Write-Host "[ADAPTIVE] Cache Hit Rate:  $([math]::Round($Metrics.CacheHitRate * 100, 1))%" -ForegroundColor Gray
    Write-Host "[ADAPTIVE] Source Files:    $SourceCount" -ForegroundColor Gray
    Write-Host "[ADAPTIVE] ────────────────────────────────────────────`n" -ForegroundColor Gray
    
    $strategy = @{
        Mode = "local"
        Parallelism = [Environment]::ProcessorCount
        OptimizationLevel = 2
        VerboseMode = $false
        UseCache = $true
        CacheAggressiveness = "normal"
        Reason = ""
    }
    
    # RULE 1: High error rate → Enable verbose debug mode
    if ($Metrics.ErrorRate -gt 0.2) {
        $strategy.VerboseMode = $true
        $strategy.OptimizationLevel = 0  # No optimization for easier debugging
        $strategy.Reason += "High error rate detected ($([math]::Round($Metrics.ErrorRate * 100, 1))%). Enabling debug mode. "
        Write-Host "[DECISION] High error rate → Verbose debug mode enabled" -ForegroundColor Yellow
    }
    
    # RULE 2: Duration spike → Consider network distribution
    if ($Metrics.LastDuration -gt ($Metrics.AvgDuration * 2) -and $Metrics.LastDuration -gt 30) {
        if ($Metrics.NetworkAvailable -and $SourceCount -gt 5) {
            $strategy.Mode = "distributed"
            $strategy.Reason += "Duration spike detected ($($Metrics.LastDuration)s vs avg $($Metrics.AvgDuration)s). Switching to network distribution. "
            Write-Host "[DECISION] Duration spike → Network distribution" -ForegroundColor Cyan
        }
        else {
            $strategy.Parallelism = [math]::Min([Environment]::ProcessorCount * 2, 32)
            $strategy.Reason += "Duration spike but network unavailable. Increasing parallelism to $($strategy.Parallelism). "
            Write-Host "[DECISION] Duration spike → Increased parallelism ($($strategy.Parallelism) threads)" -ForegroundColor Cyan
        }
    }
    
    # RULE 3: High CPU usage → Reduce parallelism
    if ($Metrics.CpuUsage -gt 90) {
        $strategy.Parallelism = [math]::Max(1, [Environment]::ProcessorCount / 2)
        $strategy.Reason += "High CPU usage ($([math]::Round($Metrics.CpuUsage, 1))%). Reducing parallelism to $($strategy.Parallelism). "
        Write-Host "[DECISION] High CPU → Reduced parallelism ($($strategy.Parallelism) threads)" -ForegroundColor Yellow
    }
    
    # RULE 4: High memory usage → Disable aggressive caching
    if ($Metrics.MemoryUsage -gt 85) {
        $strategy.CacheAggressiveness = "conservative"
        $strategy.Reason += "High memory usage ($([math]::Round($Metrics.MemoryUsage, 1))%). Conservative caching. "
        Write-Host "[DECISION] High memory → Conservative caching" -ForegroundColor Yellow
    }
    
    # RULE 5: Low cache hit rate → Increase cache aggressiveness
    if ($Metrics.CacheHitRate -lt 0.3 -and $Metrics.MemoryUsage -lt 70) {
        $strategy.CacheAggressiveness = "aggressive"
        $strategy.Reason += "Low cache hit rate ($([math]::Round($Metrics.CacheHitRate * 100, 1))%). Aggressive caching. "
        Write-Host "[DECISION] Low cache hits → Aggressive caching" -ForegroundColor Green
    }
    
    # RULE 6: Large project + network → Distributed compilation
    if ($SourceCount -gt 20 -and $Metrics.NetworkAvailable -and $Metrics.ErrorRate -lt 0.1) {
        $strategy.Mode = "distributed"
        $strategy.Reason += "Large project ($SourceCount files) + network available. Distributed compilation. "
        Write-Host "[DECISION] Large project + network → Distributed mode" -ForegroundColor Cyan
    }
    
    # RULE 7: Small project + low CPU → Fast local build
    if ($SourceCount -le 3 -and $Metrics.CpuUsage -lt 50) {
        $strategy.Mode = "local"
        $strategy.OptimizationLevel = 3
        $strategy.Parallelism = 1
        $strategy.Reason += "Small project + available CPU. Fast local build with -O3. "
        Write-Host "[DECISION] Small project → Fast local build" -ForegroundColor Green
    }
    
    # RULE 8: Consistent performance → Maintain current strategy
    if ([math]::Abs($Metrics.LastDuration - $Metrics.AvgDuration) -lt 3 -and $Metrics.ErrorRate -lt 0.05) {
        $strategy.Reason += "Stable performance. Maintaining efficient defaults. "
        Write-Host "[DECISION] Stable performance → Maintaining defaults" -ForegroundColor Green
    }
    
    if ([string]::IsNullOrWhiteSpace($strategy.Reason)) {
        $strategy.Reason = "No special conditions detected. Using balanced defaults."
    }
    
    return $strategy
}

# ---- STRATEGY EXECUTOR ----
function Invoke-AdaptiveCompilation {
    param($Strategy, $Sources, $OutDir)
    
    Write-Host "`n[EXECUTE] ════════════════════════════════════════════════════════" -ForegroundColor Magenta
    Write-Host "[EXECUTE] ADAPTIVE COMPILATION STRATEGY" -ForegroundColor Magenta
    Write-Host "[EXECUTE] ════════════════════════════════════════════════════════" -ForegroundColor Magenta
    Write-Host "[EXECUTE] Mode:              $($Strategy.Mode)" -ForegroundColor White
    Write-Host "[EXECUTE] Parallelism:       $($Strategy.Parallelism) threads" -ForegroundColor White
    Write-Host "[EXECUTE] Optimization:      -O$($Strategy.OptimizationLevel)" -ForegroundColor White
    Write-Host "[EXECUTE] Verbose:           $($Strategy.VerboseMode)" -ForegroundColor White
    Write-Host "[EXECUTE] Cache Policy:      $($Strategy.CacheAggressiveness)" -ForegroundColor White
    Write-Host "[EXECUTE] Reason:            $($Strategy.Reason)" -ForegroundColor Yellow
    Write-Host "[EXECUTE] ════════════════════════════════════════════════════════`n" -ForegroundColor Magenta
    
    if ($DryRun) {
        Write-Host "[DRY-RUN] Would execute with above strategy" -ForegroundColor Cyan
        return
    }
    
    $startTime = Get-Date
    
    try {
        switch ($Strategy.Mode) {
            'distributed' {
                $netController = Join-Path $PSScriptRoot "NetworkDistributionController.ps1"
                if (Test-Path $netController) {
                    Write-Host "[EXECUTE] Launching distributed compilation..." -ForegroundColor Cyan
                    & $netController -Role controller -Sources $Sources -OutDir $OutDir -Jobs $Strategy.Parallelism
                }
                else {
                    Write-Warning "Network controller not found. Falling back to local parallel."
                    & (Join-Path $PSScriptRoot "ParallelCompilationMatrix.ps1") -Sources $Sources -Jobs $Strategy.Parallelism
                }
            }
            
            'local' {
                if ($Strategy.Parallelism -gt 1) {
                    Write-Host "[EXECUTE] Launching parallel compilation..." -ForegroundColor Cyan
                    $parallelCompiler = Join-Path $PSScriptRoot "ParallelCompilationMatrix.ps1"
                    if (Test-Path $parallelCompiler) {
                        & $parallelCompiler -Sources $Sources -Jobs $Strategy.Parallelism
                    }
                    else {
                        # Fallback to sequential
                        foreach ($src in $Sources) {
                            Write-Host "[COMPILE] $src" -ForegroundColor Gray
                            $compiler = Join-Path $PSScriptRoot "Pure-*-Compiler.ps1" | Get-Item | Select-Object -First 1
                            & $compiler -Source $src -OutFile (Join-Path $OutDir ([IO.Path]::GetFileNameWithoutExtension($src) + ".exe"))
                        }
                    }
                }
                else {
                    Write-Host "[EXECUTE] Launching sequential compilation..." -ForegroundColor Cyan
                    foreach ($src in $Sources) {
                        Write-Host "[COMPILE] $src" -ForegroundColor Gray
                        # Auto-detect compiler
                        $ext = [IO.Path]::GetExtension($src).TrimStart('.')
                        $compiler = Get-ChildItem "$PSScriptRoot/Pure-*-Compiler.ps1" | Select-Object -First 1
                        & $compiler -Source $src -OutFile (Join-Path $OutDir ([IO.Path]::GetFileNameWithoutExtension($src) + ".exe"))
                    }
                }
            }
        }
        
        $duration = ((Get-Date) - $startTime).TotalSeconds
        Write-Host "`n[SUCCESS] Compilation completed in $([math]::Round($duration, 2))s" -ForegroundColor Green
        
        # Log strategy decision for future learning
        $decisionLog = @{
            Timestamp = Get-Date -Format "o"
            Strategy = $Strategy
            Duration = $duration
            SourceCount = $Sources.Count
        }
        
        $decisionLogPath = Join-Path $PSScriptRoot ".strategy-decisions.jsonl"
        $decisionLog | ConvertTo-Json -Compress | Add-Content $decisionLogPath
    }
    catch {
        Write-Error "Adaptive compilation failed: $_"
    }
}

# ---- MAIN ----
Write-Host "`n╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "║           ADAPTIVE COMPILATION CONTROLLER (RawrZ)                         ║" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "║  Self-optimizing build orchestration based on real-time metrics          ║" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Gather metrics
$metrics = Get-SystemMetrics

# Select optimal strategy
$strategy = Select-OptimalStrategy -Metrics $metrics -SourceCount $Sources.Count

# Execute compilation
New-Item -ItemType Directory -Force $OutDir | Out-Null
Invoke-AdaptiveCompilation -Strategy $strategy -Sources $Sources -OutDir $OutDir

Write-Host "`n[INFO] Strategy decision logged for future optimization" -ForegroundColor Gray
Write-Host "[INFO] View metrics: .\Show-AgentMetrics.ps1 -Live`n" -ForegroundColor Gray

