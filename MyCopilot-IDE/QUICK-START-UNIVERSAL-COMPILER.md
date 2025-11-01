# Quick Start Guide - Universal Compiler Infrastructure

## Get Started in 60 Seconds

### Step 1: Load the Infrastructure (5 seconds)

```powershell
# Load everything at once
. D:\Universal-Compiler-Infrastructure.ps1
```

This automatically loads:
- Universal Linker
- PE32+ Generator (Windows)
- Mach-O Generator (macOS)
- Standard Library Framework
- Multi-File Compilation
- Debug Symbol Generation
- Optimization Pipeline
- Cross-Compilation Support

### Step 2: Compile Your First Program (10 seconds)

```powershell
# Simple compilation
Build-WithUniversalInfrastructure -Path myfile.c -OutDir build

# With optimization
Build-WithUniversalInfrastructure -Path myfile.c -OutDir build -OptimizationLevel O2

# With debug symbols
Build-WithUniversalInfrastructure -Path myfile.c -OutDir build -DebugSymbols -Verbose
```

### Step 3: Multi-File Project (20 seconds)

```powershell
# Create project
$config = New-ProjectConfig -Name "MyApp" -SourceFiles @(
    'main.c',
    'utils.c',
    'lib.c'
)

# Build with parallel compilation
Invoke-MultiFileBuild -Config $config -Parallel -Verbose
```

---

## Language-Specific Examples

### C/C++ Projects

```powershell
# Single file
Build-WithUniversalInfrastructure -Path app.c -OutDir bin -OptimizationLevel O3

# Multiple files with libraries
$config = New-ProjectConfig -Name "MyApp"
$config.AddSourceFile('main.c')
$config.AddSourceFile('network.c')
$config.AddLibrary('pthread')
$config.AddLibrary('ssl')
Invoke-MultiFileBuild -Config $config -Parallel
```

### Rust Projects

```powershell
# Compile Rust with optimization
Build-WithUniversalInfrastructure -Path main.rs -Language rust -OptimizationLevel O3
```

### Go Projects

```powershell
# Compile Go application
Build-WithUniversalInfrastructure -Path main.go -Language go
```

### Any of the 37 Languages

```powershell
# Auto-detect language from extension
Build-WithUniversalInfrastructure -Path yourfile.{ext} -OutDir build
```

---

## Advanced Features

### Cross-Platform Compilation

```powershell
# Compile for Linux from Windows
$compiler = [UniversalCompiler]::new('c')
$compiler.InputFile = 'server.c'
$compiler.OutputFile = 'build/server'
$compiler.TargetPlatform = 'Linux'
$compiler.OptimizationLevel = 'O2'
$compiler.Compile()
```

### Debug Symbol Generation

```powershell
# Windows (PDB)
Build-WithUniversalInfrastructure -Path app.c -DebugSymbols -Platform Windows

# Linux (DWARF)
Build-WithUniversalInfrastructure -Path app.c -DebugSymbols -Platform Linux

# macOS (dSYM)
Build-WithUniversalInfrastructure -Path app.c -DebugSymbols -Platform macOS
```

### Optimization Levels

```powershell
# No optimization (fastest compile)
Build-WithUniversalInfrastructure -Path app.c -OptimizationLevel O0

# Standard optimization (recommended)
Build-WithUniversalInfrastructure -Path app.c -OptimizationLevel O2

# Aggressive optimization (maximum performance)
Build-WithUniversalInfrastructure -Path app.c -OptimizationLevel O3

# Size optimization (embedded systems)
Build-WithUniversalInfrastructure -Path app.c -OptimizationLevel Os
```

### Standard Library

```powershell
# Use standard library functions
Invoke-StandardLibrary -Function print -Arguments "Hello, World!"
Invoke-StandardLibrary -Function malloc -Arguments 1024
Invoke-StandardLibrary -Function sqrt -Arguments 16.0
```

---

## Integration with OmegaBuild

```powershell
# Load OmegaBuild
Import-Module D:\OmegaBuild.psm1

# Load Universal Infrastructure
. D:\Universal-Compiler-Infrastructure.ps1

# Update OmegaBuild (one-time setup)
Update-OmegaBuildWithUniversalInfrastructure

# Now all 37 languages use the full infrastructure
Build-Language -Path file.c
Build-Language -Path file.rs
Build-Language -Path file.go
# ... all 37 languages enhanced!
```

---

## Command Reference

### Core Commands

| Command | Purpose |
|---------|---------|
| `Build-WithUniversalInfrastructure` | Compile any language with full infrastructure |
| `Invoke-UniversalLinker` | Link object files into executable |
| `New-PE32PlusExecutable` | Create Windows PE32+ executable |
| `New-MachOExecutable` | Create macOS Mach-O executable |
| `New-ProjectConfig` | Create multi-file project config |
| `Invoke-MultiFileBuild` | Build multi-file project |
| `Invoke-StandardLibrary` | Use standard library functions |

### Parameters

| Parameter | Values | Description |
|-----------|--------|-------------|
| `-OptimizationLevel` | O0, O1, O2, O3, Os | Optimization level |
| `-DebugSymbols` | switch | Generate debug symbols |
| `-Platform` | Windows, Linux, macOS, auto | Target platform |
| `-Parallel` | switch | Enable parallel compilation |
| `-Verbose` | switch | Detailed output |

---

## Troubleshooting

### Q: Module not found errors?
A: Make sure all files are in D:\ directory, then reload:
```powershell
. D:\Universal-Compiler-Infrastructure.ps1
```

### Q: Permission errors?
A: Run PowerShell as Administrator or set execution policy:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy Bypass
```

### Q: Want to see what's happening?
A: Add `-Verbose` to any command:
```powershell
Build-WithUniversalInfrastructure -Path file.c -Verbose
```

---

## Performance Tips

1. **Use Parallel Builds** for multi-file projects:
   ```powershell
   Invoke-MultiFileBuild -Config $config -Parallel
   ```

2. **Enable Build Cache** (automatic with multi-file):
   - Only recompiles changed files
   - Tracks dependencies automatically

3. **Choose Right Optimization**:
   - Development: `-OptimizationLevel O0`
   - Production: `-OptimizationLevel O2`
   - Performance-critical: `-OptimizationLevel O3`
   - Embedded: `-OptimizationLevel Os`

---

## Next Steps

1. ✅ Load the infrastructure
2. ✅ Compile your first program
3. ✅ Try multi-file compilation
4. 🔄 Integrate with your existing build system
5. 🔄 Explore cross-compilation features
6. 🔄 Add custom optimizations

---

**Ready to compile 37 languages with professional-grade tools!**

🕯️ Fiat Compilatio!

