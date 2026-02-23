#!/usr/bin/env pwsh
#Requires -PSEdition Core
# ============================================================================
#  Apply-AgentPatch.ps1
#  One-command migration to integrated super-agent system
# ============================================================================

param(
    [switch]$InstallToProfile,
    [switch]$SkipBackup,
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

Write-Host @"

╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║              RAWRZ AGENT INTEGRATION PATCH                               ║
║              One-Command Super-Agent Upgrade                             ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

if ($DryRun) {
    Write-Host "[DRY RUN] Showing what would happen (no changes will be made)" -ForegroundColor Yellow
    Write-Host ""
}

# ============================================================================
# 1. VALIDATE ENVIRONMENT
# ============================================================================

Write-Host "[STEP 1/5] Validating environment..." -ForegroundColor Cyan

$requiredFiles = @(
    'RawrZ-ChatGPT-Agent.ps1',
    'RawrZ-ChatGPT-Agent-Integrated.ps1',
    'RawrZ-AgentInjector.ps1'
)

foreach ($file in $requiredFiles) {
    $path = Join-Path $PSScriptRoot $file
    if (-not (Test-Path $path)) {
        Write-Host "  [ERROR] Missing required file: $file" -ForegroundColor Red
        exit 1
    }
    Write-Host "  [OK] Found $file" -ForegroundColor Green
}

Write-Host ""

# ============================================================================
# 2. BACKUP CURRENT AGENT
# ============================================================================

Write-Host "[STEP 2/5] Backing up current agent..." -ForegroundColor Cyan

$agentPath = Join-Path $PSScriptRoot 'RawrZ-ChatGPT-Agent.ps1'
$backupPath = "$agentPath.backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"

if (-not $SkipBackup) {
    if ($DryRun) {
        Write-Host "  [DRY RUN] Would backup: $agentPath → $backupPath" -ForegroundColor Yellow
    }
    else {
        Copy-Item $agentPath $backupPath -Force
        Write-Host "  [BACKUP] $backupPath" -ForegroundColor Green
    }
}
else {
    Write-Host "  [SKIP] Backup skipped (-SkipBackup flag)" -ForegroundColor Yellow
}

Write-Host ""

# ============================================================================
# 3. REPLACE AGENT SCRIPT
# ============================================================================

Write-Host "[STEP 3/5] Installing integrated agent..." -ForegroundColor Cyan

$integratedPath = Join-Path $PSScriptRoot 'RawrZ-ChatGPT-Agent-Integrated.ps1'

if ($DryRun) {
    Write-Host "  [DRY RUN] Would replace: $agentPath with integrated version" -ForegroundColor Yellow
}
else {
    Copy-Item $integratedPath $agentPath -Force
    Write-Host "  [INSTALLED] RawrZ-ChatGPT-Agent.ps1 (integrated version)" -ForegroundColor Green
}

Write-Host ""

# ============================================================================
# 4. RE-INJECT TOOLCHAIN
# ============================================================================

Write-Host "[STEP 4/5] Re-injecting agentic toolchain..." -ForegroundColor Cyan

$injectorPath = Join-Path $PSScriptRoot 'RawrZ-AgentInjector.ps1'

if ($DryRun) {
    Write-Host "  [DRY RUN] Would run: .\RawrZ-AgentInjector.ps1 -Uninject" -ForegroundColor Yellow
    Write-Host "  [DRY RUN] Would run: .\RawrZ-AgentInjector.ps1 -Force" -ForegroundColor Yellow
}
else {
    # Uninject old proxies
    Write-Host "  [UNINJECT] Removing old proxies..." -ForegroundColor Gray
    & $injectorPath -Uninject | Out-Null
    
    # Inject new proxies
    Write-Host "  [INJECT] Creating new proxies with integrated agent..." -ForegroundColor Gray
    & $injectorPath -Force
}

Write-Host ""

# ============================================================================
# 5. OPTIONAL: INSTALL TO PROFILE
# ============================================================================

if ($InstallToProfile) {
    Write-Host "[STEP 5/5] Installing to PowerShell profile..." -ForegroundColor Cyan
    
    $installScriptPath = Join-Path $PSScriptRoot 'Install-AgenticProfile.ps1'
    
    if (Test-Path $installScriptPath) {
        if ($DryRun) {
            Write-Host "  [DRY RUN] Would run: .\Install-AgenticProfile.ps1" -ForegroundColor Yellow
        }
        else {
            & $installScriptPath
        }
    }
    else {
        Write-Host "  [WARNING] Install-AgenticProfile.ps1 not found, skipping" -ForegroundColor Yellow
    }
}
else {
    Write-Host "[STEP 5/5] Profile installation skipped" -ForegroundColor Gray
    Write-Host "  (Use -InstallToProfile flag to add aliases to `$PROFILE)" -ForegroundColor DarkGray
}

Write-Host ""

# ============================================================================
# 6. SUMMARY
# ============================================================================

if ($DryRun) {
    Write-Host "╔══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Yellow
    Write-Host "║                         DRY RUN COMPLETE                                 ║" -ForegroundColor Yellow
    Write-Host "╚══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "[INFO] No changes were made. Run without -DryRun to apply patch." -ForegroundColor Gray
    Write-Host ""
    exit 0
}

Write-Host "╔══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                         PATCH APPLIED SUCCESSFULLY                       ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  WHAT CHANGED" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

Write-Host "  [SUCCESS] Agent upgraded to integrated version" -ForegroundColor Green
Write-Host "  [SUCCESS] All tool proxies regenerated" -ForegroundColor Green
Write-Host "  [SUCCESS] Aliases updated" -ForegroundColor Green
if ($InstallToProfile) {
    Write-Host "  [SUCCESS] Aliases added to PowerShell profile" -ForegroundColor Green
}
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  NEW FEATURES" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

Write-Host "  [NEW] Automatic super-agent detection (port 11437)" -ForegroundColor White
Write-Host "  [NEW] 4-level brain cascade (SuperAgent → OpenAI → Ollama → Scripted)" -ForegroundColor White
Write-Host "  [NEW] Offline mode control (`$env:RAWRZ_MODE = `"offline`")" -ForegroundColor White
Write-Host "  [NEW] Unified state management (.rawrz-chat-cache)" -ForegroundColor White
Write-Host "  [NEW] Brain tracking in memory (see which brain decided)" -ForegroundColor White
Write-Host "  [NEW] Graceful fallback (if one brain fails, try next)" -ForegroundColor White
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  NEXT STEPS" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

if (-not $InstallToProfile) {
    Write-Host "1. Load aliases in current session:" -ForegroundColor Yellow
    Write-Host "   . .\RawrZ-Agentic-Aliases.ps1" -ForegroundColor Gray
    Write-Host ""
    Write-Host "   OR install to profile for all sessions:" -ForegroundColor Yellow
    Write-Host "   .\Install-AgenticProfile.ps1" -ForegroundColor Gray
    Write-Host ""
}
else {
    Write-Host "1. Reload profile in current session:" -ForegroundColor Yellow
    Write-Host "   . `$PROFILE" -ForegroundColor Gray
    Write-Host ""
}

