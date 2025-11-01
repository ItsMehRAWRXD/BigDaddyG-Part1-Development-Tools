# Kimi3.11 Visual Agentic System Builder
# This script builds the OpenGL-based agentic system that can actually see and interact

param(
    [string]$BuildType = "Release",
    [switch]$Clean = $false,
    [switch]$Run = $false
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "Continue"

Write-Host "=== Kimi3.11 Visual Agentic System Builder ===" -ForegroundColor Cyan
Write-Host "Building OpenGL-based agentic system with visual perception..." -ForegroundColor Green

# Define paths
$ProjectRoot = "D:\MyCopilot-IDE\kimi3.11"
$BuildDir = "$ProjectRoot\build"
$BinDir = "$BuildDir\bin"

# Clean build if requested
if ($Clean -and (Test-Path $BuildDir)) {
    Write-Host "[BUILD] Cleaning previous build..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force $BuildDir
}

# Ensure directories exist
if (-not (Test-Path $BuildDir)) {
    New-Item -ItemType Directory -Path $BuildDir -Force | Out-Null
    Write-Host "[BUILD] Created build directory: $BuildDir" -ForegroundColor Green
}

# Navigate to build directory
Set-Location $BuildDir
Write-Host "[BUILD] Working in: $(Get-Location)" -ForegroundColor Blue

try {
    # Generate build files with CMake
    Write-Host "[BUILD] Generating build files with CMake..." -ForegroundColor Yellow
    $cmakeArgs = @(
        "-G", "Visual Studio 17 2022",
        "-A", "x64",
        "-DCMAKE_BUILD_TYPE=$BuildType",
        ".."
    )
    
    & cmake @cmakeArgs
    if ($LASTEXITCODE -ne 0) {
        throw "CMake configuration failed"
    }
    
    # Build the project
    Write-Host "[BUILD] Building project in $BuildType mode..." -ForegroundColor Yellow
    & cmake --build . --config $BuildType --parallel
    if ($LASTEXITCODE -ne 0) {
        throw "Build failed"
    }
    
    # Check if executable was created
    $ExecutablePath = "$BinDir\kimi3.11.exe"
    if (-not (Test-Path $ExecutablePath)) {
        throw "Executable not found at: $ExecutablePath"
    }
    
    Write-Host "[SUCCESS] Build completed successfully!" -ForegroundColor Green
    Write-Host "[SUCCESS] Executable: $ExecutablePath" -ForegroundColor Green
    
    # Get file size
    $FileSize = (Get-Item $ExecutablePath).Length
    $FileSizeMB = [math]::Round($FileSize / 1MB, 2)
    Write-Host "[INFO] Executable size: $FileSizeMB MB" -ForegroundColor Blue
    
    # Run if requested
    if ($Run) {
        Write-Host "[RUN] Starting visual agentic system..." -ForegroundColor Cyan
        Write-Host "[RUN] The system will:" -ForegroundColor White
        Write-Host "  - Open an OpenGL window" -ForegroundColor White
        Write-Host "  - Perceive visual environment every 2 seconds" -ForegroundColor White
        Write-Host "  - Analyze and identify problems" -ForegroundColor White
        Write-Host "  - Take corrective actions every 3 seconds" -ForegroundColor White
        Write-Host "  - Learn from experience" -ForegroundColor White
        Write-Host "  - Display real-time visual feedback" -ForegroundColor White
        Write-Host ""
        Write-Host "Press Ctrl+C to stop the agentic system" -ForegroundColor Yellow
        
        & $ExecutablePath
    }
    
} catch {
    Write-Host "[ERROR] Build failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "[ERROR] Check that you have:" -ForegroundColor Red
    Write-Host "  - Visual Studio 2022 with C++ development tools" -ForegroundColor Red
    Write-Host "  - CMake 3.10 or later" -ForegroundColor Red
    Write-Host "  - OpenGL drivers" -ForegroundColor Red
    Write-Host "  - GLFW and GLEW libraries" -ForegroundColor Red
    exit 1
} finally {
    # Return to original directory
    Set-Location $ProjectRoot
}

Write-Host ""
Write-Host "=== Build Summary ===" -ForegroundColor Cyan
Write-Host "Project: Kimi3.11 Visual Agentic System" -ForegroundColor White
Write-Host "Build Type: $BuildType" -ForegroundColor White
Write-Host "Executable: $ExecutablePath" -ForegroundColor White
Write-Host ""
Write-Host "To run the system:" -ForegroundColor Yellow
Write-Host "  .\build_agentic_system.ps1 -Run" -ForegroundColor White
Write-Host ""
Write-Host "The agentic system can now:" -ForegroundColor Green
Write-Host "  [VISION] See and analyze visual scenes in real-time" -ForegroundColor Green
Write-Host "  [THINK] Identify problems and generate solutions" -ForegroundColor Green
Write-Host "  [ACT] Modify objects and fix issues automatically" -ForegroundColor Green
Write-Host "  [LEARN] Improve performance over time" -ForegroundColor Green
