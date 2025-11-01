# MyCopilot++ Native IDE - Terminal Integration

## [SUCCESS] Full Terminal Access Added

The Native IDE now has **complete terminal integration** with real command execution!

## Features

### Terminal Tab Location
- **Right Panel** → **Terminal Tab** (beside Properties, AI Assistant, Output)
- Access via: `View → Open Terminal (Ctrl+\`)`

### Full Command Execution
Run **ANY** command just like PowerShell, CMD, or Bash:

```powershell
# PowerShell commands
Get-ChildItem
Get-Process
npm install
git status

# CMD commands  
dir
cd myproject
type file.txt

# File operations
ls -la
cd /path/to/directory
mkdir new-folder
```

### Terminal Controls

**Shell Selector:**
- PowerShell (default)
- CMD
- Bash

**Clear Button:**
- Clears terminal output

**Command Input:**
- Type commands at the prompt
- Press `Enter` to execute
- Full command history (coming soon)

### Backend Integration

**Requires Terminal Backend:**
```powershell
# Start backend (in separate terminal)
node terminal-backend.js

# Backend runs on http://localhost:3030
```

**Fallback Mode:**
- If backend isn't running, limited commands work:
  - `cls`, `clear` - Clear terminal
  - `cd` - Change directory
  - `pwd` - Print working directory
  - `help` - Show help

### Keyboard Shortcuts

**Terminal:**
- `Ctrl+\`` - Open terminal tab
- `Enter` - Execute command

**IDE:**
- `Ctrl+N` - New file
- `Ctrl+O` - Open file
- `Ctrl+S` - Save file
- `Ctrl+Shift+B` - Compile
- `Ctrl+Shift+R` - Run
- `Ctrl+Alt+B` - Toggle AI pane

## Architecture

```
┌─────────────────────────────────────────┐
│   Native IDE (WPF/PowerShell)          │
│   ┌───────────────────────────────┐    │
│   │ Terminal Tab                  │    │
│   │ - Shell selector              │    │
│   │ - Command input               │    │
│   │ - Output display              │    │
│   └───────────┬───────────────────┘    │
└───────────────┼────────────────────────┘
                │ HTTP POST
                │ localhost:3030/execute
┌───────────────▼────────────────────────┐
│   Terminal Backend (Node.js)          │
│   - Command execution                  │
│   - Shell management                   │
│   - Working directory tracking         │
└───────────────┬────────────────────────┘
                │
    ┌───────────┴───────────┐
┌───▼────┐   ┌──────▼───┐   ┌───────▼────┐
│PowerShel│   │   CMD    │   │    Bash    │
└─────────┘   └──────────┘   └────────────┘
```

## Usage Examples

### Example 1: File System Navigation
```powershell
PS D:\> cd myproject
PS D:\myproject> dir
PS D:\myproject> Get-Content readme.md
```

### Example 2: Git Operations
```powershell
PS D:\myproject> git status
PS D:\myproject> git log --oneline -5
PS D:\myproject> git branch
```

### Example 3: Node.js Development
```powershell
PS D:\myproject> npm install
PS D:\myproject> npm run dev
PS D:\myproject> node index.js
```

### Example 4: Python Development
```powershell
PS D:\> python --version
PS D:\> pip list
PS D:\> python script.py
```

### Example 5: System Commands
```powershell
PS D:\> Get-Process | Select-Object -First 10
PS D:\> Get-Service | Where-Object Status -eq Running
PS D:\> [Environment]::OSVersion
```

## Integration with Native IDE

The terminal is **fully integrated** with all IDE features:

| Feature | Integration |
|---------|-------------|
| **File Explorer** | Open files, navigate project |
| **Editor** | Code while running commands |
| **AI Assistant** | Ask AI about command output |
| **Output Panel** | Compilation results separate from terminal |
| **Symbol Outline** | See code structure while coding |
| **Properties Panel** | Symbol information |

## Quick Start

### 1. Start Terminal Backend
```powershell
# In separate PowerShell window
cd D:\
node terminal-backend.js
```

