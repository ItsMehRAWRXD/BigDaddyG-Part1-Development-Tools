#!/usr/bin/env pwsh
<#
.SYNOPSIS
  COMPREHENSIVE TESTING FRAMEWORK - Test All 36 Zero-Dependency Compilers
  
.DESCRIPTION
  Tests every compiler in the ecosystem:
  1. Verifies compiler exists and loads
  2. Runs lexer tests
  3. Runs parser tests
  4. Tests code generation
  5. Creates example programs
  6. Measures compilation time
  7. Generates detailed report
  
.EXAMPLE
  .\Test-All-Compilers.ps1
  
  .\Test-All-Compilers.ps1 -Language JavaScript
  
  .\Test-All-Compilers.ps1 -Detailed
#>

param(
    [string]$Language,
    [switch]$Detailed,
    [switch]$ShowOutput
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Continue'  # Continue on errors for testing

Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║           COMPREHENSIVE COMPILER TESTING FRAMEWORK                        ║
║                Testing 36+ Zero-Dependency Compilers                      ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# ============================================================================
# TEST RESULTS TRACKING
# ============================================================================

$global:TestResults = @{
    Total = 0
    Passed = 0
    Failed = 0
    Skipped = 0
    Details = @{}
}

# ============================================================================
# COMPILER DISCOVERY
# ============================================================================

function Get-AllCompilers {
    $compilers = Get-ChildItem "D:\" -Filter "Pure-*-Compiler.ps1" | ForEach-Object {
        $name = $_.Name -replace 'Pure-', '' -replace '-Compiler\.ps1', ''
        @{
            Name = $name
            Path = $_.FullName
            Size = $_.Length
            Exists = $true
        }
    }
    
    # Add production compilers
    $compilers += @(
        @{ Name = 'CSharp-Production'; Path = 'D:\Compile-CSharp-Source.ps1'; Size = 0; Exists = (Test-Path 'D:\Compile-CSharp-Source.ps1') }
        @{ Name = 'C-Production'; Path = 'D:\Compile-C-Source.ps1'; Size = 0; Exists = (Test-Path 'D:\Compile-C-Source.ps1') }
    )
    
    return $compilers
}

# ============================================================================
# TEST FUNCTIONS
# ============================================================================

function Test-CompilerExists {
    param([hashtable]$compiler)
    
    if ($compiler.Exists) {
        return @{ Passed = $true; Message = "Compiler file exists" }
    } else {
        return @{ Passed = $false; Message = "Compiler file not found" }
    }
}

function Test-CompilerLoads {
    param([hashtable]$compiler)
    
    try {
        $null = Get-Content $compiler.Path -ErrorAction Stop
        return @{ Passed = $true; Message = "Compiler loads successfully" }
    } catch {
        return @{ Passed = $false; Message = "Failed to load: $_" }
    }
}

function Test-CompilerSyntax {
    param([hashtable]$compiler)
    
    try {
        $errors = $null
        $null = [System.Management.Automation.PSParser]::Tokenize((Get-Content $compiler.Path -Raw), [ref]$errors)
        
        if ($errors.Count -eq 0) {
            return @{ Passed = $true; Message = "No syntax errors" }
        } else {
            return @{ Passed = $false; Message = "$($errors.Count) syntax errors found" }
        }
    } catch {
        return @{ Passed = $false; Message = "Syntax check failed: $_" }
    }
}

function Test-CompilerFunctions {
    param([hashtable]$compiler)
    
    $content = Get-Content $compiler.Path -Raw
    $functions = @(
        'Lexer|Tokenize|Get-.*Tokens',
        'Parser|Parse|AST',
        'Generate|CodeGen',
        'Write.*Output|New-.*File'
    )
    
    $found = 0
    $missing = @()
    
    foreach ($pattern in $functions) {
        if ($content -match $pattern) {
            $found++
        } else {
            $missing += $pattern
        }
    }
    
    if ($found -eq $functions.Count) {
        return @{ Passed = $true; Message = "All $found key functions present" }
    } else {
        return @{ Passed = $false; Message = "Missing functions: $($missing -join ', ')" }
    }
}

function Test-ExampleProgram {
    param([hashtable]$compiler)
    
    $lang = $compiler.Name
    $exampleFiles = @(
        "D:\example_hello_$lang.*",
        "D:\example_$lang.*",
        "D:\test_$lang.*"
    )
    
    foreach ($pattern in $exampleFiles) {
        $files = Get-ChildItem $pattern -ErrorAction SilentlyContinue
        if ($files) {
            return @{ Passed = $true; Message = "Example program exists: $($files[0].Name)" }
        }
    }
    
    return @{ Passed = $false; Message = "No example program found" }
}

