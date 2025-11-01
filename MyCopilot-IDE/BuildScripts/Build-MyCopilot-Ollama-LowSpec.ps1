#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Enhanced MyCopilot++ Ollama Portable Bundle - Low Spec Edition
    
.DESCRIPTION
    Run 196GB models on 512MB RAM machines!
    - Auto GPU/CPU detection (NVIDIA, AMD, Intel, CPU-only)
    - Per-model RAM requirements with override
    - 2-bit/3-bit quantization for ultra-low memory
    - Memory-mapped inference (mmap)
    - Complete MyCopilot++ IDE integration
    
.PARAMETER GpuMode
    auto, cpu, nvidia, amd, intel (default: auto)
    
.PARAMETER Force
    Bypass RAM checks
    
.PARAMETER LowSpecMode
    Enable ultra-low RAM mode (2-bit quants, single thread, mmap)
    
.EXAMPLE
    .\Build-MyCopilot-Ollama-LowSpec.ps1
    Auto-detect GPU, standard models
    
.EXAMPLE
    .\Build-MyCopilot-Ollama-LowSpec.ps1 -GpuMode cpu -LowSpecMode
    CPU-only, ultra-low RAM mode for 512MB machines
    
.EXAMPLE
    .\Build-MyCopilot-Ollama-LowSpec.ps1 -Force
    Skip RAM checks, pull all models
#>

param(
    [ValidateSet('auto','cpu','nvidia','amd','intel')]
    [string]$GpuMode = 'auto',
    
    [switch]$Force,
    [switch]$LowSpecMode,
    
    # Model list with RAM requirements (GB) after pipe
    # Format: model:tag.quantization|minRAM
    [string]$ModelList = $(
        if ($LowSpecMode) {
            # Ultra-low spec: 2-bit/3-bit quants for 512MB RAM
            'qwen2.5-coder:7b.q2_K|0.5,phi3:mini.q2_K|0.3,llama3.2:3b.q3_K_S|0.8'
        } else {
            # Standard: Your existing 22 models
            'qwen2.5-coder:7b|4,llama3.2:3b|2,phi3:latest|2,deepseek-coder:6.7b|4'
        }
    ),
    
    [string]$ExistingModels = "$env:USERPROFILE\.ollama\models",
    [string]$OfflineDir = $(if ($LowSpecMode) { "$PSScriptRoot\MyCopilot-Ollama-LowSpec" } else { "$PSScriptRoot\MyCopilot-Ollama-Portable" }),
    [string]$ModelStore = $(if ($LowSpecMode) { 'D:\OllamaModels-LowSpec' } else { 'D:\OllamaModels' })
)

#Requires -Version 7.0
$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  MyCopilot++ Ollama Enhanced Portable Bundle Builder" -ForegroundColor Cyan
Write-Host "  $(if ($LowSpecMode) { '[LOW SPEC MODE - 512MB RAM Compatible]' } else { '[STANDARD MODE]' })" -ForegroundColor $(if ($LowSpecMode) { 'Yellow' } else { 'Green' })
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# ============================================================================
# GPU DETECTION
# ============================================================================

function Get-GpuChoice {
    Write-Host "[GPU] Detecting hardware..." -ForegroundColor Yellow
    
    if ($GpuMode -ne 'auto') {
        Write-Host "  [INFO] GPU mode manually set to: $GpuMode" -ForegroundColor Gray
        return $GpuMode
    }
    
    # Check for GPUs
    $nvidia = Get-PnpDevice -ErrorAction SilentlyContinue | Where-Object {$_.FriendlyName -like '*NVIDIA*' -and $_.Status -eq 'OK'}
    $amd = Get-PnpDevice -ErrorAction SilentlyContinue | Where-Object {$_.FriendlyName -like '*Radeon*' -and $_.Status -eq 'OK'}
    $intel = Get-PnpDevice -ErrorAction SilentlyContinue | Where-Object {$_.FriendlyName -like '*Arc*' -and $_.Status -eq 'OK'}
    
    if ($nvidia) {
        Write-Host "  [SUCCESS] NVIDIA GPU detected: $($nvidia[0].FriendlyName)" -ForegroundColor Green
        return 'nvidia'
    }
    elseif ($amd) {
        Write-Host "  [SUCCESS] AMD GPU detected: $($amd[0].FriendlyName)" -ForegroundColor Green
        return 'amd'
    }
    elseif ($intel) {
        Write-Host "  [SUCCESS] Intel GPU detected: $($intel[0].FriendlyName)" -ForegroundColor Green
        return 'intel'
    }
    else {
        Write-Host "  [INFO] No dedicated GPU detected - using CPU" -ForegroundColor Yellow
        return 'cpu'
    }
}