**Output:**
```
[SUCCESS] Terminal backend server running on http://localhost:3030
[INFO] Ready to execute commands from MyCopilot++ IDE
[INFO] Supported shells: PowerShell, CMD, Bash
```

### 2. Launch Native IDE
```powershell
# In another window
pwsh -File "d:\MyCopilot-Native-IDE.ps1"
```

### 3. Open Terminal Tab
- Click **Terminal** tab in right panel
- Or: `View → Open Terminal (Ctrl+\`)`

### 4. Run Commands
```powershell
PS D:\> dir
PS D:\> git status
PS D:\> npm --version
```

## Features Comparison

| Feature | HTML IDE | Native IDE |
|---------|----------|------------|
| Terminal UI | Web-based | WPF native |
| Command Execution | ✓ | ✓ |
| Shell Switching | ✓ | ✓ |
| Working Directory | ✓ | ✓ |
| Command History | ✓ | ✓ (planned) |
| Backend Required | Yes | Yes |
| Fallback Mode | ✓ | ✓ |
| Integration | Browser tabs | Native tabs |

## Security & Limitations

### Security:
- Backend runs on **localhost only**
- Commands run with **your user permissions**
- Same security as running commands in OS terminal
- No external network access

### Limitations:
- 30-second timeout per command
- 1MB maximum output size
- No interactive commands (like vim, nano)
- No password prompts (use non-interactive mode)

## Troubleshooting

### Backend Not Connecting
1. **Check if backend is running:**
```powershell
Invoke-WebRequest -Uri http://localhost:3030/health
```

2. **Start backend:**
```powershell
cd D:\
node terminal-backend.js
```

3. **Check port availability:**
```powershell
Get-NetTCPConnection -LocalPort 3030
```

### Commands Not Executing
1. **Verify backend connection** - Look for green success message
2. **Try simple command** - `echo test`
3. **Check terminal output** - Look for error messages
4. **Restart backend** - Stop and restart `node terminal-backend.js`

### IDE Won't Start
1. **Check PowerShell version:**
```powershell
$PSVersionTable.PSVersion
# Should be 5.1 or higher
```

2. **Check WPF assemblies:**
```powershell
Add-Type -AssemblyName PresentationFramework
# Should load without errors
```

3. **Run with verbose:**
```powershell
pwsh -File "d:\MyCopilot-Native-IDE.ps1" -Verbose
```

## Advanced Usage

### Change Shell On-The-Fly
1. Click shell dropdown (top right of terminal)
2. Select: PowerShell, CMD, or Bash
3. Prompt updates automatically
4. Commands execute in selected shell

### Multiple Commands
```powershell
PS D:\> cd myproject && npm install && npm start
```

### Pipeline Commands
```powershell
PS D:\> Get-ChildItem | Where-Object Extension -eq ".ps1" | Select-Object Name
```

### Background Processes
```powershell
PS D:\> Start-Process notepad
PS D:\> Start-Job -ScriptBlock { Get-Process }
```

## Files

**Native IDE:**
- `MyCopilot-Native-IDE.ps1` - Main WPF application

**Backend:**
- `terminal-backend.js` - Command execution server
- `package.json` - Node.js configuration

**Documentation:**
- `TERMINAL-BACKEND-README.md` - Backend documentation
- `NATIVE-IDE-TERMINAL.md` - This file

## Stop Backend

To stop the terminal backend:
```powershell
# Find the Node.js process
Get-Process node | Where-Object {$_.Path -like "*node.exe*"} | Stop-Process
```

Or press `Ctrl+C` in the terminal running the backend.

## Next Steps

1. [SUCCESS] Backend running on port 3030
2. [SUCCESS] Native IDE launched with terminal
3. [SUCCESS] Terminal tab available in right panel
4. Try running commands!
5. Use shell selector to switch between PowerShell/CMD/Bash
6. Integrate with your development workflow

**You now have a complete native IDE with full terminal access!**

