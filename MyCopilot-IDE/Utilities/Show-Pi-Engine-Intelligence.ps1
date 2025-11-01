#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Visualize Pi-Engine Intelligence Evolution
    
.DESCRIPTION
    Shows real-time intelligence metrics:
    - Backend performance curves
    - Learning weight evolution
    - Dependency graph complexity
    - SharedBus activity
#>

param(
    [switch]$Live,      # Live monitoring mode
    [switch]$History,   # Show historical trends
    [int]$Refresh = 5   # Refresh interval in seconds
)

$ErrorActionPreference = 'Continue'

function Show-BenchmarkData {
    if (-not (Test-Path "D:\PiEngine-Benchmark.json")) {
        Write-Host "[INFO] No benchmark data yet. Run with -Benchmark flag." -ForegroundColor Yellow
        return
    }
    
    $data = Get-Content "D:\PiEngine-Benchmark.json" -Raw | ConvertFrom-Json
    
    Write-Host ""
    Write-Host "╔═══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║                       BACKEND PERFORMANCE VISUALIZATION                       ║" -ForegroundColor Cyan
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Last Benchmark: $($data.Timestamp)" -ForegroundColor Gray
    Write-Host ""
    
    # Calculate average scores
    $scores = @{}
    foreach ($backendProp in $data.Results.PSObject.Properties) {
        $backend = $backendProp.Name
        $tests = $backendProp.Value
        
        $backendScores = @()
        foreach ($testProp in $tests.PSObject.Properties) {
            if ($testProp.Value.Score) {
                $backendScores += $testProp.Value.Score
            }
        }
        
        if ($backendScores.Count -gt 0) {
            $avg = ($backendScores | Measure-Object -Average).Average
            $scores[$backend] = $avg
        }
    }
    
    # Sort and display
    $sorted = $scores.GetEnumerator() | Sort-Object Value -Descending
    
    Write-Host "Backend Performance Scores (Higher = Better):" -ForegroundColor Yellow
    Write-Host ""
    
    $maxScore = ($sorted | Select-Object -First 1).Value
    
    foreach ($entry in $sorted) {
        $backend = $entry.Key
        $score = $entry.Value
        $percentage = ($score / $maxScore) * 100
        $barLength = [math]::Round($percentage / 5)
        $bar = "█" * $barLength
        
        $color = if ($percentage -ge 90) { 'Green' } elseif ($percentage -ge 70) { 'Yellow' } else { 'Red' }
        
        Write-Host "  $($backend.PadRight(12)) " -NoNewline
        Write-Host "$([math]::Round($score, 1))".PadLeft(6) -NoNewline -ForegroundColor $color
        Write-Host "  $bar" -ForegroundColor $color
    }
    
    Write-Host ""
    Write-Host "🏆 Performance Leader: $($sorted[0].Key) ($([math]::Round($sorted[0].Value, 1)))" -ForegroundColor Green
    Write-Host "📊 Average Score: $([math]::Round(($scores.Values | Measure-Object -Average).Average, 1))" -ForegroundColor Cyan
    Write-Host ""
}

function Show-LearningState {
    if (-not (Test-Path "D:\PiEngine-State.json")) {
        Write-Host "[INFO] No learning state yet. Run with -Learn flag." -ForegroundColor Yellow
        return
    }
    
    $state = Get-Content "D:\PiEngine-State.json" -Raw | ConvertFrom-Json
    
    Write-Host ""
    Write-Host "╔═══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
    Write-Host "║                        LEARNING EVOLUTION ANALYSIS                            ║" -ForegroundColor Magenta
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
    Write-Host ""
    Write-Host "Total Executions: $($state.ExecutionCount)" -ForegroundColor Yellow
    Write-Host "Last Updated: $($state.LastUpdated)" -ForegroundColor Gray
    Write-Host "State Version: $($state.Version)" -ForegroundColor Gray
    Write-Host ""
    
    if ($state.BackendWeights) {
        Write-Host "Backend Learning Weights (Computational Personality):" -ForegroundColor Yellow
        Write-Host ""
        
        $weights = @{}
        foreach ($prop in $state.BackendWeights.PSObject.Properties) {
            $weights[$prop.Name] = $prop.Value
        }
        
        $sorted = $weights.GetEnumerator() | Sort-Object Value -Descending
        
        foreach ($entry in $sorted) {
            $backend = $entry.Key
            $weight = $entry.Value
            $barLength = [math]::Min([math]::Round($weight * 20), 20)
            $bar = "█" * $barLength
            
            $color = if ($weight -gt 1.2) { 'Green' } elseif ($weight -lt 0.8) { 'Red' } else { 'Yellow' }
            
            Write-Host "  $($backend.PadRight(12)) " -NoNewline
            Write-Host "$([math]::Round($weight, 3))".PadLeft(6) -NoNewline -ForegroundColor $color
            Write-Host "  $bar" -ForegroundColor $color
        }
        
        Write-Host ""
        Write-Host "💡 Interpretation:" -ForegroundColor Cyan
        Write-Host "   > 1.0 = Favored (better than baseline)" -ForegroundColor Green
        Write-Host "   = 1.0 = Neutral (baseline performance)" -ForegroundColor Yellow
        Write-Host "   < 1.0 = Deprioritized (worse than baseline)" -ForegroundColor Red
        Write-Host ""
    }
}

