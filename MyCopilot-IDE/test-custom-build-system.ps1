# Test Custom Build System - Verifies integration with PowerShell compilers
param(
    [switch]$Verbose,
    [switch]$Clean,
    [switch]$Help
)

if ($Help) {
    Write-Host "Test Custom Build System" -ForegroundColor Cyan
    Write-Host "Usage: .\test-custom-build-system.ps1 [options]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Options:" -ForegroundColor Green
    Write-Host "  -Verbose    Verbose output" -ForegroundColor White
    Write-Host "  -Clean      Clean before testing" -ForegroundColor White
    Write-Host "  -Help       Show this help" -ForegroundColor White
    exit 0
}

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Write-Host "=== Testing Custom Build System ===" -ForegroundColor Cyan
Write-Host "Verifying integration with PowerShell compilers..." -ForegroundColor Yellow
Write-Host ""

$testResults = @()
$testCount = 0
$passedTests = 0

# Test 1: Check custom compiler availability
$testCount++
Write-Host "[TEST $testCount] Checking custom compiler availability..." -ForegroundColor Yellow

$compilerPath = "PowerShellCompiler\Fixed-CPP-Compiler.ps1"
if (Test-Path $compilerPath) {
    Write-Host "  ✅ Custom compiler found: $compilerPath" -ForegroundColor Green
    $testResults += @{ Test = "Compiler Availability"; Result = "PASSED"; Details = "Found at $compilerPath" }
    $passedTests++
} else {
    Write-Host "  ❌ Custom compiler not found: $compilerPath" -ForegroundColor Red
    $testResults += @{ Test = "Compiler Availability"; Result = "FAILED"; Details = "Not found at $compilerPath" }
}

# Test 2: Test compiler functionality
$testCount++
Write-Host "[TEST $testCount] Testing compiler functionality..." -ForegroundColor Yellow

$testSourceFile = "test_compiler.cpp"
$testSourceContent = @"
#include <iostream>

int main() {
    std::cout << "Hello from custom compiler!" << std::endl;
    return 0;
}
"@

try {
    # Create test source file
    $testSourceContent | Out-File -FilePath $testSourceFile -Encoding UTF8
    
    # Test compilation
    $outputFile = "test_output.exe"
    $compileResult = & $compilerPath -SourceFile $testSourceFile -OutputFile $outputFile
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✅ Compiler test successful" -ForegroundColor Green
        $testResults += @{ Test = "Compiler Functionality"; Result = "PASSED"; Details = "Compilation successful" }
        $passedTests++
    } else {
        Write-Host "  ❌ Compiler test failed" -ForegroundColor Red
        $testResults += @{ Test = "Compiler Functionality"; Result = "FAILED"; Details = "Compilation failed" }
    }
    
    # Cleanup test files
    if (Test-Path $testSourceFile) { Remove-Item $testSourceFile -Force }
    if (Test-Path $outputFile) { Remove-Item $outputFile -Force }
    if (Test-Path "test_output.bat") { Remove-Item "test_output.bat" -Force }
    
} catch {
    Write-Host "  ❌ Compiler test error: $($_.Exception.Message)" -ForegroundColor Red
    $testResults += @{ Test = "Compiler Functionality"; Result = "FAILED"; Details = $_.Exception.Message }
}

# Test 3: Test custom build system
$testCount++
Write-Host "[TEST $testCount] Testing custom build system..." -ForegroundColor Yellow

$buildSystemPath = "custom-build-system.ps1"
if (Test-Path $buildSystemPath) {
    Write-Host "  ✅ Custom build system found: $buildSystemPath" -ForegroundColor Green
    
    try {
        # Test build system help
        $helpResult = & ".\$buildSystemPath" -Help
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  ✅ Build system help test successful" -ForegroundColor Green
            $testResults += @{ Test = "Build System Help"; Result = "PASSED"; Details = "Help command works" }
            $passedTests++
        } else {
            Write-Host "  ❌ Build system help test failed" -ForegroundColor Red
            $testResults += @{ Test = "Build System Help"; Result = "FAILED"; Details = "Help command failed" }
        }
    } catch {
        Write-Host "  ❌ Build system test error: $($_.Exception.Message)" -ForegroundColor Red
        $testResults += @{ Test = "Build System Help"; Result = "FAILED"; Details = $_.Exception.Message }
    }
} else {
    Write-Host "  ❌ Custom build system not found: $buildSystemPath" -ForegroundColor Red
    $testResults += @{ Test = "Build System Availability"; Result = "FAILED"; Details = "Not found at $buildSystemPath" }
}

# Test 4: Test OpenGL build integration
$testCount++
Write-Host "[TEST $testCount] Testing OpenGL build integration..." -ForegroundColor Yellow

$openglBuildPath = "kimi3.11-opengl\build_and_run.ps1"
if (Test-Path $openglBuildPath) {
    Write-Host "  ✅ OpenGL build script found: $openglBuildPath" -ForegroundColor Green
    
    try {
        # Test OpenGL build help
        $helpResult = & $openglBuildPath -Help
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  ✅ OpenGL build help test successful" -ForegroundColor Green
            $testResults += @{ Test = "OpenGL Build Integration"; Result = "PASSED"; Details = "Help command works" }
            $passedTests++
        } else {
            Write-Host "  ❌ OpenGL build help test failed" -ForegroundColor Red
            $testResults += @{ Test = "OpenGL Build Integration"; Result = "FAILED"; Details = "Help command failed" }
        }
    } catch {
        Write-Host "  ❌ OpenGL build test error: $($_.Exception.Message)" -ForegroundColor Red
        $testResults += @{ Test = "OpenGL Build Integration"; Result = "FAILED"; Details = $_.Exception.Message }
    }
} else {
    Write-Host "  ❌ OpenGL build script not found: $openglBuildPath" -ForegroundColor Red
    $testResults += @{ Test = "OpenGL Build Integration"; Result = "FAILED"; Details = "Not found at $openglBuildPath" }
}

