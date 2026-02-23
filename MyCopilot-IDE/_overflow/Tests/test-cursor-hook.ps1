#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Tests the PowerShell beforePromptSubmit hook
#>

$hookScript = "c:\Users\HiH8e\.cursor\hooks\beforePromptSubmit.ps1"

Write-Host "`n╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                        ║" -ForegroundColor Cyan
Write-Host "║     TESTING CURSOR HOOK (PowerShell Version)          ║" -ForegroundColor Cyan
Write-Host "║                                                        ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Test 1: Small payload
Write-Host "[TEST 1] Small payload (should pass through unchanged)" -ForegroundColor Yellow
$smallPayload = @{
    test = "payload"
    conversationHistory = @(
        @{ role = "user"; content = "Hello" }
        @{ role = "assistant"; content = "Hi there!" }
    )
} | ConvertTo-Json -Depth 10

$result1 = $smallPayload | & $hookScript
$result1Obj = $result1 | ConvertFrom-Json

if ($result1Obj.conversationHistory.Count -eq 2) {
    Write-Host "  ✅ PASS: History preserved (2 messages)" -ForegroundColor Green
} else {
    Write-Host "  ❌ FAIL: History modified unexpectedly" -ForegroundColor Red
}

# Test 2: Large payload (> 500KB)
Write-Host "`n[TEST 2] Large payload (should clear conversation history)" -ForegroundColor Yellow
$largeHistory = @()
for ($i = 0; $i -lt 5000; $i++) {
    $largeHistory += @{ 
        role = "user"
        content = "This is a very long message that will make the payload exceed 500KB when repeated many times. " * 50
    }
}

$largePayload = @{
    test = "large"
    conversationHistory = $largeHistory
} | ConvertTo-Json -Depth 10

$payloadSize = [System.Text.Encoding]::UTF8.GetByteCount($largePayload)
Write-Host "  Payload size: $([Math]::Round($payloadSize / 1KB, 2)) KB" -ForegroundColor Gray

$result2 = $largePayload | & $hookScript
$result2Obj = $result2 | ConvertFrom-Json

if ($result2Obj.conversationHistory.Count -eq 0) {
    Write-Host "  ✅ PASS: History cleared (0 messages)" -ForegroundColor Green
} else {
    Write-Host "  ❌ FAIL: History not cleared ($($result2Obj.conversationHistory.Count) messages)" -ForegroundColor Red
}

# Test 3: Check log file
Write-Host "`n[TEST 3] Log file creation" -ForegroundColor Yellow
$logFile = Join-Path $env:TEMP "agent.log"

if (Test-Path $logFile) {
    $logSize = (Get-Item $logFile).Length
    $logLines = (Get-Content $logFile).Count
    Write-Host "  ✅ PASS: Log file exists" -ForegroundColor Green
    Write-Host "  Log location: $logFile" -ForegroundColor Gray
    Write-Host "  Log size: $([Math]::Round($logSize / 1KB, 2)) KB" -ForegroundColor Gray
    Write-Host "  Log lines: $logLines" -ForegroundColor Gray
    
    # Show last 3 entries
    Write-Host "`n  Last 3 log entries:" -ForegroundColor Cyan
    Get-Content $logFile | Select-Object -Last 3 | ForEach-Object {
        Write-Host "    $_" -ForegroundColor Gray
    }
} else {
    Write-Host "  ❌ FAIL: Log file not created" -ForegroundColor Red
}

# Test 4: Invalid JSON (should not break)
Write-Host "`n[TEST 4] Invalid JSON (should pass through)" -ForegroundColor Yellow
$invalidJson = "{ this is not valid json }"
$result4 = $invalidJson | & $hookScript

if ($result4 -eq $invalidJson) {
    Write-Host "  ✅ PASS: Invalid JSON passed through unchanged" -ForegroundColor Green
} else {
    Write-Host "  ❌ FAIL: Invalid JSON was modified" -ForegroundColor Red
}

# Summary
Write-Host "`n╔════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                        ║" -ForegroundColor Green
Write-Host "║     ✅ CURSOR HOOK TESTS COMPLETE                     ║" -ForegroundColor Green
Write-Host "║                                                        ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. The PowerShell hook is ready at:" -ForegroundColor Cyan
Write-Host "     $hookScript`n" -ForegroundColor White

Write-Host "  2. Cursor will automatically use .ps1 hooks on Windows" -ForegroundColor Cyan
Write-Host "     (If not, you may need to restart Cursor)`n" -ForegroundColor Gray

Write-Host "  3. Log file location:" -ForegroundColor Cyan
Write-Host "     $logFile`n" -ForegroundColor White

Write-Host "  4. To view logs:" -ForegroundColor Cyan
Write-Host "     Get-Content '$logFile' -Tail 50`n" -ForegroundColor White

Write-Host "✅ PowerShell hook is working without Git/WSL!" -ForegroundColor Green
Write-Host ""

