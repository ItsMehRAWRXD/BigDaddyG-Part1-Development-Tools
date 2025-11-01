# Ollama Portable Bundle Guide

## Overview

Two PowerShell scripts to create portable, offline-ready Ollama installations:

1. **Build-OllamaOffline.ps1** - Fresh Ollama installation with models
2. **Build-MyCopilot-Ollama-Portable.ps1** - Package your existing setup with MyCopilot++ IDE

---

## Option 1: Fresh Installation (Build-OllamaOffline.ps1)

### What It Does

- Downloads and installs Ollama (if not present)
- Sets up model storage location
- Pre-downloads specified models
- Creates portable bundle with launchers
- Optional: Creates self-extracting 7-Zip archive

### Usage

```powershell
# Run as Administrator
Set-ExecutionPolicy Bypass -Scope Process -Force
cd D:\
.\Build-OllamaOffline.ps1
```

### Custom Models

```powershell
.\Build-OllamaOffline.ps1 -ModelList 'llama3.2:3b,qwen2.5-coder:7b,phi3:mini'
```

### Custom Locations

```powershell
.\Build-OllamaOffline.ps1 `
    -ModelStore 'E:\MyModels' `
    -OfflineDir 'C:\PortableOllama'
```

### Output

```
D:\OllamaOffline\
├── bin\                          # Ollama binaries
│   └── ollama.exe
├── models\                       # All downloaded models
│   ├── blobs\
│   └── manifests\
├── start-ollama-offline.bat      # Windows launcher
├── start-ollama-offline.ps1      # PowerShell launcher
└── OllamaOffline.exe             # Self-extracting archive (optional)
```

---

## Option 2: MyCopilot++ Integration (Build-MyCopilot-Ollama-Portable.ps1)

### What It Does

- Uses your **existing** Ollama installation and models
- Packages **all MyCopilot++ IDE files**
- Creates unified launchers for IDE + Ollama
- Generates portable bundle ready for USB/offline use
- Optional: Creates compressed 7-Zip archive

### Usage

```powershell
# Run from D:\ (where your IDE files are)
cd D:\
pwsh .\Build-MyCopilot-Ollama-Portable.ps1
```

### With Additional Models

```powershell
.\Build-MyCopilot-Ollama-Portable.ps1 `
    -AdditionalModels @('codellama:13b', 'mistral:7b')
```

### Output

```
D:\MyCopilot-Ollama-Portable\
├── bin\                          # Ollama binaries
│   └── ollama.exe
├── models\                       # Your existing models
│   ├── blobs\
│   └── manifests\
├── ide\                          # Complete MyCopilot++ IDE
│   ├── MyCopilot-IDE-Complete.html
│   ├── MyCopilot-Native-IDE.ps1
│   ├── MyCopilot-Modular-IDE.ps1
│   ├── Launch-MyCopilot-Complete.ps1
│   ├── terminal-backend.js
│   ├── IDE-Core-Architecture.ps1
│   ├── IDE-Module-Editor.ps1
│   ├── IDE-Module-Git.ps1
│   ├── IDE-Features-LSP.ps1
│   ├── IDE-Features-CommandPalette.ps1
│   └── IDE-Config.json
├── Launch-MyCopilot-Offline.bat   # Simple launcher
├── Launch-MyCopilot-Offline.ps1   # Advanced launcher
├── README.md                       # Documentation
└── MyCopilot-Ollama-Portable.7z   # Compressed archive (optional)
```

---

## Using the Portable Bundles

### On the Same PC

#### Option 1: Batch File (Double-click)
```
Launch-MyCopilot-Offline.bat
```

#### Option 2: PowerShell (Recommended)
```powershell
pwsh Launch-MyCopilot-Offline.ps1
```

### On Another PC (Offline)

1. **Copy the folder** to any Windows PC
   - OR extract the `.7z` / `.exe` archive

2. **No installation needed!**
   - Just run the launcher
   - Everything is self-contained

3. **Requirements**:
   - Windows 10/11
   - PowerShell 7+ (for PS launcher)
   - Node.js (optional, for IDE terminal)

---

## What Gets Packaged

### Ollama Components
- `ollama.exe` - Main server binary
- `ollama_runners` - Model runtime libraries
- Model files (blobs + manifests)

### MyCopilot++ IDE (Option 2 only)
- **Native WPF IDE** - Desktop application
- **HTML/Monaco IDE** - Web-based editor
- **Modular Fork IDE** - Hot-swappable architecture
- **All modules** - Editor, Git, LSP, Command Palette
- **Configuration** - Pre-configured settings

### Launchers
- Batch file for simple double-click launch
- PowerShell script with proper cleanup
- Auto-configuration of environment variables

---

## Comparison

| Feature | Build-OllamaOffline | Build-MyCopilot-Ollama-Portable |
|---------|---------------------|----------------------------------|
| Fresh Ollama Install | ✓ | Uses existing |
| Download Models | ✓ | Optional |
| Include IDE | ✗ | ✓ (all 3 variants) |
| Bundle Size | Smaller | Larger (includes IDE) |
| Use Case | Ollama only | Complete dev environment |
| Offline Ready | ✓ | ✓ |
| USB Portable | ✓ | ✓ |

---

## Typical Sizes

### Ollama Only Bundle
- Binaries: ~500 MB
- Models: 1-10 GB (depending on models)
- Total: ~1.5-10.5 GB

### MyCopilot++ Complete Bundle
- Ollama + Models: 1.5-10.5 GB
- IDE Files: ~2 MB
- Total: ~1.5-10.5 GB

### 7-Zip Compressed
- Compression: ~30-50% reduction
- Example: 5 GB → 2.5 GB compressed

---

## Advanced Options

### Custom Model Storage

```powershell
# Option 1: Fresh install
.\Build-OllamaOffline.ps1 -ModelStore 'E:\AI-Models'