function Show-SharedBusActivity {
    if (-not (Test-Path "D:\PiEngine-SharedBus.json")) {
        Write-Host "[INFO] No SharedBus data yet. Run with -SharedBus flag." -ForegroundColor Yellow
        return
    }
    
    $bus = Get-Content "D:\PiEngine-SharedBus.json" -Raw | ConvertFrom-Json
    
    Write-Host ""
    Write-Host "╔═══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "║                       CROSS-BACKEND SHARED MEMORY BUS                         ║" -ForegroundColor Green
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Green
    Write-Host ""
    Write-Host "Last Activity: $($bus.Timestamp)" -ForegroundColor Gray
    Write-Host ""
    
    $symbolCount = 0
    $serializedCount = 0
    
    if ($bus.Symbols) {
        foreach ($prop in $bus.Symbols.PSObject.Properties) {
            $symbolCount++
            if ($prop.Value.Serialized) {
                $serializedCount++
            }
        }
    }
    
    Write-Host "Shared Symbols:" -ForegroundColor Yellow
    Write-Host "  Total: $symbolCount" -ForegroundColor White
    Write-Host "  Serialized: $serializedCount" -ForegroundColor Green
    Write-Host "  Local Only: $($symbolCount - $serializedCount)" -ForegroundColor Gray
    Write-Host ""
    
    if ($symbolCount -gt 0) {
        Write-Host "Symbol Details:" -ForegroundColor Yellow
        foreach ($prop in $bus.Symbols.PSObject.Properties) {
            $symbol = $prop.Name
            $data = $prop.Value
            Write-Host "  • $symbol [$($data.Type)] from $($data.Backend)" -ForegroundColor Cyan
        }
        Write-Host ""
    }
}

function Show-SystemHealth {
    Write-Host ""
    Write-Host "╔═══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor White
    Write-Host "║                         SYSTEM HEALTH OVERVIEW                                ║" -ForegroundColor White
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor White
    Write-Host ""
    
    $healthStatus = @{
        Benchmarks = Test-Path "D:\PiEngine-Benchmark.json"
        LearningState = Test-Path "D:\PiEngine-State.json"
        SharedBus = Test-Path "D:\PiEngine-SharedBus.json"
        LastExecution = Test-Path "D:\LastExecution.txt"
    }
    
    Write-Host "Subsystem Status:" -ForegroundColor Yellow
    Write-Host "  Backend Profiler:    $(if ($healthStatus.Benchmarks) { '✓ OPERATIONAL' } else { '✗ STANDBY' })" -ForegroundColor $(if ($healthStatus.Benchmarks) { 'Green' } else { 'Gray' })
    Write-Host "  Learning Engine:     $(if ($healthStatus.LearningState) { '✓ OPERATIONAL' } else { '✗ STANDBY' })" -ForegroundColor $(if ($healthStatus.LearningState) { 'Green' } else { 'Gray' })
    Write-Host "  Shared Memory Bus:   $(if ($healthStatus.SharedBus) { '✓ OPERATIONAL' } else { '✗ STANDBY' })" -ForegroundColor $(if ($healthStatus.SharedBus) { 'Green' } else { 'Gray' })
    Write-Host "  Incremental Builder: $(if ($healthStatus.LastExecution) { '✓ OPERATIONAL' } else { '✗ STANDBY' })" -ForegroundColor $(if ($healthStatus.LastExecution) { 'Green' } else { 'Gray' })
    Write-Host ""
    
    $operationalCount = ($healthStatus.Values | Where-Object { $_ -eq $true }).Count
    $healthPercentage = ($operationalCount / $healthStatus.Count) * 100
    
    Write-Host "Overall Health: $([math]::Round($healthPercentage, 0))%" -ForegroundColor $(
        if ($healthPercentage -eq 100) { 'Green' }
        elseif ($healthPercentage -ge 75) { 'Yellow' }
        else { 'Red' }
    )
    Write-Host ""
}

# ============================================================================
# MAIN DISPLAY
# ============================================================================

Clear-Host
Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║              🧠 Pi-ENGINE INTELLIGENCE VISUALIZATION 🧠                      ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Magenta

do {
    Show-SystemHealth
    Show-BenchmarkData
    Show-LearningState
    Show-SharedBusActivity
    
    if ($Live) {
        Write-Host "Refreshing in $Refresh seconds... (Ctrl+C to exit)" -ForegroundColor Gray
        Start-Sleep -Seconds $Refresh
        Clear-Host
        Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║              🧠 Pi-ENGINE INTELLIGENCE VISUALIZATION 🧠                      ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Magenta
    }
} while ($Live)

Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "  💡 INTELLIGENCE INSIGHTS" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""
Write-Host "Pi-Engine is a living system with memory, metabolism, and language." -ForegroundColor White
Write-Host "Every execution makes it smarter. Every benchmark refines its intuition." -ForegroundColor White
Write-Host "This isn't just compilation - this is computational evolution." -ForegroundColor White
Write-Host ""

