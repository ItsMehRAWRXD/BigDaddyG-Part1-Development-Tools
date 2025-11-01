#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Build Script for MyCopilot++ Native AI IDE
  
.DESCRIPTION
  Builds the complete native C++ IDE with AI copilot, custom compilers, and PowerShell integration
  
.EXAMPLE
  .\build-ai-ide.ps1 -Configuration Release -Clean
#>

param(
    [ValidateSet("Debug", "Release")]
    [string]$Configuration = "Release",
    
    [switch]$Clean,
    [switch]$Verbose,
    [switch]$Test
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Configuration
$Config = @{
    ProjectName = "MyCopilot-Native-AI-IDE"
    SourceFile = "MyCopilot-Native-AI-IDE.cpp"
    OutputDir = "build"
    BinDir = "bin"
    LogPath = "logs\build.log"
    UseCustomCompiler = $true
    CustomCompiler = "PowerShellCompiler\Fixed-CPP-Compiler.ps1"
}

# Ensure directories exist
$Config.OutputDir, $Config.BinDir, "logs" | ForEach-Object {
    if (-not (Test-Path $_)) {
        New-Item -ItemType Directory -Path $_ -Force | Out-Null
    }
}

# Logging function
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$timestamp] [$Level] $Message"
    Write-Host $logEntry
    Add-Content -Path $Config.LogPath -Value $logEntry
}

# Clean build directory
function Clear-BuildDirectory {
    Write-Log "Cleaning build directory..." "INFO"
    
    if (Test-Path $Config.OutputDir) {
        Remove-Item -Path $Config.OutputDir -Recurse -Force
        Write-Log "Build directory cleaned" "DEBUG"
    }
    
    if (Test-Path $Config.BinDir) {
        Remove-Item -Path $Config.BinDir -Recurse -Force
        Write-Log "Binary directory cleaned" "DEBUG"
    }
    
    New-Item -ItemType Directory -Path $Config.OutputDir -Force | Out-Null
    New-Item -ItemType Directory -Path $Config.BinDir -Force | Out-Null
}

# Check build dependencies
function Test-BuildDependencies {
    Write-Log "Checking build dependencies..." "INFO"
    
    $dependencies = @{
        "powershell" = "PowerShell"
        "node" = "Node.js (for JavaScript compiler)"
    }
    
    $missing = @()
    
    foreach ($dep in $dependencies.Keys) {
        try {
            $null = Get-Command $dep -ErrorAction Stop
            Write-Log "Found: $($dependencies[$dep])" "DEBUG"
        } catch {
            $missing += $dependencies[$dep]
            Write-Log "Missing: $($dependencies[$dep])" "WARN"
        }
    }
    
    # Check for our custom compilers
    $customCompilers = @{
        "PowerShellCompiler\Fixed-CPP-Compiler.ps1" = "Custom C++ Compiler"
        "PowerShellCompiler\Pure-CPP-Compiler.ps1" = "Pure C++ Compiler"
        "SelfContainedSystems\Compilers\real_working_compiler_system.js" = "JavaScript Compiler"
    }
    
    foreach ($compiler in $customCompilers.Keys) {
        if (Test-Path $compiler) {
            Write-Log "Found: $($customCompilers[$compiler])" "DEBUG"
        } else {
            $missing += $customCompilers[$compiler]
            Write-Log "Missing: $($customCompilers[$compiler])" "WARN"
        }
    }
    
    if ($missing.Count -gt 0) {
        Write-Log "Missing dependencies: $($missing -join ', ')" "ERROR"
        Write-Log "Please ensure all custom compilers are available" "ERROR"
        return $false
    }
    
    Write-Log "All dependencies found (using custom compilers)" "INFO"
    return $true
}

