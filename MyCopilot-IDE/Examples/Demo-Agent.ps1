#!/usr/bin/env pwsh
#Requires -PSEdition Core
# ============================================================================
#  Demo-Agent.ps1
#  Demonstrates RawrZ-ChatGPT-Agent autonomous operation
# ============================================================================

param(
    [ValidateSet('Success','Flaky','Fatal','AutoFix')]
    [string]$Scenario = 'Flaky'
)

Write-Host @"

╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║                   RAWRZ-AGENT DEMONSTRATION                              ║
║                                                                          ║
║  This demo shows autonomous agent behavior in different scenarios       ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

Write-Host "[DEMO] Scenario: $Scenario" -ForegroundColor Yellow
Write-Host "[DEMO] The agent will observe, reason, and act autonomously" -ForegroundColor Gray
Write-Host ""
Start-Sleep -Seconds 2

# ============================================================================
# SCENARIO SCRIPTS
# ============================================================================

$scenarios = @{
    # Scenario 1: Immediate success
    Success = {
        Write-Host "[BUILD] Compiling project..." -ForegroundColor Cyan
        Start-Sleep -Milliseconds 500
        Write-Host "[BUILD] ✓ main.rs compiled successfully" -ForegroundColor Green
        Write-Host "[BUILD] ✓ lib.rs compiled successfully" -ForegroundColor Green
        Start-Sleep -Milliseconds 500
        Write-Host "[BUILD] ✓ Binary created: target/release/demo" -ForegroundColor Green
        Write-Host "[BUILD] Build completed in 1.2 seconds" -ForegroundColor Gray
        exit 0
    }

    # Scenario 2: Flaky test (fails first time, succeeds on retry)
    Flaky = {
        $stateFile = "$PSScriptRoot\.demo-flaky-state"
        $attempts = if (Test-Path $stateFile) {
            [int](Get-Content $stateFile)
        } else {
            0
        }
        $attempts++
        Set-Content $stateFile -Value $attempts
        
        Write-Host "[TEST] Running test suite..." -ForegroundColor Cyan
        Start-Sleep -Milliseconds 500
        Write-Host "[TEST] test_basic ... ok" -ForegroundColor Green
        Write-Host "[TEST] test_advanced ... ok" -ForegroundColor Green
        Start-Sleep -Milliseconds 500
        
        if ($attempts -lt 2) {
            Write-Host "[TEST] test_network ... FAILED" -ForegroundColor Red
            Write-Host "[ERROR] Connection timeout (transient network issue)" -ForegroundColor Red
            Remove-Item $stateFile -Force -ErrorAction SilentlyContinue
            exit 1
        } else {
            Write-Host "[TEST] test_network ... ok" -ForegroundColor Green
            Write-Host "[TEST] All tests passed!" -ForegroundColor Green
            Remove-Item $stateFile -Force -ErrorAction SilentlyContinue
            exit 0
        }
    }

    # Scenario 3: Fatal error (cannot be auto-fixed)
    Fatal = {
        Write-Host "[BUILD] Compiling project..." -ForegroundColor Cyan
        Start-Sleep -Milliseconds 500
        Write-Host "[BUILD] ✓ lib.rs compiled successfully" -ForegroundColor Green
        Start-Sleep -Milliseconds 300
        Write-Host "[ERROR] FATAL: Segmentation fault in optimizer" -ForegroundColor Red
        Write-Host "[ERROR] This is a compiler bug - human intervention required" -ForegroundColor Red
        Write-Host "[ERROR] Stack trace: [0x7fff...]" -ForegroundColor DarkRed
        exit 1
    }

    # Scenario 4: Auto-fixable error (missing semicolon)
    AutoFix = {
        $stateFile = "$PSScriptRoot\.demo-autofix-state"
        $fixed = Test-Path $stateFile
        
        Write-Host "[BUILD] Compiling project..." -ForegroundColor Cyan
        Start-Sleep -Milliseconds 500
        
        if (-not $fixed) {
            Write-Host "[BUILD] ✓ lib.rs compiled successfully" -ForegroundColor Green
            Start-Sleep -Milliseconds 300
            Write-Host "[ERROR] src/main.rs:12:5" -ForegroundColor Red
            Write-Host "[ERROR] expected ';' after expression" -ForegroundColor Red
            Write-Host "[ERROR]   |" -ForegroundColor Red
            Write-Host "[ERROR] 12| let x = 42" -ForegroundColor Red
            Write-Host "[ERROR]   |           ^ help: add `;` here" -ForegroundColor Red
            exit 1
        } else {
            Write-Host "[BUILD] ✓ lib.rs compiled successfully" -ForegroundColor Green
            Write-Host "[BUILD] ✓ main.rs compiled successfully (after auto-fix)" -ForegroundColor Green
            Start-Sleep -Milliseconds 500
            Write-Host "[BUILD] ✓ Binary created: target/release/demo" -ForegroundColor Green
            Write-Host "[BUILD] Build completed in 1.5 seconds" -ForegroundColor Gray
            Remove-Item $stateFile -Force -ErrorAction SilentlyContinue
            exit 0
        }
        
        # Create state file for next run (simulates fix)
        if (-not $fixed) {
            Set-Content $stateFile -Value "fixed"
        }
    }
}

