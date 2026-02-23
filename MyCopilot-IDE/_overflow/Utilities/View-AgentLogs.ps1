#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Agent Log Viewer - View and analyze Cursor hook logs
.DESCRIPTION
    Interactive viewer for /tmp/agent.log with filtering, search, and statistics
#>

param(
    [int]$Tail = 0,
    [string]$Filter,
    [string]$Session,
    [switch]$Errors,
    [switch]$Stats,
    [switch]$Watch,
    [switch]$Clear
)

$ErrorActionPreference = 'Stop'

$LogFile = if ($IsWindows) { "$env:TEMP\agent.log" } else { "/tmp/agent.log" }
$MetricsFile = if ($IsWindows) { "$env:TEMP\agent_metrics.json" } else { "/tmp/agent_metrics.json" }

# ---- CLEAR LOGS ----
if ($Clear) {
    if (Test-Path $LogFile) {
        Remove-Item $LogFile -Force
        Write-Host "[SUCCESS] Log file cleared" -ForegroundColor Green
    }
    if (Test-Path $MetricsFile) {
        Remove-Item $MetricsFile -Force
        Write-Host "[SUCCESS] Metrics file cleared" -ForegroundColor Green
    }
    exit 0
}

# ---- CHECK LOG EXISTS ----
if (-not (Test-Path $LogFile)) {
    Write-Host "[INFO] No log file found at: $LogFile" -ForegroundColor Yellow
    Write-Host "[INFO] Logs will be created on next Cursor prompt submission" -ForegroundColor Gray
    exit 0
}

# ---- SHOW STATISTICS ----
if ($Stats) {
    Write-Host "`n[INFO] ================================================================" -ForegroundColor Cyan
    Write-Host "[INFO]        AGENT LOG STATISTICS" -ForegroundColor Cyan
    Write-Host "[INFO] ================================================================`n" -ForegroundColor Cyan
    
    $lines = Get-Content $LogFile
    $totalLines = $lines.Count
    
    # Count by type
    $beforeCount = ($lines | Where-Object { $_ -match '\[BEFORE\]' }).Count
    $afterCount = ($lines | Where-Object { $_ -match '\[AFTER\]' }).Count
    $errorCount = ($lines | Where-Object { $_ -match 'ERROR|WARNING|exception|failed' -and $_ -notmatch 'AUTO-CLEAR' }).Count
    $autoClearCount = ($lines | Where-Object { $_ -match 'AUTO-CLEAR' }).Count
    
    # Extract unique sessions
    $sessions = $lines | ForEach-Object {
        if ($_ -match 'SESSION:([^\]]+)') {
            $Matches[1]
        }
    } | Select-Object -Unique
    
    # Extract durations
    $durations = $lines | ForEach-Object {
        if ($_ -match 'Completed in (\d+)s') {
            [int]$Matches[1]
        }
    }
    
    $avgDuration = if ($durations.Count -gt 0) {
        [math]::Round(($durations | Measure-Object -Average).Average, 2)
    } else { 0 }
    
    Write-Host "[INFO] Total log entries:     $totalLines" -ForegroundColor White
    Write-Host "[INFO] Unique sessions:       $($sessions.Count)" -ForegroundColor White
    Write-Host "[INFO] Requests started:      $beforeCount" -ForegroundColor Cyan
    Write-Host "[INFO] Responses completed:   $afterCount" -ForegroundColor Green
    Write-Host "[INFO] Errors detected:       $errorCount" -ForegroundColor $(if ($errorCount -gt 0) { 'Red' } else { 'White' })
    Write-Host "[INFO] Auto-clears triggered: $autoClearCount" -ForegroundColor Yellow
    Write-Host "[INFO] Average duration:      ${avgDuration}s" -ForegroundColor White
    
    # Show metrics file if exists
    if (Test-Path $MetricsFile) {
        Write-Host "`n[INFO] Metrics File:" -ForegroundColor Cyan
        $metrics = Get-Content $MetricsFile -Raw | ConvertFrom-Json
        $metrics | ConvertTo-Json | Write-Host -ForegroundColor Gray
    }
    
    Write-Host "`n[INFO] ================================================================`n" -ForegroundColor Cyan
    exit 0
}

# ---- PARSE LOG ENTRY ----
function Parse-LogEntry {
    param([string]$Line)
    
    if ($Line -match '^(\S+)\s+\[SESSION:([^\]]+)\]\s+\[([^\]]+)\]\s+(.*)$') {
        return [PSCustomObject]@{
            Timestamp = $Matches[1]
            Session = $Matches[2]
            Type = $Matches[3]
            Message = $Matches[4]
            IsError = $Line -match 'ERROR|WARNING|exception|failed'
            Raw = $Line
        }
    }
    
    return [PSCustomObject]@{
        Timestamp = ""
        Session = ""
        Type = "UNKNOWN"
        Message = $Line
        IsError = $false
        Raw = $Line
    }
}

# ---- COLOR LOG ENTRY ----
function Show-LogEntry {
    param($Entry)
    
    $color = switch ($Entry.Type) {
        'BEFORE' { 'Cyan' }
        'AFTER' { 'Green' }
        default { 'White' }
    }
    
    if ($Entry.IsError) {
        $color = 'Red'
    }
    
    if ($Entry.Message -match 'AUTO-CLEAR') {
        $color = 'Yellow'
    }
    
    Write-Host "[$($Entry.Timestamp)] " -NoNewline -ForegroundColor DarkGray
    Write-Host "[SESSION:$($Entry.Session)] " -NoNewline -ForegroundColor Magenta
    Write-Host "[$($Entry.Type)] " -NoNewline -ForegroundColor $color
    Write-Host $Entry.Message -ForegroundColor $color
}

# ---- VIEW LOGS ----
Write-Host "`n[INFO] Viewing agent logs: $LogFile`n" -ForegroundColor Cyan

$entries = Get-Content $LogFile | ForEach-Object { Parse-LogEntry $_ }

# Apply filters
if ($Session) {
    $entries = $entries | Where-Object { $_.Session -like "*$Session*" }
}

if ($Filter) {
    $entries = $entries | Where-Object { $_.Message -like "*$Filter*" }
}

if ($Errors) {
    $entries = $entries | Where-Object { $_.IsError }
}

if ($Tail -gt 0) {
    $entries = $entries | Select-Object -Last $Tail
}

# Display entries
foreach ($entry in $entries) {
    Show-LogEntry $entry
}

Write-Host "`n[INFO] Total entries: $($entries.Count)" -ForegroundColor Gray

# ---- WATCH MODE ----
if ($Watch) {
    Write-Host "[INFO] Watching for changes (Ctrl+C to stop)...`n" -ForegroundColor Yellow
    
    $lastSize = (Get-Item $LogFile).Length
    
    while ($true) {
        Start-Sleep -Seconds 1
        
        $currentSize = (Get-Item $LogFile -ErrorAction SilentlyContinue).Length
        
        if ($currentSize -gt $lastSize) {
            # Read new entries
            $content = Get-Content $LogFile -Tail 10
            foreach ($line in $content) {
                $entry = Parse-LogEntry $line
                Show-LogEntry $entry
            }
            
            $lastSize = $currentSize
        }
    }
}

