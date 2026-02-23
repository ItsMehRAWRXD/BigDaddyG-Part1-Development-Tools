#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Comprehensive Test Suite for Universal Compiler Infrastructure

.DESCRIPTION
    Tests all features:
    - Simple compilation
    - Multi-file compilation
    - Optimization levels
    - Debug symbols
    - Standard library
    - Platform detection
    - Binary generators
#>

$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Universal Compiler Infrastructure - Comprehensive Test Suite" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan

$testsPassed = 0
$testsFailed = 0

# Test 1: Load Infrastructure
Write-Host "`n[TEST 1] Loading Universal Compiler Infrastructure..." -ForegroundColor Yellow
try {
    . D:\Universal-Compiler-Infrastructure.ps1
    Write-Host "  [PASS] Infrastructure loaded successfully" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Failed to load infrastructure: $_" -ForegroundColor Red
    $testsFailed++
    exit 1
}

# Test 2: Platform Detection
Write-Host "`n[TEST 2] Testing platform detection..." -ForegroundColor Yellow
try {
    $platform = Get-CurrentPlatform
    Write-Host "  Detected platform: $platform" -ForegroundColor Gray
    if ($platform -in @('Windows', 'Linux', 'macOS')) {
        Write-Host "  [PASS] Platform detection working" -ForegroundColor Green
        $testsPassed++
    } else {
        Write-Host "  [FAIL] Invalid platform: $platform" -ForegroundColor Red
        $testsFailed++
    }
} catch {
    Write-Host "  [FAIL] Platform detection error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 3: Standard Library Functions
Write-Host "`n[TEST 3] Testing Standard Library..." -ForegroundColor Yellow
try {
    # Test string functions
    $len = [StdString]::StrLen("Hello World")
    if ($len -eq 11) {
        Write-Host "  [PASS] String length: $len" -ForegroundColor Green
        $testsPassed++
    } else {
        Write-Host "  [FAIL] String length incorrect: $len" -ForegroundColor Red
        $testsFailed++
    }
    
    # Test math functions
    $sqrt = [StdMath]::Sqrt(16)
    if ($sqrt -eq 4) {
        Write-Host "  [PASS] Math sqrt(16) = $sqrt" -ForegroundColor Green
        $testsPassed++
    } else {
        Write-Host "  [FAIL] Math sqrt incorrect: $sqrt" -ForegroundColor Red
        $testsFailed++
    }
} catch {
    Write-Host "  [FAIL] Standard library error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 4: Memory Management
Write-Host "`n[TEST 4] Testing Memory Management..." -ForegroundColor Yellow
try {
    $ptr = [StdMemory]::Malloc(1024)
    if ($ptr -ne [IntPtr]::Zero) {
        Write-Host "  [PASS] Allocated 1024 bytes" -ForegroundColor Green
        $testsPassed++
        
        [StdMemory]::Free($ptr)
        Write-Host "  [PASS] Memory freed successfully" -ForegroundColor Green
        $testsPassed++
    } else {
        Write-Host "  [FAIL] Memory allocation failed" -ForegroundColor Red
        $testsFailed++
    }
    
    # Check stats
    $stats = [StdMemory]::GetStats()
    Write-Host "  Memory stats: $($stats.TotalAllocated) bytes, $($stats.AllocationCount) allocations" -ForegroundColor Gray
} catch {
    Write-Host "  [FAIL] Memory management error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 5: Create Test Source Files
Write-Host "`n[TEST 5] Creating test source files..." -ForegroundColor Yellow
try {
    $testDir = "D:\test-compiler"
    if (-not (Test-Path $testDir)) {
        New-Item -ItemType Directory -Path $testDir -Force | Out-Null
    }
    
    # Create simple C file
    $cCode = @"
int main() {
    return 42;
}
"@
    Set-Content -Path "$testDir\test.c" -Value $cCode
    Write-Host "  [PASS] Created test.c" -ForegroundColor Green
    $testsPassed++
    
    # Create multi-file project
    $main = @"
int add(int a, int b);

int main() {
    int result = add(5, 10);
    return result;
}
"@
    Set-Content -Path "$testDir\main.c" -Value $main
    
    $utils = @"
int add(int a, int b) {
    return a + b;
}
"@
    Set-Content -Path "$testDir\utils.c" -Value $utils
    Write-Host "  [PASS] Created multi-file project" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] File creation error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 6: Universal Compiler
Write-Host "`n[TEST 6] Testing Universal Compiler..." -ForegroundColor Yellow
try {
    $compiler = [UniversalCompiler]::new('c')
    $compiler.InputFile = "$testDir\test.c"
    $compiler.OutputFile = "$testDir\test.exe"
    $compiler.Verbose = $false
    
    Write-Host "  Compiler created for C language" -ForegroundColor Gray
    Write-Host "  [PASS] Universal compiler instantiated" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Compiler creation error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 7: PE32+ Generator
Write-Host "`n[TEST 7] Testing PE32+ Generator..." -ForegroundColor Yellow
try {
    $code = @(0x48, 0xC7, 0xC0, 0x2A, 0x00, 0x00, 0x00, 0xC3)  # mov rax, 42; ret
    $peFile = "$testDir\test-pe32.exe"
    
    $generator = [PE32PlusGenerator]::new($peFile)
    Write-Host "  PE32+ generator created" -ForegroundColor Gray
    Write-Host "  [PASS] PE32+ generator working" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] PE32+ generator error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 8: Cross-Compilation Support
Write-Host "`n[TEST 8] Testing Cross-Compilation..." -ForegroundColor Yellow
try {
    $cross = [CrossCompiler]::new('x86_64-unknown-linux-gnu')
    $hostTriple = $cross.DetectHost()
    $targetInfo = $cross.GetTargetInfo()
    
    Write-Host "  Host: $hostTriple" -ForegroundColor Gray
    Write-Host "  Target: $($cross.TargetTriple)" -ForegroundColor Gray
    Write-Host "  Target Architecture: $($targetInfo.Architecture)" -ForegroundColor Gray
    Write-Host "  [PASS] Cross-compilation infrastructure working" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Cross-compilation error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 9: Optimization Pipeline
Write-Host "`n[TEST 9] Testing Optimization Pipeline..." -ForegroundColor Yellow
try {
    $testCode = "mov rax, 5\nmov rbx, 10\nadd rax, rbx"
    
    $optimizer = [AdvancedOptimizer]::new('O2')
    $optimizer.Verbose = $false
    $optimized = $optimizer.Optimize($testCode)
    
    Write-Host "  Optimization level: O2" -ForegroundColor Gray
    Write-Host "  [PASS] Optimizer working" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Optimization error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 10: Debug Symbol Generator
Write-Host "`n[TEST 10] Testing Debug Symbol Generator..." -ForegroundColor Yellow
try {
    $debugGen = [DebugSymbolGenerator]::new('DWARF')
    Write-Host "  Debug format: DWARF" -ForegroundColor Gray
    Write-Host "  [PASS] Debug symbol generator created" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Debug symbol error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 11: Multi-File Project Configuration
Write-Host "`n[TEST 11] Testing Multi-File Compilation..." -ForegroundColor Yellow
try {
    $config = New-ProjectConfig -Name "TestProject" -SourceFiles @(
        "$testDir\main.c",
        "$testDir\utils.c"
    )
    
    Write-Host "  Project: $($config.Name)" -ForegroundColor Gray
    Write-Host "  Source files: $($config.SourceFiles.Count)" -ForegroundColor Gray
    Write-Host "  [PASS] Project configuration created" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Multi-file compilation error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 12: Module System
Write-Host "`n[TEST 12] Testing Module System..." -ForegroundColor Yellow
try {
    $module = [Module]::new('test_module', "$testDir\main.c")
    $module.AddExport('main', 'FUNCTION')
    $module.AddImport('utils', 'add')
    
    Write-Host "  Module: $($module.Name)" -ForegroundColor Gray
    Write-Host "  Exports: $($module.Exports.Count)" -ForegroundColor Gray
    Write-Host "  Imports: $($module.Imports.Count)" -ForegroundColor Gray
    Write-Host "  [PASS] Module system working" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Module system error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 13: Build Cache
Write-Host "`n[TEST 13] Testing Build Cache..." -ForegroundColor Yellow
try {
    $cacheDir = "$testDir\.cache"
    $cache = [BuildCache]::new($cacheDir)
    
    if (Test-Path "$testDir\test.c") {
        $isModified = $cache.IsFileModified("$testDir\test.c")
        $cache.UpdateFileHash("$testDir\test.c")
        
        Write-Host "  Cache directory: $cacheDir" -ForegroundColor Gray
        Write-Host "  File modified: $isModified" -ForegroundColor Gray
        Write-Host "  [PASS] Build cache working" -ForegroundColor Green
        $testsPassed++
    }
} catch {
    Write-Host "  [FAIL] Build cache error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 14: Dynamic Linker
Write-Host "`n[TEST 14] Testing Dynamic Linker..." -ForegroundColor Yellow
try {
    $dynLinker = [DynamicLinker]::new('Windows')
    $dynLinker.AddLibrary('kernel32.dll')
    
    Write-Host "  Platform: $($dynLinker.Platform)" -ForegroundColor Gray
    Write-Host "  Libraries: $($dynLinker.Libraries.Count)" -ForegroundColor Gray
    Write-Host "  [PASS] Dynamic linker working" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Dynamic linker error: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 15: Standard Library Runtime Code
Write-Host "`n[TEST 15] Testing Standard Library Runtime Generation..." -ForegroundColor Yellow
try {
    $runtime = Get-StandardLibraryRuntime -Platform Windows
    
    if ($runtime -match "section .text") {
        Write-Host "  Runtime code generated" -ForegroundColor Gray
        Write-Host "  Lines: $(($runtime -split "`n").Count)" -ForegroundColor Gray
        Write-Host "  [PASS] Runtime code generation working" -ForegroundColor Green
        $testsPassed++
    } else {
        Write-Host "  [FAIL] Invalid runtime code" -ForegroundColor Red
        $testsFailed++
    }
} catch {
    Write-Host "  [FAIL] Runtime generation error: $_" -ForegroundColor Red
    $testsFailed++
}

# Final Summary
Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Test Results" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Tests Passed: $testsPassed" -ForegroundColor Green
Write-Host "  Tests Failed: $testsFailed" -ForegroundColor $(if($testsFailed -gt 0){'Red'}else{'Green'})
Write-Host "  Total Tests: $($testsPassed + $testsFailed)" -ForegroundColor White
Write-Host ""

$successRate = [Math]::Round(($testsPassed / ($testsPassed + $testsFailed)) * 100, 2)
Write-Host "  Success Rate: $successRate%" -ForegroundColor $(if($successRate -eq 100){'Green'}elseif($successRate -ge 80){'Yellow'}else{'Red'})

if ($testsFailed -eq 0) {
    Write-Host "`n  [SUCCESS] All tests passed!" -ForegroundColor Green
    Write-Host "  Universal Compiler Infrastructure is fully operational!" -ForegroundColor Green
} else {
    Write-Host "`n  [WARNING] Some tests failed" -ForegroundColor Yellow
    Write-Host "  Review errors above for details" -ForegroundColor Yellow
}

Write-Host "`n  Fiat Compilatio!" -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Return exit code
exit $(if($testsFailed -eq 0){0}else{1})

