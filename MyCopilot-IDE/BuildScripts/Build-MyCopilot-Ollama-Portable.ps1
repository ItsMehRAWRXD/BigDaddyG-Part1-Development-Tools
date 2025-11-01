#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Create portable Ollama bundle for MyCopilot++ IDE
    
.DESCRIPTION
    This script packages your existing Ollama installation with all downloaded
    models into a portable bundle that works with MyCopilot++ IDE offline.
    
.NOTES
    Run elevated (Administrator) for best results
#>

param(
    [string]$ExistingModels = "$env:USERPROFILE\.ollama\models",  # Your current models
    [string]$OfflineDir     = "$PSScriptRoot\MyCopilot-Ollama-Portable",
    [string[]]$AdditionalModels = @()  # Add more models if needed
)

#Requires -Version 7.0
$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  MyCopilot++ Ollama Portable Bundle Builder" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Step 1: Check Ollama installation
Write-Host "[1/6] Checking Ollama installation..." -ForegroundColor Yellow
$ollamaExe = "$env:ProgramFiles\Ollama\ollama.exe"

if (-not (Test-Path $ollamaExe)) {
    Write-Host "  [WARNING] Ollama not found at $ollamaExe" -ForegroundColor Yellow
    Write-Host "  [INFO] Attempting to find Ollama in PATH..." -ForegroundColor Gray
    
    $ollamaExe = (Get-Command ollama -ErrorAction SilentlyContinue).Source
    
    if (-not $ollamaExe) {
        Write-Host "  [ERROR] Ollama not installed!" -ForegroundColor Red
        Write-Host "  [INFO] Run Build-OllamaOffline.ps1 first to install Ollama" -ForegroundColor Yellow
        exit 1
    }
}

Write-Host "  [SUCCESS] Found Ollama: $ollamaExe" -ForegroundColor Green

# Step 2: Check existing models
Write-Host "`n[2/6] Scanning existing models..." -ForegroundColor Yellow

if (Test-Path $ExistingModels) {
    $manifestDir = Join-Path $ExistingModels "manifests\registry.ollama.ai\library"
    
    if (Test-Path $manifestDir) {
        $modelList = Get-ChildItem $manifestDir -Directory | ForEach-Object {
            $modelName = $_.Name
            $versions = Get-ChildItem $_.FullName -File | ForEach-Object { $_.Name }
            foreach ($ver in $versions) {
                "${modelName}:${ver}"
            }
        }
        
        Write-Host "  [SUCCESS] Found $($modelList.Count) models:" -ForegroundColor Green
        foreach ($model in $modelList) {
            Write-Host "    - $model" -ForegroundColor Gray
        }
    } else {
        Write-Host "  [WARNING] No models found in $ExistingModels" -ForegroundColor Yellow
        $modelList = @()
    }
} else {
    Write-Host "  [WARNING] Model directory not found: $ExistingModels" -ForegroundColor Yellow
    $modelList = @()
}

# Step 3: Pull additional models if requested
if ($AdditionalModels.Count -gt 0) {
    Write-Host "`n[3/6] Pulling additional models..." -ForegroundColor Yellow
    
    foreach ($model in $AdditionalModels) {
        Write-Host "  [PULL] $model ..." -ForegroundColor Cyan
        & $ollamaExe pull $model
    }
} else {
    Write-Host "`n[3/6] No additional models to pull" -ForegroundColor Yellow
}

# Step 4: Create portable bundle
Write-Host "`n[4/6] Creating portable bundle..." -ForegroundColor Yellow

$binDir = Join-Path $OfflineDir "bin"
$modDir = Join-Path $OfflineDir "models"
$ideDir = Join-Path $OfflineDir "ide"

New-Item -ItemType Directory -Path $binDir, $modDir, $ideDir -Force | Out-Null

# Copy Ollama binaries
Write-Host "  [COPY] Ollama binaries..." -ForegroundColor Gray
$ollamaRoot = Split-Path $ollamaExe
Copy-Item "$ollamaRoot\*" $binDir -Recurse -Force

# Copy models
Write-Host "  [COPY] Model files..." -ForegroundColor Gray
if (Test-Path $ExistingModels) {
    Copy-Item "$ExistingModels\*" $modDir -Recurse -Force
}

# Copy MyCopilot++ IDE files
Write-Host "  [COPY] MyCopilot++ IDE files..." -ForegroundColor Gray
$ideFiles = @(
    'MyCopilot-IDE-Complete.html',
    'MyCopilot-Native-IDE.ps1',
    'MyCopilot-Modular-IDE.ps1',
    'Launch-MyCopilot-Complete.ps1',
    'terminal-backend.js',
    'IDE-Core-Architecture.ps1',
    'IDE-Module-Editor.ps1',
    'IDE-Module-Git.ps1',
    'IDE-Features-LSP.ps1',
    'IDE-Features-CommandPalette.ps1',
    'IDE-Config.json'
)

foreach ($file in $ideFiles) {
    $srcPath = Join-Path $PSScriptRoot $file
    if (Test-Path $srcPath) {
        Copy-Item $srcPath $ideDir -Force
        Write-Host "    [FILE] $file" -ForegroundColor DarkGray
    }
}

# Step 5: Create launcher scripts
Write-Host "`n[5/6] Creating launcher scripts..." -ForegroundColor Yellow

# Batch launcher
$batchLauncher = @'
@echo off
echo ===============================================================
echo   MyCopilot++ IDE with Offline Ollama
echo ===============================================================
echo.

:: Set Ollama model path
set OLLAMA_MODELS=%~dp0models

