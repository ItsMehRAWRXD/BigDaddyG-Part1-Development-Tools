# MyCopilot++ IDE - Deployment Guide

## Overview

This guide covers how to distribute MyCopilot++ IDE to end users, teams, or enterprises.

---

## Deployment Methods

### 1. USB Drive Deployment

**Best for: Personal use, multiple computers, no internet**

```powershell
# Build portable version
.\Build-Portable-IDE.ps1

# Copy to USB
Copy-Item -Path "D:\MyCopilot-IDE-Portable" -Destination "E:\" -Recurse

# Done! Plug into any PC and run
```

**Pros:**
- Works on any PC
- No installation
- Fully offline
- Fast deployment

**Steps for Users:**
1. Plug in USB drive
2. Open `MyCopilot-IDE-Portable` folder
3. Double-click `Launch-MyCopilot++.bat`
4. Start coding!

---

### 2. Network Share Deployment

**Best for: Companies, teams, shared access**

```powershell
# Build portable version
.\Build-Portable-IDE.ps1

# Copy to network share
Copy-Item -Path "D:\MyCopilot-IDE-Portable" -Destination "\\Server\Share\Apps\MyCopilot-IDE" -Recurse

# Create shortcut on user desktops
$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut("\\Server\Share\Shortcuts\MyCopilot++ IDE.lnk")
$Shortcut.TargetPath = "\\Server\Share\Apps\MyCopilot-IDE\Launch-MyCopilot++.bat"
$Shortcut.Save()
```

**Pros:**
- Central management
- Easy updates
- Shared settings
- Single source

---

### 3. Installer Deployment

**Best for: Enterprise, MSI packages, Group Policy**

```powershell
# Build installer
npm run build-installer

# Deploy via:
# - Group Policy
# - SCCM
# - Intune
# - Manual install
```

**Installation Options:**
```bash
# Silent install
MyCopilot-IDE-Setup.exe /S

# Custom location
MyCopilot-IDE-Setup.exe /D=C:\CustomPath

# Unattended with log
MyCopilot-IDE-Setup.exe /S /L=C:\install.log
```

---

### 4. Cloud Deployment

**Best for: Remote teams, downloads, updates**

```powershell
# Build portable version
.\Build-Portable-IDE.ps1

# Compress for download
Compress-Archive -Path "D:\MyCopilot-IDE-Portable" -DestinationPath "MyCopilot-IDE-v1.0.0.zip"

# Upload to:
# - Google Drive
# - Dropbox
# - OneDrive
# - Company portal
# - GitHub Releases
```

**Download Instructions:**
1. Download `MyCopilot-IDE-v1.0.0.zip`
2. Extract to desired location
3. Run `Launch-MyCopilot++.bat`

---

## Deployment Scenarios

### Scenario 1: Developer Team (5-50 people)

**Recommended**: Network share + shortcuts

```powershell
# One-time setup (IT admin)
.\Build-Portable-IDE.ps1 -OutputDir "\\FileServer\Apps\MyCopilot-IDE"

# Per-user setup (Group Policy or login script)
New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\Desktop\MyCopilot++ IDE" -Target "\\FileServer\Apps\MyCopilot-IDE\Launch-MyCopilot++.bat"
```

**Benefits:**
- Single installation
- Easy updates (replace folder)
- Shared Ollama models (save space)
- Centralized settings

---

### Scenario 2: Individual Developers

**Recommended**: Portable USB or local install

```powershell
# Option A: USB Drive
.\Build-Portable-IDE.ps1 -OutputDir "E:\MyCopilot-IDE"

# Option B: Local Install
npm run build-installer
# Then run: dist\MyCopilot-IDE-Setup.exe
```

---

### Scenario 3: Offline Environment (Air-gapped)

**Recommended**: Full portable package with all models

