# PowerShell script to build MyCopilot++ Native IDE
# Pure C++ executable with PowerShell integration

Write-Host "[BUILD] Building MyCopilot++ Native IDE..." -ForegroundColor Green
Write-Host ""

# Function to check if g++ is available
function Test-GPlusPlus {
    try {
        $null = Get-Command g++ -ErrorAction Stop
        return $true
    }
    catch {
        return $false
    }
}

# Function to check if MinGW is available
function Test-MinGW {
    $mingwPaths = @(
        "C:\mingw64\bin\g++.exe",
        "C:\msys64\mingw64\bin\g++.exe",
        "C:\Program Files\mingw-w64\*\mingw64\bin\g++.exe"
    )
    
    foreach ($path in $mingwPaths) {
        if (Test-Path $path) {
            return $true
        }
    }
    return $false
}

# Function to find g++ compiler
function Find-GPlusPlus {
    $compilers = @(
        "g++",
        "C:\mingw64\bin\g++.exe",
        "C:\msys64\mingw64\bin\g++.exe"
    )
    
    foreach ($compiler in $compilers) {
        try {
            $null = & $compiler --version 2>$null
            return $compiler
        }
        catch {
            continue
        }
    }
    return $null
}

# Main build process
try {
    Write-Host "[STEP 1] Checking for C++ compiler..." -ForegroundColor Yellow
    
    $compiler = Find-GPlusPlus
    if (-not $compiler) {
        Write-Host "[ERROR] No C++ compiler found!" -ForegroundColor Red
        Write-Host "[INFO] Please install one of the following:" -ForegroundColor Blue
        Write-Host "  - MinGW-w64: https://www.mingw-w64.org/" -ForegroundColor Blue
        Write-Host "  - MSYS2: https://www.msys2.org/" -ForegroundColor Blue
        Write-Host "  - Visual Studio Build Tools" -ForegroundColor Blue
        exit 1
    }
    
    Write-Host "[SUCCESS] Found compiler: $compiler" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "[STEP 2] Compiling native IDE..." -ForegroundColor Yellow
    
    # Compilation flags
    $flags = @(
        "-std=c++17",
        "-O2",
        "-Wall",
        "-o",
        "MyCopilot-Native-IDE.exe",
        "MyCopilot-Native-IDE.cpp"
    )
    
    # Execute compilation
    $process = Start-Process -FilePath $compiler -ArgumentList $flags -Wait -PassThru -NoNewWindow
    
    if ($process.ExitCode -ne 0) {
        Write-Host "[ERROR] Compilation failed with exit code: $($process.ExitCode)" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "[SUCCESS] Native IDE compiled successfully!" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "[STEP 3] Verifying executable..." -ForegroundColor Yellow
    
    if (Test-Path "MyCopilot-Native-IDE.exe") {
        $fileInfo = Get-Item "MyCopilot-Native-IDE.exe"
        Write-Host "[SUCCESS] Executable created: $($fileInfo.Name)" -ForegroundColor Green
        Write-Host "[INFO] Size: $([math]::Round($fileInfo.Length / 1MB, 2)) MB" -ForegroundColor Blue
        Write-Host "[INFO] Location: $($fileInfo.FullName)" -ForegroundColor Blue
    } else {
        Write-Host "[ERROR] Executable not found!" -ForegroundColor Red
        exit 1
    }
    
    Write-Host ""
    Write-Host "[SUCCESS] Build complete!" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "[USAGE INSTRUCTIONS:]" -ForegroundColor Cyan
    Write-Host "1. Run: .\MyCopilot-Native-IDE.exe" -ForegroundColor White
    Write-Host "2. Make sure Ollama is running: ollama serve" -ForegroundColor White
    Write-Host "3. The IDE will connect to your Ollama models via PowerShell" -ForegroundColor White
    Write-Host "4. Use option 8 to configure what your custom models should do" -ForegroundColor White
    
    Write-Host ""
    Write-Host "[FEATURES:]" -ForegroundColor Cyan
    Write-Host "- Pure C++ executable (no HTML/JavaScript/Electron)" -ForegroundColor White
    Write-Host "- PowerShell integration for Ollama models" -ForegroundColor White
    Write-Host "- Custom model support with configurable instructions" -ForegroundColor White
    Write-Host "- OpenGL integration" -ForegroundColor White
    Write-Host "- Code compilation" -ForegroundColor White
    Write-Host "- Native Windows console UI" -ForegroundColor White
    
    Write-Host ""
    Write-Host "[TESTING:]" -ForegroundColor Cyan
    Write-Host "Would you like to test the executable now? (y/n): " -ForegroundColor Yellow -NoNewline
    $testChoice = Read-Host
    
    if ($testChoice -eq "y" -or $testChoice -eq "Y") {
        Write-Host ""
        Write-Host "[TESTING] Running MyCopilot++ Native IDE..." -ForegroundColor Green
        Write-Host "Press Ctrl+C to exit the test" -ForegroundColor Yellow
        Write-Host ""
        
        try {
            & ".\MyCopilot-Native-IDE.exe"
        }
        catch {
            Write-Host "[ERROR] Test failed: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
}
catch {
    Write-Host "[FATAL ERROR] Build failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
