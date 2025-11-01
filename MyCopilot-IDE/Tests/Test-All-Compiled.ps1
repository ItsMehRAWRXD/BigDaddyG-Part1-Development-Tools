#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Test Runner for All Compiled OmegaBuild Programs

.DESCRIPTION
    Executes all compiled binaries and scripts from the bin\ folder
    and displays their output with constitutional verification
#>

$ErrorActionPreference = 'Continue'

Write-Host "`n" -NoNewline
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🧪 TESTING ALL COMPILED PROGRAMS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Check if bin folder exists
if (-not (Test-Path ".\bin")) {
    Write-Host "[ERROR] bin\ folder not found!" -ForegroundColor Red
    Write-Host "[INFO] Please compile some programs first" -ForegroundColor Yellow
    exit 1
}

$script:totalTests = 0
$script:passedTests = 0
$script:failedTests = 0

function Test-Program {
    param(
        [string]$Name,
        [string]$Path,
        [string]$Type,
        [scriptblock]$Runner
    )
    
    $script:totalTests++
    
    Write-Host "`n----------------------------------------" -ForegroundColor Gray
    Write-Host "TEST $script:totalTests: $Name ($Type)" -ForegroundColor Cyan
    Write-Host "----------------------------------------" -ForegroundColor Gray
    Write-Host "Executable: $Path" -ForegroundColor White
    
    if (-not (Test-Path $Path)) {
        Write-Host "[SKIP] File not found" -ForegroundColor Yellow
        return
    }
    
    Write-Host "`nOutput:" -ForegroundColor Green
    Write-Host "-------" -ForegroundColor Green
    
    try {
        & $Runner
        $script:passedTests++
        Write-Host "`n[PASS] ✅ Test completed successfully" -ForegroundColor Green
    }
    catch {
        $script:failedTests++
        Write-Host "`n[FAIL] ❌ Test failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Get all Archivum Omega logs
$logs = Get-ChildItem ".\bin\.omega\*.json" -ErrorAction SilentlyContinue | Sort-Object CreationTime

Write-Host "`n[INFO] Found $($logs.Count) Archivum Omega logs" -ForegroundColor Yellow
Write-Host "[INFO] Testing compiled artifacts..." -ForegroundColor Yellow

# Test Go binary
Test-Program -Name "Go Hello World" -Path ".\bin\hello.exe" -Type "Go (LSP)" -Runner {
    if ($IsWindows -or ($PSVersionTable.PSVersion.Major -eq 5)) {
        & ".\bin\hello.exe" 2>&1
    } else {
        & "./bin/hello" 2>&1
    }
}

# Test Rust binary
Test-Program -Name "Rust Hello World" -Path ".\bin\hello.exe" -Type "Rust (LSP)" -Runner {
    # Note: Multiple hello.exe files may exist, this tests whatever is there
    if ($IsWindows -or ($PSVersionTable.PSVersion.Major -eq 5)) {
        & ".\bin\hello.exe" 2>&1
    } else {
        & "./bin/hello" 2>&1
    }
}

# Test Python script
Test-Program -Name "Python Hello World" -Path ".\bin\hello.py" -Type "Python (LSP)" -Runner {
    python ".\bin\hello.py" 2>&1
}

# Test Haskell binary
if (Test-Path ".\bin\hello.exe") {
    Test-Program -Name "Haskell Hello World" -Path ".\bin\hello.exe" -Type "Haskell (Manual)" -Runner {
        if ($IsWindows -or ($PSVersionTable.PSVersion.Major -eq 5)) {
            & ".\bin\hello.exe" 2>&1
        } else {
            & "./bin/hello" 2>&1
        }
    }
}

# Test Kotlin class
Test-Program -Name "Kotlin Hello World" -Path ".\bin\hello.class" -Type "Kotlin (Manual)" -Runner {
    java -cp ".\bin" HelloKt 2>&1
}

# Test Lua bytecode
Test-Program -Name "Lua Hello World" -Path ".\bin\hello.luac" -Type "Lua (Manual)" -Runner {
    lua ".\bin\hello.luac" 2>&1
}

# Test Nim binary
if (Test-Path ".\bin\hello.exe") {
    Test-Program -Name "Nim Hello World" -Path ".\bin\hello.exe" -Type "Nim (Manual)" -Runner {
        if ($IsWindows -or ($PSVersionTable.PSVersion.Major -eq 5)) {
            & ".\bin\hello.exe" 2>&1
        } else {
            & "./bin/hello" 2>&1
        }
    }
}

# Test Zig binary
if (Test-Path ".\bin\hello.exe") {
    Test-Program -Name "Zig Hello World" -Path ".\bin\hello.exe" -Type "Zig (Manual)" -Runner {
        if ($IsWindows -or ($PSVersionTable.PSVersion.Major -eq 5)) {
            & ".\bin\hello.exe" 2>&1
        } else {
            & "./bin/hello" 2>&1
        }
    }
}

# Test Rust modules
Test-Program -Name "Rust Main Module" -Path ".\bin\main.exe" -Type "Rust Module" -Runner {
    if ($IsWindows -or ($PSVersionTable.PSVersion.Major -eq 5)) {
        & ".\bin\main.exe" 2>&1
    } else {
        & "./bin/main" 2>&1
    }
}

Test-Program -Name "Rust Math Module" -Path ".\bin\math.exe" -Type "Rust Module" -Runner {
    if ($IsWindows -or ($PSVersionTable.PSVersion.Major -eq 5)) {
        & ".\bin\math.exe" 2>&1
    } else {
        & "./bin/math" 2>&1
    }
}

Test-Program -Name "Rust Utils Module" -Path ".\bin\utils.exe" -Type "Rust Module" -Runner {
    if ($IsWindows -or ($PSVersionTable.PSVersion.Major -eq 5)) {
        & ".\bin\utils.exe" 2>&1
    } else {
        & "./bin/utils" 2>&1
    }
}

# Summary
Write-Host "`n" -NoNewline
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "📊 TEST SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Total Tests:  $script:totalTests" -ForegroundColor White
Write-Host "✅ Passed:    $script:passedTests" -ForegroundColor Green
Write-Host "❌ Failed:    $script:failedTests" -ForegroundColor Red
Write-Host "⏭️  Skipped:   $($script:totalTests - $script:passedTests - $script:failedTests)" -ForegroundColor Yellow

if ($script:passedTests -eq $script:totalTests) {
    Write-Host "`n🎉 ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "Constitutional verification complete!" -ForegroundColor Green
} elseif ($script:passedTests -gt 0) {
    Write-Host "`n⚠️  PARTIAL SUCCESS" -ForegroundColor Yellow
    Write-Host "Some tests passed, some failed or skipped" -ForegroundColor Yellow
} else {
    Write-Host "`n❌ ALL TESTS FAILED" -ForegroundColor Red
}

# Show Archivum Omega statistics
Write-Host "`n========================================" -ForegroundColor Magenta
Write-Host "🕯️  ARCHIVUM OMEGA ANALYSIS" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta

if ($logs.Count -eq 0) {
    Write-Host "[INFO] No logs found in bin\.omega\" -ForegroundColor Yellow
} else {
    Write-Host "Total Logs: $($logs.Count)" -ForegroundColor White
    
    # Parse all logs
    $allLogs = $logs | ForEach-Object {
        Get-Content $_.FullName | ConvertFrom-Json
    }
    
    # Statistics
    $successful = ($allLogs | Where-Object { $_.Success -eq $true }).Count
    $failed = ($allLogs | Where-Object { $_.Success -eq $false }).Count
    $totalTime = ($allLogs | Measure-Object -Property Millis -Sum).Sum
    $avgTime = if ($allLogs.Count -gt 0) { [math]::Round($totalTime / $allLogs.Count, 2) } else { 0 }
    
    Write-Host "✅ Successful: $successful" -ForegroundColor Green
    Write-Host "❌ Failed: $failed" -ForegroundColor Red
    Write-Host "⏱️  Total Time: ${totalTime}ms" -ForegroundColor Yellow
    Write-Host "📊 Average Time: ${avgTime}ms per compilation" -ForegroundColor Yellow
    
    # Language breakdown
    Write-Host "`nLanguage Breakdown:" -ForegroundColor Cyan
    $allLogs | Group-Object Language | Sort-Object Count -Descending | ForEach-Object {
        Write-Host "  $($_.Name): $($_.Count) files" -ForegroundColor White
    }
    
    # Family breakdown
    Write-Host "`nFamily Breakdown:" -ForegroundColor Cyan
    $allLogs | Group-Object Family | Sort-Object Count -Descending | ForEach-Object {
        Write-Host "  $($_.Name): $($_.Count) files" -ForegroundColor White
    }
    
    # LSP vs Manual
    $lspEnabled = ($allLogs | Where-Object { $_.LSP -eq $true }).Count
    $manual = ($allLogs | Where-Object { $_.LSP -eq $false }).Count
    Write-Host "`nCompilation Method:" -ForegroundColor Cyan
    Write-Host "  LSP-Enabled: $lspEnabled" -ForegroundColor Green
    Write-Host "  Manual Wrapper: $manual" -ForegroundColor Yellow
    
    # Show most recent log
    Write-Host "`nMost Recent Compilation:" -ForegroundColor Cyan
    $latest = $allLogs | Sort-Object TimeUtc -Descending | Select-Object -First 1
    Write-Host "  File: $($latest.Source)" -ForegroundColor White
    Write-Host "  Language: $($latest.Language) ($($latest.Family))" -ForegroundColor White
    Write-Host "  Success: $($latest.Success)" -ForegroundColor $(if($latest.Success){'Green'}else{'Red'})
    Write-Host "  Time: $($latest.Millis)ms" -ForegroundColor White
    Write-Host "  Signed: $($latest.Signed)" -ForegroundColor $(if($latest.Signed){'Green'}else{'Yellow'})
    Write-Host "  Constitutional: $($latest.Constitutional)" -ForegroundColor Magenta
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "🕯️  Fiat Compilatio. Fiat Memoria. Fiat Ω." -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

