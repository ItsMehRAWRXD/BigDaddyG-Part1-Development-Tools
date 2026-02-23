#!/usr/bin/env pwsh
<#
.SYNOPSIS
  PowerShell x64 Mini-Assembler - Convert basic ASM to machine code
  
.DESCRIPTION
  NO DEPENDENCIES! Converts common x64 assembly instructions to machine code bytes.
  Then use New-PE.ps1 to wrap in executable.
  
.EXAMPLE
  .\ASM-to-MachineCode.ps1 -AsmCode @"
    mov rax, 42
    ret
"@
  
  Output: 48 B8 2A 00 00 00 00 00 00 00 C3
#>

param(
    [string]$AsmCode,
    [string]$OutputFile,
    [switch]$GenerateExe
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# x64 instruction encoding
$opcodes = @{
    # MOV instructions
    'mov rax, imm' = { param($val) @(0x48, 0xB8) + [BitConverter]::GetBytes([uint64]$val) }
    'mov eax, imm' = { param($val) @(0xB8) + [BitConverter]::GetBytes([uint32]$val) }
    'mov rcx, imm' = { param($val) @(0x48, 0xB9) + [BitConverter]::GetBytes([uint64]$val) }
    'mov ecx, imm' = { param($val) @(0xB9) + [BitConverter]::GetBytes([uint32]$val) }
    'mov rdx, imm' = { param($val) @(0x48, 0xBA) + [BitConverter]::GetBytes([uint64]$val) }
    'mov edx, imm' = { param($val) @(0xBA) + [BitConverter]::GetBytes([uint32]$val) }
    
    # XOR instructions
    'xor rax, rax' = @(0x48, 0x31, 0xC0)
    'xor eax, eax' = @(0x31, 0xC0)
    'xor rcx, rcx' = @(0x48, 0x31, 0xC9)
    'xor ecx, ecx' = @(0x31, 0xC9)
    
    # Stack operations
    'push rax' = @(0x50)
    'push rcx' = @(0x51)
    'push rdx' = @(0x52)
    'pop rax' = @(0x58)
    'pop rcx' = @(0x59)
    'pop rdx' = @(0x5A)
    'sub rsp, imm8' = { param($val) @(0x48, 0x83, 0xEC, [byte]$val) }
    'add rsp, imm8' = { param($val) @(0x48, 0x83, 0xC4, [byte]$val) }
    
    # Control flow
    'ret' = @(0xC3)
    'nop' = @(0x90)
    'int3' = @(0xCC)
    
    # Call (RIP-relative)
    'call [rip+imm]' = { param($val) @(0xFF, 0x15) + [BitConverter]::GetBytes([int32]$val) }
}

function Parse-AsmLine {
    param([string]$line)
    
    $line = $line.Trim() -replace ';.*$', ''  # Remove comments
    if ([string]::IsNullOrWhiteSpace($line)) { return @() }
    
    # Try exact match first
    if ($opcodes.ContainsKey($line)) {
        $op = $opcodes[$line]
        if ($op -is [scriptblock]) {
            Write-Warning "Instruction '$line' requires parameters"
            return @()
        }
        return $op
    }
    
    # Try pattern matching with immediate values
    foreach ($pattern in $opcodes.Keys) {
        if ($pattern -notmatch 'imm') { continue }
        
        $regex = $pattern -replace 'imm\d*', '(?<val>-?0x[0-9A-Fa-f]+|-?\d+)'
        if ($line -match "^$regex$") {
            $value = $matches['val']
            if ($value -match '^0x') {
                $value = [Convert]::ToInt64($value, 16)
            } else {
                $value = [int64]$value
            }
            
            $op = $opcodes[$pattern]
            return & $op $value
        }
    }
    
    Write-Warning "Unknown instruction: $line"
    return @()
}

function ConvertTo-MachineCode {
    param([string]$asmCode)
    
    $bytes = [System.Collections.ArrayList]::new()
    
    foreach ($line in ($asmCode -split "`n")) {
        $machineCode = Parse-AsmLine $line
        if ($machineCode) {
            [void]$bytes.AddRange($machineCode)
        }
    }
    
    return $bytes.ToArray()
}

# Main execution
if ($AsmCode) {
    Write-Host "`n[INFO] PowerShell x64 Mini-Assembler" -ForegroundColor Cyan
    Write-Host "  NO dependencies - pure PowerShell!`n" -ForegroundColor Gray
    
    $machineCode = ConvertTo-MachineCode $AsmCode
    
    Write-Host "[ASSEMBLY]" -ForegroundColor Yellow
    foreach ($line in ($AsmCode -split "`n")) {
        $clean = $line.Trim()
        if ($clean) {
            Write-Host "  $clean" -ForegroundColor Gray
        }
    }
    
    Write-Host "`n[MACHINE CODE]" -ForegroundColor Yellow
    $hex = ($machineCode | ForEach-Object { $_.ToString("X2") }) -join ' '
    Write-Host "  $hex" -ForegroundColor Green
    Write-Host "  ($($machineCode.Length) bytes)`n" -ForegroundColor Gray
    
    if ($OutputFile) {
        [System.IO.File]::WriteAllBytes($OutputFile, $machineCode)
        Write-Host "[SAVED] Machine code → $OutputFile" -ForegroundColor Green
    }
    
    if ($GenerateExe) {
        if (Test-Path "D:\New-PE.ps1") {
            $exeName = if ($OutputFile) { 
                [System.IO.Path]::ChangeExtension($OutputFile, ".exe") 
            } else { 
                "output.exe" 
            }
            
            Write-Host "[GENERATING] Creating executable..." -ForegroundColor Yellow
            & "D:\New-PE.ps1" -Path $exeName -x64 -Exe -CodeBytes $machineCode
            Write-Host "[SUCCESS] Executable created: $exeName`n" -ForegroundColor Green
        } else {
            Write-Warning "New-PE.ps1 not found. Install from D:\ to generate executables."
        }
    }
    
    Write-Host "[NEXT STEPS]" -ForegroundColor Cyan
    Write-Host "  Generate EXE: .\New-PE.ps1 -Path app.exe -x64 -Exe -CodeBytes @($hex)" -ForegroundColor Gray
    Write-Host ""
}

# Example if no code provided
if (-not $AsmCode) {
    Write-Host @"

PowerShell x64 Mini-Assembler - ZERO Dependencies!

USAGE:
  .\ASM-to-MachineCode.ps1 -AsmCode "mov rax, 42`nret"
  .\ASM-to-MachineCode.ps1 -AsmCode "..." -GenerateExe

SUPPORTED INSTRUCTIONS:
  MOV:  mov rax/eax/rcx/ecx/rdx/edx, <immediate>
  XOR:  xor rax/eax/rcx/ecx, <same register>
  STACK: push/pop rax/rcx/rdx, sub/add rsp, <value>
  FLOW: ret, nop, int3, call [rip+offset]

EXAMPLE 1 - Simple return:
  PS> .\ASM-to-MachineCode.ps1 -AsmCode @"
    mov rax, 42
    ret
"@
  
  Output: 48 B8 2A 00 00 00 00 00 00 00 C3

EXAMPLE 2 - Generate EXE:
  PS> .\ASM-to-MachineCode.ps1 -GenerateExe -AsmCode @"
    sub rsp, 40
    mov ecx, 42
    call [rip+0x1000]
    ret
"@
  
  Output: Creates output.exe

EXAMPLE 3 - With comments:
  PS> .\ASM-to-MachineCode.ps1 -AsmCode @"
    ; Exit with code 42
    sub rsp, 0x28    ; Shadow space
    mov ecx, 42      ; Exit code parameter
    call [rip+0x1000] ; Call ExitProcess
    ret              ; Should never reach
"@

"@ -ForegroundColor Yellow
}