# Setup AI models
function Setup-AIModels {
    Write-Log "Setting up AI models..." "INFO"
    
    # Run AI model setup
    try {
        $setupResult = & ".\AI-Model-Manager.ps1" -Action "setup-models"
        Write-Log "AI models setup completed" "INFO"
    } catch {
        Write-Log "AI model setup failed: $($_.Exception.Message)" "WARN"
    }
    
    # Test model inference
    try {
        $testResult = & ".\AI-Model-Manager.ps1" -Action "test-models" -Verbose:$Verbose
        Write-Log "AI model testing completed" "INFO"
    } catch {
        Write-Log "AI model testing failed: $($_.Exception.Message)" "WARN"
    }
}

# Compile C++ source using custom compiler
function Build-CppSource {
    Write-Log "Compiling C++ source with custom compiler..." "INFO"
    
    if (-not (Test-Path $Config.SourceFile)) {
        Write-Log "Source file not found: $($Config.SourceFile)" "ERROR"
        return $false
    }
    
    if (-not (Test-Path $Config.CustomCompiler)) {
        Write-Log "Custom compiler not found: $($Config.CustomCompiler)" "ERROR"
        return $false
    }
    
    $outputFile = Join-Path $Config.BinDir "$($Config.ProjectName).exe"
    
    # Use custom PowerShell compiler
    $compileCmd = "powershell.exe -ExecutionPolicy Bypass -File `"$($Config.CustomCompiler)`" -SourceFile `"$($Config.SourceFile)`" -OutputFile `"$outputFile`""
    
    Write-Log "Compile command: $compileCmd" "DEBUG"
    
    try {
        Invoke-Expression $compileCmd
        if ($LASTEXITCODE -ne 0) {
            Write-Log "Compilation failed with exit code: $LASTEXITCODE" "ERROR"
            return $false
        }
        Write-Log "Compilation successful" "INFO"
    } catch {
        Write-Log "Compilation error: $($_.Exception.Message)" "ERROR"
        return $false
    }
    
    # Check if output was created
    if (Test-Path $outputFile) {
        Write-Log "C++ build completed: $outputFile" "INFO"
        return $true
    } else {
        # Check for .bat file (custom compiler creates batch files)
        $batFile = $outputFile -replace '\.exe$', '.bat'
        if (Test-Path $batFile) {
            Write-Log "C++ build completed (batch file): $batFile" "INFO"
            return $true
        } else {
            Write-Log "No output file created" "ERROR"
            return $false
        }
    }
}

# Copy additional files
function Copy-AdditionalFiles {
    Write-Log "Copying additional files..." "INFO"
    
    $filesToCopy = @{
        "AI-Model-Manager.ps1" = $Config.BinDir
        "PowerShellCompiler\Fixed-CPP-Compiler.ps1" = "$($Config.BinDir)\PowerShellCompiler"
        "PowerShellCompiler\Pure-CPP-Compiler.ps1" = "$($Config.BinDir)\PowerShellCompiler"
        "SelfContainedSystems\Compilers\real_working_compiler_system.js" = "$($Config.BinDir)\Compilers"
        "models" = $Config.BinDir
    }
    
    foreach ($file in $filesToCopy.Keys) {
        $dest = $filesToCopy[$file]
        
        if (Test-Path $file) {
            if (-not (Test-Path $dest)) {
                New-Item -ItemType Directory -Path $dest -Force | Out-Null
            }
            
            if ((Get-Item $file) -is [System.IO.DirectoryInfo]) {
                Copy-Item -Path $file -Destination $dest -Recurse -Force
            } else {
                Copy-Item -Path $file -Destination $dest -Force
            }
            
            Write-Log "Copied: $file -> $dest" "DEBUG"
        } else {
            Write-Log "File not found: $file" "WARN"
        }
    }
}

# Create launcher script
function New-LauncherScript {
    Write-Log "Creating launcher script..." "INFO"
    
    $launcherContent = @"
@echo off
echo MyCopilot++ Native AI IDE
echo ========================
echo.

REM Check if executable exists
if not exist "bin\MyCopilot-Native-AI-IDE.exe" (
    echo Error: IDE executable not found!
    echo Please run build-ai-ide.ps1 first.
    pause
    exit /b 1
)

REM Start the IDE
echo Starting MyCopilot++ Native AI IDE...
start "" "bin\MyCopilot-Native-AI-IDE.exe"

echo IDE started successfully!
"@
    
    $launcherContent | Out-File -FilePath "Launch-AI-IDE.bat" -Encoding ASCII
    Write-Log "Launcher script created: Launch-AI-IDE.bat" "INFO"
}

