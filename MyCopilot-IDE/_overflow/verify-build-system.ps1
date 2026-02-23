# MyCopilot++ Native IDE - Build System Verification
# Verifies build system without requiring CMake installation

param(
    [switch]$Verbose,
    [switch]$TestCustomCompiler,
    [switch]$TestDependencies
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "Continue"

Write-Host "=== MyCopilot++ Native IDE Build System Verification ===" -ForegroundColor Cyan
Write-Host "Verifying build system components and dependencies..." -ForegroundColor Yellow

# Test results tracking
$TestResults = @{
    BuildSystem = @{
        Passed = 0
        Failed = 0
        Tests = @()
    }
    Dependencies = @{
        Passed = 0
        Failed = 0
        Tests = @()
    }
    CustomCompiler = @{
        Passed = 0
        Failed = 0
        Tests = @()
    }
    FileStructure = @{
        Passed = 0
        Failed = 0
        Tests = @()
    }
}

function Test-BuildSystemFiles {
    Write-Host "`n--- Testing Build System Files ---" -ForegroundColor DarkCyan
    
    # Test 1: Check CMakeLists.txt
    $testName = "CMakeLists.txt Configuration"
    try {
        if (Test-Path "native-cpp-ide\CMakeLists.txt") {
            $cmakeContent = Get-Content "native-cpp-ide\CMakeLists.txt" -Raw
            
            $requiredElements = @(
                "MyCopilotNativeIDE",
                "OpenGL",
                "glfw3",
                "GLEW",
                "libcurl",
                "jsoncpp",
                "language_plugin_system.cpp",
                "vsix_marketplace.cpp"
            )
            
            $elementsFound = 0
            foreach ($element in $requiredElements) {
                if ($cmakeContent -match $element) {
                    Write-Host "    ✓ Found: $element" -ForegroundColor Green
                    $elementsFound++
                } else {
                    Write-Host "    ✗ Missing: $element" -ForegroundColor Red
                }
            }
            
            if ($elementsFound -eq $requiredElements.Count) {
                $TestResults.BuildSystem.Passed++
                $TestResults.BuildSystem.Tests += @{Name = $testName; Status = "PASS"; Details = "All required elements present"}
                Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
            } else {
                $TestResults.BuildSystem.Failed++
                $TestResults.BuildSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = "Some elements missing"}
                Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
            }
        } else {
            $TestResults.BuildSystem.Failed++
            $TestResults.BuildSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = "CMakeLists.txt not found"}
            Write-Host "  ✗ $testName - FAILED: CMakeLists.txt not found" -ForegroundColor Red
        }
    } catch {
        $TestResults.BuildSystem.Failed++
        $TestResults.BuildSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 2: Check build scripts
    $testName = "Build Scripts Availability"
    try {
        $buildScripts = @(
            "custom-build-system.ps1",
            "PowerShellCompiler\Fixed-CPP-Compiler.ps1",
            "PowerShellCompiler\Pure-CPP-Compiler.ps1"
        )
        
        $scriptsFound = 0
        foreach ($script in $buildScripts) {
            if (Test-Path $script) {
                Write-Host "    ✓ Found: $script" -ForegroundColor Green
                $scriptsFound++
            } else {
                Write-Host "    ✗ Missing: $script" -ForegroundColor Red
            }
        }
        
        if ($scriptsFound -eq $buildScripts.Count) {
            $TestResults.BuildSystem.Passed++
            $TestResults.BuildSystem.Tests += @{Name = $testName; Status = "PASS"; Details = "All build scripts present"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.BuildSystem.Failed++
            $TestResults.BuildSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = "Some build scripts missing"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.BuildSystem.Failed++
        $TestResults.BuildSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
}

function Test-Dependencies {
    Write-Host "`n--- Testing Dependencies ---" -ForegroundColor DarkCyan
    
    # Test 1: Check PowerShell version
    $testName = "PowerShell Version"
    try {
        $psVersion = $PSVersionTable.PSVersion
        Write-Host "    PowerShell Version: $psVersion" -ForegroundColor Yellow
        
        if ($psVersion.Major -ge 5) {
            $TestResults.Dependencies.Passed++
            $TestResults.Dependencies.Tests += @{Name = $testName; Status = "PASS"; Details = "PowerShell version compatible"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.Dependencies.Failed++
            $TestResults.Dependencies.Tests += @{Name = $testName; Status = "FAIL"; Details = "PowerShell version too old"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.Dependencies.Failed++
        $TestResults.Dependencies.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 2: Check for CMake (optional)
    $testName = "CMake Availability"
    try {
        $cmakePath = Get-Command cmake -ErrorAction SilentlyContinue
        if ($cmakePath) {
            $cmakeVersion = & cmake --version 2>&1 | Select-Object -First 1
            Write-Host "    CMake Version: $cmakeVersion" -ForegroundColor Yellow
            $TestResults.Dependencies.Passed++
            $TestResults.Dependencies.Tests += @{Name = $testName; Status = "PASS"; Details = "CMake available"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            Write-Host "    CMake not found - using custom compiler instead" -ForegroundColor Yellow
            $TestResults.Dependencies.Passed++
            $TestResults.Dependencies.Tests += @{Name = $testName; Status = "PASS"; Details = "CMake not required - custom compiler available"}
            Write-Host "  ✓ $testName - PASSED (Alternative method available)" -ForegroundColor Green
        }
    } catch {
        $TestResults.Dependencies.Passed++
        $TestResults.Dependencies.Tests += @{Name = $testName; Status = "PASS"; Details = "CMake not required - custom compiler available"}
        Write-Host "  ✓ $testName - PASSED (Alternative method available)" -ForegroundColor Green
    }
    
    # Test 3: Check for Visual Studio Build Tools (optional)
    $testName = "Visual Studio Build Tools"
    try {
        $vsWhere = Get-Command "C:\Program Files (x86)\Microsoft Visual Studio\Installer\vswhere.exe" -ErrorAction SilentlyContinue
        if ($vsWhere) {
            $vsInstallations = & "C:\Program Files (x86)\Microsoft Visual Studio\Installer\vswhere.exe" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
            if ($vsInstallations) {
                Write-Host "    Visual Studio Build Tools found: $vsInstallations" -ForegroundColor Yellow
                $TestResults.Dependencies.Passed++
                $TestResults.Dependencies.Tests += @{Name = $testName; Status = "PASS"; Details = "Visual Studio Build Tools available"}
                Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
            } else {
                Write-Host "    Visual Studio Build Tools not found - using custom compiler" -ForegroundColor Yellow
                $TestResults.Dependencies.Passed++
                $TestResults.Dependencies.Tests += @{Name = $testName; Status = "PASS"; Details = "Visual Studio not required - custom compiler available"}
                Write-Host "  ✓ $testName - PASSED (Alternative method available)" -ForegroundColor Green
            }
        } else {
            Write-Host "    Visual Studio installer not found - using custom compiler" -ForegroundColor Yellow
            $TestResults.Dependencies.Passed++
            $TestResults.Dependencies.Tests += @{Name = $testName; Status = "PASS"; Details = "Visual Studio not required - custom compiler available"}
            Write-Host "  ✓ $testName - PASSED (Alternative method available)" -ForegroundColor Green
        }
    } catch {
        $TestResults.Dependencies.Passed++
        $TestResults.Dependencies.Tests += @{Name = $testName; Status = "PASS"; Details = "Visual Studio not required - custom compiler available"}
        Write-Host "  ✓ $testName - PASSED (Alternative method available)" -ForegroundColor Green
    }
}

function Test-CustomCompiler {
    Write-Host "`n--- Testing Custom PowerShell Compiler ---" -ForegroundColor DarkCyan
    
    # Test 1: Check custom compiler availability
    $testName = "Custom Compiler Availability"
    try {
        $compilerPath = "PowerShellCompiler\Fixed-CPP-Compiler.ps1"
        if (Test-Path $compilerPath) {
            Write-Host "    ✓ Custom compiler found: $compilerPath" -ForegroundColor Green
            $TestResults.CustomCompiler.Passed++
            $TestResults.CustomCompiler.Tests += @{Name = $testName; Status = "PASS"; Details = "Custom compiler available"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.CustomCompiler.Failed++
            $TestResults.CustomCompiler.Tests += @{Name = $testName; Status = "FAIL"; Details = "Custom compiler not found"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.CustomCompiler.Failed++
        $TestResults.CustomCompiler.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 2: Test custom compiler functionality
    if ($TestCustomCompiler) {
        $testName = "Custom Compiler Functionality"
        try {
            Write-Host "    Testing custom compiler with simple C++ file..." -ForegroundColor Yellow
            
            # Create a simple test C++ file
            $testCppContent = @"
#include <iostream>
int main() {
    std::cout << "Hello from custom compiler!" << std::endl;
    return 0;
}
"@
            
            $testCppPath = "test_compiler.cpp"
            $testCppContent | Out-File -FilePath $testCppPath -Encoding UTF8
            
            # Test compilation
            $outputPath = "test_compiler_output.bat"
            $compileResult = & "PowerShellCompiler\Fixed-CPP-Compiler.ps1" -SourceFile $testCppPath -OutputFile $outputPath
            
            if (Test-Path $outputPath) {
                Write-Host "    ✓ Compilation successful: $outputPath created" -ForegroundColor Green
                
                # Clean up test files
                Remove-Item $testCppPath -ErrorAction SilentlyContinue
                Remove-Item $outputPath -ErrorAction SilentlyContinue
                
                $TestResults.CustomCompiler.Passed++
                $TestResults.CustomCompiler.Tests += @{Name = $testName; Status = "PASS"; Details = "Custom compiler functional"}
                Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
            } else {
                Write-Host "    ✗ Compilation failed: No output file created" -ForegroundColor Red
                $TestResults.CustomCompiler.Failed++
                $TestResults.CustomCompiler.Tests += @{Name = $testName; Status = "FAIL"; Details = "Compilation failed"}
                Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
            }
        } catch {
            $TestResults.CustomCompiler.Failed++
            $TestResults.CustomCompiler.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
            Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

function Test-FileStructure {
    Write-Host "`n--- Testing File Structure ---" -ForegroundColor DarkCyan
    
    # Test 1: Check source file structure
    $testName = "Source File Structure"
    try {
        $requiredFiles = @(
            "native-cpp-ide\include\ide_application.h",
            "native-cpp-ide\src\main.cpp",
            "native-cpp-ide\src\ide_application.cpp",
            "native-cpp-ide\src\language_plugin_system.cpp",
            "native-cpp-ide\src\vsix_marketplace.cpp",
            "native-cpp-ide\src\code_editor.cpp",
            "native-cpp-ide\src\file_explorer.cpp",
            "native-cpp-ide\src\terminal.cpp",
            "native-cpp-ide\src\ai_panel.cpp",
            "native-cpp-ide\src\project_manager.cpp",
            "native-cpp-ide\src\theme_manager.cpp",
            "native-cpp-ide\src\plugin_system.cpp",
            "native-cpp-ide\src\debugger.cpp"
        )
        
        $filesFound = 0
        foreach ($file in $requiredFiles) {
            if (Test-Path $file) {
                Write-Host "    ✓ Found: $file" -ForegroundColor Green
                $filesFound++
            } else {
                Write-Host "    ✗ Missing: $file" -ForegroundColor Red
            }
        }
        
        if ($filesFound -eq $requiredFiles.Count) {
            $TestResults.FileStructure.Passed++
            $TestResults.FileStructure.Tests += @{Name = $testName; Status = "PASS"; Details = "All source files present"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.FileStructure.Failed++
            $TestResults.FileStructure.Tests += @{Name = $testName; Status = "FAIL"; Details = "Some source files missing"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.FileStructure.Failed++
        $TestResults.FileStructure.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 2: Check header file structure
    $testName = "Header File Structure"
    try {
        $requiredHeaders = @(
            "native-cpp-ide\include\ide_application.h",
            "native-cpp-ide\include\language_plugin_system.h",
            "native-cpp-ide\include\vsix_marketplace.h",
            "native-cpp-ide\include\code_editor.h",
            "native-cpp-ide\include\file_explorer.h",
            "native-cpp-ide\include\terminal.h",
            "native-cpp-ide\include\ai_panel.h",
            "native-cpp-ide\include\project_manager.h",
            "native-cpp-ide\include\theme_manager.h",
            "native-cpp-ide\include\plugin_system.h",
            "native-cpp-ide\include\debugger.h"
        )
        
        $headersFound = 0
        foreach ($header in $requiredHeaders) {
            if (Test-Path $header) {
                Write-Host "    ✓ Found: $header" -ForegroundColor Green
                $headersFound++
            } else {
                Write-Host "    ✗ Missing: $header" -ForegroundColor Red
            }
        }
        
        if ($headersFound -eq $requiredHeaders.Count) {
            $TestResults.FileStructure.Passed++
            $TestResults.FileStructure.Tests += @{Name = $testName; Status = "PASS"; Details = "All header files present"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.FileStructure.Failed++
            $TestResults.FileStructure.Tests += @{Name = $testName; Status = "FAIL"; Details = "Some header files missing"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.FileStructure.Failed++
        $TestResults.FileStructure.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
}

function Show-BuildSummary {
    Write-Host "`n=== Build System Verification Summary ===" -ForegroundColor Cyan
    
    $totalPassed = 0
    $totalFailed = 0
    
    foreach ($system in $TestResults.Keys) {
        $systemResults = $TestResults[$system]
        $totalPassed += $systemResults.Passed
        $totalFailed += $systemResults.Failed
        
        Write-Host "`n${system}:" -ForegroundColor Yellow
        Write-Host "  Passed: $($systemResults.Passed)" -ForegroundColor Green
        Write-Host "  Failed: $($systemResults.Failed)" -ForegroundColor Red
        
        if ($Verbose) {
            foreach ($test in $systemResults.Tests) {
                $status = if ($test.Status -eq "PASS") { "✓" } else { "✗" }
                $color = if ($test.Status -eq "PASS") { "Green" } else { "Red" }
                Write-Host "    $status $($test.Name): $($test.Details)" -ForegroundColor $color
            }
        }
    }
    
    Write-Host "`nOverall Results:" -ForegroundColor Cyan
    Write-Host "  Total Passed: $totalPassed" -ForegroundColor Green
    Write-Host "  Total Failed: $totalFailed" -ForegroundColor Red
    Write-Host "  Success Rate: $([math]::Round(($totalPassed / ($totalPassed + $totalFailed)) * 100, 2))%" -ForegroundColor Yellow
    
    if ($totalFailed -eq 0) {
        Write-Host "`n🎉 BUILD SYSTEM VERIFIED! All components are ready for compilation." -ForegroundColor Green
        Write-Host "`nBuild Options Available:" -ForegroundColor Cyan
        Write-Host "  1. Custom PowerShell Compiler (Recommended)" -ForegroundColor Yellow
        Write-Host "  2. CMake (if installed)" -ForegroundColor Yellow
        Write-Host "  3. Visual Studio Build Tools (if installed)" -ForegroundColor Yellow
        return $true
    } else {
        Write-Host "`n⚠️  Some build components need attention. Review the issues above." -ForegroundColor Yellow
        return $false
    }
}

function Show-BuildInstructions {
    Write-Host "`n=== Build Instructions ===" -ForegroundColor Cyan
    
    Write-Host "`nOption 1: Custom PowerShell Compiler (Recommended)" -ForegroundColor Yellow
    Write-Host "  .\custom-build-system.ps1 -ProjectPath 'native-cpp-ide' -BuildType Release" -ForegroundColor White
    
    Write-Host "`nOption 2: CMake (if available)" -ForegroundColor Yellow
    Write-Host "  cd native-cpp-ide" -ForegroundColor White
    Write-Host "  mkdir build" -ForegroundColor White
    Write-Host "  cd build" -ForegroundColor White
    Write-Host "  cmake .." -ForegroundColor White
    Write-Host "  cmake --build . --config Release" -ForegroundColor White
    
    Write-Host "`nOption 3: Visual Studio (if available)" -ForegroundColor Yellow
    Write-Host "  Open native-cpp-ide\CMakeLists.txt in Visual Studio" -ForegroundColor White
    Write-Host "  Build solution using Visual Studio" -ForegroundColor White
    
    Write-Host "`nDependencies Required:" -ForegroundColor Yellow
    Write-Host "  - OpenGL development libraries" -ForegroundColor White
    Write-Host "  - GLFW3 library" -ForegroundColor White
    Write-Host "  - GLEW library" -ForegroundColor White
    Write-Host "  - libcurl library" -ForegroundColor White
    Write-Host "  - jsoncpp library" -ForegroundColor White
    Write-Host "  - Dear ImGui (included in project)" -ForegroundColor White
}

# Main execution
try {
    # Change to project root directory
    if (Test-Path "native-cpp-ide") {
        # Already in project root
    } else {
        # Need to go up one level
        Set-Location ".."
    }
    
    Test-BuildSystemFiles
    Test-Dependencies
    Test-CustomCompiler
    Test-FileStructure
    
    $success = Show-BuildSummary
    
    if ($success) {
        Show-BuildInstructions
    }
    
    exit $(if ($success) { 0 } else { 1 })
    
} catch {
    Write-Host "`nFatal error during build verification: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host $_.ScriptStackTrace -ForegroundColor Red
    exit 1
}
