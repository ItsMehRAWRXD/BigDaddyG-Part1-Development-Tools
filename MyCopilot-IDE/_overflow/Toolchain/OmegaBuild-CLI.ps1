#!/usr/bin/env pwsh
<#
.SYNOPSIS
    OmegaBuild CLI - Command-line version of drag-and-drop compiler

.DESCRIPTION
    Compiles files and folders from the command line with the same functionality
    as the drag-and-drop GUI. Supports all 37 languages.

.PARAMETER Path
    Path to file or folder to compile

.PARAMETER OutDir
    Output directory for compiled artifacts (default: .\bin)

.PARAMETER Force
    Overwrite existing output files

.PARAMETER Recursive
    When compiling a folder, search recursively for all supported files

.PARAMETER ShowStats
    Display compilation statistics after completion

.EXAMPLE
    .\OmegaBuild-CLI.ps1 -Path .\test-samples\single-files
    
.EXAMPLE
    .\OmegaBuild-CLI.ps1 -Path .\hello.rs -Force

.EXAMPLE
    .\OmegaBuild-CLI.ps1 -Path .\test-samples -Recursive -ShowStats
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory, Position=0)]
    [string]$Path,
    
    [string]$OutDir = '.\bin',
    
    [switch]$Force,
    
    [switch]$Recursive,
    
    [switch]$ShowStats
)

$ErrorActionPreference = 'Continue'

# Import OmegaBuild module
$modulePath = "D:\OmegaBuild.psm1"
if (-not (Test-Path $modulePath)) {
    Write-Host "[ERROR] OmegaBuild module not found at $modulePath" -ForegroundColor Red
    exit 1
}

Import-Module $modulePath -Force

# Supported extensions
$supportedExtensions = @('.c', '.cpp', '.cs', '.rs', '.go', '.zig', '.d', '.nim', '.cr', '.v',
                         '.js', '.ts', '.py', '.rb', '.php', '.pl', '.lua', '.ps1', '.sh', '.r',
                         '.java', '.kt', '.scala', '.clj',
                         '.hs', '.ml', '.fs', '.ex', '.erl',
                         '.swift', '.dart', '.jl', '.f90', '.ada', '.pas', '.cob', '.asm')

# Statistics tracking
$script:stats = @{
    Compiled = 0
    Success = 0
    Failed = 0
    TotalTime = 0
}

function Write-Banner {
    param([string]$Text)
    Write-Host "`n========================================" -ForegroundColor Cyan
    Write-Host $Text -ForegroundColor Cyan
    Write-Host "========================================`n" -ForegroundColor Cyan
}

function Compile-SingleFile {
    param([System.IO.FileInfo]$File)
    
    $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
    
    try {
        $result = Build-Language $File.FullName -OutDir $OutDir -Force:$Force -ErrorAction Stop
        $stopwatch.Stop()
        
        $script:stats.Compiled++
        $script:stats.Success++
        $script:stats.TotalTime += $stopwatch.ElapsedMilliseconds
        
        return $true
    }
    catch {
        $stopwatch.Stop()
        $script:stats.Compiled++
        $script:stats.Failed++
        
        return $false
    }
}

# Main execution
Write-Banner "🕯️  OmegaBuild CLI - Universal Compiler"

# Check if path exists
if (-not (Test-Path $Path)) {
    Write-Host "[ERROR] Path not found: $Path" -ForegroundColor Red
    exit 1
}

$item = Get-Item $Path

# Collect files to compile
$filesToCompile = @()

if ($item.PSIsContainer) {
    # It's a directory
    Write-Host "[SCAN] 📁 Scanning directory: $($item.FullName)" -ForegroundColor Yellow
    
    if ($Recursive) {
        $filesToCompile = Get-ChildItem -Path $item.FullName -Recurse -File | Where-Object {
            $supportedExtensions -contains $_.Extension
        }
    }
    else {
        $filesToCompile = Get-ChildItem -Path $item.FullName -File | Where-Object {
            $supportedExtensions -contains $_.Extension
        }
    }
    
    Write-Host "[SCAN] 📄 Found $($filesToCompile.Count) supported files" -ForegroundColor Yellow
}
else {
    # It's a file
    if ($supportedExtensions -contains $item.Extension) {
        $filesToCompile = @($item)
    }
    else {
        Write-Host "[ERROR] Unsupported file type: $($item.Extension)" -ForegroundColor Red
        Write-Host "[INFO] Supported extensions: $($supportedExtensions -join ', ')" -ForegroundColor Yellow
        exit 1
    }
}

