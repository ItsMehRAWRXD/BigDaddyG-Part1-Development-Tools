# Direct Assembly Compiler - Bypasses UCC parameter conflicts
# Pure assembly compilation for AI Mining System

param(
    [Parameter(Mandatory=$true)]
    [string]$SourceFile,
    
    [Parameter(Mandatory=$false)]
    [string]$OutputFile = "output.exe",
    
    [Parameter(Mandatory=$false)]
    [switch]$DebugMode,
    
    [Parameter(Mandatory=$false)]
    [switch]$ShowVerbose
)

$ErrorActionPreference = "Stop"

Write-Host "[INFO] Direct Assembly Compiler - AI Mining System" -ForegroundColor Green
Write-Host "[INFO] Source: $SourceFile" -ForegroundColor Cyan
Write-Host "[INFO] Output: $OutputFile" -ForegroundColor Cyan

# Check if source file exists
if (-not (Test-Path $SourceFile)) {
    Write-Host "[ERROR] Source file not found: $SourceFile" -ForegroundColor Red
    exit 1
}

try {
    # Method 1: Try Windows SDK ml64.exe
    Write-Host "[INFO] Attempting Windows SDK compilation..." -ForegroundColor Yellow
    
    $ml64Paths = @(
        "C:\Program Files (x86)\Windows Kits\10\bin\10.0.22621.0\x64\ml64.exe",
        "C:\Program Files (x86)\Windows Kits\10\bin\10.0.19041.0\x64\ml64.exe",
        "C:\Program Files (x86)\Microsoft SDKs\Windows\v10.0A\bin\NETFX 4.8 Tools\x64\ml64.exe"
    )
    
    $ml64Found = $false
    foreach ($ml64Path in $ml64Paths) {
        if (Test-Path $ml64Path) {
            Write-Host "[INFO] Found ml64.exe at: $ml64Path" -ForegroundColor Green
            
            # Compile with ml64
            if ($Debug) {
                $ml64Args = @("/c", "/Zi", "/Zd", $SourceFile, "/link", "/SUBSYSTEM:CONSOLE", "/OUT:$OutputFile")
            } else {
                $ml64Args = @("/c", $SourceFile, "/link", "/SUBSYSTEM:CONSOLE", "/OUT:$OutputFile")
            }
            
            & $ml64Path $ml64Args
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "[SUCCESS] Assembly compiled with Windows SDK!" -ForegroundColor Green
                $ml64Found = $true
                break
            }
        }
    }
    
    if (-not $ml64Found) {
        # Method 2: Try Visual Studio Build Tools
        Write-Host "[INFO] Attempting Visual Studio Build Tools..." -ForegroundColor Yellow
        
        $vsPaths = @(
            "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Tools\MSVC\*\bin\Hostx64\x64\ml64.exe",
            "C:\Program Files\Microsoft Visual Studio\2022\Professional\VC\Tools\MSVC\*\bin\Hostx64\x64\ml64.exe",
            "C:\Program Files\Microsoft Visual Studio\2022\Enterprise\VC\Tools\MSVC\*\bin\Hostx64\x64\ml64.exe"
        )
        
        foreach ($vsPath in $vsPaths) {
            $foundMl64 = Get-ChildItem $vsPath -ErrorAction SilentlyContinue | Select-Object -First 1
            if ($foundMl64) {
                Write-Host "[INFO] Found ml64.exe at: $($foundMl64.FullName)" -ForegroundColor Green
                
                # Set up Visual Studio environment
                $vcvarsPath = Split-Path $foundMl64.FullName -Parent
                $vcvarsPath = Split-Path $vcvarsPath -Parent
                $vcvarsPath = Split-Path $vcvarsPath -Parent
                $vcvarsPath = Join-Path $vcvarsPath "Auxiliary\Build\vcvars64.bat"
                
                if (Test-Path $vcvarsPath) {
                    # Compile with Visual Studio environment
                    $compileCmd = "`"$($foundMl64.FullName)`" /c `"$SourceFile`" /link /SUBSYSTEM:CONSOLE /OUT:`"$OutputFile`""
                    cmd /c "`"$vcvarsPath`" && $compileCmd"
                    
                    if ($LASTEXITCODE -eq 0) {
                        Write-Host "[SUCCESS] Assembly compiled with Visual Studio!" -ForegroundColor Green
                        $ml64Found = $true
                        break
                    }
                }
            }
        }
    }
    
    if (-not $ml64Found) {
        # Method 3: Try NASM (if available)
        Write-Host "[INFO] Attempting NASM compilation..." -ForegroundColor Yellow
        
        $nasmPath = Get-Command nasm -ErrorAction SilentlyContinue
        if ($nasmPath) {
            Write-Host "[INFO] Found NASM at: $($nasmPath.Source)" -ForegroundColor Green
            
            # Assemble with NASM
            $objFile = [System.IO.Path]::ChangeExtension($OutputFile, ".obj")
            nasm -f win64 -o $objFile $SourceFile
            
            if ($LASTEXITCODE -eq 0) {
                # Link with GoLink or ld
                $golinkPath = Get-Command golink -ErrorAction SilentlyContinue
                if ($golinkPath) {
                    golink /console /entry _start $objFile kernel32.dll /out:$OutputFile
                } else {
                    $ldPath = Get-Command ld -ErrorAction SilentlyContinue
                    if ($ldPath) {
                        ld -o $OutputFile $objFile -lkernel32
                    } else {
                        Write-Host "[WARNING] NASM assembled successfully but no linker found" -ForegroundColor Yellow
                    }
                }
                
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "[SUCCESS] Assembly compiled with NASM!" -ForegroundColor Green
                    $ml64Found = $true
                }
            }
        }
    }
    
    if (-not $ml64Found) {
        # Method 4: Create a simple C wrapper
        Write-Host "[INFO] Creating C wrapper for assembly..." -ForegroundColor Yellow
        
        $cWrapper = @"
#include <windows.h>
#include <stdio.h>

// Assembly function declarations
extern void _start(void);

int main() {
    printf("AI Mining System - I/A Currency Miner\n");
    printf("Core AI Cycle: READ → PROCESS → PROCESS → PROCESS → UNREAD\n");
    printf("Starting AI mining...\n");
    
    // Call assembly entry point
    _start();
    
    return 0;
}
"@
        
        $cFile = [System.IO.Path]::ChangeExtension($SourceFile, ".c")
        $cWrapper | Out-File -FilePath $cFile -Encoding ASCII
        
        # Try to compile with gcc
        $gccPath = Get-Command gcc -ErrorAction SilentlyContinue
        if ($gccPath) {
            gcc -o $OutputFile $cFile $SourceFile
            if ($LASTEXITCODE -eq 0) {
                Write-Host "[SUCCESS] Assembly compiled with GCC wrapper!" -ForegroundColor Green
                $ml64Found = $true
            }
        }
    }
    
    if ($ml64Found) {
        # Test the executable
        if (Test-Path $OutputFile) {
            Write-Host "[SUCCESS] AI Mining System compiled successfully!" -ForegroundColor Green
            Write-Host "[INFO] File size: $((Get-Item $OutputFile).Length) bytes" -ForegroundColor Yellow
            Write-Host "[INFO] Ready to mine I/A currency!" -ForegroundColor Green
            
            # Test the executable
            Write-Host "[INFO] Testing AI miner..." -ForegroundColor Cyan
            $testResult = & ".\$OutputFile" 2>&1
            if ($LASTEXITCODE -eq 0) {
                Write-Host "[SUCCESS] AI miner test passed!" -ForegroundColor Green
                Write-Host "[OUTPUT] $testResult" -ForegroundColor White
            } else {
                Write-Host "[WARNING] AI miner test failed, but file was created" -ForegroundColor Yellow
            }
        } else {
            Write-Host "[ERROR] Output file not created" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "[ERROR] All compilation methods failed" -ForegroundColor Red
        Write-Host "[INFO] Please install one of the following:" -ForegroundColor Yellow
        Write-Host "  - Windows SDK (ml64.exe)" -ForegroundColor Yellow
        Write-Host "  - Visual Studio Build Tools" -ForegroundColor Yellow
        Write-Host "  - NASM + GoLink" -ForegroundColor Yellow
        Write-Host "  - MinGW-w64 (gcc)" -ForegroundColor Yellow
        exit 1
    }
    
} catch {
    Write-Host "[ERROR] Compilation failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "[INFO] AI Mining System compilation complete!" -ForegroundColor Green
