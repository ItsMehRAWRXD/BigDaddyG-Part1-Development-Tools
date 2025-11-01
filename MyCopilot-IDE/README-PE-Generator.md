# Pure PowerShell PE Generator

A 100% compliant PE32/PE32+ (EXE/DLL) generator written entirely in PowerShell. No external compilers, linkers, or tools required.

## Features

- **Full PE Compliance**: Generates spec-compliant PE32 (32-bit) and PE32+ (64-bit) executables
- **Import Tables**: Automatic generation of Import Address Table (IAT), Import Lookup Table (ILT), and Import Directory
- **Export Tables**: Full export directory with name tables, ordinals, and address tables
- **Base Relocations**: ASLR-compatible relocation table generation
- **Section Management**: Automatic alignment, RVA calculation, and section header generation
- **Data Directories**: Proper setup of all 16 data directory entries
- **Multiple Subsystems**: Console (CUI) and GUI subsystem support
- **Architecture Support**: Both x86 (32-bit) and x64 (64-bit)
- **DLL Support**: Complete DLL generation with DllMain and exports
- **Custom Sections**: Add any number of custom sections with specific characteristics

## Technical Details

### What It Handles

1. **DOS Header**: MZ stub with e_lfanew pointer
2. **NT Headers**: 
   - PE signature (PE\0\0)
   - IMAGE_FILE_HEADER with machine type, timestamp, sections count
   - IMAGE_OPTIONAL_HEADER (32 or 64-bit) with all required fields
3. **Section Headers**: Name, RVA, sizes, characteristics, alignment
4. **Import Directory**: 
   - IMAGE_IMPORT_DESCRIPTOR array (one per DLL + null terminator)
   - Import Lookup Table (ILT) with hint/name entries
   - Import Address Table (IAT) filled by loader
   - DLL names and function names as null-terminated strings
5. **Export Directory**:
   - IMAGE_EXPORT_DIRECTORY structure
   - Export Address Table (EAT)
   - Export Name Pointer Table
   - Export Ordinal Table
   - Export name strings
6. **Base Relocations**:
   - IMAGE_BASE_RELOCATION blocks
   - Type/offset entries for ASLR support
7. **Alignment**:
   - File alignment (512 bytes)
   - Section alignment (4096 bytes)
   - Proper padding throughout

### Algorithms

**Section RVA Calculation**:
```
Headers size = DOS (64) + NT headers + (NumSections * 40)
Aligned headers = ALIGN_UP(Headers size, FileAlignment)
First section RVA = ALIGN_UP(Headers size, SectionAlignment)
Each section RVA = Previous section RVA + ALIGN_UP(Previous section size, SectionAlignment)
```

**Import Table Layout** (in .rdata section):
```
[Import Descriptors] -> [IAT] -> [ILT] -> [Strings (DLL names + function names)]
```

**Export Table Layout**:
```
[Export Directory] -> [Address Table] -> [Name Pointer Table] -> [Ordinal Table] -> [DLL Name] -> [Function Names]
```

## Usage

### Basic 64-bit EXE

```powershell
. .\New-PE.ps1

$code = @(
    0xB8, 0x00, 0x00, 0x00, 0x00,  # mov eax, 0
    0xC3                            # ret
)

New-PE -Path "test.exe" -x64 -Exe -CodeBytes $code
```

### EXE with Imports

```powershell
$code = @(
    # Your shellcode here
)

New-PE -Path "app.exe" `
       -x64 `
       -Exe `
       -CodeBytes $code `
       -Imports @(
           @{DLL='kernel32.dll'; Functions=@('ExitProcess', 'GetStdHandle')},
           @{DLL='user32.dll'; Functions=@('MessageBoxA')}
       )
```

### DLL with Exports

```powershell
$dllCode = @(
    # DllMain returns TRUE
    0xB8, 0x01, 0x00, 0x00, 0x00,  # mov eax, 1
    0xC3                            # ret
)

New-PE -Path "mylib.dll" `
       -x64 `
       -CodeBytes $dllCode `
       -Exports @('MyFunction1', 'MyFunction2') `
       -GenerateRelocations
```

### 32-bit Console App

