# MyCopilot-IDE Recovery Guide

## Table of Contents
1. [Quick Recovery](#quick-recovery)
2. [Build Issues](#build-issues)
3. [Troubleshooting](#troubleshooting)
4. [Maintenance](#maintenance)
5. [Emergency Procedures](#emergency-procedures)
6. [System Requirements](#system-requirements)

---

## Quick Recovery

### Automated Recovery Script
Use the automated recovery script for most common issues:

```powershell
# Full recovery (recommended for most issues)
.\Build-Recovery.ps1 -RecoveryType Full -Force

# Specific recovery types
.\Build-Recovery.ps1 -RecoveryType Dependencies  # Fix npm/node issues
.\Build-Recovery.ps1 -RecoveryType Config        # Fix configuration files
.\Build-Recovery.ps1 -RecoveryType Clean         # Clean build artifacts
```

### Manual Quick Fix
If the automated script fails:

```powershell
# 1. Clean everything
Remove-Item node_modules -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item package-lock.json -Force -ErrorAction SilentlyContinue
npm cache clean --force

# 2. Reinstall dependencies
npm install

# 3. Test the build
npx electron-builder --win --x64
```

---

## Build Issues

### Common Build Failures

#### 1. Node.js/npm Issues
**Symptoms:**
- `npm install` fails
- Module not found errors
- Version conflicts

**Solutions:**
```powershell
# Check Node.js version (requires 16.x or higher)
node --version

# Clear npm cache
npm cache clean --force

# Delete and reinstall node_modules
Remove-Item node_modules -Recurse -Force
npm install

# If still failing, try with legacy peer deps
npm install --legacy-peer-deps
```

#### 2. Electron Builder Issues
**Symptoms:**
- Build process hangs
- Missing dependencies in build
- Code signing errors

**Solutions:**
```powershell
# Rebuild native modules
npm rebuild

# Clear electron cache
Remove-Item "$env:LOCALAPPDATA\electron" -Recurse -Force -ErrorAction SilentlyContinue

# Build with verbose output
npx electron-builder --win --x64 --publish=never --config.compression=store
```

#### 3. PowerShell Module Issues
**Symptoms:**
- UnifiedAgentProcessor module fails to load
- PowerShell execution policy errors
- Module import errors

**Solutions:**
```powershell
# Set execution policy
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Test module loading
Import-Module .\UnifiedAgentProcessor-Fixed.psm1 -Force

# If module is corrupted, restore from backup
Copy-Item .\backups\UnifiedAgentProcessor-Fixed.psm1 .\ -Force
```

### Build Environment Setup

#### Prerequisites Check
```powershell
# Run this to verify your environment
function Test-BuildEnvironment {
    $issues = @()
    
    # Check Node.js
    try {
        $nodeVersion = node --version
        if ([version]($nodeVersion -replace 'v','') -lt [version]'16.0.0') {
            $issues += "Node.js version $nodeVersion is too old (need 16.x+)"
        }
    } catch {
        $issues += "Node.js not installed or not in PATH"
    }
    
    # Check npm
    try {
        npm --version | Out-Null
    } catch {
        $issues += "npm not available"
    }
    
    # Check PowerShell version
    if ($PSVersionTable.PSVersion.Major -lt 5) {
        $issues += "PowerShell version too old (need 5.0+)"
    }
    
    # Check execution policy
    if ((Get-ExecutionPolicy) -eq 'Restricted') {
        $issues += "PowerShell execution policy is Restricted"
    }
    
    if ($issues.Count -eq 0) {
        Write-Host "✓ Build environment is ready" -ForegroundColor Green
    } else {
        Write-Host "✗ Build environment issues:" -ForegroundColor Red
        $issues | ForEach-Object { Write-Host "  - $_" -ForegroundColor Yellow }
    }
}

Test-BuildEnvironment
```

---

## Troubleshooting

### Application Won't Start

#### 1. Electron Main Process Issues
**Check:**
```powershell
# Test electron main file
node electron-main.js
```

**Common fixes:**
- Verify `electron-main.js` exists and is valid
- Check `package.json` main entry points to correct file
- Ensure all required modules are installed

#### 2. PowerShell Integration Issues
**Check:**
```powershell
# Test PowerShell module directly
Import-Module .\UnifiedAgentProcessor-Fixed.psm1 -Force
$processor = [UnifiedAgentProcessor]::new()
$processor.TestConnection()
```

**Common fixes:**
- Verify PowerShell execution policy
- Check module file permissions
- Ensure .NET Framework is installed

#### 3. UI/Renderer Issues
**Check:**
- Open Developer Tools in the app (Ctrl+Shift+I)
- Look for JavaScript errors in console
- Verify `index.html` loads correctly

### Performance Issues

#### High Memory Usage
```powershell
# Monitor memory usage
Get-Process -Name "MyCopilot*" | Select-Object Name, WorkingSet, PagedMemorySize
```

**Solutions:**
- Restart the application periodically
- Clear application cache
- Check for memory leaks in custom code

#### Slow Response Times
**Diagnostics:**
- Enable verbose logging in PowerShell module
- Monitor network connections
- Check disk I/O performance

### Network/API Issues

#### Connection Problems
```powershell
# Test network connectivity
Test-NetConnection -ComputerName "api.openai.com" -Port 443
Test-NetConnection -ComputerName "api.anthropic.com" -Port 443
```

#### API Key Issues
- Verify API keys are correctly configured
- Check key permissions and quotas
- Test keys with simple API calls

---

## Maintenance

### Regular Maintenance Tasks

#### Weekly
```powershell
# Update dependencies (check for security updates)
npm audit
npm update

# Clean temporary files
Remove-Item "$env:TEMP\MyCopilot*" -Recurse -Force -ErrorAction SilentlyContinue

# Backup configuration
Copy-Item config.json "backups\config-$(Get-Date -Format 'yyyy-MM-dd').json"
```

#### Monthly
```powershell
# Full dependency refresh
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json -Force
npm install

# Clean all caches
npm cache clean --force
Remove-Item "$env:LOCALAPPDATA\electron" -Recurse -Force -ErrorAction SilentlyContinue

# Update Electron
npm update electron electron-builder
```

### Backup Procedures

#### Critical Files to Backup
```powershell
# Create backup directory
$backupDir = "backups\$(Get-Date -Format 'yyyy-MM-dd-HHmm')"
New-Item -ItemType Directory -Path $backupDir -Force

# Backup critical files
$criticalFiles = @(
    'package.json',
    'electron-main.js',
    'index.html',
    'UnifiedAgentProcessor-Fixed.psm1',
    'Setup-UnifiedAgent.ps1',
    'config.json'
)

foreach ($file in $criticalFiles) {
    if (Test-Path $file) {
        Copy-Item $file "$backupDir\" -Force
    }
}

Write-Host "Backup created in $backupDir"
```

#### Restore from Backup
```powershell
# List available backups
Get-ChildItem backups -Directory | Sort-Object Name -Descending

# Restore from specific backup
$backupDate = "2024-01-15-1430"  # Replace with actual backup date
Copy-Item "backups\$backupDate\*" .\ -Force
```

### Log Management

#### Enable Detailed Logging
```powershell
# Add to electron-main.js for debugging
process.env.ELECTRON_ENABLE_LOGGING = true;
process.env.ELECTRON_LOG_LEVEL = 'debug';
```

#### Log Locations
- Application logs: `%APPDATA%\MyCopilot-IDE\logs\`
- Electron logs: `%APPDATA%\MyCopilot-IDE\logs\main.log`
- PowerShell logs: Check Windows Event Viewer

---

## Emergency Procedures

### Complete System Reset

#### Nuclear Option (Last Resort)
```powershell
# WARNING: This will delete ALL local changes and configurations

# 1. Stop all MyCopilot processes
Get-Process -Name "*MyCopilot*" -ErrorAction SilentlyContinue | Stop-Process -Force

# 2. Remove all application data
Remove-Item "$env:APPDATA\MyCopilot-IDE" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item "$env:LOCALAPPDATA\MyCopilot-IDE" -Recurse -Force -ErrorAction SilentlyContinue

# 3. Clean project directory
Remove-Item node_modules -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item package-lock.json -Force -ErrorAction SilentlyContinue
Get-ChildItem -Directory -Filter "build-*" | Remove-Item -Recurse -Force

# 4. Clear all caches
npm cache clean --force
Remove-Item "$env:LOCALAPPDATA\electron" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item "$env:LOCALAPPDATA\npm-cache" -Recurse -Force -ErrorAction SilentlyContinue

# 5. Reinstall everything
npm install

# 6. Rebuild application
npx electron-builder --win --x64
```

### Recovery from Corrupted Installation

#### Symptoms
- Application crashes on startup
- Missing or corrupted files
- Dependency conflicts

#### Recovery Steps
```powershell
# 1. Backup current state (if possible)
$timestamp = Get-Date -Format "yyyy-MM-dd-HHmm"
New-Item -ItemType Directory -Path "emergency-backup-$timestamp" -Force
Copy-Item *.json, *.js, *.html, *.psm1, *.ps1 "emergency-backup-$timestamp\" -ErrorAction SilentlyContinue

# 2. Use automated recovery
.\Build-Recovery.ps1 -RecoveryType Full -Force

# 3. If automated recovery fails, manual recovery
Remove-Item node_modules, package-lock.json -Recurse -Force -ErrorAction SilentlyContinue
npm cache clean --force
npm install --no-optional --no-audit

# 4. Verify critical files exist
$criticalFiles = @('electron-main.js', 'index.html', 'UnifiedAgentProcessor-Fixed.psm1')
foreach ($file in $criticalFiles) {
    if (-not (Test-Path $file)) {
        Write-Warning "Critical file missing: $file"
        # Restore from backup if available
        if (Test-Path "emergency-backup-$timestamp\$file") {
            Copy-Item "emergency-backup-$timestamp\$file" .\ -Force
        }
    }
}

# 5. Test the recovery
.\Test-Agent-Fixed.ps1
```

---

## System Requirements

### Minimum Requirements
- **OS:** Windows 10 (64-bit) or Windows 11
- **Node.js:** Version 16.x or higher
- **PowerShell:** Version 5.0 or higher
- **RAM:** 4GB minimum, 8GB recommended
- **Disk Space:** 2GB free space
- **.NET Framework:** 4.7.2 or higher

### Recommended Environment
- **OS:** Windows 11 (latest updates)
- **Node.js:** Latest LTS version
- **PowerShell:** PowerShell 7.x
- **RAM:** 16GB or more
- **Disk Space:** 10GB free space (for builds and caches)
- **Antivirus:** Exclude project directory from real-time scanning

### Development Tools
```powershell
# Install recommended global packages
npm install -g electron
npm install -g electron-builder
npm install -g npm-check-updates

# Verify installation
electron --version
electron-builder --version
ncu --version
```

---

## Support and Resources

### Getting Help
1. **Check this recovery guide first**
2. **Run automated diagnostics:** `.\Build-Recovery.ps1 -RecoveryType Full`
3. **Review logs** in `%APPDATA%\MyCopilot-IDE\logs\`
4. **Check USER-GUIDE.md** for detailed usage instructions

### Common Error Codes
- **Exit Code 1:** General build failure
- **Exit Code 2:** Missing dependencies
- **Exit Code 3:** Configuration error
- **Exit Code 4:** PowerShell module error

### Emergency Contacts
- **Project Repository:** Check for latest updates and known issues
- **Documentation:** USER-GUIDE.md, API-GUIDE.md
- **Logs:** Always include relevant log files when reporting issues

---

*Last Updated: $(Get-Date -Format 'yyyy-MM-dd')*
*Recovery Guide Version: 1.0*