param(
    [Parameter(Mandatory=$true)]
    [string]$SourceFile,
    
    [string]$OutputFile = "output.exe"
)

Write-Host "[ENHANCED C++ COMPILER]" -ForegroundColor Green
Write-Host "Compiling: $SourceFile" -ForegroundColor Yellow

# Validate source file exists
if (-not (Test-Path $SourceFile)) {
    Write-Host "❌ Source file not found: $SourceFile" -ForegroundColor Red
    exit 1
}

# Read source code
$sourceCode = Get-Content $SourceFile -Raw
if (-not $sourceCode) {
    Write-Host "❌ Failed to read source file or file is empty" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Source code loaded ($($sourceCode.Length) characters)" -ForegroundColor Green

# Create a simple C++ wrapper with only essential includes
$cppCode = @"
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <windowsx.h>
#include <dwmapi.h>
#include <tchar.h>
#include <stdint.h>
#include <vector>
#include <string>
#include <algorithm>
#include <math.h>
#include <fstream>
#include <sstream>
#include <GL/gl.h>
#include <wininet.h>
#include <stdexcept>

#pragma comment(lib, "user32.lib")
#pragma comment(lib, "gdi32.lib")
#pragma comment(lib, "opengl32.lib")
#pragma comment(lib, "dwmapi.lib")
#pragma comment(lib, "wininet.lib")

// Include the actual source code
$sourceCode
"@

# Write to temporary file
$tempFile = "temp_compile.cpp"
try {
    $cppCode | Out-File -FilePath $tempFile -Encoding UTF8
    Write-Host "✅ Generated wrapper code" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to write temporary file: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Function to check if compiler is available
function Test-Compiler {
    param([string]$compiler)
    
    try {
        $null = Get-Command $compiler -ErrorAction Stop
        return $true
    } catch {
        return $false
    }
}

# Function to compile with detailed error reporting
function Invoke-Compilation {
    param(
        [string]$compiler,
        [string]$compilerPath,
        [string]$tempFile,
        [string]$outputFile,
        [string[]]$args
    )
    
    Write-Host "🔨 Trying $compiler..." -ForegroundColor Cyan
    Write-Host "   Command: $compilerPath $($args -join ' ')" -ForegroundColor Gray
    
    try {
        $process = Start-Process -FilePath $compilerPath -ArgumentList $args -Wait -PassThru -NoNewWindow -RedirectStandardError "stderr_$compiler.txt" -RedirectStandardOutput "stdout_$compiler.txt"
        
        # Read error output
        if (Test-Path "stderr_$compiler.txt") {
            $errorOutput = Get-Content "stderr_$compiler.txt" -Raw
            if ($errorOutput) {
                Write-Host "   Error output:" -ForegroundColor Red
                Write-Host "   $errorOutput" -ForegroundColor Red
            }
        }
        
        # Read standard output
        if (Test-Path "stdout_$compiler.txt") {
            $stdOutput = Get-Content "stdout_$compiler.txt" -Raw
            if ($stdOutput) {
                Write-Host "   Output:" -ForegroundColor Gray
                Write-Host "   $stdOutput" -ForegroundColor Gray
            }
        }
        
        if ($process.ExitCode -eq 0 -and (Test-Path $outputFile)) {
            $fileSize = (Get-Item $outputFile).Length
            Write-Host "✅ Compilation successful with $compiler! ($fileSize bytes)" -ForegroundColor Green
            return $true
        } else {
            Write-Host "❌ $compiler compilation failed (exit code: $($process.ExitCode))" -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host "❌ $compiler error: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    } finally {
        # Clean up log files
        Remove-Item "stderr_$compiler.txt" -ErrorAction SilentlyContinue
        Remove-Item "stdout_$compiler.txt" -ErrorAction SilentlyContinue
    }
}

# Try to compile with available compilers
$compiled = $false

# Try MinGW from portable toolchains first
$mingwPath = "D:\portable-toolchains\gcc-portable\bin\x86_64-w64-mingw32-g++.exe"
if (Test-Path $mingwPath) {
    Write-Host "🔍 Found MinGW at: $mingwPath" -ForegroundColor Cyan
    
    # Check if cc1plus exists in the same directory
    $cc1plusPath = "D:\portable-toolchains\gcc-portable\libexec\gcc\x86_64-w64-mingw32\*\cc1plus.exe"
    $cc1plus = Get-ChildItem $cc1plusPath -ErrorAction SilentlyContinue | Select-Object -First 1
    
    if ($cc1plus) {
        Write-Host "✅ Found cc1plus: $($cc1plus.FullName)" -ForegroundColor Green
        $compiled = Invoke-Compilation -compiler "MinGW" -compilerPath $mingwPath -tempFile $tempFile -outputFile $OutputFile -args @("-std=c++17", "-O2", "-o", $OutputFile, $tempFile, "-lopengl32", "-luser32", "-lgdi32", "-ldwmapi", "-lwininet")
    } else {
        Write-Host "❌ MinGW missing cc1plus component" -ForegroundColor Red
    }
}

# Try other compilers if MinGW fails
if (-not $compiled) {
    $compilers = @(
        @{Name="g++"; Args=@("-std=c++17", "-O2", "-o", $OutputFile, $tempFile, "-lopengl32", "-luser32", "-lgdi32", "-ldwmapi", "-lwininet")},
        @{Name="clang++"; Args=@("-std=c++17", "-O2", "-o", $OutputFile, $tempFile, "-lopengl32", "-luser32", "-lgdi32", "-ldwmapi", "-lwininet")},
        @{Name="cl"; Args=@("/EHsc", "/Fe:$OutputFile", $tempFile, "opengl32.lib", "user32.lib", "gdi32.lib", "dwmapi.lib", "wininet.lib")}
    )
    
    foreach ($compiler in $compilers) {
        if (Test-Compiler -compiler $compiler.Name) {
            $compiled = Invoke-Compilation -compiler $compiler.Name -compilerPath $compiler.Name -tempFile $tempFile -outputFile $OutputFile -args $compiler.Args
            if ($compiled) { break }
        } else {
            Write-Host "❌ $($compiler.Name) not found in PATH" -ForegroundColor Red
        }
    }
}

# Try backup compilers if still no success
if (-not $compiled) {
    Write-Host "🔍 Trying backup compilers..." -ForegroundColor Yellow
    
    $backupCompilers = @(
        "D:\Backup\Cursor\User\workspaceStorage\1f9924900806f6b56f7c69b73d6735c7\redhat.java\ss_ws\Desktop_bd9bb26\bin\bin\g++.exe"
    )
    
    foreach ($backupPath in $backupCompilers) {
        if (Test-Path $backupPath) {
            Write-Host "🔍 Found backup compiler: $backupPath" -ForegroundColor Cyan
            $compiled = Invoke-Compilation -compiler "Backup-g++" -compilerPath $backupPath -tempFile $tempFile -outputFile $OutputFile -args @("-std=c++17", "-O2", "-o", $OutputFile, $tempFile, "-lopengl32", "-luser32", "-lgdi32", "-ldwmapi", "-lwininet")
            if ($compiled) { break }
        }
    }
}

# Clean up temp file
Remove-Item $tempFile -ErrorAction SilentlyContinue

if ($compiled) {
    $fileSize = (Get-Item $OutputFile).Length
    Write-Host "🎯 Compilation complete! Output: $OutputFile ($fileSize bytes)" -ForegroundColor Green
    
    # Verify it's not a stub file
    if ($fileSize -lt 1000) {
        Write-Host "⚠️ Warning: Output file is very small ($fileSize bytes) - may be a stub file" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ Compilation failed - no working compiler found" -ForegroundColor Red
    Write-Host "Please ensure one of the following is available:" -ForegroundColor Yellow
    Write-Host "  - MinGW-w64 with complete installation (including cc1plus)" -ForegroundColor White
    Write-Host "  - Visual Studio Build Tools with C++ workload" -ForegroundColor White
    Write-Host "  - LLVM/Clang with complete installation" -ForegroundColor White
    Write-Host "  - Working backup compiler installation" -ForegroundColor White
    exit 1
}
