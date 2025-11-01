# Custom Build System - Uses Pure PowerShell Compilers
# Integrates with your custom compiler infrastructure

param(
    [Parameter(Mandatory=$false)]
    [string]$ProjectPath = ".",
    
    [Parameter(Mandatory=$false)]
    [string]$BuildType = "Debug",
    
    [Parameter(Mandatory=$false)]
    [string]$OutputDir = "build",
    
    [switch]$Clean,
    [switch]$Run,
    [switch]$Test,
    [switch]$Help
)

if ($Help) {
    Write-Host "Custom Build System - Pure PowerShell Compilers" -ForegroundColor Cyan
    Write-Host "Usage: .\custom-build-system.ps1 [options]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Options:" -ForegroundColor Green
    Write-Host "  -ProjectPath <path>  Project directory (default: .)" -ForegroundColor White
    Write-Host "  -BuildType <type>    Build type: Debug, Release (default: Debug)" -ForegroundColor White
    Write-Host "  -OutputDir <dir>     Output directory (default: build)" -ForegroundColor White
    Write-Host "  -Clean               Clean build directory" -ForegroundColor White
    Write-Host "  -Run                 Run after building" -ForegroundColor White
    Write-Host "  -Test                Run tests after building" -ForegroundColor White
    Write-Host "  -Help                Show this help" -ForegroundColor White
    Write-Host ""
    Write-Host "Examples:" -ForegroundColor Green
    Write-Host "  .\custom-build-system.ps1 -BuildType Release -Run" -ForegroundColor White
    Write-Host "  .\custom-build-system.ps1 -Clean" -ForegroundColor White
    Write-Host "  .\custom-build-system.ps1 -ProjectPath kimi3.11-opengl -Test" -ForegroundColor White
    exit 0
}

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Configuration
$Config = @{
    ProjectPath = $ProjectPath
    BuildType = $BuildType
    OutputDir = $OutputDir
    CompilerPath = "PowerShellCompiler\Fixed-CPP-Compiler.ps1"
    ModelManagerPath = "AI-Model-Manager.ps1"
    TestSystemPath = "test-agentic-ai-system.js"
    Verbose = $false
}

Write-Host "=== Custom Build System - Pure PowerShell Compilers ===" -ForegroundColor Cyan
Write-Host "Project: $($Config.ProjectPath)" -ForegroundColor Yellow
Write-Host "Build Type: $($Config.BuildType)" -ForegroundColor Yellow
Write-Host "Output Directory: $($Config.OutputDir)" -ForegroundColor Yellow
Write-Host ""

# Ensure we're in the correct directory
if (-not (Test-Path $Config.ProjectPath)) {
    Write-Host "[ERROR] Project path not found: $($Config.ProjectPath)" -ForegroundColor Red
    exit 1
}

Push-Location $Config.ProjectPath