Write-Host "2. Test super-agent detection:" -ForegroundColor Yellow
Write-Host "   # Start your quantized super-agent (if you have one)" -ForegroundColor Gray
Write-Host "   .\Quantized-SuperAgent.ps1 -Serve" -ForegroundColor Gray
Write-Host "" -ForegroundColor Gray
Write-Host "   # Run test build with verbose output" -ForegroundColor Gray
Write-Host "   .\RawrZ-ChatGPT-Agent.ps1 -Role Build -Project Test -Language Rust \" -ForegroundColor Gray
Write-Host "     -Script { Write-Host 'Test' } -Verbose" -ForegroundColor Gray
Write-Host ""

Write-Host "3. Try offline mode:" -ForegroundColor Yellow
Write-Host "   `$env:RAWRZ_MODE = `"offline`"" -ForegroundColor Gray
Write-Host "   Universal-Build-System MyApp Rust --release" -ForegroundColor Gray
Write-Host ""

Write-Host "4. View brain selection in memory:" -ForegroundColor Yellow
Write-Host "   echo '{`"op`":`"memory`",`"project`":`"MyApp`"}' | nc -u localhost 11440" -ForegroundColor Gray
Write-Host ""

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  BACKUP & ROLLBACK" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

if (-not $SkipBackup) {
    Write-Host "  Original agent backed up to:" -ForegroundColor White
    Write-Host "    $backupPath" -ForegroundColor Gray
    Write-Host ""
    Write-Host "  To rollback:" -ForegroundColor Yellow
    Write-Host "    Copy-Item `"$backupPath`" `"$agentPath`" -Force" -ForegroundColor Gray
    Write-Host "    .\RawrZ-AgentInjector.ps1 -Uninject" -ForegroundColor Gray
    Write-Host "    .\RawrZ-AgentInjector.ps1 -Force" -ForegroundColor Gray
}
else {
    Write-Host "  [WARNING] No backup was created (-SkipBackup flag)" -ForegroundColor Yellow
    Write-Host "  Original agent is lost unless you have external backup" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host ""
Write-Host "[COMPLETE] Your toolchain now uses integrated super-agent detection!" -ForegroundColor Green
Write-Host ""

exit 0

# ============================================================================
# END OF FILE - Apply-AgentPatch.ps1
# ============================================================================

