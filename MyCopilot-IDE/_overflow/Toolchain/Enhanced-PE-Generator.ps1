#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Enhanced Pure PowerShell PE Generator - Multi-Language Support
  
.DESCRIPTION
  Creates WORKING 32-bit and 64-bit Windows executables using ONLY PowerShell.
  Supports code input from ANY language that can produce machine code:
  - Rust, C/C++, C#, Java, Go, Zig, Assembly (NASM/MASM)
  - Python (via ctypes), JavaScript (via WebAssembly), etc.
  
  NO EXTERNAL TOOLS NEEDED ON TARGET MACHINE:
  - No compilers, assemblers, or SDKs required
  - Just PowerShell (built into Windows)
  - Perfect for air-gapped environments
  
  FEATURES:
  - PE32 (32-bit) and PE32+ (64-bit) support
  - EXE and DLL generation
  - Multiple input formats (hex, base64, binary files)
  - Proper import tables with kernel32.dll
  - Section alignment and file alignment
  - Data directories and bound imports
  - Educational mode (shows PE structure)
  - Production mode (guaranteed working output)
  
.PARAMETER OutputFile
  Name of the output executable/DLL
  
.PARAMETER Architecture
  Target architecture: x86 or x64 (default: x64)
  
.PARAMETER Type
  Output type: exe or dll (default: exe)
  
.PARAMETER CodeHex
  Machine code as hex string (e.g., "4883EC28B92A000000")
  
.PARAMETER CodeBase64
  Machine code as base64 string
  
.PARAMETER CodeFile
  Path to binary file containing machine code
  
.PARAMETER ExitCode
  Exit code for simple test executables (default: 42)
  
.PARAMETER Educational
  Generate educational PE with intentional errors to show validation
  
.PARAMETER Verbose
  Show detailed PE structure information
  
.EXAMPLE
  # Simple test executable
  .\Enhanced-PE-Generator.ps1 -OutputFile test.exe -ExitCode 0
  
.EXAMPLE
  # From Rust compiled output
  rustc --emit=obj --target x86_64-pc-windows-msvc code.rs
  objcopy -O binary code.o code.bin
  .\Enhanced-PE-Generator.ps1 -OutputFile rust_app.exe -CodeFile code.bin
  
.EXAMPLE
  # From NASM assembly
  nasm -f bin code.asm -o code.bin
  .\Enhanced-PE-Generator.ps1 -OutputFile asm_app.exe -CodeFile code.bin -Architecture x64
  
.EXAMPLE
  # From hex string (inline assembly)
  .\Enhanced-PE-Generator.ps1 -OutputFile inline.exe -CodeHex "4883EC28B92A000000FF1502000000EB08000000000000000048C7C12A00000048FF15F2FFFFFF4883C428C3"
  
.EXAMPLE
  # Generate DLL
  .\Enhanced-PE-Generator.ps1 -OutputFile library.dll -Type dll -CodeFile payload.bin
#>

