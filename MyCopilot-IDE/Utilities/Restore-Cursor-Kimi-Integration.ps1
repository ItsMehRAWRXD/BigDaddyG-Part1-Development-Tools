#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Restore Kimi.com (or other custom AI) to Cursor IDE's AI panel
    
.DESCRIPTION
    Cursor IDE can use custom AI providers via OpenAI-compatible API endpoints.
    This script configures Cursor to use:
    1. Kimi API (platform.moonshot.cn)
    2. Local Ollama (localhost:11434)
    3. Other custom endpoints
    
.NOTES
    Cursor settings location: C:\Users\<user>\AppData\Roaming\Cursor\User\settings.json
#>

param(
    [ValidateSet('kimi','ollama','custom','all')]
    [string]$Provider = 'all',
    
    [string]$KimiApiKey = '',  # Get from platform.moonshot.cn
    [string]$CustomEndpoint = '',
    [string]$CustomApiKey = ''
)

$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Cursor AI Panel - Custom Provider Setup" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# ============================================================================
# LOCATE CURSOR SETTINGS
# ============================================================================

$cursorSettings = "$env:APPDATA\Cursor\User\settings.json"

if (-not (Test-Path $cursorSettings)) {
    Write-Host "[ERROR] Cursor settings not found at: $cursorSettings" -ForegroundColor Red
    Write-Host "[INFO] Is Cursor IDE installed?" -ForegroundColor Yellow
    exit 1
}

Write-Host "[FOUND] Cursor settings: $cursorSettings" -ForegroundColor Green

# Backup current settings
$backupPath = "$env:APPDATA\Cursor\User\settings.backup.$(Get-Date -Format 'yyyyMMdd-HHmmss').json"
Copy-Item $cursorSettings $backupPath
Write-Host "[BACKUP] Created: $backupPath" -ForegroundColor Gray

# ============================================================================
# READ CURRENT SETTINGS
# ============================================================================

$settings = Get-Content $cursorSettings -Raw | ConvertFrom-Json -AsHashtable

Write-Host "`n[CURRENT SETTINGS]" -ForegroundColor Cyan
if ($settings.Contains('cursor.chat.model')) {
    Write-Host "  Current model: $($settings['cursor.chat.model'])" -ForegroundColor White
} else {
    Write-Host "  No custom model configured" -ForegroundColor Gray
}

# ============================================================================
# CONFIGURATION OPTIONS
# ============================================================================

Write-Host "`n[CONFIGURATION OPTIONS]" -ForegroundColor Yellow

$configs = @()

# Option 1: Kimi (Moonshot AI)
if ($Provider -in @('kimi','all')) {
    Write-Host "`n1. Kimi (Moonshot AI)" -ForegroundColor Cyan
    Write-Host "   API: platform.moonshot.cn" -ForegroundColor Gray
    Write-Host "   Models: moonshot-v1-8k, moonshot-v1-32k, moonshot-v1-128k" -ForegroundColor Gray
    
    if (-not $KimiApiKey) {
        Write-Host "`n   [INFO] To use Kimi:" -ForegroundColor Yellow
        Write-Host "   1. Go to https://platform.moonshot.cn" -ForegroundColor White
        Write-Host "   2. Sign up / Log in" -ForegroundColor White
        Write-Host "   3. Get API key from dashboard" -ForegroundColor White
        Write-Host "   4. Re-run: .\Restore-Cursor-Kimi-Integration.ps1 -Provider kimi -KimiApiKey 'your-key'" -ForegroundColor White
    } else {
        $configs += @{
            Name = 'Kimi (Moonshot)'
            Settings = @{
                'cursor.chat.baseUrl' = 'https://api.moonshot.cn/v1'
                'cursor.chat.model' = 'moonshot-v1-8k'
                'cursor.chat.apiKey' = $KimiApiKey
                'cursor.chat.provider' = 'openai-compatible'
            }
        }
        Write-Host "   [READY] Will configure Kimi with your API key" -ForegroundColor Green
    }
}

