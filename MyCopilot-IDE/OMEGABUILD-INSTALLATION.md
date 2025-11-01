# OmegaBuild Installation & Quick Start

## What is OmegaBuild?

A **universal PowerShell build system** that provides three simple commands for all 37 languages in the RawrZ IDE Glass ecosystem:

```powershell
Build-Language  <file> [-OutDir <dir>] [-Force]
Test-Language   <file> [-OutDir <dir>]
Watch-Language  <file> [-OutDir <dir>]
```

### Key Features
- [SUCCESS] **One command to build them all** - Same syntax for C, Rust, Python, Haskell, COBOL, etc.
- [SUCCESS] **LSP Integration** - 9 languages get automatic IntelliSense in VS Code
- [SUCCESS] **Constitutional Logging** - All builds logged to Archivum Omega
- [SUCCESS] **Authenticode Signing** - Windows binaries automatically signed
- [SUCCESS] **Cross-Platform** - Works on Windows, Linux, macOS
- [SUCCESS] **File Watcher** - Auto-rebuild on save

---

## Installation

### Step 1: Create Module Directory

**Windows (PowerShell 7):**
```powershell
$modulePath = "$HOME\Documents\PowerShell\Modules\OmegaBuild"
New-Item -Path $modulePath -ItemType Directory -Force
```

**Windows (PowerShell 5.1):**
```powershell
$modulePath = "$HOME\Documents\WindowsPowerShell\Modules\OmegaBuild"
New-Item -Path $modulePath -ItemType Directory -Force
```

**Linux/macOS:**
```powershell
$modulePath = "$HOME/.local/share/powershell/Modules/OmegaBuild"
New-Item -Path $modulePath -ItemType Directory -Force
```

### Step 2: Copy Module File

```powershell
Copy-Item "D:\OmegaBuild.psm1" -Destination $modulePath -Force
```

### Step 3: Import Module

```powershell
Import-Module OmegaBuild -Force
```

### Step 4: Verify Installation

```powershell
Get-OmegaBuildInfo
```

You should see:
```
=== OmegaBuild - Universal Constitutional Compiler ===
Version: 1.0.0
Supported Languages: 37
LSP-Enabled Languages: 9
Manual Languages: 28
```

### Step 5: Add to PowerShell Profile (Optional)

To auto-load on every PowerShell session:

```powershell
# Edit profile
notepad $PROFILE

# Add this line:
Import-Module OmegaBuild
```

---

## Quick Start Examples

### Example 1: Build Rust

```powershell
# Create a Rust file
@"
fn main() {
    println!("Hello from OmegaBuild!");
}
"@ | Set-Content main.rs

# Build it
Build-Language .\main.rs

# Output:
# [BUILD] Building main.rs (Systems family)
# [BUILD] LSP Support: YES - Full IntelliSense
# [BUILD] Output: .\bin\main.exe
# [SUCCESS] Compilation complete: .\bin\main.exe
# [CONSTITUTIONAL] Cryptographic signature applied
# [ARCHIVUM] Logged to eternal ledger: .\bin\.omega\main_20250111T153045.json

# Test it
Test-Language .\main.rs

# Output:
# [TEST] Testing main.rs
# [TEST] Artifact: .\bin\main.exe
# Hello from OmegaBuild!
# [SUCCESS] Test execution complete
```

### Example 2: Build Python

```powershell
# Create Python file
@"
print("Hello from OmegaBuild!")
print("Constitutional Python execution!")
"@ | Set-Content hello.py

# Build and test
Build-Language .\hello.py
Test-Language .\hello.py
```

### Example 3: Build Kotlin (Manual - no LSP)

```powershell
# Create Kotlin file
@"
fun main() {
    println("Hello from OmegaBuild!")
}
"@ | Set-Content hello.kt

# Build it
Build-Language .\hello.kt

# Output shows:
# [BUILD] LSP Support: Manual - Constitutional wrapper
```

### Example 4: Watch Mode (Auto-rebuild)