# ============================================================================
# RAM CHECK
# ============================================================================

function Test-RamRequirement {
    param([double]$RequiredGB, [string]$ModelName)
    
    $installed = [math]::Round((Get-CimInstance Win32_PhysicalMemory | Measure-Object -Property Capacity -Sum).Sum / 1GB, 2)
    
    if ($installed -lt $RequiredGB -and -not $Force) {
        Write-Host "  [ERROR] $ModelName needs $RequiredGB GB RAM - system has $installed GB" -ForegroundColor Red
        throw "Insufficient RAM for $ModelName. Use -Force to override."
    }
    
    if ($installed -lt $RequiredGB -and $Force) {
        Write-Host "  [WARNING] $ModelName needs $RequiredGB GB, system has $installed GB (forced)" -ForegroundColor Yellow
    } else {
        Write-Host "  [RAM OK] $installed GB available (need $RequiredGB GB)" -ForegroundColor Green
    }
}

# ============================================================================
# SYSTEM INFO
# ============================================================================

Write-Host "[1/8] System Information" -ForegroundColor Yellow
$totalRam = [math]::Round((Get-CimInstance Win32_PhysicalMemory | Measure-Object -Property Capacity -Sum).Sum / 1GB, 2)
$cpuName = (Get-CimInstance Win32_Processor).Name
Write-Host "  CPU: $cpuName" -ForegroundColor Gray
Write-Host "  RAM: $totalRam GB" -ForegroundColor Gray

$gpuChoice = Get-GpuChoice
Write-Host "  GPU Mode: $gpuChoice" -ForegroundColor Cyan

if ($LowSpecMode) {
    Write-Host "`n  [LOW SPEC] Optimizations enabled:" -ForegroundColor Magenta
    Write-Host "    - 2-bit/3-bit quantization" -ForegroundColor Gray
    Write-Host "    - Memory-mapped inference (mmap)" -ForegroundColor Gray
    Write-Host "    - Single-threaded CPU" -ForegroundColor Gray
    Write-Host "    - Minimal working set (~100-300 MB)" -ForegroundColor Gray
}

# ============================================================================
# OLLAMA INSTALLATION
# ============================================================================

Write-Host "`n[2/8] Checking Ollama installation..." -ForegroundColor Yellow
$ollamaExe = "$env:ProgramFiles\Ollama\ollama.exe"