```powershell
# Build with all models
.\Build-Portable-IDE.ps1 -OllamaModels "llama3.2:3b,qwen2.5-coder:1.5b,phi3:mini,codellama:7b,mistral:7b"

# Transfer to offline network
Copy-Item -Path "D:\MyCopilot-IDE-Portable" -Destination "\\OfflineServer\Apps"
```

**Package includes:**
- IDE executable
- 5+ AI models
- All backends
- PowerShell toolchain
- Documentation

**No internet needed!**

---

### Scenario 4: Classroom/Training (20-100+ users)

**Recommended**: Pre-configured USB drives

```powershell
# Build once
.\Build-Portable-IDE.ps1

# Clone to multiple USB drives
$usbDrives = @("E:", "F:", "G:", "H:")  # Add all USB drives
foreach ($drive in $usbDrives) {
    Copy-Item -Path "D:\MyCopilot-IDE-Portable" -Destination "$drive\" -Recurse
}
```

**Students:**
1. Receive USB drive
2. Plug into computer
3. Click launcher
4. Complete training exercises

---

## Update Strategies

### Method 1: Replace Entire Folder

```powershell
# Build new version
.\Build-Portable-IDE.ps1 -OutputDir "D:\MyCopilot-IDE-v1.1.0"

# Replace old with new
Remove-Item "\\Server\Share\MyCopilot-IDE" -Recurse -Force
Copy-Item "D:\MyCopilot-IDE-v1.1.0" -Destination "\\Server\Share\MyCopilot-IDE" -Recurse
```

**Users:** Settings preserved in `Data\` folder

### Method 2: Update Script

```powershell
# Create update script (Update-IDE.ps1)
$sourceUrl = "https://your-server.com/MyCopilot-IDE-latest.zip"
$targetPath = "C:\MyCopilot-IDE"

# Download latest
Invoke-WebRequest -Uri $sourceUrl -OutFile "$env:TEMP\ide-update.zip"

# Backup settings
Copy-Item "$targetPath\Data" "$env:TEMP\ide-backup" -Recurse -Force

# Extract update
Expand-Archive "$env:TEMP\ide-update.zip" -DestinationPath $targetPath -Force

# Restore settings
Copy-Item "$env:TEMP\ide-backup\*" "$targetPath\Data" -Recurse -Force
```

### Method 3: Auto-Update (Advanced)

Add to `electron-main.js`:
```javascript
const { autoUpdater } = require('electron-updater');

autoUpdater.setFeedURL({
    provider: 'generic',
    url: 'https://your-server.com/updates'
});

autoUpdater.checkForUpdatesAndNotify();
```

---

## Configuration Management

### Centralized Settings

```powershell
# Create template settings
$settingsTemplate = @"
{
    "theme": "dark",
    "fontSize": 14,
    "aiProvider": "ollama",
    "ollamaModels": ["llama3.2:3b"],
    "companyProxy": "http://proxy.company.com:8080"
}
"@

# Deploy to all users
$settingsTemplate | Out-File "\\Server\Share\MyCopilot-IDE\Data\Settings\default.json"
```

### Group-Specific Configs

```powershell
# Team A: Web developers
Copy-Item "configs\web-dev-settings.json" -Destination "$targetPath\Data\Settings"

# Team B: Python developers
Copy-Item "configs\python-dev-settings.json" -Destination "$targetPath\Data\Settings"
```

---

## Licensing & Compliance

### Open Source Components
- **Electron**: MIT License
- **Monaco Editor**: MIT License
- **Node.js**: MIT License
- **Ollama**: MIT License

**All components are free for commercial use!**

### Enterprise Deployment
```powershell
# Create deployment manifest
$manifest = @{
    Product = "MyCopilot++ IDE"
    Version = "1.0.0"
    LicenseType = "MIT"
    Components = @(
        "Electron 27.0.0 (MIT)",
        "Monaco Editor 0.44.0 (MIT)",
        "Ollama 0.1.0 (MIT)"
    )
    Deployed = Get-Date
    Organization = "Your Company"
}

