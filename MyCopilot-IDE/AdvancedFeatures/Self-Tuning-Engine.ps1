#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Self-Tuning Engine - Continuous optimization and learning
.DESCRIPTION
    Background service that monitors metrics and learns from compilation patterns.
    Automatically adjusts system behavior based on historical performance.
    
    This is the "autonomic nervous system" - it never stops learning.
#>

param(
    [int]$Interval = 60,  # Check interval in seconds
    [switch]$Daemon,
    [switch]$Once
)

$ErrorActionPreference = 'Stop'

# ---- LEARNING DATABASE ----
$LearningDB = Join-Path $PSScriptRoot ".learning-db.json"
$MetricsFile = if ($IsWindows) { "$env:TEMP\agent_metrics.json" } else { "/tmp/agent_metrics.json" }
$DecisionLog = Join-Path $PSScriptRoot ".strategy-decisions.jsonl"

function Initialize-LearningDB {
    if (-not (Test-Path $LearningDB)) {
        $db = @{
            Version = "1.0"
            CreatedAt = Get-Date -Format "o"
            TotalDecisions = 0
            SuccessfulDecisions = 0
            FailedDecisions = 0
            Patterns = @{
                ErrorRate = @{
                    Threshold = 0.2
                    Actions = @("enable_verbose", "reduce_optimization")
                }
                DurationSpike = @{
                    Multiplier = 2.0
                    MinDuration = 30
                    Actions = @("switch_to_distributed", "increase_parallelism")
                }
                HighCPU = @{
                    Threshold = 90
                    Actions = @("reduce_parallelism")
                }
                HighMemory = @{
                    Threshold = 85
                    Actions = @("conservative_caching")
                }
                LowCacheHitRate = @{
                    Threshold = 0.3
                    Actions = @("aggressive_caching")
                }
            }
            PerformanceHistory = @()
        }
        
        $db | ConvertTo-Json -Depth 10 | Set-Content $LearningDB
        Write-Host "[INIT] Learning database initialized" -ForegroundColor Green
    }
}

function Get-LearningDB {
    if (Test-Path $LearningDB) {
        return Get-Content $LearningDB -Raw | ConvertFrom-Json
    }
    return $null
}

function Update-LearningDB {
    param($Updates)
    
    $db = Get-LearningDB
    
    foreach ($key in $Updates.Keys) {
        $db.$key = $Updates[$key]
    }
    
    $db | ConvertTo-Json -Depth 10 | Set-Content $LearningDB
}

# ---- PATTERN ANALYSIS ----
function Analyze-Decisions {
    if (-not (Test-Path $DecisionLog)) {
        return $null
    }
    
    $decisions = Get-Content $DecisionLog | ForEach-Object {
        $_ | ConvertFrom-Json
    }
    
    if ($decisions.Count -eq 0) {
        return $null
    }
    
    $analysis = @{
        TotalDecisions = $decisions.Count
        AverageDuration = ($decisions | Measure-Object -Property Duration -Average).Average
        StrategyDistribution = $decisions | Group-Object -Property { $_.Strategy.Mode } | ForEach-Object {
            @{
                Mode = $_.Name
                Count = $_.Count
                AvgDuration = ($_.Group | Measure-Object -Property Duration -Average).Average
            }
        }
        OptimizationDistribution = $decisions | Group-Object -Property { $_.Strategy.OptimizationLevel } | ForEach-Object {
            @{
                Level = $_.Name
                Count = $_.Count
                AvgDuration = ($_.Group | Measure-Object -Property Duration -Average).Average
            }
        }
        RecentTrend = $null
    }
    
    # Analyze recent trend (last 10 decisions)
    $recent = $decisions | Select-Object -Last 10
    if ($recent.Count -ge 5) {
        $firstHalf = $recent | Select-Object -First ([math]::Floor($recent.Count / 2))
        $secondHalf = $recent | Select-Object -Last ([math]::Ceiling($recent.Count / 2))
        
        $firstAvg = ($firstHalf | Measure-Object -Property Duration -Average).Average
        $secondAvg = ($secondHalf | Measure-Object -Property Duration -Average).Average
        
        if ($secondAvg -lt $firstAvg * 0.9) {
            $analysis.RecentTrend = "improving"
        }
        elseif ($secondAvg -gt $firstAvg * 1.1) {
            $analysis.RecentTrend = "degrading"
        }
        else {
            $analysis.RecentTrend = "stable"
        }
    }
    
    return $analysis
}

