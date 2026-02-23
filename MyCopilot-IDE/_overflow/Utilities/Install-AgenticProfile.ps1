#!/usr/bin/env pwsh
#Requires -PSEdition Core
# ============================================================================
#  Install-AgenticProfile.ps1
#  Adds RawrZ agentic aliases to PowerShell profile for system-wide access
# ============================================================================

param(
    [switch]$Uninstall,
    [switch]$Force
)

$ErrorActionPreference = 'Stop'

$aliasFile = Join-Path $PSScriptRoot 'RawrZ-Agentic-Aliases.ps1'
$profileLine = ". '$aliasFile'"

# ============================================================================
# 1. VALIDATE
# ============================================================================

if (-not (Test-Path $aliasFile)) {
    Write-Host "[ERROR] Alias file not found: $aliasFile" -ForegroundColor Red
    Write-Host "[INFO] Run .\RawrZ-AgentInjector.ps1 first to generate aliases" -ForegroundColor Yellow
    exit 1
}

# ============================================================================
# 2. UNINSTALL
# ============================================================================

if ($Uninstall) {
    Write-Host "[UNINSTALL] Removing agentic aliases from profile..." -ForegroundColor Yellow
    
    if (Test-Path $PROFILE) {
        $content = Get-Content $PROFILE -Raw
        if ($content -match [regex]::Escape($profileLine)) {
            $newContent = $content -replace [regex]::Escape($profileLine), ''
            $newContent = $newContent -replace '(\r?\n){3,}', "`n`n"  # Remove extra blank lines
            Set-Content $PROFILE -Value $newContent.Trim() -Force
            Write-Host "[SUCCESS] Removed from profile: $PROFILE" -ForegroundColor Green
        }
        else {
            Write-Host "[INFO] Aliases were not found in profile" -ForegroundColor Gray
        }
    }
    else {
        Write-Host "[INFO] No profile file exists" -ForegroundColor Gray
    }
    
    exit 0
}

# ============================================================================
# 3. INSTALL
# ============================================================================

Write-Host @"

╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║              INSTALL AGENTIC PROFILE                                     ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# Check if profile exists
if (-not (Test-Path $PROFILE)) {
    Write-Host "[INFO] Creating new PowerShell profile: $PROFILE" -ForegroundColor Yellow
    New-Item -ItemType File -Path $PROFILE -Force | Out-Null
}

# Check if already installed
$content = if (Test-Path $PROFILE) { Get-Content $PROFILE -Raw } else { '' }
if ($content -match [regex]::Escape($profileLine)) {
    if (-not $Force) {
        Write-Host "[INFO] Agentic aliases already installed in profile" -ForegroundColor Green
        Write-Host "[INFO] Use -Force to reinstall" -ForegroundColor Gray
        exit 0
    }
    Write-Host "[INFO] Reinstalling (Force flag set)" -ForegroundColor Yellow
}

# Add to profile
Add-Content -Path $PROFILE -Value "`n# RawrZ Agentic Aliases (auto-installed)"
Add-Content -Path $PROFILE -Value $profileLine
Add-Content -Path $PROFILE -Value ""

Write-Host "[SUCCESS] Installed agentic aliases to profile" -ForegroundColor Green
Write-Host "[INFO] Profile location: $PROFILE" -ForegroundColor Gray
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  NEXT STEPS" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

Write-Host "Option 1: Reload profile in current session" -ForegroundColor Yellow
Write-Host "  . `$PROFILE" -ForegroundColor Gray
Write-Host ""

Write-Host "Option 2: Start new PowerShell session" -ForegroundColor Yellow
Write-Host "  pwsh" -ForegroundColor Gray
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  USAGE" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

Write-Host "After reloading, all Universal-* tools are automatically agentic:" -ForegroundColor White
Write-Host ""
Write-Host "  Universal-Build-System MyApp Rust --release" -ForegroundColor Gray
Write-Host "  → Auto-retries, auto-fixes, remembers outcomes" -ForegroundColor DarkGray
Write-Host ""
Write-Host "  Universal-Test-Framework MyApp Python" -ForegroundColor Gray
Write-Host "  → Retries flaky tests, reports confidence" -ForegroundColor DarkGray
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  UNINSTALL" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

Write-Host "To remove from profile:" -ForegroundColor Yellow
Write-Host "  .\Install-AgenticProfile.ps1 -Uninstall" -ForegroundColor Gray
Write-Host ""

exit 0