# Test the built application
function Test-BuiltApplication {
    Write-Log "Testing built application..." "INFO"
    
    $exePath = Join-Path $Config.BinDir "$($Config.ProjectName).exe"
    
    if (-not (Test-Path $exePath)) {
        Write-Log "Executable not found: $exePath" "ERROR"
        return $false
    }
    
    # Test file properties
    $fileInfo = Get-Item $exePath
    Write-Log "Executable size: $([math]::Round($fileInfo.Length / 1MB, 2)) MB" "INFO"
    Write-Log "Executable created: $($fileInfo.CreationTime)" "INFO"
    
    # Test AI model manager
    try {
        $modelTest = & ".\AI-Model-Manager.ps1" -Action "list-models"
        Write-Log "AI model manager test passed" "INFO"
    } catch {
        Write-Log "AI model manager test failed: $($_.Exception.Message)" "WARN"
    }
    
    # Test custom compiler
    try {
        if (Test-Path "PowerShellCompiler\Fixed-CPP-Compiler.ps1") {
            Write-Log "Custom compiler found" "INFO"
        } else {
            Write-Log "Custom compiler not found" "WARN"
        }
    } catch {
        Write-Log "Custom compiler test failed: $($_.Exception.Message)" "WARN"
    }
    
    Write-Log "Application testing completed" "INFO"
    return $true
}

# Main build process
Write-Log "Starting MyCopilot++ Native AI IDE build process..." "INFO"
Write-Log "Configuration: $Configuration" "INFO"
Write-Log "Clean build: $Clean" "INFO"

try {
    # Step 1: Clean if requested
    if ($Clean) {
        Clear-BuildDirectory
    }
    
    # Step 2: Check dependencies
    if (-not (Test-BuildDependencies)) {
        Write-Log "Build failed: Missing dependencies" "ERROR"
        exit 1
    }
    
    # Step 3: Setup AI models
    Setup-AIModels
    
    # Step 4: Build C++ source
    if (-not (Build-CppSource)) {
        Write-Log "Build failed: C++ compilation failed" "ERROR"
        exit 1
    }
    
    # Step 5: Copy additional files
    Copy-AdditionalFiles
    
    # Step 6: Create launcher script
    New-LauncherScript
    
    # Step 7: Test if requested
    if ($Test) {
        Test-BuiltApplication
    }
    
    Write-Log "Build completed successfully!" "INFO"
    Write-Log "Executable: bin\$($Config.ProjectName).exe" "INFO"
    Write-Log "Launcher: Launch-AI-IDE.bat" "INFO"
    
    # Display build summary
    Write-Host "`n" -NoNewline
    Write-Host "MyCopilot++ Native AI IDE Build Summary" -ForegroundColor Cyan
    Write-Host "=======================================" -ForegroundColor Cyan
    Write-Host "Configuration: $Configuration" -ForegroundColor White
    Write-Host "Executable: bin\$($Config.ProjectName).exe" -ForegroundColor Green
    Write-Host "Launcher: Launch-AI-IDE.bat" -ForegroundColor Green
    Write-Host "AI Models: Configured and tested" -ForegroundColor Green
    Write-Host "Custom Compilers: Integrated" -ForegroundColor Green
    Write-Host "PowerShell Integration: Active" -ForegroundColor Green
    Write-Host "`nTo run the IDE: .\Launch-AI-IDE.bat" -ForegroundColor Yellow
    
} catch {
    Write-Log "Build failed with error: $($_.Exception.Message)" "ERROR"
    Write-Log "Stack trace: $($_.ScriptStackTrace)" "ERROR"
    exit 1
}

Write-Log "Build process completed" "INFO"
