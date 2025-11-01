# PE Generation Templates and Helpers
# Provides common shellcode patterns and helper functions

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

<#
.SYNOPSIS
    Helper functions and templates for PE generation
#>

# =====================================================================
# SHELLCODE TEMPLATES
# =====================================================================

function Get-ExitProcessShellcode {
    param(
        [Parameter(Mandatory)]
        [ValidateSet('x86','x64')]
        [string]$Architecture,
        [int]$ExitCode = 0
    )
    
    if ($Architecture -eq 'x64') {
        return @(
            0x48, 0x83, 0xEC, 0x28,                          # sub rsp, 0x28
            0xB9) + [BitConverter]::GetBytes($ExitCode)[0..3] + @(  # mov ecx, ExitCode
            0xFF, 0x15, 0x02, 0x00, 0x00, 0x00,             # call qword ptr [rel IAT]
            0xEB, 0x08,                                      # jmp over
            0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00  # IAT slot
        )
    } else {
        return @(
            0x68) + [BitConverter]::GetBytes($ExitCode)[0..3] + @(  # push ExitCode
            0xFF, 0x15, 0x00, 0x40, 0x40, 0x00,             # call dword ptr [0x404000]
            0xC3                                             # ret
        )
    }
}

function Get-MessageBoxShellcode {
    param(
        [Parameter(Mandatory)]
        [string]$Text,
        [string]$Caption = "Message",
        [int]$Type = 0x40  # MB_ICONINFORMATION
    )
    
    $textBytes = [Text.Encoding]::ASCII.GetBytes($Text + "`0")
    $captionBytes = [Text.Encoding]::ASCII.GetBytes($Caption + "`0")
    
    # Calculate offsets
    $codeSize = 42  # Base code size
    $textOffset = $codeSize + 8  # After IAT slot
    $captionOffset = $textOffset + $textBytes.Length
    
    return @(
        # MessageBoxA(NULL, text, caption, type)
        0x48, 0x83, 0xEC, 0x28,                          # sub rsp, 0x28
        0x48, 0x31, 0xC9,                                # xor rcx, rcx (hWnd = NULL)
        0x48, 0x8D, 0x15) + [BitConverter]::GetBytes($textOffset)[0..3] + @(  # lea rdx, [rel text]
        0x4C, 0x8D, 0x05) + [BitConverter]::GetBytes($captionOffset - 7)[0..3] + @(  # lea r8, [rel caption]
        0x41, 0xB9) + [BitConverter]::GetBytes($Type)[0..3] + @(  # mov r9d, type
        0xFF, 0x15, 0x02, 0x00, 0x00, 0x00,             # call qword ptr [rel MessageBoxA_IAT]
        0xEB, 0x08,                                      # jmp over
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00  # IAT slot
    ) + $textBytes + $captionBytes
}

function Get-ConsoleWriteShellcode {
    param(
        [Parameter(Mandatory)]
        [string]$Text
    )
    
    $textBytes = [Text.Encoding]::ASCII.GetBytes($Text)
    $textLen = $textBytes.Length
    
    # Calculate offsets
    $getStdHandleOff = 42
    $writeFileOff = 50
    $exitProcessOff = 58
    $textDataOff = 66
    
    return @(
        # GetStdHandle(-11)
        0x48, 0x83, 0xEC, 0x28,                          # sub rsp, 0x28
        0x48, 0xC7, 0xC1, 0xF5, 0xFF, 0xFF, 0xFF,       # mov rcx, -11
        0xFF, 0x15, 0x02, 0x00, 0x00, 0x00,             # call [GetStdHandle]
        0xEB, 0x08,                                      # jmp over
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, # IAT slot
        0x48, 0x89, 0xC7,                                # mov rdi, rax
        
        # WriteFile(handle, text, len, &written, NULL)
        0x48, 0x89, 0xF9,                                # mov rcx, rdi
        0x48, 0x8D, 0x15) + [BitConverter]::GetBytes($textDataOff - 33)[0..3] + @(  # lea rdx, [rel text]
        0x41, 0xB8) + [BitConverter]::GetBytes($textLen)[0..3] + @(  # mov r8d, length
        0x4C, 0x8D, 0x4C, 0x24, 0x20,                   # lea r9, [rsp+0x20]
        0xFF, 0x15, 0x02, 0x00, 0x00, 0x00,             # call [WriteFile]
        0xEB, 0x08,                                      # jmp over
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, # IAT slot
        
        # ExitProcess(0)
        0x31, 0xC9,                                      # xor ecx, ecx
        0xFF, 0x15, 0x02, 0x00, 0x00, 0x00,             # call [ExitProcess]
        0xEB, 0x08,                                      # jmp over
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00  # IAT slot
    ) + $textBytes
}

