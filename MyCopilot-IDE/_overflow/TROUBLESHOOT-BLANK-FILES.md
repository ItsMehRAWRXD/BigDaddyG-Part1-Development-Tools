# 🔧 Troubleshooting: Blank Files in Editor

## Problem
IDE opens, but when you try to open files, they show as blank.

## Likely Causes
1. Monaco Editor not loading
2. File reading not working
3. Tab/Editor initialization issue
4. DevTools console has errors

---

## Quick Fix Steps

### Step 1: Open DevTools
In the IDE window:
- Press **F12** to open Developer Tools
- Check the **Console** tab for errors
- Look for red error messages

### Step 2: Common Errors to Look For

#### Monaco Not Loaded
```
Error: monaco is not defined
Error: Cannot read property 'editor' of undefined
```
**Fix**: Monaco CDN might be blocked or slow

#### File Reading Errors
```
Error: electronAPI is not defined
Error: Failed to read file
```
**Fix**: IPC bridge not working

#### Editor Not Initialized
```
Error: editor not initialized
Error: Cannot call 'setValue' of null
```
**Fix**: Editor creation timing issue

---

## Diagnostic Commands

### Check if IDE is running:
```powershell
Get-Process -Name "MyCopilot-IDE"
```

### Check Monaco load status:
Open DevTools (F12) in IDE, type in Console:
```javascript
// Check if Monaco is loaded
typeof monaco

// Should return "object" if loaded
// Should return "undefined" if not loaded
```

### Check ElectronAPI:
```javascript
// Check if Electron bridge works
typeof window.electronAPI

// Should return "object"
```

### Check IDE initialization:
```javascript
// Check if IDE core is initialized
typeof window.ide

// Should return "object"
window.ideReady

// Should return true
```

---

## Solutions

### Solution 1: Force Monaco Reload
1. Close IDE
2. Clear Electron cache:
   ```powershell
   Remove-Item -Path "$env:APPDATA\mycopilot-ide" -Recurse -Force
   ```
3. Rebuild and launch:
   ```powershell
   cd D:\MyCopilot-IDE
   .\BUILD-AND-LAUNCH.ps1
   ```

### Solution 2: Use Unpacked Version
Instead of the portable EXE, use the unpacked version:
```powershell
Start-Process "D:\MyCopilot-IDE\build-latest\win-unpacked\MyCopilot-IDE.exe"
```

### Solution 3: Check Network/CDN
Monaco loads from CDN. Check if your network blocks it:
1. Open DevTools (F12)
2. Go to **Network** tab
3. Reload page (Ctrl+R)
4. Look for failed requests to `cdn.jsdelivr.net`

If blocked, we need to bundle Monaco locally.

### Solution 4: Wait for Initialization
The loading overlay should show "Loading Monaco Editor...". If it disappears too fast:
1. The init might have failed silently
2. Check console for errors
3. Try waiting 10-15 seconds after IDE opens

---

## Emergency Fix: Bundle Monaco Locally

If CDN is blocked, bundle Monaco locally:

```powershell
# Download Monaco
cd D:\MyCopilot-IDE
mkdir monaco-editor-local
cd monaco-editor-local
# Download from: https://github.com/microsoft/monaco-editor/releases

# Then update MyCopilot-Complete-IDE.html to use local Monaco
```

---

## What to Tell Me

Please report:
1. **What errors appear in DevTools Console** (F12 → Console tab)
2. **Network tab status** (F12 → Network tab - any red/failed requests?)
3. **Result of these commands in Console**:
   ```javascript
   typeof monaco
   typeof window.electronAPI  
   typeof window.ide
   window.ideReady
   ```

This will help me pinpoint the exact issue!