# ============================================================================
# RUN AGENT
# ============================================================================

Write-Host "[DEMO] Invoking autonomous agent..." -ForegroundColor Magenta
Write-Host "[DEMO] Agent will analyze output and make decisions" -ForegroundColor Gray
Write-Host ""
Start-Sleep -Seconds 1

# Execute the agent with the chosen scenario
$result = & "$PSScriptRoot\RawrZ-ChatGPT-Agent.ps1" `
    -Role Build `
    -Project "DemoProject" `
    -Language Rust `
    -MaxRetries 3 `
    -Script $scenarios[$Scenario]

# ============================================================================
# DEMO SUMMARY
# ============================================================================

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                         DEMONSTRATION COMPLETE                           ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

Write-Host "[DEMO] What just happened:" -ForegroundColor Yellow
Write-Host ""

switch ($Scenario) {
    'Success' {
        Write-Host "  1. Agent executed the build script" -ForegroundColor White
        Write-Host "  2. Observed successful output (exit code 0)" -ForegroundColor White
        Write-Host "  3. Brain decided: status=success, action=continue" -ForegroundColor White
        Write-Host "  4. Agent completed with success result" -ForegroundColor White
    }
    'Flaky' {
        Write-Host "  1. Agent executed the test script" -ForegroundColor White
        Write-Host "  2. Observed transient network error" -ForegroundColor White
        Write-Host "  3. Brain decided: status=fail, action=retry" -ForegroundColor White
        Write-Host "  4. Agent waited (exponential backoff) and retried" -ForegroundColor White
        Write-Host "  5. Second attempt succeeded" -ForegroundColor White
        Write-Host "  6. Agent completed with success result" -ForegroundColor White
    }
    'Fatal' {
        Write-Host "  1. Agent executed the build script" -ForegroundColor White
        Write-Host "  2. Observed fatal segmentation fault" -ForegroundColor White
        Write-Host "  3. Brain decided: status=fail, action=cancel" -ForegroundColor White
        Write-Host "  4. Agent escalated to human (no retry for fatal errors)" -ForegroundColor White
        Write-Host "  5. Agent completed with cancelled result" -ForegroundColor White
    }
    'AutoFix' {
        Write-Host "  1. Agent executed the build script" -ForegroundColor White
        Write-Host "  2. Observed missing semicolon error" -ForegroundColor White
        Write-Host "  3. Brain decided: status=fail, action=fix" -ForegroundColor White
        Write-Host "  4. Agent applied auto-fix hook (added semicolon)" -ForegroundColor White
        Write-Host "  5. Agent re-ran build after fix" -ForegroundColor White
        Write-Host "  6. Second attempt succeeded" -ForegroundColor White
        Write-Host "  7. Agent completed with success result" -ForegroundColor White
    }
}

Write-Host ""
Write-Host "[DEMO] Agent state saved to: .agent-state.json" -ForegroundColor Gray
Write-Host "[DEMO] View agent memory with:" -ForegroundColor Gray
Write-Host "       echo '{`"op`":`"memory`",`"project`":`"DemoProject`"}' | nc -u localhost 11440" -ForegroundColor DarkGray
Write-Host ""

Write-Host "[DEMO] Try other scenarios:" -ForegroundColor Gray
Write-Host "       .\Demo-Agent.ps1 -Scenario Success" -ForegroundColor DarkGray
Write-Host "       .\Demo-Agent.ps1 -Scenario Flaky" -ForegroundColor DarkGray
Write-Host "       .\Demo-Agent.ps1 -Scenario Fatal" -ForegroundColor DarkGray
Write-Host "       .\Demo-Agent.ps1 -Scenario AutoFix" -ForegroundColor DarkGray
Write-Host ""lor Yellow
Write-Host "  .\Demo-Agent.ps1 -Scenario Success   # Immediate success" -ForegroundColor Gray
Write-Host "  .\Demo-Agent.ps1 -Scenario Flaky     # Transient error, auto-retry" -ForegroundColor Gray
Write-Host "  .\Demo-Agent.ps1 -Scenario Fatal     # Fatal error, escalate to human" -ForegroundColor Gray
Write-Host "  .\Demo-Agent.ps1 -Scenario AutoFix   # Auto-fixable error" -ForegroundColor Gray
Write-Host ""

exit $LASTEXITCODE