function Get-DllMainTemplate {
    param(
        [Parameter(Mandatory)]
        [ValidateSet('x86','x64')]
        [string]$Architecture
    )
    
    if ($Architecture -eq 'x64') {
        return @(
            # Standard DllMain that returns TRUE
            0x48, 0x83, 0xEC, 0x28,                      # sub rsp, 0x28
            0x83, 0xFA, 0x01,                            # cmp edx, 1 (DLL_PROCESS_ATTACH)
            0x75, 0x05,                                  # jne skip
            # Initialize on attach if needed
            0x90, 0x90, 0x90, 0x90, 0x90,               # nop padding (custom init here)
            # skip:
            0xB8, 0x01, 0x00, 0x00, 0x00,               # mov eax, 1 (TRUE)
            0x48, 0x83, 0xC4, 0x28,                      # add rsp, 0x28
            0xC3                                         # ret
        )
    } else {
        return @(
            # 32-bit DllMain
            0x55,                                        # push ebp
            0x89, 0xE5,                                  # mov ebp, esp
            0x8B, 0x45, 0x0C,                           # mov eax, [ebp+0xC] (fdwReason)
            0x83, 0xF8, 0x01,                           # cmp eax, 1
            0x75, 0x05,                                  # jne skip
            # Initialize
            0x90, 0x90, 0x90, 0x90, 0x90,               # nop padding
            # skip:
            0xB8, 0x01, 0x00, 0x00, 0x00,               # mov eax, 1
            0x5D,                                        # pop ebp
            0xC2, 0x0C, 0x00                            # ret 0xC
        )
    }
}

# =====================================================================
# QUICK BUILDERS
# =====================================================================

function New-HelloWorldPE {
    param(
        [Parameter(Mandatory)]
        [string]$Path,
        [switch]$x64,
        [string]$Message = "Hello, World!`r`n"
    )
    
    . $PSScriptRoot\New-PE.ps1
    
    $code = Get-ConsoleWriteShellcode -Text $Message
    
    New-PE -Path $Path `
           -x64:$x64 `
           -Exe `
           -CodeBytes $code `
           -Imports @(
               @{DLL='kernel32.dll'; Functions=@('GetStdHandle','WriteFile','ExitProcess')}
           ) `
           -Subsystem Console `
           -EntryPoint 0 `
           -GenerateRelocations
}

function New-MessageBoxPE {
    param(
        [Parameter(Mandatory)]
        [string]$Path,
        [Parameter(Mandatory)]
        [string]$Text,
        [string]$Caption = "Message",
        [int]$Type = 0x40
    )
    
    . $PSScriptRoot\New-PE.ps1
    
    $msgBoxCode = Get-MessageBoxShellcode -Text $Text -Caption $Caption -Type $Type
    $exitCode = Get-ExitProcessShellcode -Architecture 'x64'
    
    $fullCode = $msgBoxCode + $exitCode
    
    New-PE -Path $Path `
           -x64 `
           -Exe `
           -CodeBytes $fullCode `
           -Imports @(
               @{DLL='user32.dll'; Functions=@('MessageBoxA')},
               @{DLL='kernel32.dll'; Functions=@('ExitProcess')}
           ) `
           -Subsystem GUI `
           -EntryPoint 0 `
           -GenerateRelocations
}

