#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Agent Metrics Dashboard - Real-time metrics visualization
.DESCRIPTION
    Display comprehensive metrics from Cursor hook logging system
#>

param(
    [switch]$Live,
    [int]$RefreshInterval = 5
)

$ErrorActionPreference = 'Stop'

$LogFile = if ($IsWindows) { "$env:TEMP\agent.log" } else { "/tmp/agent.log" }
$MetricsFile = if ($IsWindows) { "$env:TEMP\agent_metrics.json" } else { "/tmp/agent_metrics.json" }

function Show-Dashboard {
    Clear-Host
    
    Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║                  CURSOR AGENT METRICS DASHBOARD                           ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan
    
    # Check files exist
    $logExists = Test-Path $LogFile
    $metricsExist = Test-Path $MetricsFile
    
    if (-not $logExists -and -not $metricsExist) {
        Write-Host "[INFO] No metrics available yet" -ForegroundColor Yellow
        Write-Host "[INFO] Metrics will be generated on next Cursor prompt submission`n" -ForegroundColor Gray
        return
    }
    
    # ---- BASIC METRICS ----
    Write-Host "[BASIC METRICS]" -ForegroundColor Yellow
    Write-Host "─────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    if ($metricsExist) {
        $metrics = Get-Content $MetricsFile -Raw | ConvertFrom-Json
        
        Write-Host "  Total Requests:       " -NoNewline -ForegroundColor White
        Write-Host $metrics.total_requests -ForegroundColor Cyan
        
        if ($metrics.total_responses) {
            Write-Host "  Total Responses:      " -NoNewline -ForegroundColor White
            Write-Host $metrics.total_responses -ForegroundColor Green
        }
        
        if ($metrics.avg_duration_s) {
            Write-Host "  Average Duration:     " -NoNewline -ForegroundColor White
            Write-Host "$($metrics.avg_duration_s)s" -ForegroundColor Yellow
        }
        
        if ($metrics.last_duration_s) {
            Write-Host "  Last Duration:        " -NoNewline -ForegroundColor White
            Write-Host "$($metrics.last_duration_s)s" -ForegroundColor Yellow
        }
        
        if ($metrics.last_request) {
            Write-Host "  Last Request:         " -NoNewline -ForegroundColor White
            Write-Host $metrics.last_request -ForegroundColor Gray
        }
        
        if ($metrics.last_session_id) {
            Write-Host "  Last Session ID:      " -NoNewline -ForegroundColor White
            Write-Host $metrics.last_session_id -ForegroundColor Magenta
        }
    } else {
        Write-Host "  No metrics file found" -ForegroundColor Gray
    }
    
    # ---- LOG ANALYSIS ----
    if ($logExists) {
        Write-Host "`n[LOG ANALYSIS]" -ForegroundColor Yellow
        Write-Host "─────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
        
        $lines = Get-Content $LogFile
        
        $totalEntries = $lines.Count
        $errors = ($lines | Where-Object { $_ -match 'ERROR|WARNING' -and $_ -notmatch 'AUTO-CLEAR' }).Count
        $autoClear = ($lines | Where-Object { $_ -match 'AUTO-CLEAR' }).Count
        
        Write-Host "  Total Log Entries:    " -NoNewline -ForegroundColor White
        Write-Host $totalEntries -ForegroundColor White
        
        Write-Host "  Errors Detected:      " -NoNewline -ForegroundColor White
        Write-Host $errors -ForegroundColor $(if ($errors -gt 0) { 'Red' } else { 'Green' })
        
        Write-Host "  Auto-Clears:          " -NoNewline -ForegroundColor White
        Write-Host $autoClear -ForegroundColor Yellow
        
        # Session count
        $sessions = $lines | ForEach-Object {
            if ($_ -match 'SESSION:([^\]]+)') { $Matches[1] }
        } | Select-Object -Unique
        
        Write-Host "  Unique Sessions:      " -NoNewline -ForegroundColor White
        Write-Host $sessions.Count -ForegroundColor Cyan
        
        # Recent activity (last 5 minutes)
        $fiveMinAgo = (Get-Date).AddMinutes(-5)
        $recentLines = $lines | Where-Object {
            if ($_ -match '^(\S+)\s') {
                $timestamp = $Matches[1]
                try {
                    $dt = [DateTime]::Parse($timestamp)
                    $dt -gt $fiveMinAgo
                } catch {
                    $false
                }
            } else {
                $false
            }
        }
        
        Write-Host "  Recent Activity (5m): " -NoNewline -ForegroundColor White
        Write-Host $recentLines.Count -ForegroundColor $(if ($recentLines.Count -gt 0) { 'Green' } else { 'Gray' })
    }
    
    # ---- DURATION HISTOGRAM ----
    if ($logExists) {
        $durations = $lines | ForEach-Object {
            if ($_ -match 'Completed in (\d+)s') {
                [int]$Matches[1]
            }
        }
        
        if ($durations.Count -gt 0) {
            Write-Host "`n[DURATION DISTRIBUTION]" -ForegroundColor Yellow
            Write-Host "─────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
            
            $buckets = @{
                '0-5s' = ($durations | Where-Object { $_ -le 5 }).Count
                '6-10s' = ($durations | Where-Object { $_ -gt 5 -and $_ -le 10 }).Count
                '11-30s' = ($durations | Where-Object { $_ -gt 10 -and $_ -le 30 }).Count
                '31-60s' = ($durations | Where-Object { $_ -gt 30 -and $_ -le 60 }).Count
                '60s+' = ($durations | Where-Object { $_ -gt 60 }).Count
            }
            
            $maxCount = ($buckets.Values | Measure-Object -Maximum).Maximum
            
            foreach ($bucket in $buckets.GetEnumerator() | Sort-Object Name) {
                $barLength = if ($maxCount -gt 0) { [math]::Floor(40 * $bucket.Value / $maxCount) } else { 0 }
                $bar = '█' * $barLength
                
                Write-Host "  $($bucket.Key.PadRight(10)) " -NoNewline -ForegroundColor White
                Write-Host $bar -NoNewline -ForegroundColor Cyan
                Write-Host " $($bucket.Value)" -ForegroundColor Gray
            }
            
            $min = ($durations | Measure-Object -Minimum).Minimum
            $max = ($durations | Measure-Object -Maximum).Maximum
            $avg = [math]::Round(($durations | Measure-Object -Average).Average, 2)
            
            Write-Host "`n  Min: ${min}s | Max: ${max}s | Avg: ${avg}s" -ForegroundColor Gray
        }
    }
    
    # ---- RECENT SESSIONS ----
    if ($logExists) {
        Write-Host "`n[RECENT SESSIONS (Last 5)]" -ForegroundColor Yellow
        Write-Host "─────────────────────────────────────────────────────────────────────────────" -ForegroundColor Gray
        
        $sessionData = @{}
        
        foreach ($line in $lines) {
            if ($line -match 'SESSION:([^\]]+).*\[BEFORE\]') {
                $sid = $Matches[1]
                if (-not $sessionData.ContainsKey($sid)) {
                    $sessionData[$sid] = @{ Start = $line; Duration = 'N/A' }
                }
            }
            if ($line -match 'SESSION:([^\]]+).*Completed in (\d+)s') {
                $sid = $Matches[1]
                $dur = $Matches[2]
                if ($sessionData.ContainsKey($sid)) {
                    $sessionData[$sid].Duration = "${dur}s"
                }
            }
        }
        
        $recentSessions = $sessionData.GetEnumerator() | Select-Object -Last 5
        
        foreach ($session in $recentSessions) {
            Write-Host "  Session: " -NoNewline -ForegroundColor White
            Write-Host $session.Key -NoNewline -ForegroundColor Magenta
            Write-Host " | Duration: " -NoNewline -ForegroundColor White
            Write-Host $session.Value.Duration -ForegroundColor Yellow
        }
    }
    
    Write-Host "`n╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    if ($Live) {
        Write-Host "║  Live Mode (Refreshing every ${RefreshInterval}s | Ctrl+C to stop)               ║" -ForegroundColor Cyan
    }
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan
}

# ---- MAIN ----
if ($Live) {
    while ($true) {
        Show-Dashboard
        Start-Sleep -Seconds $RefreshInterval
    }
} else {
    Show-Dashboard
}