# Option 2: Existing install
.\Build-MyCopilot-Ollama-Portable.ps1 -ExistingModels 'E:\AI-Models'
```

### Multiple Model Variants

```powershell
$models = @(
    'llama3.2:1b',
    'llama3.2:3b', 
    'qwen2.5-coder:1.5b',
    'qwen2.5-coder:7b',
    'phi3:mini',
    'phi3:medium'
)

.\Build-OllamaOffline.ps1 -ModelList ($models -join ',')
```

### Creating Self-Extracting Archives

Requires 7-Zip CLI:
```powershell
# Install 7-Zip
winget install 7zip.7zip

# Scripts automatically create .7z or .exe if 7z is available
```

---

## Troubleshooting

### "Ollama not found"
- Run `Build-OllamaOffline.ps1` first
- Or install Ollama manually from https://ollama.ai

### "Access denied" / Permission errors
- Run PowerShell as **Administrator**
- Required for MSI installation and system environment variables

### Models not found
- Check path: `$env:USERPROFILE\.ollama\models`
- Or specify with `-ExistingModels` parameter

### 7-Zip archive not created
- Install 7-Zip: `winget install 7zip.7zip`
- Or skip - folder works without compression

### Launcher doesn't start Ollama
- Check if port 11434 is in use: `netstat -ano | findstr 11434`
- Kill existing Ollama: `taskkill /F /IM ollama.exe`

---

## Security Notes

### Running Scripts
```powershell
# Bypass execution policy (current session only)
Set-ExecutionPolicy Bypass -Scope Process -Force
```

### Administrator Rights
- **Required**: MSI installation, environment variables
- **Not required**: Running the portable bundle

### Offline Safety
- No internet connection required after setup
- No data sent to cloud services
- All AI runs locally

---

## Integration with MyCopilot++ IDE

### Automatic Integration
The IDE automatically detects Ollama:
1. Checks `localhost:11434` for running server
2. Falls back to `$env:USERPROFILE\.ollama\models` for offline mode
3. No configuration needed!

### Manual Integration
Set environment variable before launching IDE:
```powershell
$env:OLLAMA_MODELS = 'D:\MyCopilot-Ollama-Portable\models'
pwsh Launch-MyCopilot-Complete.ps1
```

### Model Selection in IDE
- Press `Ctrl+Alt+B` to open AI pane
- All available models shown in dropdown
- Switch between models without restart

---

## Use Cases

### Development on Air-Gapped Systems
- Build bundle on internet-connected PC
- Transfer via USB to air-gapped system
- Full AI-assisted development offline

### USB Development Kit
- Entire dev environment on USB stick
- Plug into any Windows PC
- No installation or admin rights needed (after initial setup)

### Training / Workshops
- Distribute identical environments
- No network dependency
- Consistent experience for all participants

### Traveling / Remote Work
- Work without reliable internet
- Full AI capabilities offline
- Sync models when back online

---

## Next Steps

1. **Choose your approach**:
   - Fresh install → `Build-OllamaOffline.ps1`
   - Existing setup → `Build-MyCopilot-Ollama-Portable.ps1`

2. **Run the script**:
   ```powershell
   # As Administrator
   cd D:\
   pwsh .\Build-MyCopilot-Ollama-Portable.ps1
   ```

3. **Test locally**:
   ```powershell
   cd D:\MyCopilot-Ollama-Portable
   .\Launch-MyCopilot-Offline.ps1
   ```

4. **Go portable**:
   - Copy folder to USB
   - OR use .7z archive
   - Run on any Windows PC!

---

## Summary

You now have **two powerful tools** to create portable, offline-ready AI development environments:

- ✓ **100% Offline** - No internet after setup
- ✓ **Fully Portable** - USB-ready
- ✓ **Complete IDE** - All 3 MyCopilot++ variants
- ✓ **22 AI Models** - Your choice of models
- ✓ **Zero Installation** - Run from anywhere
- ✓ **Production Ready** - Real tools, not demos

**Fiat Compilatio!** Your portable AI IDE awaits! 🚀