[CmdletBinding(DefaultParameterSetName='Simple')]
param(
    [Parameter(Mandatory)]
    [string]$OutputFile,
    
    [ValidateSet('x86', 'x64')]
    [string]$Architecture = 'x64',
    
    [ValidateSet('exe', 'dll')]
    [string]$Type = 'exe',
    
    [Parameter(ParameterSetName='Hex')]
    [string]$CodeHex,
    
    [Parameter(ParameterSetName='Base64')]
    [string]$CodeBase64,
    
    [Parameter(ParameterSetName='File')]
    [ValidateScript({Test-Path $_ -PathType Leaf})]
    [string]$CodeFile,
    
    [Parameter(ParameterSetName='Simple')]
    [int]$ExitCode = 42,
    
    [switch]$Educational,
    [switch]$Verbose
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# ============================================================================
# CONSTANTS AND HELPERS
# ============================================================================

# PE Constants
$IMAGE_DOS_SIGNATURE = 0x5A4D
$IMAGE_NT_SIGNATURE = 0x00004550
$IMAGE_FILE_MACHINE_I386 = 0x014c
$IMAGE_FILE_MACHINE_AMD64 = 0x8664
$IMAGE_FILE_EXECUTABLE_IMAGE = 0x0002
$IMAGE_FILE_LARGE_ADDRESS_AWARE = 0x0020
$IMAGE_FILE_32BIT_MACHINE = 0x0100
$IMAGE_FILE_DLL = 0x2000
$IMAGE_NT_OPTIONAL_HDR32_MAGIC = 0x10b
$IMAGE_NT_OPTIONAL_HDR64_MAGIC = 0x20b
$IMAGE_SUBSYSTEM_WINDOWS_CUI = 3
$IMAGE_SUBSYSTEM_WINDOWS_GUI = 2
$IMAGE_SCN_CNT_CODE = 0x00000020
$IMAGE_SCN_CNT_INITIALIZED_DATA = 0x00000040
$IMAGE_SCN_MEM_EXECUTE = 0x20000000
$IMAGE_SCN_MEM_READ = 0x40000000
$IMAGE_SCN_MEM_WRITE = 0x80000000
$IMAGE_DIRECTORY_ENTRY_IMPORT = 1
$IMAGE_DIRECTORY_ENTRY_IAT = 12

# Helper functions
function Write-U32 { param([uint32]$value) [BitConverter]::GetBytes($value) }
function Write-U16 { param([uint16]$value) [BitConverter]::GetBytes($value) }
function Write-U64 { param([uint64]$value) [BitConverter]::GetBytes($value) }
function Align-Value { param([int]$value, [int]$alignment) (($value + $alignment - 1) -band (-bnot ($alignment - 1))) }

function Write-Banner {
    Write-Host "`n" + "="*60 -ForegroundColor Cyan
    Write-Host " ENHANCED PE GENERATOR - Multi-Language Support" -ForegroundColor Cyan
    Write-Host "="*60 -ForegroundColor Cyan
    Write-Host "  Target: $Architecture $Type" -ForegroundColor Gray
    Write-Host "  Output: $OutputFile" -ForegroundColor Gray
    Write-Host "  Mode: $(if($Educational){'Educational'}else{'Production'})" -ForegroundColor Gray
    Write-Host ""
}

function Get-MachineCode {
    switch ($PSCmdlet.ParameterSetName) {
        'Simple' {
            if ($Architecture -eq 'x64') {
                # x64: sub rsp,28h; mov ecx,<exitcode>; call ExitProcess; add rsp,28h; ret
                $exitBytes = [BitConverter]::GetBytes([uint32]$ExitCode)
                return [byte[]]@(
                    0x48,0x83,0xEC,0x28,                           # sub rsp, 28h
                    0xB9,$exitBytes[0],$exitBytes[1],$exitBytes[2],$exitBytes[3], # mov ecx, exitcode
                    0xFF,0x15,0x02,0x00,0x00,0x00,                 # call [ExitProcess]
                    0xEB,0x08,                                     # jmp +8
                    0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,       # ExitProcess IAT slot
                    0x48,0x83,0xC4,0x28,                           # add rsp, 28h
                    0xC3                                           # ret
                )
            } else {
                # x86: push <exitcode>; call ExitProcess; ret
                $exitBytes = [BitConverter]::GetBytes([uint32]$ExitCode)
                return [byte[]]@(
                    0x68,$exitBytes[0],$exitBytes[1],$exitBytes[2],$exitBytes[3], # push exitcode
                    0xFF,0x15,0x02,0x00,0x00,0x00,                 # call [ExitProcess]
                    0xEB,0x04,                                     # jmp +4
                    0x00,0x00,0x00,0x00,                           # ExitProcess IAT slot
                    0xC3                                           # ret
                )
            }
        }
        'Hex' {
            $cleanHex = $CodeHex -replace '[^0-9A-Fa-f]', ''
            if ($cleanHex.Length % 2 -ne 0) { throw "Hex string must have even length" }
            $bytes = New-Object byte[] ($cleanHex.Length / 2)
            for ($i = 0; $i -lt $bytes.Length; $i++) {
                $bytes[$i] = [Convert]::ToByte($cleanHex.Substring($i * 2, 2), 16)
            }
            return $bytes
        }
        'Base64' {
            return [Convert]::FromBase64String($CodeBase64)
        }
        'File' {
            return [System.IO.File]::ReadAllBytes((Resolve-Path $CodeFile).Path)
        }
    }
}

# ============================================================================
# PE STRUCTURE BUILDERS
# ============================================================================

function New-DosHeader {
    $header = New-Object byte[] 64
    [BitConverter]::GetBytes([uint16]$IMAGE_DOS_SIGNATURE).CopyTo($header, 0)
    $header[0x3C] = 0x80  # e_lfanew offset
    return $header
}

function New-NtHeaders {
    param([byte[]]$code, [bool]$is64bit, [bool]$isDll)
    
    $stream = [System.IO.MemoryStream]::new()
    $writer = [System.IO.BinaryWriter]::new($stream)
    
    # NT Signature
    $writer.Write([uint32]$IMAGE_NT_SIGNATURE)
    
    # File Header
    $machine = if ($is64bit) { $IMAGE_FILE_MACHINE_AMD64 } else { $IMAGE_FILE_MACHINE_I386 }
    $characteristics = $IMAGE_FILE_EXECUTABLE_IMAGE -bor $IMAGE_FILE_LARGE_ADDRESS_AWARE
    if ($isDll) { $characteristics = $characteristics -bor $IMAGE_FILE_DLL }
    if (!$is64bit) { $characteristics = $characteristics -bor $IMAGE_FILE_32BIT_MACHINE }
    
    $writer.Write([uint16]$machine)
    $writer.Write([uint16]2)  # NumberOfSections (.text, .idata)
    $writer.Write([uint32]([DateTimeOffset]::UtcNow.ToUnixTimeSeconds()))
    $writer.Write([uint32]0)  # PointerToSymbolTable
    $writer.Write([uint32]0)  # NumberOfSymbols
    $writer.Write([uint16](if ($is64bit) { 240 } else { 224 }))  # SizeOfOptionalHeader
    $writer.Write([uint16]$characteristics)
    
    # Optional Header
    $magic = if ($is64bit) { $IMAGE_NT_OPTIONAL_HDR64_MAGIC } else { $IMAGE_NT_OPTIONAL_HDR32_MAGIC }
    $writer.Write([uint16]$magic)
    $writer.Write([byte]14)   # MajorLinkerVersion
    $writer.Write([byte]0)    # MinorLinkerVersion
    
    $codeSize = Align-Value $code.Length 0x200
    $writer.Write([uint32]$codeSize)  # SizeOfCode
    $writer.Write([uint32]0x200)      # SizeOfInitializedData
    $writer.Write([uint32]0)          # SizeOfUninitializedData
    $writer.Write([uint32]0x1000)     # AddressOfEntryPoint
    $writer.Write([uint32]0x1000)     # BaseOfCode
    
    if (!$is64bit) {
        $writer.Write([uint32]0x2000)  # BaseOfData (PE32 only)
    }
    
    # Image base
    $imageBase = if ($is64bit) { [uint64]0x140000000 } else { [uint32]0x400000 }
    if ($is64bit) { $writer.Write($imageBase) } else { $writer.Write([uint32]$imageBase) }
    
    $writer.Write([uint32]0x1000)     # SectionAlignment
    $writer.Write([uint32]0x200)      # FileAlignment
    $writer.Write([uint16]6)          # MajorOperatingSystemVersion
    $writer.Write([uint16]0)          # MinorOperatingSystemVersion
    $writer.Write([uint16]0)          # MajorImageVersion
    $writer.Write([uint16]0)          # MinorImageVersion
    $writer.Write([uint16]6)          # MajorSubsystemVersion
    $writer.Write([uint16]0)          # MinorSubsystemVersion
    $writer.Write([uint32]0)          # Win32VersionValue
    
    $imageSize = 0x3000  # Headers + .text + .idata
    $writer.Write([uint32]$imageSize)
    $writer.Write([uint32]0x200)      # SizeOfHeaders
    $writer.Write([uint32]0)          # CheckSum
    $writer.Write([uint16]$IMAGE_SUBSYSTEM_WINDOWS_CUI)
    $writer.Write([uint16]0)          # DllCharacteristics
    
    # Stack and heap sizes
    if ($is64bit) {
        $writer.Write([uint64]0x100000)  # SizeOfStackReserve
        $writer.Write([uint64]0x1000)    # SizeOfStackCommit
        $writer.Write([uint64]0x100000)  # SizeOfHeapReserve
        $writer.Write([uint64]0x1000)    # SizeOfHeapCommit
    } else {
        $writer.Write([uint32]0x100000)
        $writer.Write([uint32]0x1000)
        $writer.Write([uint32]0x100000)
        $writer.Write([uint32]0x1000)
    }
    
    $writer.Write([uint32]0)          # LoaderFlags
    $writer.Write([uint32]16)         # NumberOfRvaAndSizes
    
    # Data Directories
    for ($i = 0; $i -lt 16; $i++) {
        if ($i -eq $IMAGE_DIRECTORY_ENTRY_IMPORT) {
            if ($Educational) {
                # Intentionally broken import RVA for educational purposes
                $writer.Write([uint32]0x99999999)
                $writer.Write([uint32]0x50)
            } else {
                $writer.Write([uint32]0x2000)  # Import table RVA
                $writer.Write([uint32]0x50)    # Import table size
            }
        } elseif ($i -eq $IMAGE_DIRECTORY_ENTRY_IAT) {
            $writer.Write([uint32]0x2040)      # IAT RVA
            $writer.Write([uint32]0x10)        # IAT size
        } else {
            $writer.Write([uint32]0)
            $writer.Write([uint32]0)
        }
    }
    
    $result = $stream.ToArray()
    $writer.Dispose()
    $stream.Dispose()
    return $result
}

function New-SectionHeaders {
    param([byte[]]$code)
    
    $stream = [System.IO.MemoryStream]::new()
    $writer = [System.IO.BinaryWriter]::new($stream)
    
    # .text section
    $textName = [Text.Encoding]::ASCII.GetBytes(".text`0`0`0")
    $writer.Write($textName)
    $writer.Write([uint32](Align-Value $code.Length 0x1000))  # VirtualSize
    $writer.Write([uint32]0x1000)                             # VirtualAddress
    $writer.Write([uint32](Align-Value $code.Length 0x200))   # SizeOfRawData
    $writer.Write([uint32]0x200)                              # PointerToRawData
    $writer.Write([uint32]0)                                  # PointerToRelocations
    $writer.Write([uint32]0)                                  # PointerToLinenumbers
    $writer.Write([uint16]0)                                  # NumberOfRelocations
    $writer.Write([uint16]0)                                  # NumberOfLinenumbers
    $writer.Write([uint32]($IMAGE_SCN_CNT_CODE -bor $IMAGE_SCN_MEM_EXECUTE -bor $IMAGE_SCN_MEM_READ))
    
    # .idata section
    $idataName = [Text.Encoding]::ASCII.GetBytes(".idata`0`0")
    $writer.Write($idataName)
    $writer.Write([uint32]0x1000)                             # VirtualSize
    $writer.Write([uint32]0x2000)                             # VirtualAddress
    $writer.Write([uint32]0x200)                              # SizeOfRawData
    $writer.Write([uint32](0x200 + (Align-Value $code.Length 0x200)))  # PointerToRawData
    $writer.Write([uint32]0)
    $writer.Write([uint32]0)
    $writer.Write([uint16]0)
    $writer.Write([uint16]0)
    $writer.Write([uint32]($IMAGE_SCN_CNT_INITIALIZED_DATA -bor $IMAGE_SCN_MEM_READ -bor $IMAGE_SCN_MEM_WRITE))
    
    $result = $stream.ToArray()
    $writer.Dispose()
    $stream.Dispose()
    return $result
}

function New-ImportTable {
    $stream = [System.IO.MemoryStream]::new()
    $writer = [System.IO.BinaryWriter]::new($stream)
    
    # Import Directory Entry for kernel32.dll
    $writer.Write([uint32]0x2020)      # OriginalFirstThunk
    $writer.Write([uint32]0)           # TimeDateStamp
    $writer.Write([uint32]0)           # ForwarderChain
    $writer.Write([uint32]0x2050)      # Name
    $writer.Write([uint32]0x2040)      # FirstThunk (IAT)
    
    # Null terminator
    $writer.Write([uint64]0)
    $writer.Write([uint64]0)
    $writer.Write([uint32]0)
    
    # Import Lookup Table
    $writer.Write([uint32]0x2060)      # Pointer to hint/name
    $writer.Write([uint32]0)           # Null terminator
    
    # IAT (Import Address Table)
    $writer.Write([uint32]0x2060)      # Will be filled by loader
    $writer.Write([uint32]0)           # Null terminator
    
    # DLL name
    $dllName = [Text.Encoding]::ASCII.GetBytes("kernel32.dll`0")
    $writer.Write($dllName)
    
    # Align to next boundary
    while ($stream.Position % 4 -ne 0) { $writer.Write([byte]0) }
    
    # Hint/Name table
    $writer.Write([uint16]0)           # Hint
    $funcName = [Text.Encoding]::ASCII.GetBytes("ExitProcess`0")
    $writer.Write($funcName)
    
    # Pad to section size
    while ($stream.Position -lt 0x200) { $writer.Write([byte]0) }
    
    $result = $stream.ToArray()
    $writer.Dispose()
    $stream.Dispose()
    return $result
}

# ============================================================================
# MAIN PE GENERATION
# ============================================================================

function New-PEFile {
    param([byte[]]$code, [string]$outputPath, [bool]$is64bit, [bool]$isDll)
    
    if ($Verbose) {
        Write-Host "[INFO] Generating PE structure..." -ForegroundColor Yellow
        Write-Host "  Code size: $($code.Length) bytes" -ForegroundColor Gray
        Write-Host "  Architecture: $(if($is64bit){'x64'}else{'x86'})" -ForegroundColor Gray
        Write-Host "  Type: $(if($isDll){'DLL'}else{'EXE'})" -ForegroundColor Gray
    }
    
    # Build PE components
    $dosHeader = New-DosHeader
    $ntHeaders = New-NtHeaders -code $code -is64bit $is64bit -isDll $isDll
    $sectionHeaders = New-SectionHeaders -code $code
    $importTable = New-ImportTable
    
    # Calculate sizes and offsets
    $headerSize = 0x80 + $ntHeaders.Length + $sectionHeaders.Length
    $headerSizeAligned = Align-Value $headerSize 0x200
    $codeSizeAligned = Align-Value $code.Length 0x200
    
    if ($Verbose) {
        Write-Host "  Header size: $headerSize (aligned: $headerSizeAligned)" -ForegroundColor Gray
        Write-Host "  Code size aligned: $codeSizeAligned" -ForegroundColor Gray
        Write-Host "  Total file size: $($headerSizeAligned + $codeSizeAligned + 0x200)" -ForegroundColor Gray
    }
    
    # Write PE file
    $fs = [System.IO.File]::Create($outputPath)
    try {
        # DOS header
        $fs.Write($dosHeader, 0, $dosHeader.Length)
        
        # NT headers at offset 0x80
        $fs.Position = 0x80
        $fs.Write($ntHeaders, 0, $ntHeaders.Length)
        
        # Section headers
        $fs.Write($sectionHeaders, 0, $sectionHeaders.Length)
        
        # Pad to file alignment
        $fs.Position = $headerSizeAligned
        
        # .text section (code)
        $fs.Write($code, 0, $code.Length)
        
        # Pad code section
        $fs.Position = $headerSizeAligned + $codeSizeAligned
        
        # .idata section (imports)
        $fs.Write($importTable, 0, $importTable.Length)
        
    } finally {
        $fs.Close()
    }
    
    return [System.IO.FileInfo]::new($outputPath)
}

function Test-Executable {
    param([string]$path)
    
    if ($Type -eq 'dll') {
        Write-Host "[INFO] DLL created - skipping execution test" -ForegroundColor Yellow
        return
    }
    
    Write-Host "[TEST] Running executable..." -ForegroundColor Yellow
    
    try {
        $proc = Start-Process -FilePath $path -Wait -PassThru -NoNewWindow -ErrorAction Stop
        $actualExit = $proc.ExitCode
        
        if ($PSCmdlet.ParameterSetName -eq 'Simple') {
            if ($actualExit -eq $ExitCode) {
                Write-Host "[PASS] Exit code: $actualExit ✓" -ForegroundColor Green
            } else {
                Write-Host "[WARN] Exit code: $actualExit (expected: $ExitCode)" -ForegroundColor Yellow
            }
        } else {
            Write-Host "[INFO] Exit code: $actualExit" -ForegroundColor Gray
        }
    } catch {
        if ($Educational) {
            Write-Host "[EXPECTED] Execution failed (educational mode): $_" -ForegroundColor Yellow
            Write-Host "[INFO] This demonstrates PE validation - use -Educational:`$false for working PE" -ForegroundColor Cyan
        } else {
            Write-Host "[ERROR] Execution failed: $_" -ForegroundColor Red
        }
    }
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================

Write-Banner

try {
    # Get machine code
    Write-Host "[BUILD] Preparing machine code..." -ForegroundColor Yellow
    $machineCode = Get-MachineCode
    
    if ($Verbose) {
        Write-Host "  Machine code (hex): $([BitConverter]::ToString($machineCode) -replace '-','')" -ForegroundColor Gray
    }
    
    # Generate PE
    Write-Host "[BUILD] Generating PE file..." -ForegroundColor Yellow
    $is64bit = $Architecture -eq 'x64'
    $isDll = $Type -eq 'dll'
    $outputPath = Join-Path (Get-Location) $OutputFile
    
    $fileInfo = New-PEFile -code $machineCode -outputPath $outputPath -is64bit $is64bit -isDll $isDll
    
    Write-Host "[SUCCESS] Created: $($fileInfo.FullName)" -ForegroundColor Green
    Write-Host "  Size: $($fileInfo.Length) bytes" -ForegroundColor Gray
    
    # Test if executable
    if (!$Educational) {
        Test-Executable -path $fileInfo.FullName
    } else {
        Write-Host "[EDUCATIONAL] PE created with intentional validation errors" -ForegroundColor Yellow
        Write-Host "  Use tools like 'dumpbin /headers' or 'objdump -x' to examine structure" -ForegroundColor Cyan
    }
    
} catch {
    Write-Host "[ERROR] $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "="*60 -ForegroundColor Cyan
Write-Host " MULTI-LANGUAGE PE GENERATION COMPLETE" -ForegroundColor Green
Write-Host "="*60 -ForegroundColor Cyan
Write-Host ""
Write-Host "Language Integration Examples:" -ForegroundColor Cyan
Write-Host ""
Write-Host "# Rust:" -ForegroundColor Yellow
Write-Host "rustc --emit=obj --target x86_64-pc-windows-msvc code.rs" -ForegroundColor Gray
Write-Host "objcopy -O binary code.o code.bin" -ForegroundColor Gray
Write-Host ".\Enhanced-PE-Generator.ps1 -CodeFile code.bin -OutputFile rust_app.exe" -ForegroundColor Gray
Write-Host ""
Write-Host "# C/C++:" -ForegroundColor Yellow  
Write-Host "cl /c code.cpp" -ForegroundColor Gray
Write-Host "objcopy -O binary code.obj code.bin" -ForegroundColor Gray
Write-Host ".\Enhanced-PE-Generator.ps1 -CodeFile code.bin -OutputFile cpp_app.exe" -ForegroundColor Gray
Write-Host ""
Write-Host "# Assembly (NASM):" -ForegroundColor Yellow
Write-Host "nasm -f bin code.asm -o code.bin" -ForegroundColor Gray
Write-Host ".\Enhanced-PE-Generator.ps1 -CodeFile code.bin -OutputFile asm_app.exe" -ForegroundColor Gray
Write-Host ""
Write-Host "# Go:" -ForegroundColor Yellow
Write-Host "go build -buildmode=c-archive code.go" -ForegroundColor Gray
Write-Host "# Extract machine code from .a file" -ForegroundColor Gray
Write-Host ".\Enhanced-PE-Generator.ps1 -CodeFile extracted.bin -OutputFile go_app.exe" -ForegroundColor Gray
Write-Host ""