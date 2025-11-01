# MyCopilot++ IDE - Build Instructions

## Overview

MyCopilot++ IDE is built on **Electron** (just like VS Code, Cursor, Atom), which means it can be packaged into:
- **Standalone .exe** (portable, no installation)
- **Windows Installer** (.exe installer)
- **Cross-platform builds** (Windows, macOS, Linux)

---

## Quick Build

### 1. Build Standalone Portable IDE

**Simplest option - runs from anywhere, no installation:**

```powershell
# Full portable build with Ollama
.\Build-Portable-IDE.ps1

# Quick build (skip Ollama)
.\Build-Portable-IDE.ps1 -SkipOllama

# Custom output location
.\Build-Portable-IDE.ps1 -OutputDir "E:\MyPortableIDE"
```

**Output**: `D:\MyCopilot-IDE-Portable\` folder containing:
- `Launch-MyCopilot++.bat` - Click to run!
- `App\MyCopilot++.exe` - The IDE
- `Ollama\` - Offline AI models
- `Backends\` - Services
- `Data\` - Settings & workspaces

### 2. Build Windows Installer

**Professional installer (like Visual Studio):**

```powershell
cd D:\MyCopilot-IDE
npm run build-installer
```

**Output**: `dist\MyCopilot-IDE-Setup-1.0.0.exe`
- Installs to Program Files
- Creates Start Menu shortcuts
- Adds to Windows Apps
- Uninstaller included

### 3. Build Just the .exe

**Electron app only (no Ollama):**

```powershell
cd D:\MyCopilot-IDE
npm run build
```

**Output**: `dist\win-unpacked\MyCopilot-IDE.exe`

---

## Build Options

### Option 1: Portable Exe (Recommended)
```powershell
.\Build-Portable-IDE.ps1
```

**Pros:**
- No installation needed
- Run from USB drive
- All data in one folder
- Includes Ollama AI
- Easy to backup/move

**Use Case:**
- Quick deployment
- Multiple PCs
- No admin rights needed

### Option 2: Windows Installer
```powershell
npm run build-installer
```

**Pros:**
- Professional installation
- Start Menu integration
- File associations
- Auto-updates support

**Use Case:**
- Permanent installation
- Company deployment
- End users

### Option 3: Both!
```powershell
# Build installer
npm run build

# Then create portable
.\Build-Portable-IDE.ps1 -SkipBuild
```

---

## What Gets Built

### Electron App Structure
```
dist/
├── win-unpacked/           # Unpacked application
│   ├── MyCopilot-IDE.exe  # Main executable
│   ├── resources/          # App resources
│   │   └── app.asar       # Packaged app code
│   └── locales/            # Translations
├── MyCopilot-IDE-Setup.exe     # Installer
└── MyCopilot-IDE-Portable.exe  # Portable version
```

### Portable Package Structure
```
MyCopilot-IDE-Portable/
├── Launch-MyCopilot++.bat      # Quick launcher
├── Launch-MyCopilot++.ps1      # PowerShell launcher
├── Shutdown-MyCopilot++.ps1    # Stop all services
├── README.md                    # User guide
├── App/                         # IDE application
│   └── MyCopilot++.exe         # Main executable
├── Ollama/                      # Offline AI
│   ├── ollama.exe              # Ollama runtime
│   └── models/                 # AI models
├── Backends/                    # Node.js services
│   ├── git-backend.js
│   ├── search-backend.js
│   └── debugger-backend.js
├── PowerShell/                  # Compiler toolchain
└── Data/                        # User data
    ├── Settings/               # IDE settings
    ├── Workspaces/             # Projects
    └── Extensions/             # Plugins
```

---

## Advanced Build Options

### Custom Icon
1. Create `icon.ico` (256x256)
2. Place in `D:\MyCopilot-IDE\`
3. Rebuild

### Code Signing (Optional)
```json
// In electron-package.json > build > win
"certificateFile": "path/to/cert.pfx",
"certificatePassword": "password"
```

### Multi-Platform Build
```powershell
# Windows
npm run build -- --win

# macOS (requires Mac)
npm run build -- --mac

# Linux
npm run build -- --linux
```

### Minimize Build Size
```powershell
# Exclude PowerShell toolchain
.\Build-Portable-IDE.ps1 -SkipPowerShell

# Exclude Ollama
.\Build-Portable-IDE.ps1 -SkipOllama

# Minimal build
npm run build -- --x64 --dir
```

---

## Size Estimates

| Component | Size |
|-----------|------|
| Electron IDE | ~150 MB |
| Ollama + 1 model | ~1.5 GB |
| Ollama + 3 models | ~4 GB |
| PowerShell toolchain | ~50 MB |
| Backends | ~5 MB |
| **Total Portable** | **~4.2 GB** |

---

## Distribution

### Share Portable Version
1. Build portable package
2. Zip entire folder: `Compress-Archive -Path D:\MyCopilot-IDE-Portable -DestinationPath MyCopilot-IDE.zip`
3. Upload to cloud/USB
4. Users extract and run `Launch-MyCopilot++.bat`

### Share Installer
1. Build installer
2. Share `dist\MyCopilot-IDE-Setup-1.0.0.exe`
3. Users run installer
4. Done!

### Auto-Updates (Advanced)
Use `electron-updater` in `electron-main.js`:
```javascript
const { autoUpdater } = require('electron-updater');
autoUpdater.checkForUpdatesAndNotify();
```

---

## Troubleshooting

### Build Fails
```powershell
# Clear cache and rebuild
Remove-Item -Recurse -Force node_modules, dist
npm install
npm run build
```

### Electron-builder Not Found
```powershell
npm install --save-dev electron-builder
```

### Node.js Not Found
Install Node.js from: https://nodejs.org/

### Ollama Download Fails
```powershell
# Manual install
# 1. Download from https://ollama.com
# 2. Install to default location
# 3. Run build script
.\Build-Portable-IDE.ps1
```

---

## Comparison with Other IDEs

| IDE | Technology | Portable? |
|-----|------------|-----------|
| **MyCopilot++** | Electron | ✅ Yes |
| **VS Code** | Electron | ✅ Yes |
| **Cursor** | Electron | ✅ Yes |
| **Visual Studio 2022** | Native C++ | ❌ No |
| **JetBrains** | Java/Kotlin | ⚠️ Limited |

**MyCopilot++ uses the SAME technology as VS Code and Cursor!**

---

## Performance Tips

### Faster Startup
- Use SSD for portable folder
- Pre-start backends
- Disable unused extensions

### Reduce Memory
- Close unused tabs
- Disable minimap if not needed
- Use memory profiler

### Smaller Package
- Remove unused Ollama models
- Exclude PowerShell toolchain
- Use ASAR compression

---

## Next Steps

1. **Build**: `.\Build-Portable-IDE.ps1`
2. **Test**: Run `Launch-MyCopilot++.bat`
3. **Share**: Zip and distribute!

---

## Questions?

**Q: Can I run this on Linux/Mac?**  
A: Yes! Change `--win` to `--linux` or `--mac` in build command.

**Q: How big is the download?**  
A: ~150MB without Ollama, ~4GB with AI models.

**Q: Does it need internet?**  
A: No! Fully offline once built (except extension marketplace).

**Q: Can I customize it?**  
A: Absolutely! Edit any `.js`, `.html`, `.css` file and rebuild.

**Q: Is it free?**  
A: Yes! Open source, use anywhere.

---

**Happy Building!** 🚀

