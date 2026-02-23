# Comprehensive test script for PE Generator

param(
    [switch]$CleanFirst
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PE Generator Comprehensive Test Suite" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Clean previous builds
if ($CleanFirst) {
    Write-Host "[INFO] Cleaning previous builds..." -ForegroundColor Yellow
    Get-ChildItem -Filter "*.exe" | Remove-Item -Force -ErrorAction SilentlyContinue
    Get-ChildItem -Filter "*.dll" | Remove-Item -Force -ErrorAction SilentlyContinue
    Write-Host "[SUCCESS] Cleanup complete" -ForegroundColor Green
    Write-Host ""
}

$testResults = @()
$testCount = 0
$passCount = 0
$failCount = 0

function Test-PEFile {
    param(
        [string]$Name,
        [scriptblock]$TestScript
    )
    
    $script:testCount++
    Write-Host "[$script:testCount] Testing: $Name" -ForegroundColor Cyan
    
    try {
        $startTime = Get-Date
        & $TestScript
        $duration = ((Get-Date) - $startTime).TotalSeconds
        
        Write-Host "    [PASS] $Name (${duration}s)" -ForegroundColor Green
        $script:passCount++
        $script:testResults += @{
            Name = $Name
            Status = 'PASS'
            Duration = $duration
            Error = $null
        }
    } catch {
        Write-Host "    [FAIL] $Name - $_" -ForegroundColor Red
        $script:failCount++
        $script:testResults += @{
            Name = $Name
            Status = 'FAIL'
            Duration = 0
            Error = $_.Exception.Message
        }
    }
    Write-Host ""
}

# =====================================================================
# TEST 1: Basic 64-bit EXE with no imports
# =====================================================================

Test-PEFile "64-bit EXE with minimal code" {
    . .\New-PE.ps1
    
    $minimalCode = @(
        0xB8, 0x00, 0x00, 0x00, 0x00,  # mov eax, 0
        0xC3                            # ret
    )
    
    New-PE -Path "test_minimal64.exe" `
           -x64 `
           -Exe `
           -CodeBytes $minimalCode `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_minimal64.exe")) {
        throw "File not created"
    }
    
    $fileSize = (Get-Item "test_minimal64.exe").Length
    if ($fileSize -lt 512) {
        throw "File too small: $fileSize bytes"
    }
}

# =====================================================================
# TEST 2: 32-bit EXE
# =====================================================================

Test-PEFile "32-bit EXE generation" {
    . .\New-PE.ps1
    
    $minimalCode = @(
        0xB8, 0x00, 0x00, 0x00, 0x00,  # mov eax, 0
        0xC3                            # ret
    )
    
    New-PE -Path "test_minimal32.exe" `
           -Exe `
           -CodeBytes $minimalCode `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_minimal32.exe")) {
        throw "File not created"
    }
}

# =====================================================================
# TEST 3: DLL without exports
# =====================================================================

Test-PEFile "64-bit DLL without exports" {
    . .\New-PE.ps1
    
    $dllMainCode = @(
        0xB8, 0x01, 0x00, 0x00, 0x00,  # mov eax, 1 (TRUE)
        0xC3                            # ret
    )
    
    New-PE -Path "test_simple.dll" `
           -x64 `
           -CodeBytes $dllMainCode `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_simple.dll")) {
        throw "File not created"
    }
}

# =====================================================================
# TEST 4: DLL with exports
# =====================================================================

Test-PEFile "64-bit DLL with exports" {
    . .\New-PE.ps1
    
    $exportDllCode = @(
        # DllMain
        0xB8, 0x01, 0x00, 0x00, 0x00,  # mov eax, 1
        0xC3,                           # ret
        0x90, 0x90,                     # padding
        
        # Function1
        0xB8, 0x2A, 0x00, 0x00, 0x00,  # mov eax, 42
        0xC3,                           # ret
        
        # Function2
        0xB8, 0x64, 0x00, 0x00, 0x00,  # mov eax, 100
        0xC3                            # ret
    )
    
    New-PE -Path "test_exports.dll" `
           -x64 `
           -CodeBytes $exportDllCode `
           -Exports @('Function1', 'Function2') `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_exports.dll")) {
        throw "File not created"
    }
}

# =====================================================================
# TEST 5: EXE with imports
# =====================================================================

Test-PEFile "64-bit EXE with imports" {
    . .\New-PE.ps1
    
    $importCode = @(
        0x48, 0x83, 0xEC, 0x28,         # sub rsp, 0x28
        0x31, 0xC9,                      # xor ecx, ecx
        0xFF, 0x15, 0x02, 0x00, 0x00, 0x00,  # call [ExitProcess]
        0xEB, 0x08,                      # jmp over pointer
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,  # IAT slot
        0xC3                             # ret
    )
    
    New-PE -Path "test_imports.exe" `
           -x64 `
           -Exe `
           -CodeBytes $importCode `
           -Imports @(@{DLL='kernel32.dll'; Functions=@('ExitProcess')}) `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_imports.exe")) {
        throw "File not created"
    }
}

# =====================================================================
# TEST 6: EXE with relocations
# =====================================================================

Test-PEFile "64-bit EXE with relocations" {
    . .\New-PE.ps1
    
    $relocCode = @(
        0xB8, 0x00, 0x00, 0x00, 0x00,  # mov eax, 0
        0xC3                            # ret
    )
    
    New-PE -Path "test_reloc.exe" `
           -x64 `
           -Exe `
           -CodeBytes $relocCode `
           -GenerateRelocations `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_reloc.exe")) {
        throw "File not created"
    }
}