```powershell
# Start watching (rebuilds on every save)
Watch-Language .\main.rs

# Output:
# [WATCH] Watching D:\main.rs for changes...
# [WATCH] Press Ctrl+C to stop
# [2025-01-11T15:30:45] Change detected - rebuilding...
# [BUILD] Building main.rs...
```

### Example 5: Batch Build Multiple Files

```powershell
# Build all C# files
Get-ChildItem *.cs | Build-Language -OutDir .\dist

# Build all Python files
Get-ChildItem *.py | Build-Language -Force
```

---

## VS Code Integration

### Step 1: Create Tasks Configuration

Create `.vscode\tasks.json` in your project folder:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Omega: Build",
      "type": "shell",
      "command": "pwsh",
      "args": [
        "-NoProfile",
        "-Command",
        "Build-Language '${file}'"
      ],
      "group": {
        "kind": "build",
        "isDefault": true
      },
      "presentation": {
        "reveal": "always",
        "panel": "dedicated",
        "focus": false,
        "clear": true
      },
      "problemMatcher": []
    },
    {
      "label": "Omega: Test",
      "type": "shell",
      "command": "pwsh",
      "args": [
        "-NoProfile",
        "-Command",
        "Test-Language '${file}'"
      ],
      "group": {
        "kind": "test",
        "isDefault": true
      },
      "presentation": {
        "reveal": "always",
        "panel": "dedicated"
      },
      "problemMatcher": []
    },
    {
      "label": "Omega: Build & Test",
      "dependsOn": ["Omega: Build", "Omega: Test"],
      "dependsOrder": "sequence",
      "group": "build"
    },
    {
      "label": "Omega: Watch",
      "type": "shell",
      "command": "pwsh",
      "args": [
        "-NoProfile",
        "-Command",
        "Watch-Language '${file}'"
      ],
      "isBackground": true,
      "presentation": {
        "reveal": "always",
        "panel": "dedicated"
      },
      "problemMatcher": []
    }
  ]
}
```

### Step 2: Keyboard Shortcuts

Add to `.vscode\keybindings.json`:

```json
[
  {
    "key": "ctrl+shift+b",
    "command": "workbench.action.tasks.runTask",
    "args": "Omega: Build"
  },
  {
    "key": "f5",
    "command": "workbench.action.tasks.runTask",
    "args": "Omega: Build & Test"
  },
  {
    "key": "ctrl+shift+t",
    "command": "workbench.action.tasks.runTask",
    "args": "Omega: Test"
  }
]
```

### Step 3: Use in VS Code

1. Open any supported source file (`.rs`, `.go`, `.py`, etc.)
2. Press **Ctrl+Shift+B** to build
3. Press **F5** to build and test
4. View output in integrated terminal

---

## Archivum Omega Log Format

Every build creates a JSON log in `bin\.omega\`:

```json
{
  "Source": "D:\\main.rs",
  "OutFile": "D:\\bin\\main.exe",
  "Language": "rs",
  "Family": "Systems",
  "LSP": true,
  "Success": true,
  "Message": "Build succeeded",
  "Millis": 2345,
  "TimeUtc": "2025-01-11T15:30:45.1234567Z",
  "Machine": "DESKTOP-ABC123",
  "User": "developer",
  "Signed": true,
  "Constitutional": true
}
```

### Query Logs with PowerShell

```powershell
# Find all successful builds
Get-ChildItem .\bin\.omega\*.json | ForEach-Object {
    Get-Content $_ | ConvertFrom-Json
} | Where-Object Success -eq $true

# Find builds in last hour
Get-ChildItem .\bin\.omega\*.json | Where-Object {
    $_.CreationTime -gt (Get-Date).AddHours(-1)
}

