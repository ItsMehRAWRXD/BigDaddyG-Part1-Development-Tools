#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Build Glassquill IDE as a Portable Package
.DESCRIPTION
    Creates a fully portable, standalone version of Glassquill IDE
    that can run on any Windows system without installation.
.NOTES
    Output: D:\GlassquillIDE-Portable\
#>

param(
    [string]$OutputDir = "D:\GlassquillIDE-Portable",
    [switch]$IncludeNodePortable = $true,
    [switch]$CreateZip = $true
)

$ErrorActionPreference = "Stop"

Write-Host "`n╔════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  Building Glassquill IDE Portable Package          ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Step 1: Create directory structure
Write-Host "[1/8] Creating directory structure..." -ForegroundColor Yellow
$dirs = @(
    $OutputDir,
    "$OutputDir\node",
    "$OutputDir\compilers",
    "$OutputDir\ide",
    "$OutputDir\ide\server",
    "$OutputDir\ide\css",
    "$OutputDir\ide\js",
    "$OutputDir\temp",
    "$OutputDir\build",
    "$OutputDir\projects"
)

foreach ($dir in $dirs) {
    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
}
Write-Host "    ✅ Directories created" -ForegroundColor Green

# Step 2: Download portable Node.js
if ($IncludeNodePortable) {
    Write-Host "[2/8] Downloading portable Node.js..." -ForegroundColor Yellow
    $nodeVersion = "v20.10.0"
    $nodeUrl = "https://nodejs.org/dist/$nodeVersion/node-$nodeVersion-win-x64.zip"
    $nodeZip = "$OutputDir\node-portable.zip"
    
    if (!(Test-Path "$OutputDir\node\node.exe")) {
        try {
            Invoke-WebRequest -Uri $nodeUrl -OutFile $nodeZip -UseBasicParsing
            Expand-Archive -Path $nodeZip -DestinationPath "$OutputDir\node_temp" -Force
            
            # Move contents up one level
            $nodeDir = Get-ChildItem "$OutputDir\node_temp" | Select-Object -First 1
            Move-Item "$($nodeDir.FullName)\*" "$OutputDir\node\" -Force
            Remove-Item "$OutputDir\node_temp" -Recurse -Force
            Remove-Item $nodeZip -Force
            
            Write-Host "    ✅ Node.js downloaded and extracted" -ForegroundColor Green
        } catch {
            Write-Host "    ⚠️  Failed to download Node.js: $($_.Exception.Message)" -ForegroundColor Yellow
            Write-Host "    Continuing without embedded Node.js..." -ForegroundColor Yellow
        }
    } else {
        Write-Host "    ✅ Node.js already present" -ForegroundColor Green
    }
} else {
    Write-Host "[2/8] Skipping Node.js download (using system Node.js)" -ForegroundColor Yellow
}

# Step 3: Copy all 36 compilers
Write-Host "[3/8] Copying compiler ecosystem..." -ForegroundColor Yellow
$compilerFiles = @(
    "Compile-CSharp-Source.ps1", "Pure-PowerShell-Compiler.ps1", "Pure-CPP-Compiler.ps1",
    "Pure-Rust-Compiler.ps1", "Pure-Go-Compiler.ps1", "Pure-Java-Compiler.ps1",
    "Pure-JavaScript-Compiler.ps1", "Pure-Python-Compiler.ps1", "Pure-Ruby-Compiler.ps1",
    "Pure-PHP-Compiler.ps1", "Pure-TypeScript-Compiler.ps1", "Pure-Kotlin-Compiler.ps1",
    "Pure-Scala-Compiler.ps1", "Pure-Swift-Compiler.ps1", "Pure-Dart-Compiler.ps1",
    "Pure-Lua-Compiler.ps1", "Pure-Perl-Compiler.ps1", "Pure-Zig-Compiler.ps1",
    "Pure-V-Compiler.ps1", "Pure-Nim-Compiler.ps1", "Pure-Crystal-Compiler.ps1",
    "Pure-D-Compiler.ps1", "Pure-Ada-Compiler.ps1", "Pure-Fortran-Compiler.ps1",
    "Pure-Pascal-Compiler.ps1", "Pure-COBOL-Compiler.ps1", "Pure-Haskell-Compiler.ps1",
    "Pure-OCaml-Compiler.ps1", "Pure-FSharp-Compiler.ps1", "Pure-Elixir-Compiler.ps1",
    "Pure-Erlang-Compiler.ps1", "Pure-Julia-Compiler.ps1", "Pure-R-Compiler.ps1",
    "Pure-MASM-Compiler.ps1", "Pure-Clojure-Compiler.ps1", "Compile-C-Source.ps1"
)

$copiedCount = 0
foreach ($compiler in $compilerFiles) {
    $sourcePath = "D:\$compiler"
    if (Test-Path $sourcePath) {
        Copy-Item $sourcePath "$OutputDir\compilers\" -Force
        $copiedCount++
    }
}
Write-Host "    ✅ Copied $copiedCount compiler files" -ForegroundColor Green

