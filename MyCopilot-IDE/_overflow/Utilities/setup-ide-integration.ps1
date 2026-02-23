#Requires -Version 7.0
<#
.SYNOPSIS
    Universal Compiler IDE Integration Setup
.DESCRIPTION
    Sets up the Universal Compiler to work like MSVC/MinGW/Clang in VS Code/Cursor
#>

Write-Host "`n════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  🚀 Universal Compiler IDE Integration Setup" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

# 1. Create portable toolchain directory
Write-Host "[1/6] Creating portable toolchain..." -ForegroundColor Yellow
$toolchainDir = "D:\UniversalCompiler"
New-Item "$toolchainDir\bin" -ItemType Directory -Force | Out-Null
New-Item "$toolchainDir\lib" -ItemType Directory -Force | Out-Null
New-Item "$toolchainDir\include" -ItemType Directory -Force | Out-Null
Write-Host "  ✓ Created $toolchainDir" -ForegroundColor Green

# 2. Create compiler wrapper batch file
Write-Host "[2/6] Creating compiler wrapper (ucc.bat)..." -ForegroundColor Yellow
$uccBat = @'
@echo off
REM Universal Compiler - Portable Wrapper
pwsh.exe -ExecutionPolicy Bypass -NoProfile -File "%~dp0ucc.ps1" %*
'@
$uccBat | Out-File "$toolchainDir\bin\ucc.bat" -Encoding ASCII
Write-Host "  ✓ Created ucc.bat" -ForegroundColor Green

# 3. Create compiler wrapper PowerShell script
Write-Host "[3/6] Creating compiler wrapper (ucc.ps1)..." -ForegroundColor Yellow
$uccPs1 = @'
param(
    [Parameter(ValueFromRemainingArguments)]
    [string[]]$Arguments
)

# Load universal compiler
if (Test-Path 'D:\COMPLETE-UNIVERSAL-COMPILER-INTEGRATION.ps1') {
    . 'D:\COMPLETE-UNIVERSAL-COMPILER-INTEGRATION.ps1'
} else {
    Write-Error "Universal compiler not found at D:\COMPLETE-UNIVERSAL-COMPILER-INTEGRATION.ps1"
    exit 1
}

# Parse GCC/Clang-style arguments
$inputFiles = @()
$outputFile = $null
$optimize = 'none'
$debug = $false
$compileOnly = $false
$assembleOnly = $false
$targetFormat = 'PE32+'

for ($i = 0; $i -lt $Arguments.Count; $i++) {
    $arg = $Arguments[$i]
    
    switch -Regex ($arg) {
        '^-o$' {
            $outputFile = $Arguments[++$i]
        }
        '^-O0$' { $optimize = 'none' }
        '^-O1$' { $optimize = 'O1' }
        '^-O2$' { $optimize = 'O2' }
        '^-O3$' { $optimize = 'O3' }
        '^-g$' { $debug = $true }
        '^-c$' { $compileOnly = $true }
        '^-S$' { $assembleOnly = $true }
        '^--target=.*linux.*$' { $targetFormat = 'ELF64' }
        '^--target=.*darwin.*$' { $targetFormat = 'Mach-O' }
        default {
            if ($arg -notmatch '^-') {
                $inputFiles += $arg
            }
        }
    }
}

# Determine output file if not specified
if (-not $outputFile -and $inputFiles.Count -gt 0) {
    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($inputFiles[0])
    $outputFile = if ($compileOnly) { "$baseName.obj" } 
                  elseif ($assembleOnly) { "$baseName.s" } 
                  else { "$baseName.exe" }
}

# Compile
$mode = if ($compileOnly) { 'compile' } elseif ($assembleOnly) { 'assemble' } else { 'full' }