:: Start Ollama server in background
echo [1/2] Starting Ollama server...
start /B "%~dp0bin\ollama.exe" serve

:: Wait for server to start
timeout /t 3 /nobreak >nul

:: Launch IDE
echo [2/2] Launching MyCopilot++ IDE...
powershell -ExecutionPolicy Bypass -File "%~dp0ide\Launch-MyCopilot-Complete.ps1"

echo.
echo [INFO] Close this window to stop Ollama server
pause
'@

$batchLauncher | Out-File -Encoding ASCII (Join-Path $OfflineDir "Launch-MyCopilot-Offline.bat")

# PowerShell launcher
$psLauncher = @'
#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Launch MyCopilot++ IDE with offline Ollama
#>

$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  MyCopilot++ IDE with Offline Ollama" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Set model path
$env:OLLAMA_MODELS = Join-Path $PSScriptRoot 'models'
Write-Host "[1/2] Model path: $env:OLLAMA_MODELS" -ForegroundColor Yellow

# Start Ollama server
Write-Host "[2/2] Starting Ollama server..." -ForegroundColor Yellow
$ollamaExe = Join-Path $PSScriptRoot 'bin\ollama.exe'
$ollamaJob = Start-Job -ScriptBlock {
    param($exe, $models)
    $env:OLLAMA_MODELS = $models
    & $exe serve
} -ArgumentList $ollamaExe, $env:OLLAMA_MODELS

Start-Sleep -Seconds 3

# Launch IDE
Write-Host "[3/3] Launching MyCopilot++ IDE..." -ForegroundColor Yellow
$ideLauncher = Join-Path $PSScriptRoot 'ide\Launch-MyCopilot-Complete.ps1'
& $ideLauncher

# Cleanup
Write-Host "`n[CLEANUP] Stopping Ollama server..." -ForegroundColor Yellow
Stop-Job $ollamaJob
Remove-Job $ollamaJob

Write-Host "[SUCCESS] Shutdown complete" -ForegroundColor Green
'@

$psLauncher | Out-File -Encoding UTF8 (Join-Path $OfflineDir "Launch-MyCopilot-Offline.ps1")

# README
$readme = @"
# MyCopilot++ IDE - Portable Offline Bundle

## What's Inside

- **Ollama**: Full offline AI model server
- **Models**: $($modelList.Count) pre-downloaded models
- **MyCopilot++ IDE**: All three IDE variants
  - Native WPF IDE
  - HTML/Monaco IDE  
  - Modular Fork IDE

## How to Use

### Windows (Double-Click):
``````
Launch-MyCopilot-Offline.bat
``````

### PowerShell (Recommended):
``````powershell
pwsh Launch-MyCopilot-Offline.ps1
``````

## Models Included

$($modelList | ForEach-Object { "- $_" } | Out-String)

## Requirements

- Windows 10/11
- PowerShell 7+ (for PS launcher)
- Node.js (optional, for terminal backend)

## Offline Usage

This bundle is **100% offline**. No internet connection required!

- All models are pre-downloaded
- No API keys needed
- No cloud services required

## Size

- Ollama binaries: ~500 MB
- Models: Varies (typically 1-10 GB depending on models)
- IDE files: ~2 MB

## Created

$(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

Fiat Compilatio!
"@

$readme | Out-File -Encoding UTF8 (Join-Path $OfflineDir "README.md")

# Step 6: Optional 7-Zip packaging
Write-Host "`n[6/6] Creating 7-Zip archive (optional)..." -ForegroundColor Yellow

if (Get-Command 7z -ErrorAction SilentlyContinue) {
    $zipFile = "$PSScriptRoot\MyCopilot-Ollama-Portable.7z"
    Write-Host "  [INFO] Compressing... (this may take several minutes)" -ForegroundColor Gray
    
    & 7z a -t7z "$zipFile" "$OfflineDir\*" -mx=5 -mmt=on | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        $zipSize = [math]::Round((Get-Item $zipFile).Length / 1GB, 2)
        Write-Host "  [SUCCESS] Archive created: MyCopilot-Ollama-Portable.7z ($zipSize GB)" -ForegroundColor Green
    }
} else {
    Write-Host "  [INFO] 7-Zip not found - skipping archive creation" -ForegroundColor Gray
    Write-Host "  [INFO] You can still use the folder directly" -ForegroundColor Gray
}

# Summary
Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  [SUCCESS] Portable Bundle Complete!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan

Write-Host "`n[LOCATION] $OfflineDir" -ForegroundColor Yellow

Write-Host "`n[CONTENTS]" -ForegroundColor Yellow
Write-Host "  - Ollama server + $($modelList.Count) models" -ForegroundColor White
Write-Host "  - MyCopilot++ IDE (all 3 variants)" -ForegroundColor White
Write-Host "  - Offline launchers (BAT + PS1)" -ForegroundColor White
Write-Host "  - README with instructions" -ForegroundColor White

Write-Host "`n[NEXT STEPS]" -ForegroundColor Yellow
Write-Host "  1. Test locally:" -ForegroundColor White
Write-Host "     cd $OfflineDir" -ForegroundColor Gray
Write-Host "     .\Launch-MyCopilot-Offline.ps1" -ForegroundColor Gray
Write-Host ""
Write-Host "  2. Copy to USB/other PC:" -ForegroundColor White
Write-Host "     - Copy entire folder OR use .7z archive" -ForegroundColor Gray
Write-Host "     - No installation needed!" -ForegroundColor Gray

Write-Host "`n[INFO] Fiat Compilatio! Your portable IDE is ready!" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

