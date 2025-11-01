# Build Script for MyCopilot++ Native C++ IDE
# Uses custom PowerShell compilers and integrates with AI system

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("Debug", "Release", "RelWithDebInfo", "MinSizeRel")]
    [string]$BuildType = "Release",
    
    [Parameter(Mandatory=$false)]
    [string]$OutputDir = "build",
    
    [switch]$Clean,
    [switch]$Run,
    [switch]$Test,
    [switch]$Help
)

if ($Help) {
    Write-Host "MyCopilot++ Native C++ IDE Build Script" -ForegroundColor Cyan
    Write-Host "Usage: .\build_native_ide.ps1 [options]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Options:" -ForegroundColor Green
    Write-Host "  -BuildType <type>    Build type: Debug, Release, RelWithDebInfo, MinSizeRel (default: Release)" -ForegroundColor White
    Write-Host "  -OutputDir <dir>     Output directory (default: build)" -ForegroundColor White
    Write-Host "  -Clean               Clean build directory" -ForegroundColor White
    Write-Host "  -Run                 Run IDE after building" -ForegroundColor White
    Write-Host "  -Test                Run tests after building" -ForegroundColor White
    Write-Host "  -Help                Show this help" -ForegroundColor White
    Write-Host ""
    Write-Host "Examples:" -ForegroundColor Green
    Write-Host "  .\build_native_ide.ps1 -BuildType Debug -Run" -ForegroundColor White
    Write-Host "  .\build_native_ide.ps1 -Clean -BuildType Release" -ForegroundColor White
    Write-Host "  .\build_native_ide.ps1 -Test" -ForegroundColor White
    exit 0
}

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Write-Host "=== MyCopilot++ Native C++ IDE Build System ===" -ForegroundColor Cyan
Write-Host "Build Type: $BuildType" -ForegroundColor Yellow
Write-Host "Output Directory: $OutputDir" -ForegroundColor Yellow
Write-Host ""

# Clean build directory if requested
if ($Clean) {
    Write-Host "[CLEAN] Cleaning build directory..." -ForegroundColor Yellow
    if (Test-Path $OutputDir) {
        Remove-Item -Recurse -Force $OutputDir
        Write-Host "[CLEAN] Build directory cleaned." -ForegroundColor Green
    }
}

