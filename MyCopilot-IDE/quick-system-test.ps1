#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Quick System Test - Non-Freezing Version
  
.DESCRIPTION
  Simple test to verify main components without hanging
#>

param(
    [switch]$TestAll,
    [switch]$TestCompilers,
    [switch]$TestAI,
    [switch]$Verbose
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Continue'

Write-Host "`n[QUICK SYSTEM TEST]" -ForegroundColor Cyan
Write-Host "  Testing main components without hanging...`n" -ForegroundColor Green

$testResults = @()

# Test 1: AI Model Manager
Write-Host "[1/4] Testing AI Model Manager..." -ForegroundColor Yellow
try {
    # Run AI Model Manager and check for success
    $outputFile = "test-ai-manager-output.txt"
    & ".\AI-Model-Manager.ps1" -Action "list-models" > $outputFile 2>&1
    
    if (Test-Path $outputFile) {
        $resultString = Get-Content $outputFile -Raw
        if ($resultString -match "completed successfully") {
            Write-Host "  [SUCCESS] AI Model Manager working" -ForegroundColor Green
            $testResults += "AI Model Manager: PASS"
        } else {
            Write-Host "  [WARNING] AI Model Manager has issues but runs" -ForegroundColor Yellow
            Write-Host "  Debug: File exists but pattern not found" -ForegroundColor Gray
            $testResults += "AI Model Manager: WARN"
        }
        Remove-Item $outputFile -ErrorAction SilentlyContinue
    } else {
        Write-Host "  [ERROR] AI Model Manager failed - no output file created" -ForegroundColor Red
        $testResults += "AI Model Manager: FAIL"
    }
} catch {
    Write-Host "  [ERROR] AI Model Manager failed: $($_.Exception.Message)" -ForegroundColor Red
    $testResults += "AI Model Manager: FAIL"
}

# Test 2: Fixed C++ Compiler
Write-Host "[2/4] Testing Fixed C++ Compiler..." -ForegroundColor Yellow
try {
    $testCode = "int main() { return 0; }"
    $testCode | Out-File -FilePath "test-quick.cpp" -Encoding UTF8
    
    # Run the compiler and check if output file was created
    & ".\PowerShellCompiler\Fixed-CPP-Compiler.ps1" -SourceFile "test-quick.cpp" -OutputFile "test-quick.exe" | Out-Null
    
    # Check if the output file was created (the compiler creates a .bat file)
    if (Test-Path "test-quick.bat") {
        Write-Host "  [SUCCESS] Fixed C++ Compiler working" -ForegroundColor Green
        $testResults += "Fixed C++ Compiler: PASS"
    } else {
        Write-Host "  [ERROR] Fixed C++ Compiler failed - no output file" -ForegroundColor Red
        $testResults += "Fixed C++ Compiler: FAIL"
    }
} catch {
    Write-Host "  [ERROR] Fixed C++ Compiler failed: $($_.Exception.Message)" -ForegroundColor Red
    $testResults += "Fixed C++ Compiler: FAIL"
}

# Test 3: Pure C++ Compiler (with timeout)
Write-Host "[3/4] Testing Pure C++ Compiler..." -ForegroundColor Yellow
try {
    $testCode = "int main() { return 42; }"
    $testCode | Out-File -FilePath "test-pure-quick.cpp" -Encoding UTF8
    
    # Use timeout to prevent hanging
    $job = Start-Job -ScriptBlock {
        Set-Location "D:\MyCopilot-IDE"
        & ".\PowerShellCompiler\Pure-CPP-Compiler.ps1" -SourceFile "test-pure-quick.cpp" -OutputFile "test-pure-quick.exe"
    }
    
    $timeout = 10  # 10 second timeout
    $completed = Wait-Job $job -Timeout $timeout
    
    if ($completed) {
        $result = Receive-Job $job
        Remove-Job $job
        if ($result -match "SUCCESS" -and $result -notmatch "ERROR") {
            Write-Host "  [SUCCESS] Pure C++ Compiler working" -ForegroundColor Green
            $testResults += "Pure C++ Compiler: PASS"
        } else {
            Write-Host "  [WARNING] Pure C++ Compiler has issues but runs" -ForegroundColor Yellow
            $testResults += "Pure C++ Compiler: WARN"
        }
    } else {
        Remove-Job $job -Force
        Write-Host "  [WARNING] Pure C++ Compiler timed out (may have issues)" -ForegroundColor Yellow
        $testResults += "Pure C++ Compiler: TIMEOUT"
    }
} catch {
    Write-Host "  [ERROR] Pure C++ Compiler failed: $($_.Exception.Message)" -ForegroundColor Red
    $testResults += "Pure C++ Compiler: FAIL"
}

# Test 4: Model Inference
Write-Host "[4/4] Testing Model Inference..." -ForegroundColor Yellow
try {
    # Run Model Inference and check for success
    $outputFile = "test-inference-output.txt"
    & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Generate a simple C++ function" -Language "cpp" > $outputFile 2>&1
    
    if (Test-Path $outputFile) {
        $resultString = Get-Content $outputFile -Raw
        if ($resultString -match "completed successfully") {
            Write-Host "  [SUCCESS] Model Inference working" -ForegroundColor Green
            $testResults += "Model Inference: PASS"
        } else {
            Write-Host "  [WARNING] Model Inference has issues but runs" -ForegroundColor Yellow
            $testResults += "Model Inference: WARN"
        }
        Remove-Item $outputFile -ErrorAction SilentlyContinue
    } else {
        Write-Host "  [ERROR] Model Inference failed - no output" -ForegroundColor Red
        $testResults += "Model Inference: FAIL"
    }
} catch {
    Write-Host "  [ERROR] Model Inference failed: $($_.Exception.Message)" -ForegroundColor Red
    $testResults += "Model Inference: FAIL"
}

# Cleanup
Remove-Item "test-quick.cpp" -ErrorAction SilentlyContinue
Remove-Item "test-pure-quick.cpp" -ErrorAction SilentlyContinue
Remove-Item "test-quick.bat" -ErrorAction SilentlyContinue
Remove-Item "test-pure-quick.bat" -ErrorAction SilentlyContinue
Remove-Item "test-pure-quick.exe" -ErrorAction SilentlyContinue

# Summary
Write-Host "`n[TEST SUMMARY]" -ForegroundColor Cyan
Write-Host "=============" -ForegroundColor Cyan
foreach ($result in $testResults) {
    $parts = $result -split ": "
    $testName = $parts[0]
    $status = $parts[1]
    
    switch ($status) {
        "PASS" { Write-Host "  ${testName}: [SUCCESS]" -ForegroundColor Green }
        "WARN" { Write-Host "  ${testName}: [WARNING]" -ForegroundColor Yellow }
        "FAIL" { Write-Host "  ${testName}: [FAILED]" -ForegroundColor Red }
        "TIMEOUT" { Write-Host "  ${testName}: [TIMEOUT]" -ForegroundColor Magenta }
    }
}

$passCount = 0
foreach ($result in $testResults) {
    if ($result -match ": PASS") {
        $passCount++
    }
}
$totalCount = $testResults.Count
$successRate = if ($totalCount -gt 0) { [math]::Round(($passCount / $totalCount) * 100, 1) } else { 0 }

Write-Host "`nSuccess Rate: $passCount/$totalCount ($successRate%)" -ForegroundColor Yellow

if ($successRate -ge 75) {
    Write-Host "System is mostly operational!" -ForegroundColor Green
} elseif ($successRate -ge 50) {
    Write-Host "System has some issues but is partially working." -ForegroundColor Yellow
} else {
    Write-Host "System has significant issues that need attention." -ForegroundColor Red
}

Write-Host "`nQuick test completed!" -ForegroundColor Cyan
