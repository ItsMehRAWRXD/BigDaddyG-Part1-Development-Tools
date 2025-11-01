# Kimi3.11 Agentic OpenGL Build and Run Script
# Enhanced PowerShell automation for build/run cycles

param(
    [switch]$Clean,
    [switch]$Debug,
    [switch]$Release,
    [switch]$Run,
    [switch]$Help
)

if ($Help) {
    Write-Host "Kimi3.11 Agentic OpenGL Build Script" -ForegroundColor Cyan
    Write-Host "Usage: .\build_and_run.ps1 [options]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Options:" -ForegroundColor Green
    Write-Host "  -Clean     Clean build directory" -ForegroundColor White
    Write-Host "  -Debug     Build in Debug mode" -ForegroundColor White
    Write-Host "  -Release   Build in Release mode" -ForegroundColor White
    Write-Host "  -Run       Run after building" -ForegroundColor White
    Write-Host "  -Help      Show this help" -ForegroundColor White
    Write-Host ""
    Write-Host "Examples:" -ForegroundColor Green
    Write-Host "  .\build_and_run.ps1 -Debug -Run" -ForegroundColor White
    Write-Host "  .\build_and_run.ps1 -Release" -ForegroundColor White
    Write-Host "  .\build_and_run.ps1 -Clean -Debug" -ForegroundColor White
    exit 0
}

# Set error action preference
$ErrorActionPreference = "Stop"

# Configuration
$BuildDir = "build"
$ProjectName = "kimi3.11-opengl"
$BuildType = if ($Debug) { "Debug" } elseif ($Release) { "Release" } else { "Debug" }

Write-Host "=== Kimi3.11 Agentic OpenGL Build System ===" -ForegroundColor Cyan
Write-Host "Build Type: $BuildType" -ForegroundColor Yellow
Write-Host "Project: $ProjectName" -ForegroundColor Yellow
Write-Host ""

# Clean build directory if requested
if ($Clean) {
    Write-Host "Cleaning build directory..." -ForegroundColor Yellow
    if (Test-Path $BuildDir) {
        Remove-Item -Recurse -Force $BuildDir
        Write-Host "Build directory cleaned." -ForegroundColor Green
    }
}

# Create build directory
if (-not (Test-Path $BuildDir)) {
    Write-Host "Creating build directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $BuildDir | Out-Null
}

# Check for custom PowerShell compiler
Write-Host "Checking build requirements..." -ForegroundColor Yellow

# Check for custom PowerShell compiler
$customCompilerPath = "..\PowerShellCompiler\Fixed-CPP-Compiler.ps1"
if (Test-Path $customCompilerPath) {
    Write-Host "Found: Custom PowerShell C++ Compiler" -ForegroundColor Green
    Write-Host "Using: $customCompilerPath" -ForegroundColor Green
    $useCustomCompiler = $true
} else {
    Write-Host "WARNING: Custom compiler not found, checking for external tools..." -ForegroundColor Yellow
    
    # Fallback to CMake if custom compiler not available
    try {
        $cmakeVersion = cmake --version | Select-Object -First 1
        Write-Host "Found: $cmakeVersion" -ForegroundColor Green
        $useCustomCompiler = $false
    } catch {
        Write-Host "ERROR: Neither custom compiler nor CMake found!" -ForegroundColor Red
        Write-Host "Please ensure either:" -ForegroundColor Yellow
        Write-Host "  - Custom compiler is available at: $customCompilerPath" -ForegroundColor White
        Write-Host "  - Or CMake is installed for fallback" -ForegroundColor White
        exit 1
    }
}

