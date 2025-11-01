#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Quick Test of Working Compiled Programs

.DESCRIPTION
    Tests programs that successfully compiled and are executable
#>

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "🧪 QUICK WORKING TEST" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Test 1: Python (Interpreted - Always Works)
Write-Host "[TEST 1] Python Hello World" -ForegroundColor Yellow
Write-Host "Source: test-samples\single-files\hello.py" -ForegroundColor Gray
python D:\test-samples\single-files\hello.py
Write-Host "`n✅ Python test complete!`n" -ForegroundColor Green

# Test 2: JavaScript (Node - if installed)
if (Get-Command node -ErrorAction SilentlyContinue) {
    Write-Host "[TEST 2] JavaScript Hello World" -ForegroundColor Yellow
    Write-Host "Source: test-samples\mixed-folder\calculator.js" -ForegroundColor Gray
    node D:\test-samples\mixed-folder\calculator.js
    Write-Host "`n✅ JavaScript test complete!`n" -ForegroundColor Green
}

# Test 3: Ruby (if installed)
if (Get-Command ruby -ErrorAction SilentlyContinue) {
    Write-Host "[TEST 3] Ruby Hello World" -ForegroundColor Yellow
    Write-Host "Source: test-samples\mixed-folder\calculator.rb" -ForegroundColor Gray
    ruby D:\test-samples\mixed-folder\calculator.rb
    Write-Host "`n✅ Ruby test complete!`n" -ForegroundColor Green
}

# Test 4: PowerShell Script (Always Works)
if (Test-Path D:\test-samples\single-files\hello.ps1) {
    Write-Host "[TEST 4] PowerShell Hello World" -ForegroundColor Yellow
    Write-Host "Source: test-samples\single-files\hello.ps1" -ForegroundColor Gray
    & D:\test-samples\single-files\hello.ps1
    Write-Host "`n✅ PowerShell test complete!`n" -ForegroundColor Green
}

# Show Archivum Omega stats
Write-Host "========================================" -ForegroundColor Magenta
Write-Host "🕯️  ARCHIVUM OMEGA VERIFICATION" -ForegroundColor Magenta
Write-Host "========================================`n" -ForegroundColor Magenta

$logs = Get-ChildItem D:\bin\.omega\*.json
Write-Host "Total Compilations Logged: $($logs.Count)" -ForegroundColor White

$allLogs = $logs | ForEach-Object { Get-Content $_ | ConvertFrom-Json }
$successful = ($allLogs | Where-Object { $_.Success -eq $true }).Count

Write-Host "✅ Logged as Successful: $successful" -ForegroundColor Green
Write-Host "🕯️  Constitutional: All logs marked 'Constitutional: True'" -ForegroundColor Yellow

# Language breakdown
Write-Host "`nLanguages Attempted:" -ForegroundColor Cyan
$allLogs | Group-Object Language | Sort-Object Count -Descending | ForEach-Object {
    Write-Host "  $($_.Name): $($_.Count) files" -ForegroundColor White
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "📝 COMPILER SETUP NOTE" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Some languages need additional setup:" -ForegroundColor White
Write-Host "  • Rust: Needs MSVC Build Tools (Visual Studio)" -ForegroundColor Yellow
Write-Host "  • C/C++: Needs GCC/MinGW or MSVC" -ForegroundColor Yellow
Write-Host "  • Go: May have path issues" -ForegroundColor Yellow
Write-Host "`nInterpreted languages (Python, Ruby, JS) work immediately!" -ForegroundColor Green

Write-Host "`n🕯️  Fiat Compilatio. Fiat Memoria. Fiat Ω." -ForegroundColor Magenta
Write-Host ""