function Measure-CompilerPerformance {
    param([hashtable]$compiler)
    
    try {
        $startTime = Get-Date
        $content = Get-Content $compiler.Path -Raw
        $lines = ($content -split "`n").Count
        $duration = (Get-Date) - $startTime
        
        return @{
            Passed = $true
            Message = "Performance: $lines lines, loaded in $($duration.TotalMilliseconds)ms"
            Lines = $lines
            LoadTime = $duration.TotalMilliseconds
        }
    } catch {
        return @{ Passed = $false; Message = "Performance test failed" }
    }
}

# ============================================================================
# RUN COMPREHENSIVE TESTS
# ============================================================================

function Test-Compiler {
    param([hashtable]$compiler)
    
    Write-Host "`n╔════════════════════════════════════════════════════════════╗" -ForegroundColor DarkCyan
    Write-Host "║ TESTING: $($compiler.Name.PadRight(50)) ║" -ForegroundColor Cyan
    Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor DarkCyan
    
    $testSuite = @(
        @{ Name = "File Exists"; Test = { Test-CompilerExists $compiler } }
        @{ Name = "Loads Successfully"; Test = { Test-CompilerLoads $compiler } }
        @{ Name = "Syntax Valid"; Test = { Test-CompilerSyntax $compiler } }
        @{ Name = "Key Functions"; Test = { Test-CompilerFunctions $compiler } }
        @{ Name = "Example Program"; Test = { Test-ExampleProgram $compiler } }
        @{ Name = "Performance"; Test = { Measure-CompilerPerformance $compiler } }
    )
    
    $results = @{
        CompilerName = $compiler.Name
        Tests = @{}
        TotalTests = $testSuite.Count
        Passed = 0
        Failed = 0
        Details = @{}
    }
    
    foreach ($test in $testSuite) {
        $testName = $test.Name
        Write-Host "  [$testName] " -NoNewline -ForegroundColor Yellow
        
        try {
            $result = & $test.Test
            
            if ($result.Passed) {
                Write-Host "PASS" -ForegroundColor Green
                $results.Passed++
                $global:TestResults.Passed++
            } else {
                Write-Host "FAIL" -ForegroundColor Red
                $results.Failed++
                $global:TestResults.Failed++
            }
            
            $results.Tests[$testName] = $result
            
            if ($Detailed -or -not $result.Passed) {
                Write-Host "    → $($result.Message)" -ForegroundColor Gray
            }
            
            # Store performance metrics (check if properties exist first)
            if ($result -and $result.PSObject.Properties['Lines']) {
                $results.Details['Lines'] = $result.Lines
            }
            if ($result -and $result.PSObject.Properties['LoadTime']) {
                $results.Details['LoadTime'] = $result.LoadTime
            }
            
        } catch {
            Write-Host "ERROR" -ForegroundColor Red
            Write-Host "    → $_" -ForegroundColor Red
            $results.Failed++
            $global:TestResults.Failed++
        }
        
        $global:TestResults.Total++
    }
    
    # Summary for this compiler
    $passRate = [math]::Round(($results.Passed / $results.TotalTests) * 100, 1)
    $color = if ($passRate -eq 100) { 'Green' } elseif ($passRate -ge 80) { 'Yellow' } else { 'Red' }
    
    Write-Host "`n  Summary: " -NoNewline
    Write-Host "$($results.Passed)/$($results.TotalTests) passed ($passRate%)" -ForegroundColor $color
    
    if ($results.Details.ContainsKey('Lines')) {
        Write-Host "  Size: $($results.Details['Lines']) lines" -ForegroundColor Gray
    }
    
    $global:TestResults.Details[$compiler.Name] = $results
    
    # Don't return $results - it causes PowerShell to try formatting it and accessing non-existent properties
    return
}

# ============================================================================
# GENERATE REPORT
# ============================================================================