$manifest | ConvertTo-Json | Out-File "deployment-manifest.json"
```

---

## Security Considerations

### Code Signing (Recommended)

```powershell
# Get code signing certificate
# From: DigiCert, Sectigo, etc.

# Sign executable
signtool.exe sign /f "cert.pfx" /p "password" /t http://timestamp.digicert.com "MyCopilot++.exe"
```

### Checksum Verification

```powershell
# Create checksums
$files = Get-ChildItem "D:\MyCopilot-IDE-Portable" -Recurse -File
$checksums = $files | ForEach-Object {
    [PSCustomObject]@{
        File = $_.FullName
        SHA256 = (Get-FileHash $_.FullName -Algorithm SHA256).Hash
    }
}
$checksums | Export-Csv "checksums.csv"
```

### Network Restrictions

```powershell
# Block external connections (optional)
New-NetFirewallRule -DisplayName "Block Ollama Internet" -Direction Outbound -Program "C:\MyCopilot-IDE\Ollama\ollama.exe" -Action Block
```

---

## Performance Optimization

### Shared Ollama Models

**Save disk space across multiple installs:**

```powershell
# Install models once to network share
$env:OLLAMA_MODELS = "\\FileServer\OllamaModels"
ollama pull llama3.2:3b

# Point all IDEs to shared location
# In Launch-MyCopilot++.bat:
set OLLAMA_MODELS=\\FileServer\OllamaModels
```

**Savings:**
- 1 model = 2GB
- 10 users = 20GB saved
- 100 users = 200GB saved!

---

## Monitoring & Analytics (Optional)

### Usage Tracking

```javascript
// Add to ide-core.js
const analytics = {
    startTime: Date.now(),
    filesOpened: 0,
    linesWritten: 0
};

// Send to company dashboard
setInterval(() => {
    fetch('https://analytics.company.com/ide-stats', {
        method: 'POST',
        body: JSON.stringify(analytics)
    });
}, 3600000); // Every hour
```

---

## Support & Documentation

### User Guide

Include in package:
- `README.md` - Quick start
- `USER-GUIDE.md` - Full manual
- `TROUBLESHOOTING.md` - Common issues
- `KEYBOARD-SHORTCUTS.pdf` - Reference

### Help Desk Setup

```powershell
# Create support info file
@"
# MyCopilot++ IDE Support

**IT Help Desk**: helpdesk@company.com
**Phone**: 555-1234
**Internal Wiki**: https://wiki.company.com/mycopilot

## Quick Fixes
1. Restart IDE
2. Run Shutdown-MyCopilot++.ps1
3. Delete Data\cache folder
4. Reinstall from \\FileServer\Apps

## Log Files
- IDE: Data\logs\ide.log
- Ollama: Data\logs\ollama.log
- Backends: Data\logs\backend.log
"@ | Out-File "D:\MyCopilot-IDE-Portable\SUPPORT.md"
```

---

## Rollback Plan

```powershell
# Always keep previous version
Copy-Item "\\FileServer\MyCopilot-IDE" -Destination "\\FileServer\MyCopilot-IDE-v1.0.0-backup" -Recurse

# If update fails, rollback:
Remove-Item "\\FileServer\MyCopilot-IDE" -Recurse -Force
Copy-Item "\\FileServer\MyCopilot-IDE-v1.0.0-backup" -Destination "\\FileServer\MyCopilot-IDE" -Recurse
```

---

## Summary

### Recommended Deployment Matrix

| Users | Method | Time | Cost |
|-------|--------|------|------|
| 1-5 | USB/Local | 10 min | $0 |
| 5-50 | Network Share | 30 min | $0 |
| 50-500 | Installer + GPO | 2 hours | $0 |
| 500+ | MSI + SCCM | 1 day | $0 |

**All methods are FREE!**

---

**Ready to deploy?** 🚀

Run: `.\Build-Portable-IDE.ps1` and share with your team!

