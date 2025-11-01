# BootstrapAsm.ps1 - Pure PowerShell x64 PE Builder

## Overview

Complete, working PowerShell script that builds x64 Windows PE executables from machine code WITHOUT any external assembler (no NASM, MASM, or external tools).

## Features

- Pure PowerShell implementation
- Generates valid PE/COFF x64 executables
- No dependencies on external assemblers
- Supports custom machine code input
- Built-in Hello World example
- Complete PE header generation

## Usage

### Basic Examples

```powershell
# Build Hello World example
.\BootstrapAsm.ps1 -HelloWorld

# Build from hex machine code
.\BootstrapAsm.ps1 -MachineCode "48 31 C0 C3" -OutputFile "test.exe"

# Build from file
.\BootstrapAsm.ps1 -MachineCode (Get-Content code.hex -Raw) -OutputFile "myapp.exe"
```

### Machine Code Format

Machine code can be provided as:
- Hex string with spaces: `"48 31 C0 C3"`
- Hex string without spaces: `"4831C0C3"`
- With comments (using #): `"48 31 C0 # xor rax,rax"`

### Example: Simple Exit Code 0

```powershell
# x64 assembly: xor rax, rax; ret
.\BootstrapAsm.ps1 -MachineCode "48 31 C0 C3" -OutputFile "exit0.exe"
```

### Example: Custom Machine Code

```powershell
$code = @"
48 83 EC 28          # sub rsp, 0x28
48 31 C0             # xor rax, rax
48 83 C4 28          # add rsp, 0x28
C3                   # ret
"@

.\BootstrapAsm.ps1 -MachineCode $code -OutputFile "custom.exe"
```

## Architecture

The script generates a minimal but valid PE executable with:

1. **DOS Header** - MZ signature and DOS stub
2. **PE Signature** - PE\0\0
3. **COFF Header** - Machine type, characteristics
4. **Optional Header** - Entry point, image base, subsystem
5. **Section Header** - .text section with executable code
6. **Code Section** - Aligned to 512 bytes

## PE Structure

```
Offset   Size   Description
------   ----   -----------
0x0000   60     DOS Header (MZ signature)
0x003C   4      PE Header offset
0x0040   4      PE Signature (PE\0\0)
0x0044   20     COFF Header
0x0058   240    Optional Header (PE32+)
0x0148   40     Section Header (.text)
0x0200   ...    Code section (aligned to 512 bytes)
```

## Current Limitations

1. **No Import Table** - Cannot call Windows APIs directly
2. **Minimal Subsystem** - Console subsystem only
3. **Single Section** - Only .text section included
4. **No Relocations** - Fixed image base at 0x400000
5. **No Resources** - No icon, version info, etc.

## Working Examples

### Exit Code Tester
```powershell
# Returns exit code 42
$exitCode42 = "48 C7 C0 2A 00 00 00 C3"  # mov rax, 42; ret
.\BootstrapAsm.ps1 -MachineCode $exitCode42 -OutputFile "exit42.exe"
```

### NOP Sled
```powershell
# 10 NOPs then return
$nops = "90 90 90 90 90 90 90 90 90 90 C3"
.\BootstrapAsm.ps1 -MachineCode $nops -OutputFile "nops.exe"
```

## Advanced Usage

### Building from Assembly

While this script doesn't include an assembler, you can use online tools or manual assembly:

1. Write assembly code
2. Assemble to machine code (manually or with helper)
3. Use hex output with this script

Example workflow:
```assembly
; test.asm
xor rax, rax
ret
```

Machine code: `48 31 C0 C3`

```powershell
.\BootstrapAsm.ps1 -MachineCode "48 31 C0 C3" -OutputFile "test.exe"
```

## Technical Details

### x64 Calling Convention

For Windows x64, remember:
- Arguments: RCX, RDX, R8, R9 (then stack)
- Shadow space: 32 bytes (0x20)
- Stack alignment: 16 bytes
- Volatile registers: RAX, RCX, RDX, R8-R11
- Non-volatile: RBX, RBP, RDI, RSI, R12-R15

### Common x64 Instructions

```
48 31 C0        xor rax, rax           (return 0)
48 C7 C0 XX     mov rax, immediate     (return value)
48 83 EC 28     sub rsp, 0x28          (allocate shadow space)
48 83 C4 28     add rsp, 0x28          (deallocate)
C3              ret                     (return)
90              nop                     (no operation)
```

## System Requirements

- PowerShell 5.1 or PowerShell Core 7+
- Windows 10/11 (x64)
- Write permissions in output directory

## Verification

The script automatically verifies:
- Valid MZ signature
- Correct file size
- PE structure integrity

## Troubleshooting

### "Not a valid application"
- PE header may need imports for Windows APIs
- Try simpler machine code
- Verify machine code is valid x64

### "Access Denied"
- Check output directory permissions
- Run as Administrator if needed

### "Invalid machine code"
- Verify hex format (pairs of hex digits)
- Remove invalid characters
- Check for typos in hex values

## Future Enhancements

Potential additions:
- Import table generation
- Multiple sections (.data, .rdata)
- Resource section support
- Digital signature support
- ELF/Mach-O output formats
- Built-in simple assembler

## References

- [PE Format Specification](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
- [x64 Calling Convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention)
- [x64 Instruction Reference](https://www.felixcloutier.com/x86/)

## License

Public Domain - Use freely for any purpose.

## Credits

Built as part of the CopilotIDE++ project for systems engineering without external dependencies.

