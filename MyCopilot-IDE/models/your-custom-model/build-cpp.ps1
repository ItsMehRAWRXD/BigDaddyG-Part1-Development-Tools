# Build script for native C++ generate.cpp
# This compiles the C++ code to a Windows executable

param(
    [switch]$Debug,
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"

Write-Host "[INFO] Building native C++ RawrZ Custom Model..." -ForegroundColor Green

# Check for C++ compiler
$compilerPath = Get-Command g++ -ErrorAction SilentlyContinue
if (-not $compilerPath) {
    $compilerPath = Get-Command cl -ErrorAction SilentlyContinue
    if (-not $compilerPath) {
        Write-Host "[ERROR] No C++ compiler found (g++ or cl)" -ForegroundColor Red
        Write-Host "[INFO] Please install MinGW-w64 or Visual Studio Build Tools" -ForegroundColor Yellow
        exit 1
    }
}

try {
    # Compile the C++ code
    Write-Host "[INFO] Compiling generate.cpp..." -ForegroundColor Cyan
    
    if ($compilerPath.Name -eq "g++") {
        # Using MinGW-w64 g++
        if ($Debug) {
            g++ -std=c++17 -g -O0 -Wall -o generate.exe generate.cpp
        } else {
            g++ -std=c++17 -O2 -Wall -o generate.exe generate.cpp
        }
    } else {
        # Using MSVC cl
        if ($Debug) {
            cl /EHsc /std:c++17 /Zi /Od /W3 generate.cpp /Fe:generate.exe
        } else {
            cl /EHsc /std:c++17 /O2 /W3 generate.cpp /Fe:generate.exe
        }
    }
    
    if ($LASTEXITCODE -ne 0) {
        throw "Compilation failed with exit code $LASTEXITCODE"
    }
    
    Write-Host "[SUCCESS] Native C++ generate.exe built successfully!" -ForegroundColor Green
    Write-Host "[INFO] File size: $((Get-Item generate.exe).Length) bytes" -ForegroundColor Yellow
    
    # Test the executable
    Write-Host "[INFO] Testing the C++ executable..." -ForegroundColor Cyan
    $testInput = '{"prompt": "test", "language": "cpp", "task": "generate"}'
    $result = echo $testInput | .\generate.exe
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[SUCCESS] C++ executable test passed!" -ForegroundColor Green
        Write-Host "[OUTPUT] $result" -ForegroundColor White
    } else {
        Write-Host "[WARNING] C++ executable test failed, but file was built" -ForegroundColor Yellow
    }
    
    # Test different languages
    Write-Host "[INFO] Testing Python generation..." -ForegroundColor Cyan
    $pythonInput = '{"prompt": "test", "language": "python", "task": "generate"}'
    $pythonResult = echo $pythonInput | .\generate.exe
    Write-Host "[OUTPUT] $pythonResult" -ForegroundColor White
    
    Write-Host "[INFO] Testing JavaScript generation..." -ForegroundColor Cyan
    $jsInput = '{"prompt": "test", "language": "javascript", "task": "generate"}'
    $jsResult = echo $jsInput | .\generate.exe
    Write-Host "[OUTPUT] $jsResult" -ForegroundColor White
    
} catch {
    Write-Host "[ERROR] Build failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "[INFO] Native C++ RawrZ Custom Model build complete!" -ForegroundColor Green
Write-Host "[INFO] The generate.exe is now ready to replace generate.py" -ForegroundColor Yellow