function New-SimpleDLL {
    param(
        [Parameter(Mandatory)]
        [string]$Path,
        [switch]$x64,
        [string[]]$Exports = @()
    )
    
    . $PSScriptRoot\New-PE.ps1
    
    $arch = if ($x64) { 'x64' } else { 'x86' }
    $dllMain = Get-DllMainTemplate -Architecture $arch
    
    New-PE -Path $Path `
           -x64:$x64 `
           -CodeBytes $dllMain `
           -Exports $Exports `
           -EntryPoint 0 `
           -GenerateRelocations
}

# =====================================================================
# UTILITIES
# =====================================================================

function ConvertTo-Shellcode {
    <#
    .SYNOPSIS
        Converts C# assembly bytes to PowerShell byte array format
    #>
    param(
        [Parameter(Mandatory)]
        [byte[]]$Bytes
    )
    
    $formatted = $Bytes | ForEach-Object { "0x{0:X2}" -f $_ }
    return "@($($formatted -join ', '))"
}

function Show-PEInfo {
    <#
    .SYNOPSIS
        Displays information about a generated PE file
    #>
    param(
        [Parameter(Mandatory)]
        [string]$Path
    )
    
    if (!(Test-Path $Path)) {
        Write-Error "File not found: $Path"
        return
    }
    
    $file = Get-Item $Path
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    
    Write-Host "`n=== PE File Information ===" -ForegroundColor Cyan
    Write-Host "Path: $($file.FullName)" -ForegroundColor White
    Write-Host "Size: $($file.Length) bytes" -ForegroundColor White
    
    # Check DOS signature
    if ($bytes[0] -eq 0x4D -and $bytes[1] -eq 0x5A) {
        Write-Host "DOS Signature: Valid (MZ)" -ForegroundColor Green
    } else {
        Write-Host "DOS Signature: Invalid" -ForegroundColor Red
        return
    }
    
    # Get e_lfanew
    $e_lfanew = [BitConverter]::ToInt32($bytes, 0x3C)
    Write-Host "NT Headers Offset: 0x$($e_lfanew.ToString('X8'))" -ForegroundColor White
    
    # Check PE signature
    if ($bytes[$e_lfanew] -eq 0x50 -and $bytes[$e_lfanew+1] -eq 0x45) {
        Write-Host "PE Signature: Valid (PE)" -ForegroundColor Green
    } else {
        Write-Host "PE Signature: Invalid" -ForegroundColor Red
        return
    }
    
    # Read machine type
    $machine = [BitConverter]::ToUInt16($bytes, $e_lfanew + 4)
    $machineStr = switch ($machine) {
        0x014C { "x86 (32-bit)" }
        0x8664 { "x64 (64-bit)" }
        default { "Unknown (0x$($machine.ToString('X4')))" }
    }
    Write-Host "Machine: $machineStr" -ForegroundColor White
    
    # Number of sections
    $numSections = [BitConverter]::ToUInt16($bytes, $e_lfanew + 6)
    Write-Host "Sections: $numSections" -ForegroundColor White
    
    # Characteristics
    $characteristics = [BitConverter]::ToUInt16($bytes, $e_lfanew + 22)
    $isDll = ($characteristics -band 0x2000) -ne 0
    $typeStr = if ($isDll) { "DLL" } else { "EXE" }
    Write-Host "Type: $typeStr" -ForegroundColor White
    
    Write-Host "`n=== Characteristics ===" -ForegroundColor Cyan
    if ($characteristics -band 0x0002) { Write-Host "  - Executable" -ForegroundColor Green }
    if ($characteristics -band 0x0020) { Write-Host "  - Large Address Aware" -ForegroundColor Green }
    if ($characteristics -band 0x0100) { Write-Host "  - 32-bit Machine" -ForegroundColor Green }
    if ($characteristics -band 0x2000) { Write-Host "  - DLL" -ForegroundColor Green }
    
    Write-Host ""
}

function Test-PEValidity {
    <#
    .SYNOPSIS
        Quick validation of PE structure
    #>
    param(
        [Parameter(Mandatory)]
        [string]$Path
    )
    
    if (!(Test-Path $Path)) {
        Write-Host "[FAIL] File not found" -ForegroundColor Red
        return $false
    }
    
    $bytes = [System.IO.File]::ReadAllBytes($Path)
    
    # DOS signature
    if ($bytes[0] -ne 0x4D -or $bytes[1] -ne 0x5A) {
        Write-Host "[FAIL] Invalid DOS signature" -ForegroundColor Red
        return $false
    }
    
    # PE signature
    $e_lfanew = [BitConverter]::ToInt32($bytes, 0x3C)
    if ($bytes[$e_lfanew] -ne 0x50 -or $bytes[$e_lfanew+1] -ne 0x45) {
        Write-Host "[FAIL] Invalid PE signature" -ForegroundColor Red
        return $false
    }
    
    Write-Host "[PASS] PE structure valid" -ForegroundColor Green
    return $true
}

# =====================================================================
# EXPORT FUNCTIONS
# =====================================================================

Export-ModuleMember -Function @(
    'Get-ExitProcessShellcode',
    'Get-MessageBoxShellcode',
    'Get-ConsoleWriteShellcode',
    'Get-DllMainTemplate',
    'New-HelloWorldPE',
    'New-MessageBoxPE',
    'New-SimpleDLL',
    'ConvertTo-Shellcode',
    'Show-PEInfo',
    'Test-PEValidity'
)

Write-Verbose "PE Templates loaded successfully"