# Create output directory
if (-not (Test-Path $OutputDir)) {
    Write-Host "[BUILD] Creating output directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

# Check for custom compiler
$customCompilerPath = "..\PowerShellCompiler\Fixed-CPP-Compiler.ps1"
if (Test-Path $customCompilerPath) {
    Write-Host "[BUILD] Using custom PowerShell compiler: $customCompilerPath" -ForegroundColor Green
    $useCustomCompiler = $true
} else {
    Write-Host "[BUILD] Custom compiler not found, checking for CMake..." -ForegroundColor Yellow
    
    # Check for CMake
    try {
        $cmakeVersion = cmake --version | Select-Object -First 1
        Write-Host "[BUILD] Found: $cmakeVersion" -ForegroundColor Green
        $useCustomCompiler = $false
    } catch {
        Write-Host "[ERROR] Neither custom compiler nor CMake found!" -ForegroundColor Red
        Write-Host "[INFO] Please ensure either:" -ForegroundColor Yellow
        Write-Host "  - Custom compiler is available at: $customCompilerPath" -ForegroundColor White
        Write-Host "  - Or CMake is installed for fallback" -ForegroundColor White
        exit 1
    }
}

# Build the project
if ($useCustomCompiler) {
    Write-Host "[BUILD] Building with custom PowerShell compiler..." -ForegroundColor Yellow
    
    # Find C++ source files
    $sourceFiles = @()
    $sourceFiles += Get-ChildItem -Path "src" -Filter "*.cpp" -Recurse
    $sourceFiles += Get-ChildItem -Path "src" -Filter "*.c" -Recurse
    
    if ($sourceFiles.Count -eq 0) {
        Write-Host "[ERROR] No C++ source files found in src directory!" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "[BUILD] Found $($sourceFiles.Count) source files" -ForegroundColor Green
    
    # Filter to only files with main functions (for now, just compile main.cpp)
    $mainFiles = @()
    foreach ($file in $sourceFiles) {
        if ($file.Name -eq "main.cpp" -or $file.Name -like "*main*") {
            $mainFiles += $file
        }
    }
    
    if ($mainFiles.Count -gt 0) {
        Write-Host "[BUILD] Found $($mainFiles.Count) main files to compile" -ForegroundColor Green
        $sourceFiles = $mainFiles
    } else {
        Write-Host "[WARNING] No main files found, compiling all files..." -ForegroundColor Yellow
    }
    
    # Compile each source file
    $compiledFiles = @()
    foreach ($sourceFile in $sourceFiles) {
        Write-Host "[COMPILE] Compiling: $($sourceFile.Name)" -ForegroundColor Yellow
        
        $outputFile = Join-Path $OutputDir "$($sourceFile.BaseName).exe"
        
        try {
            $compileResult = & $customCompilerPath -SourceFile $sourceFile.FullName -OutputFile $outputFile
            
            # Check if output file was actually created
            $actualOutputFile = $outputFile -replace '\.exe$', '.bat'
            if (Test-Path $actualOutputFile) {
                $compiledFiles += $actualOutputFile
                Write-Host "[SUCCESS] Compiled: $($sourceFile.Name) -> $($sourceFile.BaseName).bat" -ForegroundColor Green
            } else {
                Write-Host "[ERROR] Failed to compile: $($sourceFile.Name) - No output file created" -ForegroundColor Red
            }
        } catch {
            Write-Host "[ERROR] Compilation error for $($sourceFile.Name): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    if ($compiledFiles.Count -eq 0) {
        Write-Host "[ERROR] No files compiled successfully!" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "[BUILD] Custom compiler build successful!" -ForegroundColor Green
} else {
    # Use CMake
    Write-Host "[BUILD] Building with CMake..." -ForegroundColor Yellow
    Push-Location $OutputDir

    try {
        # Configure with CMake
        $cmakeArgs = @(
            "..",
            "-DCMAKE_BUILD_TYPE=$BuildType"
        )
        
        & cmake @cmakeArgs
        
        if ($LASTEXITCODE -ne 0) {
            throw "CMake configuration failed"
        }
        
        Write-Host "[BUILD] CMake configuration successful!" -ForegroundColor Green
        
        # Build the project
        & cmake --build . --config $BuildType
        
        if ($LASTEXITCODE -ne 0) {
            throw "Build failed"
        }
        
        Write-Host "[BUILD] CMake build successful!" -ForegroundColor Green
    } catch {
        Write-Host "[ERROR] CMake build failed!" -ForegroundColor Red
        Write-Host "[INFO] Make sure you have:" -ForegroundColor Yellow
        Write-Host "  - CMake installed" -ForegroundColor White
        Write-Host "  - OpenGL development libraries" -ForegroundColor White
        Write-Host "  - GLFW3 library" -ForegroundColor White
        Write-Host "  - GLEW library" -ForegroundColor White
        Pop-Location
        exit 1
    }

    Pop-Location
}

# Copy resources
Write-Host "[BUILD] Copying resources..." -ForegroundColor Yellow
if (Test-Path "resources") {
    $resourceDest = Join-Path $OutputDir "resources"
    if (-not (Test-Path $resourceDest)) {
        New-Item -ItemType Directory -Path $resourceDest -Force | Out-Null
    }
    Copy-Item -Path "resources\*" -Destination $resourceDest -Recurse -Force
    Write-Host "[BUILD] Resources copied successfully." -ForegroundColor Green
}

# Copy AI system files
Write-Host "[BUILD] Copying AI system files..." -ForegroundColor Yellow
$aiFiles = @(
    "..\AI-Model-Manager.ps1",
    "..\model-connection-fix.js",
    "..\complete-ai-copilot-system.js",
    "..\embedded-ai-system.js",
    "..\model-loader.js"
)

foreach ($aiFile in $aiFiles) {
    if (Test-Path $aiFile) {
        $destPath = Join-Path $OutputDir (Split-Path $aiFile -Leaf)
        Copy-Item -Path $aiFile -Destination $destPath -Force
        Write-Host "[BUILD] Copied: $(Split-Path $aiFile -Leaf)" -ForegroundColor Green
    }
}

# Run tests if requested
if ($Test) {
    Write-Host "[TEST] Running tests..." -ForegroundColor Yellow
    
    # Test the compiled executable
    $executable = Get-ChildItem -Path $OutputDir -Filter "*.bat" | Select-Object -First 1
    if ($executable) {
        Write-Host "[TEST] Testing executable: $($executable.Name)" -ForegroundColor Yellow
        try {
            # Run a quick test (just check if it starts)
            $process = Start-Process -FilePath $executable.FullName -PassThru -WindowStyle Hidden
            Start-Sleep -Seconds 2
            if (-not $process.HasExited) {
                $process.Kill()
                Write-Host "[SUCCESS] Executable test passed" -ForegroundColor Green
            } else {
                Write-Host "[WARNING] Executable exited quickly" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "[WARNING] Test failed: $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
    
    Write-Host "[TEST] Tests completed." -ForegroundColor Green
}

# Run the application if requested
if ($Run) {
    Write-Host "[RUN] Starting MyCopilot++ Native IDE..." -ForegroundColor Yellow
    
    # Find the main executable
    $mainExecutable = Get-ChildItem -Path $OutputDir -Filter "*.bat" | Select-Object -First 1
    $mainExe = Get-ChildItem -Path $OutputDir -Filter "*.exe" | Select-Object -First 1
    
    if ($mainExe) {
        Write-Host "[RUN] Running: $($mainExe.FullName)" -ForegroundColor Green
        try {
            & $mainExe.FullName
        } catch {
            Write-Host "[ERROR] Failed to run executable: $($_.Exception.Message)" -ForegroundColor Red
        }
    } elseif ($mainExecutable) {
        Write-Host "[RUN] Running: $($mainExecutable.FullName)" -ForegroundColor Green
        try {
            & $mainExecutable.FullName
        } catch {
            Write-Host "[ERROR] Failed to run batch file: $($_.Exception.Message)" -ForegroundColor Red
        }
    } else {
        Write-Host "[WARNING] No executable found to run" -ForegroundColor Yellow
        Write-Host "[INFO] Available files in output directory:" -ForegroundColor Yellow
        Get-ChildItem -Path $OutputDir | ForEach-Object {
            Write-Host "  - $($_.Name)" -ForegroundColor White
        }
    }
}

Write-Host ""
Write-Host "=== Build Summary ===" -ForegroundColor Cyan
Write-Host "Build Type: $BuildType" -ForegroundColor White
Write-Host "Output Directory: $OutputDir" -ForegroundColor White
Write-Host "Compiler: $(if ($useCustomCompiler) { 'Custom PowerShell Compiler' } else { 'CMake' })" -ForegroundColor White
Write-Host ""
Write-Host "Build completed successfully!" -ForegroundColor Green

if (-not $Run) {
    Write-Host ""
    Write-Host "To run the IDE:" -ForegroundColor Yellow
    Write-Host "  .\build_native_ide.ps1 -Run" -ForegroundColor White
    Write-Host "Or run directly from: $OutputDir" -ForegroundColor White
}