# ---- THRESHOLD TUNING ----
function Tune-Thresholds {
    param($Analysis)
    
    if (-not $Analysis) {
        return
    }
    
    $db = Get-LearningDB
    $updates = @{}
    
    # If distributed mode is consistently faster, lower the threshold for switching
    $distStrategy = $Analysis.StrategyDistribution | Where-Object { $_.Mode -eq 'distributed' }
    $localStrategy = $Analysis.StrategyDistribution | Where-Object { $_.Mode -eq 'local' }
    
    if ($distStrategy -and $localStrategy -and $distStrategy.AvgDuration -lt $localStrategy.AvgDuration * 0.8) {
        # Distributed is significantly faster - make it easier to trigger
        $oldMultiplier = $db.Patterns.DurationSpike.Multiplier
        $newMultiplier = [math]::Max(1.5, $oldMultiplier - 0.1)
        
        if ($newMultiplier -ne $oldMultiplier) {
            $db.Patterns.DurationSpike.Multiplier = $newMultiplier
            Write-Host "[LEARN] Adjusted duration spike multiplier: $oldMultiplier → $newMultiplier" -ForegroundColor Yellow
            $updates["Patterns"] = $db.Patterns
        }
    }
    
    # If recent trend is improving, we're tuning well
    if ($Analysis.RecentTrend -eq 'improving') {
        Write-Host "[LEARN] Recent trend: IMPROVING - thresholds are well-tuned" -ForegroundColor Green
    }
    elseif ($Analysis.RecentTrend -eq 'degrading') {
        Write-Host "[LEARN] Recent trend: DEGRADING - considering threshold adjustments" -ForegroundColor Red
        
        # Be more aggressive about error detection
        $oldThreshold = $db.Patterns.ErrorRate.Threshold
        $newThreshold = [math]::Max(0.1, $oldThreshold - 0.05)
        
        if ($newThreshold -ne $oldThreshold) {
            $db.Patterns.ErrorRate.Threshold = $newThreshold
            Write-Host "[LEARN] Lowered error rate threshold: $oldThreshold → $newThreshold" -ForegroundColor Yellow
            $updates["Patterns"] = $db.Patterns
        }
    }
    
    # Update statistics
    $updates["TotalDecisions"] = $Analysis.TotalDecisions
    $updates["PerformanceHistory"] = $db.PerformanceHistory + @(@{
        Timestamp = Get-Date -Format "o"
        AverageDuration = $Analysis.AverageDuration
        Trend = $Analysis.RecentTrend
    }) | Select-Object -Last 100  # Keep last 100 samples
    
    if ($updates.Count -gt 0) {
        Update-LearningDB $updates
    }
}

# ---- ANOMALY DETECTION ----
function Detect-Anomalies {
    $db = Get-LearningDB
    
    if ($db.PerformanceHistory.Count -lt 10) {
        return @()
    }
    
    $recent = $db.PerformanceHistory | Select-Object -Last 10
    $durations = $recent | ForEach-Object { $_.AverageDuration }
    
    $avg = ($durations | Measure-Object -Average).Average
    $stdDev = [math]::Sqrt(($durations | ForEach-Object { [math]::Pow($_ - $avg, 2) } | Measure-Object -Average).Average)
    
    $anomalies = @()
    
    $latest = $recent[-1].AverageDuration
    if ([math]::Abs($latest - $avg) -gt (2 * $stdDev)) {
        $anomalies += @{
            Type = "DurationAnomaly"
            Value = $latest
            Expected = $avg
            Severity = if ($latest -gt $avg) { "high" } else { "low" }
            Message = "Duration anomaly detected: $([math]::Round($latest, 2))s vs expected $([math]::Round($avg, 2))s"
        }
    }
    
    return $anomalies
}

# ---- RECOMMENDATION ENGINE ----
function Get-Recommendations {
    param($Analysis, $Anomalies)
    
    $recommendations = @()
    
    if (-not $Analysis) {
        return $recommendations
    }
    
    # Recommend based on strategy distribution
    $mostUsed = $Analysis.StrategyDistribution | Sort-Object -Property Count -Descending | Select-Object -First 1
    $fastest = $Analysis.StrategyDistribution | Sort-Object -Property AvgDuration | Select-Object -First 1
    
    if ($mostUsed.Mode -ne $fastest.Mode) {
        $recommendations += @{
            Type = "StrategyOptimization"
            Priority = "medium"
            Message = "Consider using '$($fastest.Mode)' mode more often (avg duration: $([math]::Round($fastest.AvgDuration, 2))s vs $([math]::Round($mostUsed.AvgDuration, 2))s)"
            Action = "Adjust project structure or thresholds to favor $($fastest.Mode) mode"
        }
    }
    
    # Recommend based on optimization level
    $optLevels = $Analysis.OptimizationDistribution | Sort-Object -Property AvgDuration
    if ($optLevels.Count -gt 1) {
        $fastestOpt = $optLevels[0]
        $recommendations += @{
            Type = "OptimizationLevel"
            Priority = "low"
            Message = "Optimization level -O$($fastestOpt.Level) has fastest average duration ($([math]::Round($fastestOpt.AvgDuration, 2))s)"
            Action = "Consider defaulting to -O$($fastestOpt.Level) for development builds"
        }
    }
    
    # Recommend based on anomalies
    foreach ($anomaly in $Anomalies) {
        if ($anomaly.Severity -eq 'high') {
            $recommendations += @{
                Type = "AnomalyResponse"
                Priority = "high"
                Message = $anomaly.Message
                Action = "Investigate recent changes or consider enabling distributed builds"
            }
        }
    }
    
    # Recommend based on trend
    if ($Analysis.RecentTrend -eq 'degrading') {
        $recommendations += @{
            Type = "TrendAlert"
            Priority = "high"
            Message = "Performance is degrading in recent builds"
            Action = "Review recent code changes, check system resources, or clear caches"
        }
    }
    
    return $recommendations
}

