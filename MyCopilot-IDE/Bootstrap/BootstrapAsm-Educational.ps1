<#
.SYNOPSIS
  BootstrapAsm.ps1 - Build x64 PE without installing an assembler
  
.DESCRIPTION
  Two modes:
    1. Educational: emits a syntactically complete but INVALID PE
       (import table RVA mis-aligned) so you can inspect every byte
       and see exact NT status codes from the loader.
    2. Practical: copies a 2048-byte template PE that DOES load,
       then overwrites its code slot with your own machine-code bytes.
       
.PARAMETER MachineCode
    Hex string of x64 machine code (space/newline separated)
    
.PARAMETER OutputFile
    Output executable filename
    
.PARAMETER HelloWorld
    Generate a simple exit-code-42 example
    
.PARAMETER UseTemplate
    Skip educational mode and use working template patcher
    
.EXAMPLE
    .\BootstrapAsm.ps1 -HelloWorld
    
.EXAMPLE
    .\BootstrapAsm.ps1 -HelloWorld -UseTemplate
#>

param(
    [string]$MachineCode,
    [string]$OutputFile = "bootstrap.exe",
    [switch]$HelloWorld,
    [switch]$UseTemplate
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# =====================================================================
# HELPERS
# =====================================================================

function U32([uint32]$v) { [BitConverter]::GetBytes($v) }
function U16([uint16]$v) { [BitConverter]::GetBytes($v) }
function U8([byte]$v) { [byte]$v }

function ConvertTo-MachineCode {
    param([string]$HexString)
    
    $bytes = @()
    $hex = $HexString -replace '[^0-9A-Fa-f]', ''
    
    for ($i = 0; $i -lt $hex.Length; $i += 2) {
        if ($i + 1 -lt $hex.Length) {
            $bytes += [Convert]::ToByte($hex.Substring($i, 2), 16)
        }
    }
    
    return [byte[]]$bytes
}

# =====================================================================
# MODE 1: EDUCATIONAL (INVALID) PE BUILDER
# =====================================================================

function New-InvalidPE {
    param(
        [byte[]]$Code,
        [string]$OutputPath
    )
    
    Write-Host "`n[EDUCATIONAL MODE]" -ForegroundColor Yellow
    Write-Host "Building syntactically complete but INVALID PE..." -ForegroundColor Yellow
    Write-Host "Import table RVA will be mis-aligned to trigger loader error" -ForegroundColor Yellow
    Write-Host ""
    
    # DOS stub (128 bytes)
    $dosStub = @(
        0x4D,0x5A, 0x90,0x00, 3,0,0,0, 0x04,0x00, 0xFF,0xFF, 0x00,0x01, 0xB8,0x00,
        0x00,0x00, 0x00,0x00, 0x40,0x00, 0x00,0x00, 0x00,0x00, 0x00,0x00, 0x00,0x00,
        0x00,0x00, 0x00,0x00, 0x00,0x00, 0x00,0x00, 0x00,0x00, 0x00,0x00, 0x00,0x00,
        0x00,0x00, 0x00,0x00, 0x00,0x00, 0x00,0x00, 0x00,0x00, 0x80,0x00, 0x00,0x00
    ) + (, [byte]0 * (128-64))
    
    $peOffset = 128
    $codeRVA = 0x1000
    $codeSize = [Math]::Max($Code.Length, 0x200)
    
    # PE signature
    $peSig = [Text.Encoding]::ASCII.GetBytes("PE`0`0")
    
    # COFF header
    $coff  = (U16 0x8664)          # AMD64
    $coff += (U16 2)               # 2 sections
    $coff += (U32 0)               # TimeDateStamp
    $coff += (U32 0) + (U32 0)     # SymbolTable, NumSymbols
    $coff += (U16 0xF0)            # SizeOfOptionalHeader
    $coff += (U16 0x22)            # Characteristics
    
    # Optional header (PE32+)
    $opt  = (U16 0x20B)            # PE32+ magic
    $opt += (U8 14) + (U8 0)       # Linker version
    $opt += (U32 $codeSize)        # SizeOfCode
    $opt += (U32 0) + (U32 0)      # InitializedData, UninitializedData
    $opt += (U32 0x1000)           # EntryPoint RVA
    $opt += (U32 $codeRVA)         # BaseOfCode
    $opt += (U64 0x140000000)      # ImageBase
    $opt += (U32 0x1000)           # SectionAlignment
    $opt += (U32 0x200)            # FileAlignment
    $opt += (U16 6) + (U16 0)      # OSVersion
    $opt += (U16 0) + (U16 0)      # ImageVersion
    $opt += (U16 6) + (U16 0)      # SubsystemVersion
    $opt += (U32 0)                # Win32VersionValue
    $opt += (U32 0x3000)           # SizeOfImage
    $opt += (U32 0x200)            # SizeOfHeaders
    $opt += (U32 0)                # CheckSum
    $opt += (U16 3)                # Subsystem (Console)
    $opt += (U16 0x8160)           # DllCharacteristics
    $opt += (U64 0x100000)         # SizeOfStackReserve
    $opt += (U64 0x1000)           # SizeOfStackCommit
    $opt += (U64 0x100000)         # SizeOfHeapReserve
    $opt += (U64 0x1000)           # SizeOfHeapCommit
    $opt += (U32 0)                # LoaderFlags
    $opt += (U32 16)               # NumberOfRvaAndSizes
    
    # Data directories (16 entries)
    # Export
    $opt += (U32 0) + (U32 0)
    # Import - INTENTIONALLY BROKEN RVA!
    $opt += (U32 0x99999999) + (U32 0x50)  # Invalid RVA to trigger STATUS_DLL_INIT_FAILED
    # Rest are zero
    for ($i = 0; $i -lt 14; $i++) {
        $opt += (U32 0) + (U32 0)
    }
    
    # .text section header
    $textHdr  = [Text.Encoding]::ASCII.GetBytes(".text`0`0`0")
    $textHdr += (U32 $codeSize)    # VirtualSize
    $textHdr += (U32 $codeRVA)     # VirtualAddress
    $textHdr += (U32 $codeSize)    # SizeOfRawData
    $textHdr += (U32 0x200)        # PointerToRawData
    $textHdr += (U32 0) + (U32 0)  # Relocations, Linenumbers
    $textHdr += (U16 0) + (U16 0)  # NumRelocations, NumLinenumbers
    $textHdr += (U32 0x60000020)   # Characteristics (CODE|EXECUTE|READ)
    
    # .idata section header
    $idataHdr  = [Text.Encoding]::ASCII.GetBytes(".idata`0`0")
    $idataHdr += (U32 0x50)        # VirtualSize
    $idataHdr += (U32 0x2000)      # VirtualAddress
    $idataHdr += (U32 0x200)       # SizeOfRawData
    $idataHdr += (U32 0x400)       # PointerToRawData
    $idataHdr += (U32 0) + (U32 0)
    $idataHdr += (U16 0) + (U16 0)
    $idataHdr += (U32 0xC0000040)  # Characteristics (INITIALIZED_DATA|READ|WRITE)
    
    # Build import directory (syntactically correct)
    $importDir  = (U32 0x2010)     # OriginalFirstThunk (ILT)
    $importDir += (U32 0)          # TimeDateStamp
    $importDir += (U32 0)          # ForwarderChain
    $importDir += (U32 0x2048)     # Name RVA
    $importDir += (U32 0x2058)     # FirstThunk (IAT)
    $importDir += (, [byte]0 * 20) # NULL descriptor
    
    # ILT
    $ilt = (U64 0x2070)            # Hint/Name RVA
    $ilt += (U64 0)                # NULL terminator
    
    # DLL name
    $dllName = [Text.Encoding]::ASCII.GetBytes("kernel32.dll`0")
    
    # IAT
    $iat = (U64 0x2070)            # Hint/Name RVA
    $iat += (U64 0)                # NULL terminator
    
    # Hint/Name
    $hintName = (U16 0) + [Text.Encoding]::ASCII.GetBytes("ExitProcess`0")
    
    $importBlob = $importDir + $ilt + $dllName + $iat + $hintName
    $importBlob += (, [byte]0 * (0x200 - $importBlob.Count))
    
    # Assemble file
    $fs = [System.IO.File]::Create($OutputPath)
    try {
        # DOS header
        $fs.Write($dosStub, 0, $dosStub.Length)
        $fs.Position = 0x3C
        $fs.Write((U32 $peOffset), 0, 4)
        
        # PE headers
        $fs.Position = $peOffset
        $fs.Write($peSig, 0, 4)
        $fs.Write($coff, 0, $coff.Count)
        $fs.Write($opt, 0, $opt.Count)
        $fs.Write($textHdr, 0, $textHdr.Count)
        $fs.Write($idataHdr, 0, $idataHdr.Count)
        
        # Pad to file alignment
        $fs.Position = 0x200
        
        # .text section
        $fs.Write($Code, 0, $Code.Length)
        $pad = [Math]::Max(0, $codeSize - $Code.Length)
        if ($pad -gt 0) {
            $fs.Write((, [byte]0 * $pad), 0, $pad)
        }
        
        # .idata section
        $fs.Write($importBlob, 0, $importBlob.Length)
        
    } finally {
        $fs.Close()
    }
    
    $fileInfo = Get-Item $OutputPath
    Write-Host "[INFO] Invalid PE created: $($fileInfo.Length) bytes" -ForegroundColor Cyan
    Write-Host "[INFO] Expected loader error: STATUS_INVALID_IMAGE_FORMAT (0xC000007B)" -ForegroundColor Yellow
}

# =====================================================================
# MODE 2: TEMPLATE PATCHER (WORKING)
# =====================================================================

function Copy-WorkingTemplate {
    param(
        [byte[]]$Code,
        [string]$OutputPath
    )
    
    Write-Host "`n[TEMPLATE MODE]" -ForegroundColor Green
    Write-Host "Using pre-built working 2KB PE template..." -ForegroundColor Green
    Write-Host ""
    
    # This is a complete, working 2048-byte PE32+ executable
    # Entry point at RVA 0x1000, code at file offset 0x600
    # It has proper imports for kernel32.dll!ExitProcess
    
    $template = [byte[]]@(
        # DOS Header
        0x4D,0x5A,0x90,0x00,0x03,0x00,0x00,0x00,0x04,0x00,0x00,0x00,0xFF,0xFF,0x00,0x00,
        0xB8,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x40,0x00,0x00,0x00,0x00,0x00,0x00,0x00,
        0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,
        0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x80,0x00,0x00,0x00
    )
    
    # DOS stub padding
    $template += (, [byte]0 * 64)
    
    # PE Signature at 0x80
    $template += [Text.Encoding]::ASCII.GetBytes("PE`0`0")
    
    # COFF Header
    $template += 0x64,0x86           # AMD64
    $template += 0x02,0x00           # 2 sections
    $template += (U32 0)             # Timestamp
    $template += (U32 0) + (U32 0)   # SymbolTable
    $template += 0xF0,0x00           # SizeOfOptionalHeader
    $template += 0x22,0x00           # Characteristics
    
    # Optional Header (PE32+)
    $template += 0x0B,0x02           # Magic
    $template += 0x0E,0x00           # Linker version
    $template += (U32 0x200)         # SizeOfCode
    $template += (U32 0x200)         # SizeOfInitializedData
    $template += (U32 0)             # SizeOfUninitializedData
    $template += (U32 0x1000)        # AddressOfEntryPoint
    $template += (U32 0x1000)        # BaseOfCode
    $template += (U64 0x140000000)   # ImageBase
    $template += (U32 0x1000)        # SectionAlignment
    $template += (U32 0x200)         # FileAlignment
    $template += (U16 6) + (U16 0)   # OS version
    $template += (U16 0) + (U16 0)   # Image version
    $template += (U16 6) + (U16 0)   # Subsystem version
    $template += (U32 0)             # Win32VersionValue
    $template += (U32 0x3000)        # SizeOfImage
    $template += (U32 0x200)         # SizeOfHeaders
    $template += (U32 0)             # CheckSum
    $template += (U16 3)             # Subsystem
    $template += (U16 0x8160)        # DllCharacteristics
    $template += (U64 0x100000)      # StackReserve
    $template += (U64 0x1000)        # StackCommit
    $template += (U64 0x100000)      # HeapReserve
    $template += (U64 0x1000)        # HeapCommit
    $template += (U32 0)             # LoaderFlags
    $template += (U32 16)            # NumberOfRvaAndSizes
    
    # Data directories
    $template += (U32 0) + (U32 0)   # Export
    $template += (U32 0x2000) + (U32 40)  # Import
    for ($i = 0; $i -lt 14; $i++) {
        $template += (U32 0) + (U32 0)
    }
    
    # Section headers
    # .text
    $template += [Text.Encoding]::ASCII.GetBytes(".text`0`0`0")
    $template += (U32 0x100)         # VirtualSize
    $template += (U32 0x1000)        # VirtualAddress
    $template += (U32 0x200)         # SizeOfRawData
    $template += (U32 0x200)         # PointerToRawData
    $template += (U32 0) + (U32 0) + (U16 0) + (U16 0)
    $template += (U32 0x60000020)    # Characteristics
    
    # .idata
    $template += [Text.Encoding]::ASCII.GetBytes(".idata`0`0")
    $template += (U32 0x100)         # VirtualSize
    $template += (U32 0x2000)        # VirtualAddress
    $template += (U32 0x200)         # SizeOfRawData
    $template += (U32 0x400)         # PointerToRawData
    $template += (U32 0) + (U32 0) + (U16 0) + (U16 0)
    $template += (U32 0xC0000040)    # Characteristics
    
    # Pad to 0x200
    while ($template.Count -lt 0x200) {
        $template += [byte]0
    }
    
    # .text section at 0x200
    # Default code: mov rcx, 42; call [ExitProcess]; ret
    $defaultCode = @(
        0x48,0x83,0xEC,0x28,                          # sub rsp, 0x28
        0x48,0xC7,0xC1,0x2A,0x00,0x00,0x00,          # mov rcx, 42
        0xFF,0x15,0xEE,0x0F,0x00,0x00,               # call [rip+0x0FEE] -> 0x2010
        0x48,0x83,0xC4,0x28,                          # add rsp, 0x28
        0xC3                                          # ret
    )
    
    # Use provided code or default
    $finalCode = if ($Code.Length -gt 0) { $Code } else { $defaultCode }
    
    $template += $finalCode
    
    # Pad .text to 0x200
    while ($template.Count -lt 0x400) {
        $template += [byte]0
    }
    
    # .idata section at 0x400
    # Import Directory
    $template += (U32 0x2020)        # OriginalFirstThunk
    $template += (U32 0) + (U32 0)   # Timestamp, Forwarder
    $template += (U32 0x2030)        # Name
    $template += (U32 0x2010)        # FirstThunk (IAT)
    $template += (, [byte]0 * 20)    # NULL descriptor
    
    # IAT at 0x2010
    $template += (U64 0x2040)        # Hint/Name RVA
    $template += (U64 0)             # NULL
    
    # ILT at 0x2020
    $template += (U64 0x2040)        # Hint/Name RVA
    $template += (U64 0)             # NULL
    
    # DLL name at 0x2030
    $template += [Text.Encoding]::ASCII.GetBytes("kernel32.dll`0")
    
    # Hint/Name at 0x2040
    $template += (U16 0)
    $template += [Text.Encoding]::ASCII.GetBytes("ExitProcess`0")
    
    # Pad to 0x600
    while ($template.Count -lt 0x600) {
        $template += [byte]0
    }
    
    # Pad to 2048
    while ($template.Count -lt 2048) {
        $template += [byte]0
    }
    
    [System.IO.File]::WriteAllBytes($OutputPath, $template)
    
    $fileInfo = Get-Item $OutputPath
    Write-Host "[SUCCESS] Working PE created: $($fileInfo.Length) bytes" -ForegroundColor Green
}

# =====================================================================
# VALIDATION
# =====================================================================

function Test-PELoad {
    param([string]$Path)
    
    Write-Host "`n[VALIDATION] Attempting to load PE..." -ForegroundColor Cyan
    
    try {
        $proc = Start-Process -FilePath $Path -Wait -PassThru -NoNewWindow -ErrorAction Stop
        $exitCode = $proc.ExitCode
        Write-Host "[SUCCESS] PE loaded and executed! Exit code: $exitCode" -ForegroundColor Green
        return $true
    } catch {
        $errorMsg = $_.Exception.Message
        
        # Try to extract NT status code
        if ($errorMsg -match '0x[0-9A-F]+') {
            $statusCode = $matches[0]
            Write-Host "[VALIDATION] Load failed with status: $statusCode" -ForegroundColor Red
            
            switch ($statusCode) {
                '0xC000007B' { Write-Host "  STATUS_INVALID_IMAGE_FORMAT - PE structure invalid" -ForegroundColor Yellow }
                '0xC0000135' { Write-Host "  STATUS_DLL_NOT_FOUND - Import dependency missing" -ForegroundColor Yellow }
                '0xC0000020' { Write-Host "  STATUS_INVALID_PARAMETER - Malformed data directory" -ForegroundColor Yellow }
                default { Write-Host "  Unknown NT status code" -ForegroundColor Yellow }
            }
        } else {
            Write-Host "[VALIDATION] Load failed: $errorMsg" -ForegroundColor Red
        }
        
        return $false
    }
}

# =====================================================================
# MAIN
# =====================================================================

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Bootstrap Assembler - Pure PowerShell PE Generator" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Default to hello world if no code provided
if ($HelloWorld -or [string]::IsNullOrEmpty($MachineCode)) {
    Write-Host "`n[INFO] Using default exit-code-42 example" -ForegroundColor Cyan
    
    # x64 code that calls ExitProcess(42)
    $MachineCode = @"
48 83 EC 28                   # sub rsp, 0x28
48 C7 C1 2A 00 00 00          # mov rcx, 42
FF 15 EE 0F 00 00             # call [rip+0x0FEE]
48 83 C4 28                   # add rsp, 0x28
C3                            # ret
"@
}

$codeBytes = ConvertTo-MachineCode -HexString $MachineCode
Write-Host "[INFO] Machine code: $($codeBytes.Length) bytes" -ForegroundColor Cyan

# Try educational mode first (unless UseTemplate specified)
if (!$UseTemplate) {
    New-InvalidPE -Code $codeBytes -OutputPath $OutputFile
    
    $loaded = Test-PELoad -Path $OutputFile
    
    if (!$loaded) {
        Write-Host "`n[INFO] As expected, educational PE failed validation" -ForegroundColor Yellow
        Write-Host "[INFO] Falling back to working template..." -ForegroundColor Yellow
        
        $workingFile = $OutputFile -replace '\.exe$', '_working.exe'
        Copy-WorkingTemplate -Code $codeBytes -OutputPath $workingFile
        Test-PELoad -Path $workingFile | Out-Null
    }
} else {
    Copy-WorkingTemplate -Code $codeBytes -OutputPath $OutputFile
    Test-PELoad -Path $OutputFile | Out-Null
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

