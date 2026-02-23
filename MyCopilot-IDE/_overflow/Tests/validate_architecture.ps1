# Architecture Validation Script
# Implements Methodology Point #10: Verify environment before execution

$ErrorActionPreference = 'Continue'
$timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ"

Write-Host "`n[$timestamp] Starting Architecture Validation..." -ForegroundColor Cyan

# Results tracking (Methodology Point #5: Document failures and root causes)
$results = @{
    Timestamp = $timestamp
    Passed = @()
    Failed = @()
    Warnings = @()
}

# Test 1: Multi-AI Server (localhost:3003)
Write-Host "`n[TEST] Multi-AI Server (localhost:3003)..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3003/health" -TimeoutSec 2 -ErrorAction Stop
    if ($response.StatusCode -eq 200) {
        Write-Host "  [PASS] Multi-AI Server responding" -ForegroundColor Green
        $results.Passed += "Multi-AI Server (localhost:3003)"
    }
} catch {
    Write-Host "  [FAIL] Multi-AI Server unreachable: $($_.Exception.Message)" -ForegroundColor Red
    $results.Failed += "Multi-AI Server (localhost:3003) - $($_.Exception.Message)"
}

# Test 2: Ollama (localhost:11434)
Write-Host "`n[TEST] Ollama Server (localhost:11434)..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 2 -ErrorAction Stop
    Write-Host "  [PASS] Ollama responding" -ForegroundColor Green
    if ($response.models) {
        Write-Host "  [INFO] Available models: $($response.models.Count)" -ForegroundColor Gray
    }
    $results.Passed += "Ollama (localhost:11434)"
} catch {
    Write-Host "  [FAIL] Ollama unreachable: $($_.Exception.Message)" -ForegroundColor Red
    $results.Failed += "Ollama (localhost:11434) - $($_.Exception.Message)"
}

# Test 3: LM Studio (localhost:5272) - Optional
Write-Host "`n[TEST] LM Studio (localhost:5272) [OPTIONAL]..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:5272/v1/models" -TimeoutSec 2 -ErrorAction Stop
    Write-Host "  [PASS] LM Studio responding" -ForegroundColor Green
    $results.Passed += "LM Studio (localhost:5272)"
} catch {
    Write-Host "  [INFO] LM Studio not running (optional)" -ForegroundColor Gray
    $results.Warnings += "LM Studio (localhost:5272) not running"
}

# Test 4: D:\ Workspace Accessibility
Write-Host "`n[TEST] D:\ Workspace..." -ForegroundColor Yellow
if (Test-Path "D:\") {
    Write-Host "  [PASS] D:\ accessible" -ForegroundColor Green
    $results.Passed += "D:\ workspace"
    
    # Check key directories
    $keyDirs = @(
        "D:\mycopilot-plus-plus-ide",
        "D:\cursor-multi-ai-extension"
    )
    
    foreach ($dir in $keyDirs) {
        if (Test-Path $dir) {
            Write-Host "  [INFO] Found: $dir" -ForegroundColor Gray
        } else {
            Write-Host "  [WARN] Missing: $dir" -ForegroundColor Yellow
            $results.Warnings += "Directory not found: $dir"
        }
    }
} else {
    Write-Host "  [FAIL] D:\ not accessible" -ForegroundColor Red
    $results.Failed += "D:\ workspace not accessible"
}

# Test 5: agent.js exists
Write-Host "`n[TEST] agent.js existence..." -ForegroundColor Yellow
if (Test-Path "D:\agent.js") {
    Write-Host "  [PASS] agent.js found" -ForegroundColor Green
    $results.Passed += "agent.js"
} else {
    Write-Host "  [WARN] agent.js not found at D:\agent.js" -ForegroundColor Yellow
    $results.Warnings += "agent.js not found"
}

# Test 6: Cursor hooks directory
Write-Host "`n[TEST] Cursor hooks..." -ForegroundColor Yellow
$hookPath = "c:\Users\HiH8e\.cursor\hooks\beforePromptSubmit.sh"
if (Test-Path $hookPath) {
    Write-Host "  [PASS] beforePromptSubmit.sh found" -ForegroundColor Green
    $hookSize = (Get-Item $hookPath).Length
    Write-Host "  [INFO] Hook size: $hookSize bytes" -ForegroundColor Gray
    $results.Passed += "Cursor hook configured"
} else {
    Write-Host "  [FAIL] Hook not found at $hookPath" -ForegroundColor Red
    $results.Failed += "Cursor hook missing"
}

# Test 7: PowerShell Core availability
Write-Host "`n[TEST] PowerShell Core..." -ForegroundColor Yellow
if ($PSVersionTable.PSVersion.Major -ge 6) {
    Write-Host "  [PASS] PowerShell Core $($PSVersionTable.PSVersion)" -ForegroundColor Green
    $results.Passed += "PowerShell Core $($PSVersionTable.PSVersion)"
} else {
    Write-Host "  [WARN] PowerShell $($PSVersionTable.PSVersion) - Core recommended" -ForegroundColor Yellow
    $results.Warnings += "PowerShell Core recommended (current: $($PSVersionTable.PSVersion))"
}

# Summary Report (Methodology Point #7: Update status clearly)
Write-Host "`n================================" -ForegroundColor Cyan
Write-Host "VALIDATION SUMMARY" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Passed:   $($results.Passed.Count)" -ForegroundColor Green
Write-Host "Failed:   $($results.Failed.Count)" -ForegroundColor Red
Write-Host "Warnings: $($results.Warnings.Count)" -ForegroundColor Yellow

if ($results.Failed.Count -gt 0) {
    Write-Host "`nFAILURES:" -ForegroundColor Red
    $results.Failed | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
}

if ($results.Warnings.Count -gt 0) {
    Write-Host "`nWARNINGS:" -ForegroundColor Yellow
    $results.Warnings | ForEach-Object { Write-Host "  - $_" -ForegroundColor Yellow }
}

Write-Host "`nPASSED COMPONENTS:" -ForegroundColor Green
$results.Passed | ForEach-Object { Write-Host "  - $_" -ForegroundColor Green }

# Save results to JSON
$resultsPath = "D:\architecture_validation_$(Get-Date -Format 'yyyyMMdd_HHmmss').json"
$results | ConvertTo-Json -Depth 3 | Out-File $resultsPath -Encoding UTF8
Write-Host "`n[INFO] Results saved to: $resultsPath" -ForegroundColor Gray

# Exit code based on critical failures
if ($results.Failed.Count -gt 0) {
    Write-Host "`n[RESULT] Validation FAILED - $($results.Failed.Count) critical issues" -ForegroundColor Red
    exit 1
} else {
    Write-Host "`n[RESULT] Validation PASSED - All critical components operational" -ForegroundColor Green
    exit 0
}