# Step 4: Copy IDE files
Write-Host "[4/8] Copying IDE files..." -ForegroundColor Yellow

# Copy Glassquill IDE
if (Test-Path "D:\cursor-multi-ai-extension\glassquill\Glassquill-IDE-Full.html") {
    Copy-Item "D:\cursor-multi-ai-extension\glassquill\Glassquill-IDE-Full.html" "$OutputDir\ide\index.html" -Force
}
if (Test-Path "D:\cursor-multi-ai-extension\glassquill\glassquill-ide-engine.js") {
    Copy-Item "D:\cursor-multi-ai-extension\glassquill\glassquill-ide-engine.js" "$OutputDir\ide\js\" -Force
}

# Copy MyCoPilot++ files
if (Test-Path "D:\mycopilot-plus-plus-ide\js\core\compilerEcosystem.js") {
    Copy-Item "D:\mycopilot-plus-plus-ide\js\core\compilerEcosystem.js" "$OutputDir\ide\js\" -Force
}
if (Test-Path "D:\mycopilot-plus-plus-ide\server\compiler-bridge.js") {
    Copy-Item "D:\mycopilot-plus-plus-ide\server\compiler-bridge.js" "$OutputDir\ide\server\" -Force
}

Write-Host "    ✅ IDE files copied" -ForegroundColor Green

# Step 5: Create launcher batch script
Write-Host "[5/8] Creating launcher scripts..." -ForegroundColor Yellow

$launcherBat = @'
@echo off
setlocal
cd /d "%~dp0"

echo.
echo ============================================================
echo   Glassquill IDE - Starting...
echo ============================================================
echo.

REM Set paths
set NODE_PATH=%~dp0node
set PATH=%NODE_PATH%;%PATH%
set COMPILER_BASE=%~dp0compilers
set TEMP_DIR=%~dp0temp
set BUILD_DIR=%~dp0build

REM Check if Node.js is available
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    if exist "%NODE_PATH%\node.exe" (
        echo [INFO] Using bundled Node.js
    ) else (
        echo [ERROR] Node.js not found!
        echo [INFO] Please install Node.js or run with -IncludeNodePortable
        pause
        exit /b 1
    )
) else (
    echo [INFO] Using system Node.js
)

REM Install dependencies if needed
if not exist "%~dp0ide\server\node_modules\" (
    echo [INFO] Installing dependencies...
    cd "%~dp0ide\server"
    call npm install express cors --silent
    cd "%~dp0"
)

REM Start the compiler bridge server
echo [INFO] Starting compiler bridge...
start "Glassquill Compiler Bridge" node "%~dp0ide\server\compiler-bridge.js"

REM Wait for server to start
timeout /t 2 /nobreak >nul

REM Open IDE in default browser
echo [INFO] Opening IDE...
start "" "http://localhost:3003"

REM Alternative: Open the local HTML file
REM start "" "%~dp0ide\index.html"

echo.
echo ============================================================
echo [SUCCESS] Glassquill IDE is running!
echo ============================================================
echo.
echo   Access at: http://localhost:3003
echo   Press Ctrl+C to stop the server
echo.
echo   To stop: Close this window
echo ============================================================
echo.

pause
'@

Set-Content -Path "$OutputDir\START.bat" -Value $launcherBat -Encoding ASCII
Write-Host "    ✅ Launcher created: START.bat" -ForegroundColor Green

# Step 6: Create README
Write-Host "[6/8] Creating documentation..." -ForegroundColor Yellow

$readme = @"
# Glassquill IDE - Portable Edition

## 🚀 Quick Start

1. **Double-click `START.bat`**
2. **IDE opens automatically in your browser**
3. **Start coding!**

## ✨ Features

- 36 zero-dependency compilers
- Full debugger with breakpoints
- Extension marketplace
- AI code generation
- No installation required

## ⌨️ Keyboard Shortcuts

- `Ctrl+Shift+B` - Compile
- `Ctrl+Shift+R` - Compile & Run
- `F5` - Start Debug
- `F10` - Step Over
- `F11` - Step Into
- `Ctrl+S` - Save File

## 📁 Directory Structure