```powershell
$code32 = @(
    # 32-bit code
)

New-PE -Path "app32.exe" `
       -Exe `
       -CodeBytes $code32 `
       -Subsystem Console `
       -ImageBase 0x00400000
```

### GUI Application

```powershell
New-PE -Path "gui.exe" `
       -x64 `
       -Exe `
       -CodeBytes $guiCode `
       -Subsystem GUI `
       -DllCharacteristics 0x8160  # NX + DynamicBase + TerminalServerAware
```

### Custom Sections

```powershell
New-PE -Path "custom.exe" `
       -x64 `
       -Exe `
       -CodeBytes $code `
       -Sections @(
           @{
               Name = '.config'
               Bytes = $configData
               Characteristics = 0x40000040  # READ | INITIALIZED_DATA
           }
       )
```

## Parameters

### New-PE Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `Path` | string | Output file path (required) |
| `x64` | switch | Build 64-bit PE32+ instead of 32-bit PE32 |
| `Exe` | switch | Build EXE instead of DLL |
| `CodeBytes` | byte[] | Raw machine code for .text section |
| `DataBytes` | byte[] | Raw data for .rdata section |
| `Imports` | hashtable[] | Import definitions: `@{DLL='name.dll'; Functions=@('Func1','Func2')}` |
| `Exports` | string[] | Export names for DLLs |
| `Subsystem` | string | 'Console' or 'GUI' (default: Console) |
| `EntryPoint` | int | Offset within .text for entry point (default: 0x1000) |
| `Sections` | hashtable[] | Additional sections: `@{Name='.xxx'; Bytes=@(...); Characteristics=0x...}` |
| `ImageBase` | uint64 | Preferred load address (default: 0x140000000 for x64, 0x400000 for x86) |
| `GenerateRelocations` | switch | Create .reloc section for ASLR |
| `DllCharacteristics` | uint16 | DLL characteristics flags (default: 0x8160) |

### Section Characteristics (Common Values)

```powershell
# Code section
0x60000020  # CODE | EXECUTE | READ

# Initialized data (read-only)
0x40000040  # INITIALIZED_DATA | READ

# Initialized data (read-write)
0xC0000040  # INITIALIZED_DATA | READ | WRITE

# Uninitialized data (BSS)
0xC0000080  # UNINITIALIZED_DATA | READ | WRITE
```

### DLL Characteristics Flags

```powershell
0x0020  # HIGH_ENTROPY_VA (64-bit only)
0x0040  # DYNAMIC_BASE (ASLR)
0x0080  # FORCE_INTEGRITY
0x0100  # NX_COMPAT (DEP)
0x0200  # NO_ISOLATION
0x0400  # NO_SEH
0x0800  # NO_BIND
0x1000  # APPCONTAINER
0x2000  # WDM_DRIVER
0x4000  # GUARD_CF (Control Flow Guard)
0x8000  # TERMINAL_SERVER_AWARE

# Common combination
0x8160  # NX_COMPAT | DYNAMIC_BASE | TERMINAL_SERVER_AWARE | NO_SEH
```

## Examples

See the included example scripts:

- `Example-HelloWorld.ps1` - 64-bit console "Hello World"
- `Example-MessageBox.ps1` - 64-bit GUI with MessageBox
- `Example-32bit.ps1` - 32-bit console application
- `Example-DLL.ps1` - 64-bit DLL with multiple exports
- `Test-PEGenerator.ps1` - Comprehensive test suite

### Running Examples

```powershell
# Test all functionality
.\Test-PEGenerator.ps1 -CleanFirst

# Create hello world
.\Example-HelloWorld.ps1

# Create message box app
.\Example-MessageBox.ps1

# Create DLL
.\Example-DLL.ps1
```

## Architecture

### File Structure

```
[DOS Header (64 bytes)]
[NT Headers]
  - PE Signature (4 bytes)
  - FILE_HEADER (20 bytes)
  - OPTIONAL_HEADER (224 bytes for PE32, 240 for PE32+)
    - Standard fields
    - Windows-specific fields
    - Data Directories (16 entries * 8 bytes)