# Option 2: Local Ollama
if ($Provider -in @('ollama','all')) {
    Write-Host "`n2. Local Ollama (Offline)" -ForegroundColor Cyan
    Write-Host "   API: localhost:11434" -ForegroundColor Gray
    Write-Host "   Models: All your downloaded Ollama models" -ForegroundColor Gray
    
    # Check if Ollama is running
    try {
        $ollamaTest = Invoke-RestMethod -Uri 'http://localhost:11434/api/tags' -Method Get -TimeoutSec 2
        $modelCount = $ollamaTest.models.Count
        Write-Host "   [ACTIVE] Ollama running with $modelCount models!" -ForegroundColor Green
        
        $configs += @{
            Name = 'Ollama (Local)'
            Settings = @{
                'cursor.chat.baseUrl' = 'http://localhost:11434/v1'
                'cursor.chat.model' = 'qwen2.5-coder:7b'  # or any model you prefer
                'cursor.chat.apiKey' = 'ollama'  # dummy key
                'cursor.chat.provider' = 'openai-compatible'
            }
        }
    } catch {
        Write-Host "   [OFFLINE] Ollama not running (start it first)" -ForegroundColor Yellow
        Write-Host "   [CMD] Run: ollama serve" -ForegroundColor Gray
    }
}

# Option 3: Custom Endpoint
if ($Provider -in @('custom','all') -and $CustomEndpoint) {
    Write-Host "`n3. Custom Endpoint" -ForegroundColor Cyan
    Write-Host "   API: $CustomEndpoint" -ForegroundColor Gray
    
    $configs += @{
        Name = 'Custom'
        Settings = @{
            'cursor.chat.baseUrl' = $CustomEndpoint
            'cursor.chat.apiKey' = $CustomApiKey
            'cursor.chat.provider' = 'openai-compatible'
        }
    }
}

# ============================================================================
# APPLY CONFIGURATION
# ============================================================================

if ($configs.Count -eq 0) {
    Write-Host "`n[INFO] No configurations ready to apply" -ForegroundColor Yellow
    Write-Host "[HELP] Available options:" -ForegroundColor Cyan
    Write-Host "  1. Get Kimi API key: https://platform.moonshot.cn" -ForegroundColor White
    Write-Host "  2. Start Ollama: ollama serve" -ForegroundColor White
    Write-Host "  3. Specify custom endpoint with -CustomEndpoint" -ForegroundColor White
    exit 0
}

Write-Host "`n[SELECT CONFIGURATION]" -ForegroundColor Yellow
for ($i = 0; $i -lt $configs.Count; $i++) {
    Write-Host "  [$($i+1)] $($configs[$i].Name)" -ForegroundColor Cyan
}

if ($configs.Count -eq 1) {
    $selection = 0
    Write-Host "`n[AUTO] Using $($configs[0].Name)" -ForegroundColor Green
} else {
    $choice = Read-Host "`nSelect (1-$($configs.Count))"
    $selection = [int]$choice - 1
    
    if ($selection -lt 0 -or $selection -ge $configs.Count) {
        Write-Host "[ERROR] Invalid selection" -ForegroundColor Red
        exit 1
    }
}

$selectedConfig = $configs[$selection]

Write-Host "`n[APPLYING] $($selectedConfig.Name) configuration..." -ForegroundColor Yellow

foreach ($key in $selectedConfig.Settings.Keys) {
    $settings[$key] = $selectedConfig.Settings[$key]
    Write-Host "  [SET] $key = $($selectedConfig.Settings[$key])" -ForegroundColor Gray
}

# ============================================================================
# SAVE SETTINGS
# ============================================================================

$settings | ConvertTo-Json -Depth 10 | Set-Content $cursorSettings -Encoding UTF8

Write-Host "`n[SUCCESS] Cursor settings updated!" -ForegroundColor Green

Write-Host "`n[NEXT STEPS]" -ForegroundColor Cyan
Write-Host "  1. Restart Cursor IDE" -ForegroundColor White
Write-Host "  2. Open AI chat panel (Ctrl+L or Ctrl+K)" -ForegroundColor White
Write-Host "  3. You should now see $($selectedConfig.Name) as the provider!" -ForegroundColor White

Write-Host "`n[RESTORE]" -ForegroundColor Yellow
Write-Host "  If something breaks, restore from: $backupPath" -ForegroundColor Gray

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Configuration Complete!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

