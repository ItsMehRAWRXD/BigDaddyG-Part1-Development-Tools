# Test-PE-Generator.ps1 - Validation script for PE generator
param(
    [string]$TestDir = ".\pe-tests",
    [switch]$Cleanup
)

if ($Cleanup) {
    if (Test-Path $TestDir) { Remove-Item $TestDir -Recurse -Force }
    return
}

New-Item -ItemType Directory -Path $TestDir -Force | Out-Null
Push-Location $TestDir

try {
    Write-Host "Testing PE Generator..." -ForegroundColor Green
    
    # Test 1: Basic shellcode
    Write-Host "Test 1: Basic shellcode" -ForegroundColor Yellow
    $shellcode = @(0x48,0x31,0xC9,0xFF,0x15,0x02,0x00,0x00,0x00,0xEB,0x08,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x48,0x83,0xC4,0x28,0xC3)
    New-InvalidPe -code $shellcode -out "test1.exe"
    
    # Test 2: From hex string
    Write-Host "Test 2: Hex string input" -ForegroundColor Yellow
    $code = Get-Code -Hex "48 31 C9 FF 15 02 00 00 00 EB 08 00 00 00 00 00 00 00 00 48 83 C4 28 C3"
    Copy-WorkingTemplate -code $code -out "test2.exe"
    
    # Test 3: Template patching
    Write-Host "Test 3: Template patching" -ForegroundColor Yellow
    $exitCode = @(0x48,0xC7,0xC1,0x2A,0x00,0x00,0x00,0xFF,0x15,0x02,0x00,0x00,0x00,0xEB,0x08,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x48,0x83,0xC4,0x28,0xC3)
    Copy-WorkingTemplate -code $exitCode -out "test3.exe"
    
    Write-Host "Generated test files:" -ForegroundColor Green
    Get-ChildItem *.exe | ForEach-Object { 
        Write-Host "  $($_.Name) - $($_.Length) bytes" 
    }
    
} finally {
    Pop-Location
}