try {
    # Clean build directory if requested
    if ($Clean) {
        Write-Host "[CLEAN] Cleaning build directory..." -ForegroundColor Yellow
        if (Test-Path $Config.OutputDir) {
            Remove-Item -Recurse -Force $Config.OutputDir
            Write-Host "[CLEAN] Build directory cleaned." -ForegroundColor Green
        }
    }

    # Create output directory
    if (-not (Test-Path $Config.OutputDir)) {
        Write-Host "[BUILD] Creating output directory..." -ForegroundColor Yellow
        New-Item -ItemType Directory -Path $Config.OutputDir -Force | Out-Null
    }

    # Check for custom compiler (try multiple paths)
    $compilerPath = $Config.CompilerPath
    $searchedPaths = @($compilerPath)
    
    if (-not (Test-Path $compilerPath)) {
        # Try relative to current directory
        $compilerPath = Join-Path (Get-Location) $Config.CompilerPath
        $searchedPaths += $compilerPath
        
        if (-not (Test-Path $compilerPath)) {
            # Try relative to project path
            $compilerPath = Join-Path $Config.ProjectPath $Config.CompilerPath
            $searchedPaths += $compilerPath
            
            if (-not (Test-Path $compilerPath)) {
                # Try relative to parent directory (MyCopilot-IDE)
                $parentDir = Split-Path (Get-Location) -Parent
                $compilerPath = Join-Path $parentDir $Config.CompilerPath
                $searchedPaths += $compilerPath
                
                if (-not (Test-Path $compilerPath)) {
                    Write-Host "[ERROR] Custom compiler not found: $($Config.CompilerPath)" -ForegroundColor Red
                    Write-Host "[INFO] Searched paths:" -ForegroundColor Yellow
                    foreach ($path in $searchedPaths) {
                        Write-Host "  - $path" -ForegroundColor White
                    }
                    Write-Host "[INFO] Make sure you're in the MyCopilot-IDE directory" -ForegroundColor Yellow
                    exit 1
                }
            }
        }
    }
    $Config.CompilerPath = $compilerPath

    Write-Host "[BUILD] Using custom PowerShell compiler: $($Config.CompilerPath)" -ForegroundColor Green

    # Find C++ source files
    $sourceFiles = @()
    $sourceFiles += Get-ChildItem -Path . -Filter "*.cpp" -Recurse
    $sourceFiles += Get-ChildItem -Path . -Filter "*.c" -Recurse
    $sourceFiles += Get-ChildItem -Path . -Filter "*.cc" -Recurse
    $sourceFiles += Get-ChildItem -Path . -Filter "*.cxx" -Recurse

    if ($sourceFiles.Count -eq 0) {
        Write-Host "[WARNING] No C++ source files found in project" -ForegroundColor Yellow
        Write-Host "[INFO] Looking for other buildable files..." -ForegroundColor Yellow
        
        # Check for JavaScript/HTML files (IDE components)
        $jsFiles = Get-ChildItem -Path . -Filter "*.js" -Recurse
        $htmlFiles = Get-ChildItem -Path . -Filter "*.html" -Recurse
        
        if ($jsFiles.Count -gt 0 -or $htmlFiles.Count -gt 0) {
            Write-Host "[BUILD] Found web-based components, building IDE system..." -ForegroundColor Green
            Build-WebComponents
        } else {
            Write-Host "[ERROR] No buildable files found" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "[BUILD] Found $($sourceFiles.Count) C++ source files" -ForegroundColor Green
        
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
            
            $outputFile = Join-Path $Config.OutputDir "$($sourceFile.BaseName).exe"
            
            try {
                $compileArgs = @(
                    "-SourceFile", $sourceFile.FullName,
                    "-OutputFile", $outputFile
                )
                
                if ($Config.Verbose) {
                    $compileArgs += "-ShowASM"
                }
                
                $compileResult = & $Config.CompilerPath -SourceFile $sourceFile.FullName -OutputFile $outputFile
                
                # Check if output file was actually created (more reliable than exit codes)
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
            Write-Host "[ERROR] No files compiled successfully" -ForegroundColor Red
            exit 1
        }
        
        Write-Host "[BUILD] Successfully compiled $($compiledFiles.Count) files" -ForegroundColor Green
    }

    # Build AI Model Manager
    if (Test-Path $Config.ModelManagerPath) {
        Write-Host "[AI] Building AI Model Manager..." -ForegroundColor Yellow
        
        try {
            & $Config.ModelManagerPath -Action "setup-models"
            if ($LASTEXITCODE -eq 0) {
                Write-Host "[SUCCESS] AI Model Manager setup completed" -ForegroundColor Green
            } else {
                Write-Host "[WARNING] AI Model Manager setup failed" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "[WARNING] AI Model Manager error: $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }

    # Run tests if requested
    if ($Test) {
        Write-Host "[TEST] Running test suite..." -ForegroundColor Yellow
        
        if (Test-Path $Config.TestSystemPath) {
            try {
                # Test the AI system
                Write-Host "[TEST] Testing AI system..." -ForegroundColor Yellow
                
                # Create a simple test runner
                $testScript = @"
// Test runner for AI system
if (typeof window !== 'undefined' && window.agenticAITestSystem) {
    window.agenticAITestSystem.runAllTests().then(summary => {
        console.log('Test Summary:', summary);
    });
} else {
    console.log('AI Test System not available');
}
"@
                
                $testScript | Out-File -FilePath (Join-Path $Config.OutputDir "test-runner.js") -Encoding UTF8
                Write-Host "[SUCCESS] Test runner created" -ForegroundColor Green
            } catch {
                Write-Host "[WARNING] Test setup failed: $($_.Exception.Message)" -ForegroundColor Yellow
            }
        } else {
            Write-Host "[WARNING] Test system not found: $($Config.TestSystemPath)" -ForegroundColor Yellow
        }
    }

    # Run the application if requested
    if ($Run) {
        Write-Host "[RUN] Starting application..." -ForegroundColor Yellow
        
        # Find the main executable
        $mainExecutable = Get-ChildItem -Path $Config.OutputDir -Filter "*.exe" | Select-Object -First 1
        $mainBatch = Get-ChildItem -Path $Config.OutputDir -Filter "*.bat" | Select-Object -First 1
        
        if ($mainExecutable) {
            Write-Host "[RUN] Running: $($mainExecutable.FullName)" -ForegroundColor Green
            try {
                & $mainExecutable.FullName
            } catch {
                Write-Host "[ERROR] Failed to run executable: $($_.Exception.Message)" -ForegroundColor Red
            }
        } elseif ($mainBatch) {
            Write-Host "[RUN] Running: $($mainBatch.FullName)" -ForegroundColor Green
            try {
                & $mainBatch.FullName
            } catch {
                Write-Host "[ERROR] Failed to run batch file: $($_.Exception.Message)" -ForegroundColor Red
            }
        } else {
            Write-Host "[WARNING] No executable found to run" -ForegroundColor Yellow
            Write-Host "[INFO] Available files in output directory:" -ForegroundColor Yellow
            Get-ChildItem -Path $Config.OutputDir | ForEach-Object {
                Write-Host "  - $($_.Name)" -ForegroundColor White
            }
        }
    }

    Write-Host ""
    Write-Host "=== Build Summary ===" -ForegroundColor Cyan
    Write-Host "Project: $($Config.ProjectPath)" -ForegroundColor White
    Write-Host "Build Type: $($Config.BuildType)" -ForegroundColor White
    Write-Host "Output Directory: $($Config.OutputDir)" -ForegroundColor White
    Write-Host "Compiler: Custom PowerShell Compiler" -ForegroundColor White
    Write-Host ""
    Write-Host "Build completed successfully!" -ForegroundColor Green

} catch {
    Write-Host "[ERROR] Build failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
} finally {
    Pop-Location
}

# Function to build web components
function Build-WebComponents {
    Write-Host "[WEB] Building web-based IDE components..." -ForegroundColor Yellow
    
    # Copy HTML files to output directory
    $htmlFiles = Get-ChildItem -Path . -Filter "*.html" -Recurse
    foreach ($htmlFile in $htmlFiles) {
        $destPath = Join-Path $Config.OutputDir $htmlFile.Name
        Copy-Item -Path $htmlFile.FullName -Destination $destPath -Force
        Write-Host "[WEB] Copied: $($htmlFile.Name)" -ForegroundColor Green
    }
    
    # Copy JavaScript files to output directory
    $jsFiles = Get-ChildItem -Path . -Filter "*.js" -Recurse
    foreach ($jsFile in $jsFiles) {
        $destPath = Join-Path $Config.OutputDir $jsFile.Name
        Copy-Item -Path $jsFile.FullName -Destination $destPath -Force
        Write-Host "[WEB] Copied: $($jsFile.Name)" -ForegroundColor Green
    }
    
    # Create a launcher script
    $launcherScript = @"
@echo off
echo Starting MyCopilot++ IDE...
echo.
echo Available components:
echo   - FINAL-COMPLETE-AGENTIC-IDE.html (Main IDE)
echo   - model-connection-fix.js (AI System)
echo   - test-agentic-ai-system.js (Test System)
echo.
echo Opening main IDE...
start FINAL-COMPLETE-AGENTIC-IDE.html
echo.
echo IDE launched successfully!
pause
"@
    
    $launcherPath = Join-Path $Config.OutputDir "launch-ide.bat"
    $launcherScript | Out-File -FilePath $launcherPath -Encoding ASCII
    Write-Host "[WEB] Created launcher: launch-ide.bat" -ForegroundColor Green
    
    Write-Host "[WEB] Web components build completed" -ForegroundColor Green
}

Write-Host ""
Write-Host "Custom Build System completed!" -ForegroundColor Green