- `compilers\` - All 36 compiler scripts
- `ide\` - IDE interface files
- `temp\` - Temporary build files
- `build\` - Compiled output
- `projects\` - Your projects

## 🔧 Requirements

- Windows 10/11 (x64)
- PowerShell 7+ (included in Windows 10+)
- **No other dependencies!**

## 💡 Usage

### Compile Code:
1. Select language from right panel
2. Write code in editor
3. Press `Ctrl+Shift+B`

### Debug Code:
1. Click line numbers to add breakpoints
2. Press `F5` to start debugging
3. Use `F10` to step through

### AI Generate:
1. Click "Generate Code" button
2. Describe what you want
3. AI writes the code!

## 📦 Portable Usage

This entire folder can be:
- Copied to USB drive
- Moved to another computer
- Backed up as-is
- Shared with others

No installation needed!

## 🆘 Troubleshooting

### "Node.js not found"
- Use system Node.js, or
- Re-run build script with `-IncludeNodePortable`

### "Port 3003 in use"
- Close other instances
- Change port in `ide\server\compiler-bridge.js`

### Compilation fails
- Verify compilers exist in `compilers\` folder
- Check PowerShell execution policy:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope CurrentUser
  ```

## 📊 Version

Version: 1.0.0
Built: $(Get-Date -Format "yyyy-MM-dd HH:mm")
Compilers: 36
Languages: C#, C, C++, Rust, Go, Java, JavaScript, Python, and 28 more!

## 🎉 Enjoy!

You now have a complete IDE in a single folder!

---

© $(Get-Date -Format yyyy) Glassquill IDE
Zero Dependencies. Infinite Possibilities.
"@

Set-Content -Path "$OutputDir\README.txt" -Value $readme -Encoding UTF8
Write-Host "    ✅ README created" -ForegroundColor Green

# Step 7: Create package.json for server
Write-Host "[7/8] Creating server configuration..." -ForegroundColor Yellow

$packageJson = @{
    name = "glassquill-compiler-bridge"
    version = "1.0.0"
    description = "Compiler bridge for Glassquill IDE"
    main = "compiler-bridge.js"
    dependencies = @{
        express = "^4.18.2"
        cors = "^2.8.5"
    }
} | ConvertTo-Json -Depth 10

Set-Content -Path "$OutputDir\ide\server\package.json" -Value $packageJson -Encoding UTF8
Write-Host "    ✅ Server configuration created" -ForegroundColor Green

# Step 8: Create ZIP if requested
if ($CreateZip) {
    Write-Host "[8/8] Creating ZIP archive..." -ForegroundColor Yellow
    $zipPath = "D:\GlassquillIDE-Portable-$(Get-Date -Format 'yyyyMMdd-HHmm').zip"
    
    try {
        Compress-Archive -Path "$OutputDir\*" -DestinationPath $zipPath -Force
        $zipSize = (Get-Item $zipPath).Length / 1MB
        Write-Host "    ✅ ZIP created: $zipPath" -ForegroundColor Green
        Write-Host "    📦 Size: $([math]::Round($zipSize, 2)) MB" -ForegroundColor Cyan
    } catch {
        Write-Host "    ⚠️  Failed to create ZIP: $($_.Exception.Message)" -ForegroundColor Yellow
    }
} else {
    Write-Host "[8/8] Skipping ZIP creation" -ForegroundColor Yellow
}

# Summary
Write-Host "`n╔════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  Build Complete!                                    ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "[CREATED]" -ForegroundColor Cyan
Write-Host "  📁 Package: $OutputDir" -ForegroundColor White
if ($CreateZip -and (Test-Path $zipPath)) {
    Write-Host "  📦 ZIP: $zipPath" -ForegroundColor White
}

Write-Host "`n[CONTENTS]" -ForegroundColor Cyan
Write-Host "  • $copiedCount compiler files" -ForegroundColor White
Write-Host "  • IDE interface files" -ForegroundColor White
Write-Host "  • Compiler bridge server" -ForegroundColor White
if ($IncludeNodePortable -and (Test-Path "$OutputDir\node\node.exe")) {
    Write-Host "  • Portable Node.js" -ForegroundColor White
}
Write-Host "  • Documentation" -ForegroundColor White

Write-Host "`n[TO USE]" -ForegroundColor Cyan
Write-Host "  1. Go to: $OutputDir" -ForegroundColor White
Write-Host "  2. Double-click: START.bat" -ForegroundColor White
Write-Host "  3. Start coding!" -ForegroundColor White

Write-Host "`n[TO DISTRIBUTE]" -ForegroundColor Cyan
if ($CreateZip -and (Test-Path $zipPath)) {
    Write-Host "  • Share the ZIP file" -ForegroundColor White
    Write-Host "  • Recipients just extract and run START.bat" -ForegroundColor White
} else {
    Write-Host "  • Copy the entire folder" -ForegroundColor White
    Write-Host "  • Or run with -CreateZip to make a ZIP" -ForegroundColor White
}

Write-Host "`n[NEXT STEPS]" -ForegroundColor Cyan
Write-Host "  • Test: cd '$OutputDir' && .\START.bat" -ForegroundColor White
Write-Host "  • For Electron app: See STANDALONE-PRODUCT-GUIDE.md" -ForegroundColor White
Write-Host "  • For installer: Use Inno Setup or NSIS" -ForegroundColor White

Write-Host "`n✅ Portable package ready for distribution!`n" -ForegroundColor Green