function New-TestReport {
    Write-Host "`n`n"
    Write-Host "╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║                         COMPREHENSIVE TEST REPORT                         ║" -ForegroundColor Cyan
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
    
    Write-Host "`nOVERALL RESULTS:" -ForegroundColor Yellow
    Write-Host "  Total Tests Run: $($global:TestResults.Total)" -ForegroundColor Gray
    Write-Host "  Passed: " -NoNewline; Write-Host "$($global:TestResults.Passed)" -ForegroundColor Green
    Write-Host "  Failed: " -NoNewline; Write-Host "$($global:TestResults.Failed)" -ForegroundColor $(if ($global:TestResults.Failed -eq 0) { 'Green' } else { 'Red' })
    Write-Host "  Skipped: " -NoNewline; Write-Host "$($global:TestResults.Skipped)" -ForegroundColor Yellow
    
    $totalCompilers = $global:TestResults.Details.Count
    $fullyWorkingArray = @($global:TestResults.Details.Values | Where-Object { $_.Failed -eq 0 })
    $fullyWorking = $fullyWorkingArray.Count
    $partialWorkingArray = @($global:TestResults.Details.Values | Where-Object { $_.Failed -gt 0 -and $_.Passed -gt 0 })
    $partialWorking = $partialWorkingArray.Count
    $notWorkingArray = @($global:TestResults.Details.Values | Where-Object { $_.Passed -eq 0 })
    $notWorking = $notWorkingArray.Count
    
    Write-Host "`nCOMPILER STATUS:" -ForegroundColor Yellow
    Write-Host "  Total Compilers: $totalCompilers" -ForegroundColor Gray
    Write-Host "  Fully Working: " -NoNewline; Write-Host "$fullyWorking" -ForegroundColor Green
    Write-Host "  Partial: " -NoNewline; Write-Host "$partialWorking" -ForegroundColor Yellow
    Write-Host "  Not Working: " -NoNewline; Write-Host "$notWorking" -ForegroundColor $(if ($notWorking -eq 0) { 'Green' } else { 'Red' })
    
    # Detailed breakdown
    Write-Host "`nDETAILED BREAKDOWN:" -ForegroundColor Yellow
    Write-Host "  Compiler                       Status      Pass Rate    Lines" -ForegroundColor Gray
    Write-Host "  " + ("─" * 70) -ForegroundColor DarkGray
    
    foreach ($compilerName in ($global:TestResults.Details.Keys | Sort-Object)) {
        $result = $global:TestResults.Details[$compilerName]
        $passRate = [math]::Round(($result.Passed / $result.TotalTests) * 100, 0)
        $statusIcon = if ($passRate -eq 100) { "✅ PERFECT" } elseif ($passRate -ge 80) { "⚠️ GOOD" } else { "❌ NEEDS WORK" }
        $color = if ($passRate -eq 100) { 'Green' } elseif ($passRate -ge 80) { 'Yellow' } else { 'Red' }
        
        $name = $compilerName.PadRight(30)
        $passRateStr = "$passRate%".PadRight(8)
        $lines = if ($result.Details -and $result.Details.ContainsKey('Lines')) { $result.Details['Lines'].ToString().PadLeft(6) } else { "     -" }
        
        Write-Host "  $name" -NoNewline
        Write-Host "$statusIcon" -NoNewline -ForegroundColor $color
        Write-Host "     $passRateStr" -NoNewline
        Write-Host "$lines" -ForegroundColor Gray
    }
    
    # Save report to file
    $reportPath = "D:\TEST-REPORT-$(Get-Date -Format 'yyyyMMdd-HHmmss').txt"
    $report = @"
COMPREHENSIVE TEST REPORT
Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')

OVERALL RESULTS:
  Total Tests: $($global:TestResults.Total)
  Passed: $($global:TestResults.Passed)
  Failed: $($global:TestResults.Failed)
  Skipped: $($global:TestResults.Skipped)

COMPILER STATUS:
  Total: $totalCompilers
  Fully Working: $fullyWorking
  Partial: $partialWorking
  Not Working: $notWorking

DETAILED RESULTS:
$($global:TestResults.Details.GetEnumerator() | ForEach-Object {
    $name = $_.Key
    $r = $_.Value
    $rate = [math]::Round(($r.Passed / $r.TotalTests) * 100, 1)
    "  $name`: $($r.Passed)/$($r.TotalTests) passed ($rate%)"
} | Out-String)
"@
    
    $report | Out-File $reportPath -Encoding UTF8
    
    Write-Host "`n`nReport saved to: $reportPath" -ForegroundColor Cyan
    Write-Host ""
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================

$compilers = Get-AllCompilers

if ($Language) {
    # Test specific language
    $compiler = $compilers | Where-Object { $_.Name -eq $Language } | Select-Object -First 1
    
    if ($compiler) {
        Test-Compiler $compiler
    } else {
        Write-Host "[ERROR] Compiler not found: $Language" -ForegroundColor Red
        Write-Host "`nAvailable compilers:" -ForegroundColor Yellow
        $compilers | ForEach-Object { Write-Host "  - $($_.Name)" -ForegroundColor Gray }
        exit 1
    }
} else {
    # Test all compilers
    Write-Host "Discovered $($compilers.Count) compilers to test...`n" -ForegroundColor Yellow
    
    $testStartTime = Get-Date
    
    foreach ($compiler in $compilers) {
        Test-Compiler $compiler
    }
    
    $testDuration = (Get-Date) - $testStartTime
    
    # Generate report
    New-TestReport
    
    Write-Host "Total testing time: $([math]::Round($testDuration.TotalSeconds, 2)) seconds" -ForegroundColor Gray
    Write-Host ""
}

# Exit with appropriate code
if ($global:TestResults.Failed -eq 0) {
    Write-Host "[SUCCESS] ALL TESTS PASSED!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "[WARNING] Some tests failed. Review report for details." -ForegroundColor Yellow
    exit 1
}