[Section Headers (40 bytes each)]
[Padding to FileAlignment]
[Section 1: .text]   - Code
[Section 2: .rdata]  - Imports, exports, read-only data
[Section 3: .reloc]  - Base relocations (if ASLR)
[Additional sections...]
```

### Import Resolution

When the Windows loader loads the PE:

1. Reads Import Directory from data directory entry 1
2. For each IMAGE_IMPORT_DESCRIPTOR:
   - Loads the DLL specified by Name RVA
   - Walks the ILT (OriginalFirstThunk) to get function names
   - Resolves each function address
   - Writes resolved addresses into IAT (FirstThunk)
3. Jumps to entry point with IAT fully resolved

### Shellcode Integration

Your shellcode should reference IAT entries using RIP-relative addressing (x64) or absolute addressing (x86):

**64-bit Example**:
```asm
call qword ptr [rip + offset]  ; Call through IAT
```

**32-bit Example**:
```asm
call dword ptr [0x400030]      ; Absolute IAT address
```

## Advanced Usage

### Creating Bound Imports

Bound imports (IMAGE_DIRECTORY_ENTRY_BOUND_IMPORT) can be added by:

1. Creating IMAGE_BOUND_IMPORT_DESCRIPTOR structures
2. Setting data directory entry 11 to point to them
3. Pre-resolving function addresses at build time

### Adding Resources

Resources (IMAGE_DIRECTORY_ENTRY_RESOURCE) require:

1. Building resource directory tree structure
2. Aligning resource data properly
3. Setting data directory entry 2

### TLS Callbacks

Thread Local Storage (IMAGE_DIRECTORY_ENTRY_TLS) for initialization:

1. Create IMAGE_TLS_DIRECTORY structure
2. Populate callback array
3. Set data directory entry 9

### Exception Handling (x64)

For structured exception handling on x64:

1. Create RUNTIME_FUNCTION entries
2. Build unwind info structures
3. Set data directory entry 3

## Limitations

- **No PE32+ to PE32 conversion**: Must match target architecture
- **No signature support**: Digital signatures not generated
- **No resource editor**: Resources must be manually constructed
- **No debug info**: PDB files not generated
- **Basic relocation**: Only simple relocations supported
- **Entry point must exist**: Code section required for executables

## Verification

Verify generated PEs with Windows SDK tools:

```powershell
# Display headers
dumpbin /headers output.exe

# Display imports
dumpbin /imports output.exe

# Display exports
dumpbin /exports output.dll

# Display sections
dumpbin /sections output.exe

# Display relocations
dumpbin /relocations output.exe
```

Or use other tools:
- **PE-bear**: Visual PE editor
- **CFF Explorer**: PE analysis tool
- **Detect It Easy (DIE)**: PE identifier
- **pestudio**: Malware analysis tool

## Troubleshooting

### "The application failed to initialize properly"

- Check entry point RVA is valid
- Verify code section is executable
- Ensure IAT references are correct in shellcode

### "DLL failed to load"

- Verify DllMain returns TRUE
- Check subsystem matches usage (Console vs GUI)
- Ensure required imports are available

### "Access violation"

- Check section alignments are correct
- Verify RVA calculations
- Ensure IAT is properly filled

### Imports not resolved

- Verify Import Directory RVA is correct
- Check DLL names are null-terminated
- Ensure function names match exactly (case-sensitive)

## Security Considerations

- **ASLR**: Use `-GenerateRelocations` for ASLR support
- **DEP**: Set DllCharacteristics to include NX_COMPAT (0x0100)
- **Control Flow Guard**: Add 0x4000 to DllCharacteristics
- **Code signing**: Sign with `signtool.exe` after generation

## Contributing

Enhancements welcome:
- TLS callbacks
- Exception handlers (x64 unwind info)
- Resource sections
- Delay-load imports
- Bound imports
- Certificate tables
- Debug directories

## License

Free to use and modify. No warranty provided.

## References

- **PE Format Specification**: Microsoft PE/COFF Specification
- **PE Tools**: Windows SDK dumpbin, editbin
- **Articles**: Matt Pietrek's PE Format articles
- **Tools**: PE-bear, CFF Explorer, IDA Pro, Ghidra

## Credits

Created as a demonstration of PE format internals using pure PowerShell. All structures hand-calculated and assembled.

---

**Note**: This is a learning tool and demonstration of PE format mastery. For production use, leverage proper toolchains (MSVC, Clang, MinGW).

