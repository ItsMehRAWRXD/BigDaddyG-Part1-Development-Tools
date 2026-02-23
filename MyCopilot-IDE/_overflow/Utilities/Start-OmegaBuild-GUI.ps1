#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Launcher for OmegaBuild Drag & Drop GUI

.DESCRIPTION
    Simple one-click launcher that:
    1. Checks prerequisites
    2. Imports OmegaBuild module
    3. Starts the GUI

.EXAMPLE
    .\Start-OmegaBuild-GUI.ps1
#>

$ErrorActionPreference = 'Stop'

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🕯️  Starting OmegaBuild GUI..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Check for OmegaBuild module
Write-Host "[CHECK] Verifying OmegaBuild module..." -ForegroundColor Yellow
if (-not (Test-Path "D:\OmegaBuild.psm1")) {
    Write-Host "[ERROR] OmegaBuild.psm1 not found!" -ForegroundColor Red
    Write-Host "[INFO] Please ensure OmegaBuild.psm1 is in D:\" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "[SUCCESS] OmegaBuild module found" -ForegroundColor Green

# Check for GUI script
Write-Host "[CHECK] Verifying GUI script..." -ForegroundColor Yellow
if (-not (Test-Path "D:\OmegaBuild-GUI.ps1")) {
    Write-Host "[ERROR] OmegaBuild-GUI.ps1 not found!" -ForegroundColor Red
    Write-Host "[INFO] Please ensure OmegaBuild-GUI.ps1 is in D:\" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "[SUCCESS] GUI script found" -ForegroundColor Green

# Create bin directory if it doesn't exist
Write-Host "[CHECK] Creating output directory..." -ForegroundColor Yellow
if (-not (Test-Path ".\bin")) {
    New-Item -Path ".\bin" -ItemType Directory -Force | Out-Null
    Write-Host "[SUCCESS] Created .\bin directory" -ForegroundColor Green
} else {
    Write-Host "[SUCCESS] Output directory exists" -ForegroundColor Green
}

# Launch GUI
Write-Host "`n[LAUNCH] Starting OmegaBuild Drag & Drop IDE..." -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Start-Sleep -Milliseconds 500

& "D:\OmegaBuild-GUI.ps1"