# Build the project
if ($useCustomCompiler) {
    Write-Host "Building project with custom PowerShell compiler..." -ForegroundColor Yellow
    
    # Find C++ source files
    $sourceFiles = @()
    $sourceFiles += Get-ChildItem -Path ".." -Filter "*.cpp" -Recurse
    $sourceFiles += Get-ChildItem -Path ".." -Filter "*.c" -Recurse
    
    if ($sourceFiles.Count -eq 0) {
        Write-Host "ERROR: No C++ source files found!" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "Found $($sourceFiles.Count) source files" -ForegroundColor Green
    
    # Compile each source file
    $compiledFiles = @()
    foreach ($sourceFile in $sourceFiles) {
        Write-Host "Compiling: $($sourceFile.Name)" -ForegroundColor Yellow
        
        $outputFile = Join-Path $BuildDir "$($sourceFile.BaseName).exe"
        
        try {
            & $customCompilerPath -SourceFile $sourceFile.FullName -OutputFile $outputFile
            
            if ($LASTEXITCODE -eq 0) {
                $compiledFiles += $outputFile
                Write-Host "Successfully compiled: $($sourceFile.Name)" -ForegroundColor Green
            } else {
                Write-Host "Failed to compile: $($sourceFile.Name)" -ForegroundColor Red
            }
        } catch {
            Write-Host "Compilation error for $($sourceFile.Name): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    if ($compiledFiles.Count -eq 0) {
        Write-Host "ERROR: No files compiled successfully!" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "Custom compiler build successful!" -ForegroundColor Green
} else {
    # Fallback to CMake
    Write-Host "Building project with CMake..." -ForegroundColor Yellow
    Push-Location $BuildDir

    try {
        $cmakeArgs = @(
            "..",
            "-DCMAKE_BUILD_TYPE=$BuildType"
        )
        
        if ($IsWindows -or $env:OS -eq "Windows_NT") {
            # Use Visual Studio generator on Windows if available
            $vsGenerator = "Visual Studio 17 2022"
            $cmakeArgs += "-G", $vsGenerator
        }
        
        & cmake @cmakeArgs
        
        if ($LASTEXITCODE -ne 0) {
            throw "CMake configuration failed"
        }
        
        Write-Host "CMake configuration successful!" -ForegroundColor Green
        
        # Build the project
        & cmake --build . --config $BuildType
        
        if ($LASTEXITCODE -ne 0) {
            throw "Build failed"
        }
        
        Write-Host "CMake build successful!" -ForegroundColor Green
    } catch {
        Write-Host "ERROR: CMake build failed!" -ForegroundColor Red
        Write-Host "Make sure you have:" -ForegroundColor Yellow
        Write-Host "  - CMake installed" -ForegroundColor White
        Write-Host "  - OpenGL development libraries" -ForegroundColor White
        Write-Host "  - GLFW3 library" -ForegroundColor White
        Write-Host "  - GLEW library" -ForegroundColor White
        Write-Host "  - GLM library (header-only)" -ForegroundColor White
        Pop-Location
        exit 1
    }

    Pop-Location
}

# Find the executable
$executable = $null
if ($useCustomCompiler) {
    # Look for custom compiler output (batch files or executables)
    $executable = Get-ChildItem -Path $BuildDir -Filter "*.bat" | Select-Object -First 1
    if (-not $executable) {
        $executable = Get-ChildItem -Path $BuildDir -Filter "*.exe" | Select-Object -First 1
    }
    if ($executable) {
        $executable = $executable.FullName
    }
} else {
    # Look for CMake output
    if ($IsWindows -or $env:OS -eq "Windows_NT") {
        $executable = Get-ChildItem -Path $BuildDir -Recurse -Name "$ProjectName.exe" | Select-Object -First 1
        if ($executable) {
            $executable = Join-Path $BuildDir $executable
        }
    } else {
        $executable = Get-ChildItem -Path $BuildDir -Recurse -Name $ProjectName | Select-Object -First 1
        if ($executable) {
            $executable = Join-Path $BuildDir $executable
        }
    }
}

if (-not $executable -or -not (Test-Path $executable)) {
    Write-Host "ERROR: Executable not found after build!" -ForegroundColor Red
    Write-Host "Searched in: $BuildDir" -ForegroundColor Yellow
    Write-Host "Available files:" -ForegroundColor Yellow
    Get-ChildItem -Path $BuildDir -Recurse | ForEach-Object {
        Write-Host "  - $($_.FullName)" -ForegroundColor White
    }
    exit 1
}

Write-Host "Executable found: $executable" -ForegroundColor Green

# Run the application if requested
if ($Run) {
    Write-Host ""
    Write-Host "=== Starting Kimi3.11 Agentic OpenGL Renderer ===" -ForegroundColor Cyan
    Write-Host "Press ESC to exit, TAB for wireframe mode" -ForegroundColor Yellow
    Write-Host ""
    
    try {
        & $executable
    } catch {
        Write-Host "ERROR: Failed to run application!" -ForegroundColor Red
        Write-Host "Make sure all required libraries are available." -ForegroundColor Yellow
        exit 1
    }
} else {
    Write-Host ""
    Write-Host "Build completed successfully!" -ForegroundColor Green
    Write-Host "To run: .\build_and_run.ps1 -Run" -ForegroundColor Yellow
    Write-Host "Or run directly: $executable" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Build Summary ===" -ForegroundColor Cyan
Write-Host "Project: $ProjectName" -ForegroundColor White
Write-Host "Build Type: $BuildType" -ForegroundColor White
Write-Host "Executable: $executable" -ForegroundColor White
Write-Host "Build Directory: $BuildDir" -ForegroundColor White
Write-Host ""
Write-Host "Agentic Features Ready:" -ForegroundColor Green
Write-Host "  - Real-time visual scene inspection" -ForegroundColor White
Write-Host "  - Agent-modifiable shaders" -ForegroundColor White
Write-Host "  - Dynamic object manipulation" -ForegroundColor White
Write-Host "  - Interactive camera controls" -ForegroundColor White
Write-Host "  - Wireframe and debug modes" -ForegroundColor White
