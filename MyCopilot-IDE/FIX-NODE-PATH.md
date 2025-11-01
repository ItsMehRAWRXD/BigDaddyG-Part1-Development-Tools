# 🔧 Fix: "spawn node ENOENT" Error

## Problem
The IDE can't find Node.js when starting backend services (Git, Search, Debugger).

## Solution 1: Quick Fix (Use Electron's Node.js)

**The backends are already embedded!** They use Electron's built-in Node.js.

### Just Rebuild and Run:
```powershell
cd D:\MyCopilot-IDE
npm run build

# Then run
cd dist\win-unpacked
.\MyCopilot-IDE.exe
```

**The backends will start automatically using Electron's Node.js!**

---

## Solution 2: Temporary Fix (If Still Fails)

### Add Node.js to System PATH:

```powershell
# Add Node.js to PATH for current session
$env:PATH += ";C:\Program Files\nodejs\"

# Then run IDE
cd D:\MyCopilot-IDE\dist\win-unpacked
.\MyCopilot-IDE.exe
```

### Or Permanently:
```powershell
# Run as Administrator
[Environment]::SetEnvironmentVariable(
    "Path",
    "$env:PATH;C:\Program Files\nodejs\",
    [System.EnvironmentVariableTarget]::Machine
)
```

---

## Solution 3: IDE Without Backends (Minimal Mode)

If backends keep failing, the IDE still works! Just without:
- ❌ Git integration
- ❌ Advanced search
- ❌ Advanced debugging

**Everything else works fine!**

---

## Solution 4: Verify Backends Are Working

### Check if backends started:
```powershell
# Check if services are running
netstat -ano | findstr "3001 3002 3003"

# You should see ports in use
```

### Test backend manually:
```powershell
# Start Git backend manually
cd D:\MyCopilot-IDE
node git-backend.js

# If it starts, backends work!
# Press Ctrl+C to stop
```

---

## What's Happening

**The Electron app:**
1. Tries to start `git-backend.js`
2. Tries to start `search-backend.js`  
3. Tries to start `debugger-backend.js`
4. Each needs Node.js to run

**The Error:**
- Electron can't find `node.exe` in PATH
- So it can't spawn the backend processes

**The Fix:**
- Electron HAS Node.js built-in
- We use `process.execPath` (Electron's Node.js)
- Backends start automatically!

---

## Quick Test

```powershell
# 1. Rebuild
cd D:\MyCopilot-IDE
npm run build

# 2. Run
cd dist\win-unpacked
.\MyCopilot-IDE.exe

# 3. Check backends
# Open IDE → F12 (DevTools)
# Look for: "[Electron] Starting backend: git-backend.js"
```

**If you see those messages, backends are working!**

---

## Still Not Working?

### Option A: Use IDE Without Backends
The IDE works great without them! You just won't have:
- Git integration
- Advanced file search
- Advanced debugging

**But you still have:**
- ✅ Full file editor
- ✅ Terminal
- ✅ File browser
- ✅ AI chat (if Ollama running)
- ✅ All 40+ other features!

### Option B: Start Backends Manually
```powershell
# Terminal 1: Git backend
cd D:\MyCopilot-IDE
node git-backend.js

# Terminal 2: Search backend
cd D:\MyCopilot-IDE
node search-backend.js

# Terminal 3: Debugger backend
cd D:\MyCopilot-IDE
node debugger-backend.js

# Terminal 4: Run IDE
cd dist\win-unpacked
.\MyCopilot-IDE.exe
```

---

## The Real Fix (For Distribution)

When you run:
```powershell
.\Build-Portable-IDE.ps1
```

It creates a complete package that:
- ✅ Bundles all backends
- ✅ Uses Electron's Node.js
- ✅ No external Node.js needed
- ✅ Everything just works!

---

## Summary

### Quick Fix:
```powershell
cd D:\MyCopilot-IDE && npm run build
cd dist\win-unpacked && .\MyCopilot-IDE.exe
```

### If That Doesn't Work:
```powershell
# Add Node.js to PATH temporarily
$env:PATH += ";C:\Program Files\nodejs\"

# Then run
.\MyCopilot-IDE.exe
```

### Best Solution:
```powershell
# Build complete portable package
cd D:\MyCopilot-IDE
.\Build-Portable-IDE.ps1

# Run it
cd D:\MyCopilot-IDE-Portable
.\Launch-MyCopilot++.bat
```

**This handles everything for you!** ✅

---

**Status**: 🟡 Known Issue  
**Impact**: Low (IDE still works)  
**Fix**: Use portable package  
**Workaround**: Add Node.js to PATH

