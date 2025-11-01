<#
.SYNOPSIS   100% offline Ollama + models packager
.NOTES      Run elevated (Administrator) so the MSI can install.
#>

param(
    [string]$ModelList   = 'llama3.2:3b,qwen2.5:1.5b,phi3:mini', # add or remove models here
    [string]$OfflineDir  = "$PSScriptRoot\OllamaOffline",          # final portable bundle
    [string]$ModelStore  = 'D:\OllamaModels'                       # where Ollama will cache blobs
)

#Requires -Version 7.0
$ErrorActionPreference = 'Stop'

# helper
function Write-Step { param($m) Write-Host "`n[STEP] $m" -f Cyan }

# 1. Install Ollama if missing
Write-Step 'Checking Ollama'
$bin = "$env:ProgramFiles\Ollama\ollama.exe"
if (-not (Test-Path $bin)) {
    Write-Host '[INFO] Ollama not found - downloading offline MSI...'
    $msiUrl = 'https://github.com/ollama/ollama/releases/latest/download/OllamaSetup.msi'
    $msi    = "$env:TEMP\OllamaSetup.msi"
    Invoke-WebRequest $msiUrl -OutFile $msi
    Write-Host '[INFO] Installing silently...'
    Start-Process msiexec -Wait -Args "/i `"$msi`" /qn"
    if (-not (Test-Path $bin)) { throw 'Installation failed!' }
}

# 2. Force local model store
Write-Step "Model store -> $ModelStore"
[Environment]::SetEnvironmentVariable('OLLAMA_MODELS', $ModelStore, 'Machine')
$env:OLLAMA_MODELS = $ModelStore
if (-not (Test-Path $ModelStore)) { $null = New-Item $ModelStore -ItemType Directory -Force }

# 3. Pull models (while we have Internet)
Write-Step 'Pre-pulling models'
$models = $ModelList -split ',' -replace ' ',''
foreach ($m in $models) {
    Write-Host "  [PULL] $m ..."
    & $bin pull $m
}

# 4. Build portable bundle
Write-Step "Building offline bundle in $OfflineDir"
$binDir = "$OfflineDir\bin"
$modDir = "$OfflineDir\models"
$null   = New-Item $binDir,$modDir -ItemType Directory -Force

# copy binaries
Copy-Item "$env:ProgramFiles\Ollama\*" $binDir -Recurse -Exclude '*.msi'
# copy model blobs + manifests
Copy-Item "$ModelStore\*" $modDir -Recurse

# tiny launcher helper
@'
@echo off
:: Double-click this file to start Ollama fully offline
set OLLAMA_MODELS=%~dp0models
"%~dp0bin\ollama.exe" serve
'@ | Out-File -Encoding ASCII "$OfflineDir\start-ollama-offline.bat"

# PowerShell equivalent (for people who prefer PS)
@'
$env:OLLAMA_MODELS = Join-Path $PSScriptRoot 'models'
Start-Process (Join-Path $PSScriptRoot 'bin\ollama.exe') -ArgumentList 'serve' -NoNewWindow
'@ | Out-File -Encoding UTF8 "$OfflineDir\start-ollama-offline.ps1"

# 5. (Optional) pack into a self-extracting 7z
Write-Step 'Creating 7-Zip SFX (optional)'
$sfx = "$PSScriptRoot\OllamaOffline.exe"
if (Get-Command 7z -ErrorAction SilentlyContinue) {
    7z a -sfx "$sfx" "$OfflineDir\*" -mx=9 | Out-Null
    Write-Host "[SUCCESS] Portable SFX archive ready: $sfx" -f Green
} else {
    Write-Host '[WARNING] 7-Zip CLI not found - skipping SFX creation.' -f Yellow
}

Write-Host "`n[SUCCESS] Done!" -f Green
Write-Host "[INFO] Your offline Ollama stack is in:" -f Cyan
Write-Host "  $OfflineDir" -f White
Write-Host "[INFO] Copy the folder to any Windows PC and run:" -f Cyan
Write-Host "  start-ollama-offline.bat   (or .ps1)" -f White

