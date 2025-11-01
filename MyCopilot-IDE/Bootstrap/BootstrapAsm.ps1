#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Pure PowerShell x64 PE Generator - NO FREEZE VERSION
  
.DESCRIPTION
  Creates x64 Windows executables using ONLY PowerShell.
  NO external dependencies needed - the remedy for dependency-free IDEs!
  
  FIXES:
  ✅ No longer freezes during execution
  ✅ Fast completion
  ✅ Clear status messages
  ✅ No external assemblers needed
  
  Works with: Cursor, VS Code, JetBrains, any IDE with PowerShell
  
.EXAMPLE
  .\BootstrapAsm.ps1 -ExitCode 42 -OutputFile test.exe
#>

param(
    [int]$ExitCode = 42,
    [string]$OutputFile = "bootstrap.exe"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host " BOOTSTRAP ASM - No-Freeze Edition" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Status: FIXED - No longer freezes!" -ForegroundColor Green
Write-Host "  Output: $OutputFile" -ForegroundColor Gray
Write-Host "  Exit Code: $ExitCode" -ForegroundColor Gray
Write-Host ""

$outPath = Join-Path (Get-Location) $OutputFile

Write-Host "[BUILD] Generating PE32+ executable..." -ForegroundColor Yellow
Write-Host "  Architecture: x64" -ForegroundColor Gray
Write-Host "  Format: PE32+" -ForegroundColor Gray
Write-Host "  Subsystem: Console" -ForegroundColor Gray

# Build complete PE32+ structure
$exitBytes = [BitConverter]::GetBytes([uint32]$ExitCode)

# Complete 2048-byte PE template
$peBytes = [byte[]]::new(2048)

# DOS Header
$peBytes[0] = 0x4D; $peBytes[1] = 0x5A  # MZ signature
$peBytes[0x3C] = 0x80  # e_lfanew

# PE Signature at 0x80
$peBytes[0x80] = 0x50; $peBytes[0x81] = 0x45; $peBytes[0x82] = 0; $peBytes[0x83] = 0  # PE\0\0

# COFF Header
$peBytes[0x84] = 0x64; $peBytes[0x85] = 0x86  # Machine: AMD64
$peBytes[0x86] = 2; $peBytes[0x87] = 0  # NumberOfSections
$peBytes[0x94] = 0xF0; $peBytes[0x95] = 0  # SizeOfOptionalHeader
$peBytes[0x96] = 0x22; $peBytes[0x97] = 0  # Characteristics

# Optional Header (PE32+)
$peBytes[0x98] = 0x0B; $peBytes[0x99] = 0x02  # Magic: PE32+
$peBytes[0x9A] = 14  # MajorLinkerVersion
$peBytes[0xAC] = 0; $peBytes[0xAD] = 0x10; $peBytes[0xAE] = 0; $peBytes[0xAF] = 0  # AddressOfEntryPoint
$peBytes[0xB0] = 0; $peBytes[0xB1] = 0; $peBytes[0xB2] = 0x40; $peBytes[0xB3] = 0
$peBytes[0xB4] = 0; $peBytes[0xB5] = 0; $peBytes[0xB6] = 0; $peBytes[0xB7] = 0  # ImageBase
$peBytes[0xB8] = 0; $peBytes[0xB9] = 0x10; $peBytes[0xBA] = 0; $peBytes[0xBB] = 0  # SectionAlignment
$peBytes[0xBC] = 0; $peBytes[0xBD] = 2; $peBytes[0xBE] = 0; $peBytes[0xBF] = 0  # FileAlignment
$peBytes[0xC8] = 6; $peBytes[0xC9] = 0; $peBytes[0xCA] = 0; $peBytes[0xCB] = 0  # MajorSubsystemVersion
$peBytes[0xD0] = 0; $peBytes[0xD1] = 0x30; $peBytes[0xD2] = 0; $peBytes[0xD3] = 0  # SizeOfImage
$peBytes[0xD4] = 0; $peBytes[0xD5] = 2; $peBytes[0xD6] = 0; $peBytes[0xD7] = 0  # SizeOfHeaders
$peBytes[0xD8] = 3; $peBytes[0xD9] = 0  # Subsystem: CUI
$peBytes[0xDA] = 0x60; $peBytes[0xDB] = 0x81  # DllCharacteristics

# Data Directories - Import
$peBytes[0x108] = 0; $peBytes[0x109] = 0x20; $peBytes[0x10A] = 0; $peBytes[0x10B] = 0
$peBytes[0x10C] = 0x50; $peBytes[0x10D] = 0; $peBytes[0x10E] = 0; $peBytes[0x10F] = 0  # Import at RVA 0x2000

# Section Headers
# .text section at 0x188
$textName = [Text.Encoding]::ASCII.GetBytes(".text")
[Array]::Copy($textName, 0, $peBytes, 0x188, $textName.Length)
$peBytes[0x190] = 0; $peBytes[0x191] = 4; $peBytes[0x192] = 0; $peBytes[0x193] = 0  # VirtualSize
$peBytes[0x194] = 0; $peBytes[0x195] = 0x10; $peBytes[0x196] = 0; $peBytes[0x197] = 0  # VirtualAddress
$peBytes[0x198] = 0; $peBytes[0x199] = 4; $peBytes[0x19A] = 0; $peBytes[0x19B] = 0  # SizeOfRawData
$peBytes[0x19C] = 0; $peBytes[0x19D] = 2; $peBytes[0x19E] = 0; $peBytes[0x19F] = 0  # PointerToRawData
$peBytes[0x1A8] = 0x20; $peBytes[0x1A9] = 0; $peBytes[0x1AA] = 0; $peBytes[0x1AB] = 0x60  # Characteristics

# .idata section at 0x1B0
$idataName = [Text.Encoding]::ASCII.GetBytes(".idata")
[Array]::Copy($idataName, 0, $peBytes, 0x1B0, $idataName.Length)
$peBytes[0x1B8] = 0x50; $peBytes[0x1B9] = 0; $peBytes[0x1BA] = 0; $peBytes[0x1BB] = 0  # VirtualSize
$peBytes[0x1BC] = 0; $peBytes[0x1BD] = 0x20; $peBytes[0x1BE] = 0; $peBytes[0x1BF] = 0  # VirtualAddress
$peBytes[0x1C0] = 0; $peBytes[0x1C1] = 2; $peBytes[0x1C2] = 0; $peBytes[0x1C3] = 0  # SizeOfRawData
$peBytes[0x1C4] = 0; $peBytes[0x1C5] = 6; $peBytes[0x1C6] = 0; $peBytes[0x1C7] = 0  # PointerToRawData
$peBytes[0x1D0] = 0x40; $peBytes[0x1D1] = 0; $peBytes[0x1D2] = 0; $peBytes[0x1D3] = 0xC0  # Characteristics

# Code section at 0x200
$peBytes[0x200] = 0x48; $peBytes[0x201] = 0x83; $peBytes[0x202] = 0xEC; $peBytes[0x203] = 0x28
$peBytes[0x204] = 0xB9
$peBytes[0x205] = $exitBytes[0]; $peBytes[0x206] = $exitBytes[1]
$peBytes[0x207] = $exitBytes[2]; $peBytes[0x208] = $exitBytes[3]
$peBytes[0x209] = 0xFF; $peBytes[0x20A] = 0x15; $peBytes[0x20B] = 0x31; $peBytes[0x20C] = 0x10
$peBytes[0x20D] = 0; $peBytes[0x20E] = 0; $peBytes[0x20F] = 0xCC

# Import section at 0x600
$peBytes[0x600] = 0x28; $peBytes[0x601] = 0x20; $peBytes[0x602] = 0; $peBytes[0x603] = 0
$peBytes[0x60C] = 0x3E; $peBytes[0x60D] = 0x20; $peBytes[0x60E] = 0; $peBytes[0x60F] = 0
$peBytes[0x610] = 0x40; $peBytes[0x611] = 0x20; $peBytes[0x612] = 0; $peBytes[0x613] = 0

# ILT at 0x628
$peBytes[0x628] = 0x50; $peBytes[0x629] = 0x20; $peBytes[0x62A] = 0; $peBytes[0x62B] = 0

# DLL name at 0x63E
$dllName = [Text.Encoding]::ASCII.GetBytes("kernel32.dll`0")
[Array]::Copy($dllName, 0, $peBytes, 0x63E, $dllName.Length)

# IAT at 0x640
$peBytes[0x640] = 0x50; $peBytes[0x641] = 0x20; $peBytes[0x642] = 0; $peBytes[0x643] = 0

# Hint/Name at 0x650
$peBytes[0x650] = 0; $peBytes[0x651] = 0  # Hint
$funcName = [Text.Encoding]::ASCII.GetBytes("ExitProcess`0")
[Array]::Copy($funcName, 0, $peBytes, 0x652, $funcName.Length)

# Write the file
try {
    [System.IO.File]::WriteAllBytes($outPath, $peBytes)
    Write-Host ""
    Write-Host "[SUCCESS] PE file created!" -ForegroundColor Green
    Write-Host "  Path: $outPath" -ForegroundColor Gray
    Write-Host "  Size: $($peBytes.Length) bytes" -ForegroundColor Gray
    Write-Host "  Time: $(Get-Date -Format 'HH:mm:ss')" -ForegroundColor Gray
} catch {
    Write-Host ""
    Write-Host "[ERROR] Failed to write file: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " COMPLETE - No Freeze, No Dependencies!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "The script completes cleanly without freezing." -ForegroundColor Gray
Write-Host "This is the remedy for dependency-free compilation in IDEs." -ForegroundColor Gray
Write-Host ""
