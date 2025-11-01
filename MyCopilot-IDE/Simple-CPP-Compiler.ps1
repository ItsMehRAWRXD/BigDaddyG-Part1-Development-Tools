param(
    [Parameter(Mandatory=$true)]
    [string]$SourceFile,
    
    [string]$OutputFile = "output.exe"
)

Write-Host "[SIMPLE C++ COMPILER]" -ForegroundColor Green
Write-Host "Compiling: $SourceFile" -ForegroundColor Yellow

# Read source code
$sourceCode = Get-Content $SourceFile -Raw
if (-not $sourceCode) {
    Write-Host "❌ Failed to read source file" -ForegroundColor Red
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
$cppCode | Out-File -FilePath $tempFile -Encoding UTF8

Write-Host "✅ Generated wrapper code" -ForegroundColor Green

# Try to compile with available compilers
$compiled = $false

# Try MinGW from portable toolchains
$mingwPath = "D:\portable-toolchains\gcc-portable\bin\x86_64-w64-mingw32-g++.exe"
if (Test-Path $mingwPath) {
    Write-Host "🔨 Trying MinGW compiler..." -ForegroundColor Cyan
    try {
        $process = Start-Process -FilePath $mingwPath -ArgumentList @("-std=c++17", "-O2", "-o", $OutputFile, $tempFile, "-lopengl32", "-luser32", "-lgdi32", "-ldwmapi", "-lwininet") -Wait -PassThru -NoNewWindow
        
        if ($process.ExitCode -eq 0 -and (Test-Path $OutputFile)) {
            Write-Host "✅ Compilation successful with MinGW!" -ForegroundColor Green
            $compiled = $true
        } else {
            Write-Host "❌ MinGW compilation failed (exit code: $($process.ExitCode))" -ForegroundColor Red
        }
    } catch {
        Write-Host "❌ MinGW error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Try other compilers if MinGW fails
if (-not $compiled) {
    $compilers = @("g++", "clang++", "cl")
    
    foreach ($compiler in $compilers) {
        Write-Host "🔨 Trying $compiler..." -ForegroundColor Cyan
        try {
            if ($compiler -eq "cl") {
                # Visual Studio compiler
                $process = Start-Process -FilePath $compiler -ArgumentList @("/EHsc", "/Fe:$OutputFile", $tempFile, "opengl32.lib", "user32.lib", "gdi32.lib", "dwmapi.lib", "wininet.lib") -Wait -PassThru -NoNewWindow
            } else {
                # g++ or clang++
                $process = Start-Process -FilePath $compiler -ArgumentList @("-std=c++17", "-O2", "-o", $OutputFile, $tempFile, "-lopengl32", "-luser32", "-lgdi32", "-ldwmapi", "-lwininet") -Wait -PassThru -NoNewWindow
            }
            
            if ($process.ExitCode -eq 0 -and (Test-Path $OutputFile)) {
                Write-Host "✅ Compilation successful with $compiler!" -ForegroundColor Green
                $compiled = $true
                break
            } else {
                Write-Host "❌ $compiler compilation failed (exit code: $($process.ExitCode))" -ForegroundColor Red
            }
        } catch {
            Write-Host "❌ $compiler error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

# Clean up temp file
Remove-Item $tempFile -ErrorAction SilentlyContinue

if ($compiled) {
    $fileSize = (Get-Item $OutputFile).Length
    Write-Host "✅ Compilation complete! Output: $OutputFile ($fileSize bytes)" -ForegroundColor Green
} else {
    Write-Host "❌ Compilation failed - no working compiler found" -ForegroundColor Red
    Write-Host "Please ensure one of the following is available:" -ForegroundColor Yellow
    Write-Host "  - MinGW-w64" -ForegroundColor White
    Write-Host "  - Visual Studio Build Tools" -ForegroundColor White
    Write-Host "  - LLVM/Clang" -ForegroundColor White
    exit 1
}