# Calculate average build time by language
Get-ChildItem .\bin\.omega\*.json | ForEach-Object {
    Get-Content $_ | ConvertFrom-Json
} | Group-Object Language | ForEach-Object {
    [PSCustomObject]@{
        Language = $_.Name
        AvgTime  = ($_.Group.Millis | Measure-Object -Average).Average
        Builds   = $_.Count
    }
}
```

---

## Language Support Matrix

### LSP-Enabled (9) - Full IntelliSense in VS Code

| Language | Extension | Build Output | Notes |
|----------|-----------|--------------|-------|
| C | `.c` | `.exe` | MSVC or GCC |
| C++ | `.cpp` | `.exe` | MSVC or G++ |
| C# | `.cs` | `.exe` | .NET SDK required |
| Rust | `.rs` | `.exe` | Cargo required |
| Go | `.go` | `.exe` | Go toolchain |
| Java | `.java` | `.class` | JDK required |
| TypeScript | `.ts` | `.js` | TSC required |
| Python | `.py` | `.pyc` | Python 3 |
| Ruby | `.rb` | `.rb` | Ruby runtime |
| PHP | `.php` | `.php` | PHP runtime |

### Manual (28) - Constitutional Wrapper

All other languages use transparent PowerShell wrappers with:
- Constitutional logging
- Authenticode signing (Windows)
- Archivum Omega integration
- Same Build/Test/Watch commands

---

## Troubleshooting

### Module Not Found

```powershell
# Check module path
$env:PSModulePath -split ';'

# Manually import
Import-Module D:\OmegaBuild.psm1 -Force
```

### Compiler Not Found

```powershell
# Check if compiler is in PATH
Get-Command rustc -ErrorAction SilentlyContinue
Get-Command go -ErrorAction SilentlyContinue

# Add compiler to PATH or install it
```

### Authenticode Signing Fails

This is normal if you don't have a code signing certificate. The build will still succeed, just without cryptographic signature.

To get a certificate:
- **For testing**: Create self-signed cert with `New-SelfSignedCertificate`
- **For production**: Purchase from DigiCert, GlobalSign, etc.

### Watch-Language Doesn't Work

Make sure PowerShell can create FileSystemWatcher:
```powershell
# Test
$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $PWD
$watcher.EnableRaisingEvents = $true
```

---

## Advanced Usage

### Custom Output Directory

```powershell
Build-Language .\main.rs -OutDir .\release\windows
```

### Force Rebuild

```powershell
Build-Language .\main.rs -Force
```

### Pipeline Processing

```powershell
# Build all Rust files
Get-ChildItem -Recurse -Filter *.rs | Build-Language

# Build only modified today
Get-ChildItem *.go | Where-Object {
    $_.LastWriteTime -gt (Get-Date).Date
} | Build-Language
```

### Export Build Logs

```powershell
# Export last 100 builds to CSV
Get-ChildItem .\bin\.omega\*.json | Select-Object -Last 100 | ForEach-Object {
    Get-Content $_ | ConvertFrom-Json
} | Export-Csv builds.csv -NoTypeInformation
```

---

## Integration with RawrZ IDE Glass

OmegaBuild is designed to work seamlessly with the web-based RawrZ IDE:

1. **IDE generates code** → Save to file
2. **OmegaBuild compiles** → `Build-Language`
3. **Logs appear in Archivum Omega** → View in IDE
4. **Binary is signed** → Constitutional guarantee

### Future Integration (Planned)

- IDE triggers `Build-Language` via backend API
- Real-time build output in IDE terminal
- Archivum Omega viewer in IDE
- One-click deploy to Azure/AWS

---

## Performance Notes

- **Rust**: 2-5 seconds (release mode)
- **Go**: 1-2 seconds
- **C#**: 2-3 seconds (.NET 8)
- **Python**: <100ms (bytecode compilation)
- **TypeScript**: 1-2 seconds

Logs add ~50ms overhead per build (negligible).

---

## Constitutional Guarantees

Every `Build-Language` invocation ensures:

1. **Transparency** - Full command logged
2. **Explainability** - JSON log with all metadata
3. **Eternal Memory** - Archivum Omega never forgets
4. **Cryptographic Integrity** - Binaries signed when possible
5. **Democratic Access** - Same commands for all languages

🕯️ **Fiat Compilatio. Fiat Memoria. Fiat Ω.**

---

## Next Steps

1. Install the module
2. Try the quick start examples
3. Set up VS Code integration
4. Explore Archivum Omega logs
5. Build something amazing in any of 37 languages!

**From Assembly to Zig - One command compiles them all!**

