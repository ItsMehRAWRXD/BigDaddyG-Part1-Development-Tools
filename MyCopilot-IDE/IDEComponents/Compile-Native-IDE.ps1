#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Compile MyCopilot++ Native IDE to EXE

.DESCRIPTION
    Compiles the native PowerShell WPF IDE into a standalone executable
#>

$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  MyCopilot++ Native IDE Compiler" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Check if ps2exe is installed
Write-Host "[1/4] Checking for ps2exe..." -ForegroundColor Yellow
$ps2exe = Get-Module -ListAvailable -Name ps2exe

if (-not $ps2exe) {
    Write-Host "  ps2exe not found. Installing..." -ForegroundColor Yellow
    Install-Module ps2exe -Scope CurrentUser -Force
    Write-Host "  [SUCCESS] ps2exe installed" -ForegroundColor Green
} else {
    Write-Host "  [SUCCESS] ps2exe found" -ForegroundColor Green
}

Import-Module ps2exe

# Verify source file exists
Write-Host "`n[2/4] Checking source files..." -ForegroundColor Yellow
$sourceFile = "D:\MyCopilot-Native-IDE.ps1"

if (-not (Test-Path $sourceFile)) {
    Write-Host "  [ERROR] Source file not found: $sourceFile" -ForegroundColor Red
    exit 1
}

Write-Host "  [SUCCESS] Source file found" -ForegroundColor Green

# Compile to EXE
Write-Host "`n[3/4] Compiling to executable..." -ForegroundColor Yellow
$outputFile = "D:\MyCopilot-Native-IDE.exe"

try {
    ps2exe -inputFile $sourceFile `
           -outputFile $outputFile `
           -noConsole `
           -title "MyCopilot++ Native IDE" `
           -description "Advanced PowerShell IDE with VS2022 and JetBrains features" `
           -company "MyCopilot++" `
           -version "2.0.0.0" `
           -requireAdmin $false
    
    Write-Host "  [SUCCESS] Compilation complete!" -ForegroundColor Green
} catch {
    Write-Host "  [ERROR] Compilation failed: $_" -ForegroundColor Red
    exit 1
}

# Verify output
Write-Host "`n[4/4] Verifying executable..." -ForegroundColor Yellow
if (Test-Path $outputFile) {
    $size = (Get-Item $outputFile).Length / 1MB
    Write-Host "  [SUCCESS] Executable created: $outputFile" -ForegroundColor Green
    Write-Host "  Size: $([Math]::Round($size, 2)) MB" -ForegroundColor Gray
} else {
    Write-Host "  [ERROR] Executable not found" -ForegroundColor Red
    exit 1
}

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Compilation Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan

Write-Host "`nOutput:" -ForegroundColor White
Write-Host "  $outputFile" -ForegroundColor Gray

Write-Host "`nFeatures:" -ForegroundColor White
Write-Host "  - Native WPF GUI (no HTML)" -ForegroundColor Green
Write-Host "  - Multi-cursor editing" -ForegroundColor Green
Write-Host "  - Syntax highlighting" -ForegroundColor Green
Write-Host "  - IntelliSense" -ForegroundColor Green
Write-Host "  - Sticky scroll" -ForegroundColor Green
Write-Host "  - Symbol outline" -ForegroundColor Green
Write-Host "  - AI chat integration" -ForegroundColor Green
Write-Host "  - Git panel" -ForegroundColor Green
Write-Host "  - File explorer" -ForegroundColor Green
Write-Host "  - Compile & Run support" -ForegroundColor Green

Write-Host "`nTo run:" -ForegroundColor Yellow
Write-Host "  $outputFile" -ForegroundColor White
Write-Host "  or double-click the EXE file" -ForegroundColor White

Write-Host "`nFiat Compilatio!" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