# =====================================================================
# TEST 7: Multiple imports from different DLLs
# =====================================================================

Test-PEFile "EXE with multiple import DLLs" {
    . .\New-PE.ps1
    
    $multiImportCode = @(
        0x48, 0x83, 0xEC, 0x28,         # sub rsp, 0x28
        0x31, 0xC9,                      # xor ecx, ecx
        0xC3                             # ret
    )
    
    New-PE -Path "test_multi_import.exe" `
           -x64 `
           -Exe `
           -CodeBytes $multiImportCode `
           -Imports @(
               @{DLL='kernel32.dll'; Functions=@('ExitProcess', 'GetStdHandle')},
               @{DLL='user32.dll'; Functions=@('MessageBoxA')}
           ) `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_multi_import.exe")) {
        throw "File not created"
    }
}

# =====================================================================
# TEST 8: Custom sections
# =====================================================================

Test-PEFile "EXE with custom sections" {
    . .\New-PE.ps1
    
    $customCode = @(0xC3)  # ret
    $customData = @(0x01, 0x02, 0x03, 0x04)
    
    New-PE -Path "test_custom_sections.exe" `
           -x64 `
           -Exe `
           -CodeBytes $customCode `
           -Sections @(
               @{
                   Name = '.custom'
                   Bytes = $customData
                   Characteristics = 0x40000040  # READ | INITIALIZED_DATA
               }
           ) `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_custom_sections.exe")) {
        throw "File not created"
    }
}

# =====================================================================
# TEST 9: GUI subsystem
# =====================================================================

Test-PEFile "GUI subsystem EXE" {
    . .\New-PE.ps1
    
    $guiCode = @(
        0xB8, 0x00, 0x00, 0x00, 0x00,  # mov eax, 0
        0xC3                            # ret
    )
    
    New-PE -Path "test_gui.exe" `
           -x64 `
           -Exe `
           -CodeBytes $guiCode `
           -Subsystem GUI `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_gui.exe")) {
        throw "File not created"
    }
}

# =====================================================================
# TEST 10: Large code section
# =====================================================================

Test-PEFile "EXE with large code section" {
    . .\New-PE.ps1
    
    # Generate 10KB of code
    $largeCode = [byte[]]::new(10240)
    for ($i = 0; $i -lt $largeCode.Length; $i++) {
        $largeCode[$i] = 0x90  # NOP
    }
    $largeCode[$largeCode.Length - 1] = 0xC3  # ret at end
    
    New-PE -Path "test_large.exe" `
           -x64 `
           -Exe `
           -CodeBytes $largeCode `
           -EntryPoint 0 `
           -Verbose:$false
    
    if (!(Test-Path "test_large.exe")) {
        throw "File not created"
    }
    
    $fileSize = (Get-Item "test_large.exe").Length
    if ($fileSize -lt 10240) {
        throw "File smaller than expected: $fileSize bytes"
    }
}

# =====================================================================
# REPORT
# =====================================================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "TEST RESULTS SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Tests:  $testCount" -ForegroundColor White
Write-Host "Passed:       $passCount" -ForegroundColor Green
Write-Host "Failed:       $failCount" -ForegroundColor $(if($failCount -eq 0){'Green'}else{'Red'})
Write-Host ""

if ($failCount -gt 0) {
    Write-Host "Failed Tests:" -ForegroundColor Red
    foreach ($result in $testResults) {
        if ($result.Status -eq 'FAIL') {
            Write-Host "  - $($result.Name): $($result.Error)" -ForegroundColor Red
        }
    }
    Write-Host ""
}

$successRate = [math]::Round(($passCount / $testCount) * 100, 2)
Write-Host "Success Rate: $successRate%" -ForegroundColor $(if($successRate -eq 100){'Green'}else{'Yellow'})
Write-Host ""

# List generated files
Write-Host "Generated Files:" -ForegroundColor Cyan
Get-ChildItem -Filter "test_*.*" | ForEach-Object {
    $size = [math]::Round($_.Length / 1KB, 2)
    Write-Host "  - $($_.Name) (${size} KB)" -ForegroundColor White
}

Write-Host ""
if ($passCount -eq $testCount) {
    Write-Host "[SUCCESS] All tests passed!" -ForegroundColor Green
    exit 0
} else {
    Write-Host "[ERROR] Some tests failed" -ForegroundColor Red
    exit 1
}