# Test 5: Test AI Model Manager integration
$testCount++
Write-Host "[TEST $testCount] Testing AI Model Manager integration..." -ForegroundColor Yellow

$modelManagerPath = "AI-Model-Manager.ps1"
if (Test-Path $modelManagerPath) {
    Write-Host "  ✅ AI Model Manager found: $modelManagerPath" -ForegroundColor Green
    
    try {
        # Test model manager setup
        $setupResult = & ".\$modelManagerPath" -Action "setup-models"
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  ✅ AI Model Manager setup successful" -ForegroundColor Green
            $testResults += @{ Test = "AI Model Manager"; Result = "PASSED"; Details = "Setup successful" }
            $passedTests++
        } else {
            Write-Host "  ❌ AI Model Manager setup failed" -ForegroundColor Red
            $testResults += @{ Test = "AI Model Manager"; Result = "FAILED"; Details = "Setup failed" }
        }
    } catch {
        Write-Host "  ❌ AI Model Manager test error: $($_.Exception.Message)" -ForegroundColor Red
        $testResults += @{ Test = "AI Model Manager"; Result = "FAILED"; Details = $_.Exception.Message }
    }
} else {
    Write-Host "  ❌ AI Model Manager not found: $modelManagerPath" -ForegroundColor Red
    $testResults += @{ Test = "AI Model Manager"; Result = "FAILED"; Details = "Not found at $modelManagerPath" }
}

# Test 6: Test model connection fix
$testCount++
Write-Host "[TEST $testCount] Testing model connection fix..." -ForegroundColor Yellow

$modelFixPath = "model-connection-fix.js"
if (Test-Path $modelFixPath) {
    Write-Host "  ✅ Model connection fix found: $modelFixPath" -ForegroundColor Green
    $testResults += @{ Test = "Model Connection Fix"; Result = "PASSED"; Details = "File exists" }
    $passedTests++
} else {
    Write-Host "  ❌ Model connection fix not found: $modelFixPath" -ForegroundColor Red
    $testResults += @{ Test = "Model Connection Fix"; Result = "FAILED"; Details = "Not found at $modelFixPath" }
}

# Test 7: Test AI test system
$testCount++
Write-Host "[TEST $testCount] Testing AI test system..." -ForegroundColor Yellow

$testSystemPath = "test-agentic-ai-system.js"
if (Test-Path $testSystemPath) {
    Write-Host "  ✅ AI test system found: $testSystemPath" -ForegroundColor Green
    $testResults += @{ Test = "AI Test System"; Result = "PASSED"; Details = "File exists" }
    $passedTests++
} else {
    Write-Host "  ❌ AI test system not found: $testSystemPath" -ForegroundColor Red
    $testResults += @{ Test = "AI Test System"; Result = "FAILED"; Details = "Not found at $testSystemPath" }
}

# Test 8: Test IDE integration
$testCount++
Write-Host "[TEST $testCount] Testing IDE integration..." -ForegroundColor Yellow

$idePath = "FINAL-COMPLETE-AGENTIC-IDE.html"
if (Test-Path $idePath) {
    Write-Host "  ✅ IDE found: $idePath" -ForegroundColor Green
    $testResults += @{ Test = "IDE Integration"; Result = "PASSED"; Details = "Main IDE file exists" }
    $passedTests++
} else {
    Write-Host "  ❌ IDE not found: $idePath" -ForegroundColor Red
    $testResults += @{ Test = "IDE Integration"; Result = "FAILED"; Details = "Not found at $idePath" }
}

# Summary
Write-Host ""
Write-Host "=== Test Summary ===" -ForegroundColor Cyan
Write-Host "Total Tests: $testCount" -ForegroundColor White
Write-Host "Passed: $passedTests" -ForegroundColor Green
Write-Host "Failed: $($testCount - $passedTests)" -ForegroundColor Red
Write-Host "Success Rate: $([math]::Round(($passedTests / $testCount) * 100, 1))%" -ForegroundColor Yellow

Write-Host ""
Write-Host "Detailed Results:" -ForegroundColor Cyan
foreach ($result in $testResults) {
    $color = if ($result.Result -eq "PASSED") { "Green" } else { "Red" }
    Write-Host "  $($result.Result): $($result.Test)" -ForegroundColor $color
    if ($Verbose) {
        Write-Host "    Details: $($result.Details)" -ForegroundColor Gray
    }
}

Write-Host ""
if ($passedTests -eq $testCount) {
    Write-Host "🎉 All tests passed! Custom build system is ready!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "  1. Run: .\custom-build-system.ps1 -Help" -ForegroundColor White
    Write-Host "  2. Build: .\custom-build-system.ps1 -BuildType Release" -ForegroundColor White
    Write-Host "  3. Test: .\custom-build-system.ps1 -Test" -ForegroundColor White
    Write-Host "  4. Run: .\custom-build-system.ps1 -Run" -ForegroundColor White
} else {
    Write-Host "⚠️  Some tests failed. Please check the issues above." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Common fixes:" -ForegroundColor Yellow
    Write-Host "  - Ensure all files are in the correct locations" -ForegroundColor White
    Write-Host "  - Check PowerShell execution policy" -ForegroundColor White
    Write-Host "  - Verify file permissions" -ForegroundColor White
}

Write-Host ""
Write-Host "Custom build system test completed!" -ForegroundColor Cyan