# ---- MONITORING LOOP ----
function Start-MonitoringLoop {
    Write-Host "`n╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║                                                                           ║" -ForegroundColor Cyan
    Write-Host "║              SELF-TUNING ENGINE (RawrZ)                                   ║" -ForegroundColor Cyan
    Write-Host "║                                                                           ║" -ForegroundColor Cyan
    Write-Host "║  Autonomous learning and optimization service                             ║" -ForegroundColor Cyan
    Write-Host "║                                                                           ║" -ForegroundColor Cyan
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan
    
    Initialize-LearningDB
    
    if ($Once) {
        $iterations = 1
    }
    else {
        $iterations = -1  # Infinite
        Write-Host "[INFO] Running in continuous mode (Ctrl+C to stop)" -ForegroundColor Yellow
        Write-Host "[INFO] Check interval: ${Interval}s`n" -ForegroundColor Gray
    }
    
    $iteration = 0
    
    while ($iterations -eq -1 -or $iteration -lt $iterations) {
        $iteration++
        
        Write-Host "[CYCLE] ═══════════════════════════════════════════════════════ $iteration" -ForegroundColor Magenta
        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] Analyzing system state..." -ForegroundColor Cyan
        
        # Analyze past decisions
        $analysis = Analyze-Decisions
        
        if ($analysis) {
            Write-Host "[ANALYSIS] Total decisions: $($analysis.TotalDecisions)" -ForegroundColor White
            Write-Host "[ANALYSIS] Average duration: $([math]::Round($analysis.AverageDuration, 2))s" -ForegroundColor White
            Write-Host "[ANALYSIS] Recent trend: $($analysis.RecentTrend)" -ForegroundColor $(
                switch ($analysis.RecentTrend) {
                    'improving' { 'Green' }
                    'degrading' { 'Red' }
                    'stable' { 'Yellow' }
                    default { 'Gray' }
                }
            )
            
            # Show strategy distribution
            Write-Host "`n[STRATEGIES]" -ForegroundColor Cyan
            foreach ($strat in $analysis.StrategyDistribution) {
                Write-Host "  $($strat.Mode): $($strat.Count) uses, avg $([math]::Round($strat.AvgDuration, 2))s" -ForegroundColor Gray
            }
            
            # Tune thresholds based on learning
            Write-Host "`n[TUNING]" -ForegroundColor Yellow
            Tune-Thresholds $analysis
            
            # Detect anomalies
            $anomalies = Detect-Anomalies
            if ($anomalies.Count -gt 0) {
                Write-Host "`n[ANOMALIES]" -ForegroundColor Red
                foreach ($anomaly in $anomalies) {
                    Write-Host "  [$($anomaly.Type)] $($anomaly.Message)" -ForegroundColor Red
                }
            }
            
            # Generate recommendations
            $recommendations = Get-Recommendations -Analysis $analysis -Anomalies $anomalies
            if ($recommendations.Count -gt 0) {
                Write-Host "`n[RECOMMENDATIONS]" -ForegroundColor Green
                foreach ($rec in $recommendations) {
                    $color = switch ($rec.Priority) {
                        'high' { 'Red' }
                        'medium' { 'Yellow' }
                        'low' { 'Green' }
                        default { 'White' }
                    }
                    Write-Host "  [$($rec.Priority.ToUpper())] $($rec.Message)" -ForegroundColor $color
                    Write-Host "    → $($rec.Action)" -ForegroundColor Gray
                }
            }
        }
        else {
            Write-Host "[INFO] No decisions logged yet - system learning in progress" -ForegroundColor Gray
        }
        
        Write-Host "`n[$(Get-Date -Format 'HH:mm:ss')] Cycle complete. Next check in ${Interval}s`n" -ForegroundColor Gray
        
        if ($iterations -eq -1) {
            Start-Sleep -Seconds $Interval
        }
        else {
            break
        }
    }
}

# ---- MAIN ----
Start-MonitoringLoop