if ($filesToCompile.Count -eq 0) {
    Write-Host "[INFO] No supported files found" -ForegroundColor Yellow
    exit 0
}

# Compile all files
Write-Banner "🚀 Starting compilation of $($filesToCompile.Count) files"

$progressCount = 0
foreach ($file in $filesToCompile) {
    $progressCount++
    $percentage = [math]::Round(($progressCount / $filesToCompile.Count) * 100)
    
    Write-Host "[$percentage%] Compiling $($file.Name)..." -ForegroundColor Cyan
    
    $success = Compile-SingleFile $file
    
    if (-not $success) {
        Write-Host "  ❌ Failed" -ForegroundColor Red
    }
}

# Summary
Write-Banner "📊 COMPILATION COMPLETE"
Write-Host "Total Files:    $($filesToCompile.Count)" -ForegroundColor White
Write-Host "✅ Succeeded:   $($script:stats.Success)" -ForegroundColor Green
Write-Host "❌ Failed:      $($script:stats.Failed)" -ForegroundColor Red
Write-Host "⏱️  Total Time:  $($script:stats.TotalTime)ms" -ForegroundColor Yellow
Write-Host "🕯️  Logs:        .\bin\.omega\" -ForegroundColor Magenta

# Show statistics if requested
if ($ShowStats) {
    Write-Banner "📈 DETAILED STATISTICS"
    
    # Load all logs
    $logs = Get-ChildItem "$OutDir\.omega\*.json" -ErrorAction SilentlyContinue
    
    if ($logs.Count -gt 0) {
        $allLogs = $logs | ForEach-Object { Get-Content $_ | ConvertFrom-Json }
        
        # Language breakdown
        Write-Host "`nLanguage Breakdown:" -ForegroundColor Cyan
        $allLogs | Group-Object Language | Sort-Object Count -Descending | ForEach-Object {
            $successCount = ($_.Group | Where-Object Success -eq $true).Count
            $failCount = ($_.Group | Where-Object Success -eq $false).Count
            Write-Host "  $($_.Name): $successCount✅ / $failCount❌" -ForegroundColor White
        }
        
        # Family breakdown
        Write-Host "`nFamily Breakdown:" -ForegroundColor Cyan
        $allLogs | Group-Object Family | Sort-Object Count -Descending | ForEach-Object {
            Write-Host "  $($_.Name): $($_.Count) files" -ForegroundColor White
        }
        
        # LSP vs Manual
        $lspCount = ($allLogs | Where-Object LSP -eq $true).Count
        $manualCount = ($allLogs | Where-Object LSP -eq $false).Count
        Write-Host "`nCompilation Method:" -ForegroundColor Cyan
        Write-Host "  LSP-Enabled: $lspCount" -ForegroundColor Green
        Write-Host "  Manual Wrapper: $manualCount" -ForegroundColor Yellow
        
        # Average compile time
        $avgTime = [math]::Round(($allLogs | Measure-Object -Property Millis -Average).Average, 2)
        Write-Host "`nPerformance:" -ForegroundColor Cyan
        Write-Host "  Average Time: ${avgTime}ms per file" -ForegroundColor White
    }
}

# Exit code based on results
if ($script:stats.Failed -eq 0) {
    Write-Host "`n🎉 All compilations successful!" -ForegroundColor Green
    exit 0
}
elseif ($script:stats.Success -gt 0) {
    Write-Host "`n⚠️  Some compilations failed" -ForegroundColor Yellow
    exit 1
}
else {
    Write-Host "`n❌ All compilations failed" -ForegroundColor Red
    exit 1
}

