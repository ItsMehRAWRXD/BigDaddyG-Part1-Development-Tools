# MyCopilot++ IDE - Full Terminal Access

## [SUCCESS] Terminal Backend Running

Your IDE now has **full terminal access** just like using PowerShell, CMD, or Bash directly from your OS!

## Quick Start

### 1. Start Terminal Backend (Required for command execution)
```powershell
node terminal-backend.js
```

The backend runs on `http://localhost:3030` and enables real command execution.

### 2. Open MyCopilot++ IDE
```powershell
Start-Process "d:\MyCopilot-IDE-Complete.html"
```

## Terminal Features

### Full Command Execution
Run **ANY** command just like in your OS terminal:

**PowerShell Commands:**
```powershell
Get-ChildItem
Get-Process
npm install
git status
dotnet run
```

**CMD Commands:**
```cmd
dir
cd myproject
npm start
```

**File System Operations:**
```bash
ls -la
cd /path/to/directory
mkdir new-folder
cat file.txt
```

### Terminal Controls

**Built-in Commands:**
- `cls` or `clear` - Clear terminal output
- `pwd` - Print working directory
- `cd <path>` - Change directory
- `exit` - Close session
- `help` - Show help

**Buttons:**
- **Clear** - Clears terminal output
- **Change Shell** - Switches between PowerShell, CMD, Bash

### Keyboard Shortcuts

**Terminal:**
- `Enter` - Execute command
- `Up Arrow` - Previous command (history)
- `Down Arrow` - Next command (history)

**Navigation:**
- `Ctrl+N` - New blank editor tab
- `Ctrl+W` - Close current tab
- `Ctrl+S` - Save file
- `Ctrl+Alt+B` - Toggle AI pane

## How It Works

### Architecture:
```
┌─────────────────────────────────────┐
│   MyCopilot++ IDE (Browser)         │
│   - Terminal UI                     │
│   - Command input                   │
│   - Output display                  │
└────────────┬────────────────────────┘
             │ HTTP (localhost:3030)
             │
┌────────────▼────────────────────────┐
│   Terminal Backend (Node.js)        │
│   - Command execution               │
│   - Shell management                │
│   - Working directory tracking      │
└────────────┬────────────────────────┘
             │
    ┌────────┴────────┐
    │                 │
┌───▼────┐   ┌───────▼────┐   ┌──────▼─────┐
│PowerShell│   │    CMD    │   │    Bash    │
└─────────┘   └───────────┘   └────────────┘
```

### Features:
1. **Real Command Execution** - Not simulated, actual OS commands
2. **Working Directory Tracking** - cd commands update your location
3. **Multi-Shell Support** - PowerShell, CMD, Bash
4. **Command History** - Navigate with arrow keys
5. **Full Output** - stdout, stderr, and exit codes
6. **Safety** - 30-second timeout, 1MB output limit

## Usage Examples

### Example 1: File System Navigation
```powershell
PS D:\> cd myproject
PS D:\myproject> dir
PS D:\myproject> cat readme.md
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

## Fallback Mode

If the backend is **not running**, the terminal operates in fallback mode:
- Basic commands work (clear, cd, pwd, help)
- File system commands show instructions to start backend
- No command execution (for safety)

## Security & Limitations

### Security:
- Backend runs on **localhost only**
- No external network access
- Commands run with **your user permissions**
- Same security as running commands in your OS terminal

### Limitations:
- 30-second timeout per command
- 1MB maximum output size
- No interactive commands (like vim, nano)
- No password prompts (use non-interactive mode)

## Troubleshooting

### Backend Won't Start
```powershell
# Check if port 3030 is in use
Get-NetTCPConnection -LocalPort 3030

# Kill process if needed
Stop-Process -Id <PID>

# Restart backend
node terminal-backend.js
```

### Backend Not Connecting
1. Ensure backend is running: `http://localhost:3030/health`
2. Check firewall settings
3. Verify Node.js is installed: `node --version`

### Commands Not Executing
1. Check terminal output for errors
2. Verify backend connection (green success message)
3. Try simple command first: `echo test`

## Integration with IDE

The terminal is **fully integrated** with:
- **File Explorer** - Open files directly
- **Editor** - See your project while running commands
- **AI Assistant** - Ask AI about command output
- **Settings Panel** - Configure IDE while coding

## Advanced Usage

### Change Shell
Click "Change Shell" button to cycle between:
1. PowerShell (default)
2. CMD
3. Bash (if Git Bash or WSL installed)

### Multiple Commands
```powershell
PS D:\> cd myproject && npm install && npm start
```

### Pipeline Commands
```powershell
PS D:\> Get-ChildItem | Where-Object Extension -eq ".js" | Select-Object Name
```

### Background Processes
```powershell
PS D:\> Start-Process notepad
PS D:\> Start-Job -ScriptBlock { Get-Process }
```

## Files

**Frontend:**
- `MyCopilot-IDE-Complete.html` - Main IDE with terminal UI

**Backend:**
- `terminal-backend.js` - Command execution server
- `package.json` - Node.js project configuration

## Stop Terminal Backend

To stop the backend server:
```powershell
# Press Ctrl+C in the terminal running node
# Or kill the process:
Get-Process node | Where-Object {$_.MainWindowTitle -like "*terminal-backend*"} | Stop-Process
```

## Next Steps

1. [SUCCESS] Backend running on port 3030
2. [SUCCESS] IDE launched with full terminal
3. Try running commands in the terminal!
4. Use "Browse File System" to open any file
5. Toggle panels (Explorer, Terminal, AI) as needed

**You now have a complete IDE with real terminal access!**