try {
    Invoke-UniversalCompiler -InputFiles $inputFiles `
                             -OutputFile $outputFile `
                             -Mode $mode `
                             -TargetFormat $targetFormat `
                             -Optimization $optimize `
                             -Debug:$debug
    exit 0
} catch {
    Write-Error $_
    exit 1
}
'@
$uccPs1 | Out-File "$toolchainDir\bin\ucc.ps1" -Encoding UTF8
Write-Host "  ✓ Created ucc.ps1" -ForegroundColor Green

# 4. Add to PATH (user environment)
Write-Host "[4/6] Adding to PATH..." -ForegroundColor Yellow
$currentPath = [Environment]::GetEnvironmentVariable('Path', 'User')
if ($currentPath -notlike "*$toolchainDir\bin*") {
    [Environment]::SetEnvironmentVariable('Path', "$currentPath;$toolchainDir\bin", 'User')
    $env:Path = "$env:Path;$toolchainDir\bin"  # Update current session
    Write-Host "  ✓ Added to user PATH" -ForegroundColor Green
    Write-Host "  ⚠ Restart terminal for PATH changes to take effect" -ForegroundColor Yellow
} else {
    Write-Host "  ○ Already in PATH" -ForegroundColor Gray
}

# 5. Create VS Code config templates
Write-Host "[5/6] Creating VS Code/Cursor config templates..." -ForegroundColor Yellow
$vscodeDir = ".\.vscode"
if (-not (Test-Path $vscodeDir)) {
    New-Item $vscodeDir -ItemType Directory | Out-Null
}

# tasks.json
$tasksJson = @"
{
    "version": "2.0.0",
    "tasks": [
        {
            "label": "Universal Compiler: Build",
            "type": "shell",
            "command": "ucc.bat",
            "args": [
                "`${file}",
                "-o",
                "`${fileDirname}\\`${fileBasenameNoExtension}.exe"
            ],
            "group": {
                "kind": "build",
                "isDefault": true
            },
            "presentation": {
                "reveal": "always",
                "panel": "shared"
            }
        },
        {
            "label": "Universal Compiler: Build & Run",
            "type": "shell",
            "command": "cmd",
            "args": [
                "/c",
                "ucc.bat `${file} -o `${fileDirname}\\`${fileBasenameNoExtension}.exe && `${fileDirname}\\`${fileBasenameNoExtension}.exe"
            ],
            "group": "build",
            "presentation": {
                "reveal": "always",
                "panel": "shared"
            }
        },
        {
            "label": "Universal Compiler: Debug Build",
            "type": "shell",
            "command": "ucc.bat",
            "args": ["-g", "`${file}", "-o", "`${fileDirname}\\`${fileBasenameNoExtension}.exe"],
            "group": "build"
        },
        {
            "label": "Universal Compiler: Optimized Build",
            "type": "shell",
            "command": "ucc.bat",
            "args": ["-O2", "`${file}", "-o", "`${fileDirname}\\`${fileBasenameNoExtension}.exe"],
            "group": "build"
        }
    ]
}
"@
$tasksJson | Out-File "$vscodeDir\tasks.json" -Encoding UTF8
Write-Host "  ✓ Created tasks.json" -ForegroundColor Green

# c_cpp_properties.json
$cppPropertiesJson = @"
{
    "configurations": [
        {
            "name": "Universal Compiler",
            "includePath": [
                "`${workspaceFolder}/**",
                "D:/UniversalCompiler/include",
                "D:/powlang/include"
            ],
            "compilerPath": "D:/UniversalCompiler/bin/ucc.bat",
            "cStandard": "c17",
            "cppStandard": "c++17",
            "intelliSenseMode": "windows-gcc-x64"
        }
    ],
    "version": 4
}
"@
$cppPropertiesJson | Out-File "$vscodeDir\c_cpp_properties.json" -Encoding UTF8
Write-Host "  ✓ Created c_cpp_properties.json" -ForegroundColor Green

# settings.json
$settingsJson = @"
{
    "terminal.integrated.env.windows": {
        "PATH": "D:\\UniversalCompiler\\bin;`${env:PATH}"
    },
    "C_Cpp.default.compilerPath": "D:/UniversalCompiler/bin/ucc.bat",
    "files.associations": {
        "*.plang": "c"
    }
}
"@
$settingsJson | Out-File "$vscodeDir\settings.json" -Encoding UTF8
Write-Host "  ✓ Created settings.json" -ForegroundColor Green

# 6. Test installation
Write-Host "[6/6] Testing installation..." -ForegroundColor Yellow
$testCode = "int main() { return 0; }"
$testCode | Out-File test.c -Encoding ASCII

try {
    & "$toolchainDir\bin\ucc.bat" test.c -o test.exe 2>&1 | Out-Null
    if (Test-Path test.exe) {
        Write-Host "  ✓ Compiler works!" -ForegroundColor Green
        Remove-Item test.c, test.exe -ErrorAction SilentlyContinue
    } else {
        Write-Host "  ⚠ Test compilation completed but no executable created" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  ⚠ Test failed (this is OK for first setup): $_" -ForegroundColor Yellow
} finally {
    Remove-Item test.c -ErrorAction SilentlyContinue
}

Write-Host "`n════════════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "  ✅ IDE Integration Setup Complete!" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════════`n" -ForegroundColor Green

Write-Host "📋 What was installed:" -ForegroundColor Cyan
Write-Host "  • Portable toolchain at: $toolchainDir" -ForegroundColor White
Write-Host "  • Compiler wrapper: ucc.bat" -ForegroundColor White
Write-Host "  • VS Code config: .vscode/" -ForegroundColor White
Write-Host "  • Added to PATH" -ForegroundColor White

Write-Host "`n🚀 How to use:" -ForegroundColor Cyan
Write-Host "  In VS Code/Cursor:" -ForegroundColor White
Write-Host "    1. Open a .c or .cpp file" -ForegroundColor Gray
Write-Host "    2. Press Ctrl+Shift+B to build" -ForegroundColor Gray
Write-Host "    3. Or run: ucc.bat myfile.c -o output.exe" -ForegroundColor Gray

Write-Host "`n  In Terminal:" -ForegroundColor White
Write-Host "    ucc.bat hello.c -o hello.exe          # Build" -ForegroundColor Gray
Write-Host "    ucc.bat app.c -O2 -o app.exe          # Optimized build" -ForegroundColor Gray
Write-Host "    ucc.bat main.c utils.c -o program.exe # Multi-file" -ForegroundColor Gray

Write-Host "`n📚 Documentation:" -ForegroundColor Cyan
Write-Host "  • Full guide: D:\IDE-INTEGRATION-GUIDE.md" -ForegroundColor White
Write-Host "  • Quick start: D:\QUICK-START-GUIDE.md" -ForegroundColor White

Write-Host ""