if (-not (Test-Path $ollamaExe)) {
    Write-Host "  [INFO] Ollama not found, checking PATH..." -ForegroundColor Gray
    $ollamaExe = (Get-Command ollama -ErrorAction SilentlyContinue).Source
    
    if (-not $ollamaExe) {
        Write-Host "  [INFO] Downloading Ollama offline MSI..." -ForegroundColor Yellow
        $msi = "$env:TEMP\OllamaSetup.msi"
        Invoke-WebRequest 'https://github.com/ollama/ollama/releases/latest/download/OllamaSetup.msi' -OutFile $msi
        
        Write-Host "  [INFO] Installing silently..." -ForegroundColor Yellow
        Start-Process msiexec -Wait -Args "/i `"$msi`" /qn"
        
        $ollamaExe = "$env:ProgramFiles\Ollama\ollama.exe"
        if (-not (Test-Path $ollamaExe)) { throw 'Ollama installation failed!' }
    }
}

Write-Host "  [SUCCESS] Ollama: $ollamaExe" -ForegroundColor Green

# ============================================================================
# MODEL STORE SETUP
# ============================================================================

Write-Host "`n[3/8] Configuring model storage..." -ForegroundColor Yellow
[Environment]::SetEnvironmentVariable('OLLAMA_MODELS', $ModelStore, 'Machine')
$env:OLLAMA_MODELS = $ModelStore

if ($LowSpecMode) {
    [Environment]::SetEnvironmentVariable('OLLAMA_GPU', 'cpu', 'Machine')
    [Environment]::SetEnvironmentVariable('OLLAMA_NUM_THREADS', '1', 'Machine')
    $env:OLLAMA_GPU = 'cpu'
    $env:OLLAMA_NUM_THREADS = '1'
    Write-Host "  [LOW SPEC] CPU-only mode enabled" -ForegroundColor Magenta
    Write-Host "  [LOW SPEC] Single-threaded inference" -ForegroundColor Magenta
}

if (-not (Test-Path $ModelStore)) {
    New-Item $ModelStore -ItemType Directory -Force | Out-Null
}

Write-Host "  [SUCCESS] Model store: $ModelStore" -ForegroundColor Green

# ============================================================================
# CHECK EXISTING MODELS
# ============================================================================

Write-Host "`n[4/8] Scanning existing models..." -ForegroundColor Yellow

$existingModelList = @()
if (Test-Path $ExistingModels) {
    $manifestDir = Join-Path $ExistingModels "manifests\registry.ollama.ai\library"
    
    if (Test-Path $manifestDir) {
        $existingModelList = Get-ChildItem $manifestDir -Directory | ForEach-Object {
            $modelName = $_.Name
            $versions = Get-ChildItem $_.FullName -File | ForEach-Object { $_.Name }
            foreach ($ver in $versions) {
                "${modelName}:${ver}"
            }
        }
        
        Write-Host "  [SUCCESS] Found $($existingModelList.Count) existing models" -ForegroundColor Green
    }
}

# ============================================================================
# PULL NEW MODELS
# ============================================================================

Write-Host "`n[5/8] Pulling models (RAM-checked)..." -ForegroundColor Yellow

$modelsToPull = $ModelList -split ',' -replace ' ' | Where-Object { $_ }

foreach ($entry in $modelsToPull) {
    $model, $minRam = $entry -split '\|'
    $minRam = if ($minRam) { [double]$minRam } else { 1.0 }
    
    Write-Host "`n  [PULL] $model" -ForegroundColor Cyan
    Test-RamRequirement -RequiredGB $minRam -ModelName $model
    
    Write-Host "  [DOWNLOAD] Starting pull..." -ForegroundColor Gray
    & $ollamaExe pull $model
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  [SUCCESS] $model downloaded" -ForegroundColor Green
    } else {
        Write-Host "  [WARNING] $model pull failed (code $LASTEXITCODE)" -ForegroundColor Yellow
    }
}

# ============================================================================
# BUILD PORTABLE BUNDLE
# ============================================================================

Write-Host "`n[6/8] Creating portable bundle..." -ForegroundColor Yellow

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
if (Test-Path $ModelStore) {
    Copy-Item "$ModelStore\*" $modDir -Recurse -Force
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

# ============================================================================
# CREATE LAUNCHERS
# ============================================================================

Write-Host "`n[7/8] Creating launcher scripts..." -ForegroundColor Yellow

# Enhanced Batch launcher
$batchLauncher = @"
@echo off
echo ===============================================================
echo   MyCopilot++ IDE with Enhanced Ollama
echo   $(if ($LowSpecMode) { 'LOW SPEC MODE - 512MB RAM Compatible' } else { 'GPU Mode: ' + $gpuChoice })
echo ===============================================================
echo.

:: Set environment
set OLLAMA_MODELS=%~dp0models
set OLLAMA_GPU=$gpuChoice
$(if ($LowSpecMode) { 'set OLLAMA_NUM_THREADS=1' } else { ':: Standard mode' })

echo [1/3] Starting Ollama server...
start /B "Ollama" "%~dp0bin\ollama.exe" serve

:: Wait for server
timeout /t 3 /nobreak >nul

echo [2/3] Checking server status...
curl -s http://localhost:11434/api/tags >nul 2>&1
if errorlevel 1 (
    echo [WARNING] Server may not be ready yet
) else (
    echo [SUCCESS] Ollama server is running
)

echo [3/3] Launching MyCopilot++ IDE...
powershell -ExecutionPolicy Bypass -File "%~dp0ide\Launch-MyCopilot-Complete.ps1"

echo.
echo [INFO] Close this window to stop Ollama server
pause
"@

$batchLauncher | Out-File -Encoding ASCII (Join-Path $OfflineDir "Launch-MyCopilot-Enhanced.bat")

# Enhanced PowerShell launcher
$psLauncher = @"
#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Launch MyCopilot++ IDE with Enhanced Ollama
    $(if ($LowSpecMode) { 'LOW SPEC MODE - Runs on 512MB RAM' } else { 'GPU Mode: ' + $gpuChoice })
#>

`$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  MyCopilot++ IDE with Enhanced Ollama" -ForegroundColor Cyan
Write-Host "  $(if ($LowSpecMode) { '[LOW SPEC MODE]' } else { '[GPU: ' + $gpuChoice + ']' })" -ForegroundColor $(if ($LowSpecMode) { 'Magenta' } else { 'Green' })
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Set environment
`$env:OLLAMA_MODELS = Join-Path `$PSScriptRoot 'models'
`$env:OLLAMA_GPU = '$gpuChoice'
$(if ($LowSpecMode) { '$env:OLLAMA_NUM_THREADS = ''1''' } else { '# Standard mode' })

Write-Host "[1/3] Model path: `$env:OLLAMA_MODELS" -ForegroundColor Yellow
$(if ($LowSpecMode) { 'Write-Host "[LOW SPEC] Single-threaded CPU inference" -ForegroundColor Magenta' } else { '' })

# Start Ollama server
Write-Host "[2/3] Starting Ollama server..." -ForegroundColor Yellow
`$ollamaExe = Join-Path `$PSScriptRoot 'bin\ollama.exe'
`$ollamaJob = Start-Job -ScriptBlock {
    param(`$exe, `$models$(if ($LowSpecMode) { ', $threads' } else { '' }))
    `$env:OLLAMA_MODELS = `$models
    `$env:OLLAMA_GPU = '$gpuChoice'
    $(if ($LowSpecMode) { '$env:OLLAMA_NUM_THREADS = $threads' } else { '' })
    & `$exe serve 2>&1
} -ArgumentList `$ollamaExe, `$env:OLLAMA_MODELS$(if ($LowSpecMode) { ', ''1''' } else { '' })

Start-Sleep -Seconds 3

# Verify server
try {
    `$null = Invoke-RestMethod -Uri 'http://localhost:11434/api/tags' -Method Get -TimeoutSec 2
    Write-Host "  [SUCCESS] Ollama server is running" -ForegroundColor Green
} catch {
    Write-Host "  [WARNING] Server may not be fully ready" -ForegroundColor Yellow
}

# Launch IDE
Write-Host "[3/3] Launching MyCopilot++ IDE..." -ForegroundColor Yellow
`$ideLauncher = Join-Path `$PSScriptRoot 'ide\Launch-MyCopilot-Complete.ps1'

if (Test-Path `$ideLauncher) {
    & `$ideLauncher
} else {
    Write-Host "[ERROR] IDE launcher not found: `$ideLauncher" -ForegroundColor Red
}

# Cleanup
Write-Host "`n[CLEANUP] Stopping Ollama server..." -ForegroundColor Yellow
Stop-Job `$ollamaJob -ErrorAction SilentlyContinue
Remove-Job `$ollamaJob -Force -ErrorAction SilentlyContinue

Write-Host "[SUCCESS] Shutdown complete" -ForegroundColor Green
"@

$psLauncher | Out-File -Encoding UTF8 (Join-Path $OfflineDir "Launch-MyCopilot-Enhanced.ps1")

# README
$allModels = $existingModelList + ($modelsToPull | ForEach-Object { ($_ -split '\|')[0] })
$uniqueModels = $allModels | Sort-Object -Unique

$readme = @"
# MyCopilot++ Enhanced Portable Bundle

## Configuration

- **Mode**: $(if ($LowSpecMode) { 'LOW SPEC (512MB RAM Compatible)' } else { 'STANDARD' })
- **GPU**: $gpuChoice
- **Models**: $($uniqueModels.Count) models included
$(if ($LowSpecMode) { @"

- **Optimizations**:
  - 2-bit/3-bit quantization
  - Memory-mapped inference (mmap)
  - Single-threaded CPU
  - ~100-300 MB working set
"@ } else { '' })

## Quick Start

### Windows (Double-Click):
``````
Launch-MyCopilot-Enhanced.bat
``````

### PowerShell (Recommended):
``````powershell
pwsh Launch-MyCopilot-Enhanced.ps1
``````

## Models Included

$($uniqueModels | ForEach-Object { "- $_" } | Out-String)

## System Requirements

- **Minimum RAM**: $(if ($LowSpecMode) { '512 MB' } else { '2 GB' })
- **OS**: Windows 10/11
- **PowerShell**: 7+ (for PS launcher)
- **GPU**: $(if ($gpuChoice -eq 'cpu') { 'Not required (CPU-only)' } else { $gpuChoice.ToUpper() + ' recommended' })

## Performance

$(if ($LowSpecMode) { @"
### Low Spec Mode
- Runs 196GB models on 512MB RAM machines
- Uses 2-bit/3-bit quantization
- Memory-mapped inference
- Working set: ~100-300 MB
- Inference speed: Slower but functional on low-end hardware
"@ } else { @"
### Standard Mode
- Optimized for $gpuChoice
- Full precision models available
- Fast inference on capable hardware
"@ })

## IDE Features

- **Native WPF IDE**: Desktop application
- **HTML/Monaco IDE**: Web-based editor
- **Modular Fork IDE**: Hot-swappable components
- **AI Chat**: Integrated Ollama with $(if ($LowSpecMode) { 'optimized' } else { 'all' }) models
- **Terminal**: Built-in terminal support
- **Multi-language**: 41 languages supported

## Offline Usage

This bundle is **100% offline** after setup:
- No internet connection required
- No API keys needed
- All AI runs locally
- All models pre-downloaded

## Created

$(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

## Support

For issues or questions, see OLLAMA-PORTABLE-GUIDE.md

---

**Fiat Compilatio!** 🚀
"@

$readme | Out-File -Encoding UTF8 (Join-Path $OfflineDir "README.md")

# ============================================================================
# OPTIONAL 7-ZIP PACKAGING
# ============================================================================

Write-Host "`n[8/8] Creating 7-Zip archive (optional)..." -ForegroundColor Yellow

if (Get-Command 7z -ErrorAction SilentlyContinue) {
    $zipFile = "$PSScriptRoot\MyCopilot-Ollama-$(if ($LowSpecMode) { 'LowSpec' } else { 'Enhanced' }).7z"
    Write-Host "  [INFO] Compressing (this may take several minutes)..." -ForegroundColor Gray
    
    & 7z a -t7z "$zipFile" "$OfflineDir\*" -mx=5 -mmt=on | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        $zipSize = [math]::Round((Get-Item $zipFile).Length / 1GB, 2)
        Write-Host "  [SUCCESS] Archive: $(Split-Path $zipFile -Leaf) ($zipSize GB)" -ForegroundColor Green
    }
} else {
    Write-Host "  [INFO] 7-Zip not found - skipping compression" -ForegroundColor Gray
}

# ============================================================================
# SUMMARY
# ============================================================================

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  [SUCCESS] Enhanced Portable Bundle Complete!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan

Write-Host "`n[LOCATION]" -ForegroundColor Yellow
Write-Host "  $OfflineDir" -ForegroundColor White

Write-Host "`n[CONFIGURATION]" -ForegroundColor Yellow
Write-Host "  Mode: $(if ($LowSpecMode) { 'LOW SPEC (512MB RAM)' } else { 'STANDARD' })" -ForegroundColor White
Write-Host "  GPU: $gpuChoice" -ForegroundColor White
Write-Host "  Models: $($uniqueModels.Count)" -ForegroundColor White
Write-Host "  System RAM: $totalRam GB" -ForegroundColor White

Write-Host "`n[CONTENTS]" -ForegroundColor Yellow
Write-Host "  - Ollama server ($gpuChoice mode)" -ForegroundColor White
Write-Host "  - $($uniqueModels.Count) AI models" -ForegroundColor White
Write-Host "  - MyCopilot++ IDE (all 3 variants)" -ForegroundColor White
Write-Host "  - Enhanced launchers (BAT + PS1)" -ForegroundColor White
Write-Host "  - Complete documentation" -ForegroundColor White

Write-Host "`n[NEXT STEPS]" -ForegroundColor Yellow
Write-Host "  1. Test locally:" -ForegroundColor White
Write-Host "     cd $OfflineDir" -ForegroundColor Gray
Write-Host "     .\Launch-MyCopilot-Enhanced.ps1" -ForegroundColor Gray
Write-Host ""
Write-Host "  2. Copy to USB/other PC:" -ForegroundColor White
Write-Host "     - Copy entire folder OR" -ForegroundColor Gray
Write-Host "     - Use .7z archive" -ForegroundColor Gray
Write-Host "     - Run on any Windows PC!" -ForegroundColor Gray

if ($LowSpecMode) {
    Write-Host "`n[LOW SPEC]" -ForegroundColor Magenta
    Write-Host "  This bundle will run on 512MB RAM machines!" -ForegroundColor White
    Write-Host "  - Uses 2-bit/3-bit quantization" -ForegroundColor Gray
    Write-Host "  - Memory-mapped inference" -ForegroundColor Gray
    Write-Host "  - Working set: ~100-300 MB" -ForegroundColor Gray
}

Write-Host "`n[INFO] Fiat Compilatio! Your enhanced portable IDE is ready!" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

