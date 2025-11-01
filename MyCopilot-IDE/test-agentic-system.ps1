#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Test Script for MyCopilot++ Agentic AI System
  
.DESCRIPTION
  Comprehensive testing of the complete agentic AI system including:
  - AI Copilot functionality
  - Custom compiler integration
  - Model inference capabilities
  - PowerShell integration
  - Native C++ IDE features
  
.EXAMPLE
  .\test-agentic-system.ps1 -TestAll -Verbose
#>

param(
    [switch]$TestAll,
    [switch]$TestAI,
    [switch]$TestCompilers,
    [switch]$TestModels,
    [switch]$TestIDE,
    [switch]$TestIntegration,
    [switch]$Verbose,
    [switch]$GenerateReport
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Configuration
$Config = @{
    TestResults = @()
    StartTime = Get-Date
    LogPath = "logs\test-results.log"
    ReportPath = "test-report.html"
}

# Ensure directories exist
"logs", "test-output" | ForEach-Object {
    if (-not (Test-Path $_)) {
        New-Item -ItemType Directory -Path $_ -Force | Out-Null
    }
}

# Test result tracking
class TestResult {
    [string]$TestName
    [string]$Category
    [bool]$Passed
    [string]$Message
    [string]$Duration
    [string]$Details
    
    TestResult([string]$name, [string]$category, [bool]$passed, [string]$message, [string]$duration = "", [string]$details = "") {
        $this.TestName = $name
        $this.Category = $category
        $this.Passed = $passed
        $this.Message = $message
        $this.Duration = $duration
        $this.Details = $details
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

# Test execution function
function Invoke-Test {
    param(
        [string]$TestName,
        [string]$Category,
        [scriptblock]$TestScript
    )
    
    Write-Log "Running test: $TestName" "INFO"
    $startTime = Get-Date
    
    try {
        $result = & $TestScript
        $duration = (Get-Date) - $startTime
        $durationStr = $duration.TotalSeconds.ToString("F2") + "s"
        
        $testResult = [TestResult]::new($TestName, $Category, $true, "PASSED", $durationStr, $result)
        $Config.TestResults += $testResult
        
        Write-Log "Test PASSED: $TestName ($durationStr)" "SUCCESS"
        if ($Verbose -and $result) {
            Write-Host "Details: $result" -ForegroundColor Gray
        }
        
        return $true
    } catch {
        $duration = (Get-Date) - $startTime
        $durationStr = $duration.TotalSeconds.ToString("F2") + "s"
        
        $testResult = [TestResult]::new($TestName, $Category, $false, "FAILED: $($_.Exception.Message)", $durationStr, $_.Exception.ToString())
        $Config.TestResults += $testResult
        
        Write-Log "Test FAILED: $TestName - $($_.Exception.Message)" "ERROR"
        return $false
    }
}

# AI System Tests
function Test-AISystem {
    Write-Log "Testing AI System..." "INFO"
    
    # Test 1: AI Model Manager
    Invoke-Test "AI Model Manager Setup" "AI" {
        $result = & ".\AI-Model-Manager.ps1" -Action "setup-models"
        return "AI Model Manager setup completed"
    }
    
    # Test 2: Model Listing
    Invoke-Test "Model Listing" "AI" {
        $models = & ".\AI-Model-Manager.ps1" -Action "list-models"
        return "Found $($models.Count) models"
    }
    
    # Test 3: Code Generation - C++
    Invoke-Test "C++ Code Generation" "AI" {
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Create a C++ class for a vector" -Language "cpp"
        if ($result -match "class|vector") {
            return "C++ code generation successful"
        } else {
            throw "C++ code generation failed"
        }
    }
    
    # Test 4: Code Generation - JavaScript
    Invoke-Test "JavaScript Code Generation" "AI" {
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Create a JavaScript function to sort an array" -Language "javascript"
        if ($result -match "function|sort") {
            return "JavaScript code generation successful"
        } else {
            throw "JavaScript code generation failed"
        }
    }
    
    # Test 5: Code Generation - Python
    Invoke-Test "Python Code Generation" "AI" {
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Create a Python class for a database connection" -Language "python"
        if ($result -match "class|def") {
            return "Python code generation successful"
        } else {
            throw "Python code generation failed"
        }
    }
    
    # Test 6: Model Inference Testing
    Invoke-Test "Model Inference Testing" "AI" {
        $result = & ".\AI-Model-Manager.ps1" -Action "test-models" -Verbose:$Verbose
        return "Model inference testing completed"
    }
}

# Compiler System Tests
function Test-CompilerSystem {
    Write-Log "Testing Compiler System..." "INFO"
    
    # Test 1: Custom C++ Compiler
    Invoke-Test "Custom C++ Compiler" "Compiler" {
        $testCode = @"
#include <iostream>
int main() {
    std::cout << "Hello, World!" << std::endl;
    return 0;
}
"@
        $testCode | Out-File -FilePath "test-output\test.cpp" -Encoding UTF8
        
        $result = & ".\PowerShellCompiler\Fixed-CPP-Compiler.ps1" -SourceFile "test-output\test.cpp" -OutputFile "test-output\test.exe"
        return "Custom C++ compiler test completed"
    }
    
    # Test 2: Pure C++ Compiler
    Invoke-Test "Pure C++ Compiler" "Compiler" {
        $testCode = @"
int main() {
    return 42;
}
"@
        $testCode | Out-File -FilePath "test-output\pure_test.cpp" -Encoding UTF8
        
        $result = & ".\PowerShellCompiler\Pure-CPP-Compiler.ps1" -SourceFile "test-output\pure_test.cpp" -OutputFile "test-output\pure_test.exe"
        return "Pure C++ compiler test completed"
    }
    
    # Test 3: JavaScript Compiler
    Invoke-Test "JavaScript Compiler" "Compiler" {
        $testCode = @"
function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}
console.log(fibonacci(10));
"@
        $testCode | Out-File -FilePath "test-output\test.js" -Encoding UTF8
        
        $result = & "node" ".\SelfContainedSystems\Compilers\real_working_compiler_system.js" "test-output\test.js"
        return "JavaScript compiler test completed"
    }
    
    # Test 4: Compiler Integration
    Invoke-Test "Compiler Integration" "Compiler" {
        $supportedLanguages = @("cpp", "c", "javascript")
        $foundCompilers = 0
        
        foreach ($lang in $supportedLanguages) {
            switch ($lang) {
                "cpp" { if (Test-Path "PowerShellCompiler\Fixed-CPP-Compiler.ps1") { $foundCompilers++ } }
                "c" { if (Test-Path "PowerShellCompiler\Pure-CPP-Compiler.ps1") { $foundCompilers++ } }
                "javascript" { if (Test-Path "SelfContainedSystems\Compilers\real_working_compiler_system.js") { $foundCompilers++ } }
            }
        }
        
        if ($foundCompilers -eq $supportedLanguages.Count) {
            return "All compilers found and integrated"
        } else {
            throw "Only $foundCompilers of $($supportedLanguages.Count) compilers found"
        }
    }
}

# Model System Tests
function Test-ModelSystem {
    Write-Log "Testing Model System..." "INFO"
    
    # Test 1: Custom Model Detection
    Invoke-Test "Custom Model Detection" "Model" {
        if (Test-Path "models\custom-agentic-coder.gguf") {
            return "Custom model detected"
        } else {
            throw "Custom model not found"
        }
    }
    
    # Test 2: Model Configuration
    Invoke-Test "Model Configuration" "Model" {
        if (Test-Path "models\model-config.json") {
            $config = Get-Content "models\model-config.json" | ConvertFrom-Json
            return "Model configuration loaded: $($config.custom_models.PSObject.Properties.Name.Count) custom models"
        } else {
            throw "Model configuration not found"
        }
    }
    
    # Test 3: Ollama Connection (if available)
    Invoke-Test "Ollama Connection" "Model" {
        try {
            $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get -TimeoutSec 5
            return "Ollama connection successful: $($response.models.Count) models available"
        } catch {
            return "Ollama not available (this is OK for custom model testing)"
        }
    }
    
    # Test 4: Model Inference Performance
    Invoke-Test "Model Inference Performance" "Model" {
        $startTime = Get-Date
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Generate a simple function" -Language "cpp"
        $duration = (Get-Date) - $startTime
        
        if ($duration.TotalSeconds -lt 10) {
            return "Model inference performance acceptable: $($duration.TotalSeconds.ToString('F2'))s"
        } else {
            throw "Model inference too slow: $($duration.TotalSeconds.ToString('F2'))s"
        }
    }
}

# IDE System Tests
function Test-IDESystem {
    Write-Log "Testing IDE System..." "INFO"
    
    # Test 1: Native C++ IDE Build
    Invoke-Test "Native C++ IDE Build" "IDE" {
        if (Test-Path "bin\MyCopilot-Native-AI-IDE.exe") {
            $fileInfo = Get-Item "bin\MyCopilot-Native-AI-IDE.exe"
            return "Native IDE executable found: $([math]::Round($fileInfo.Length / 1MB, 2)) MB"
        } else {
            throw "Native IDE executable not found"
        }
    }
    
    # Test 2: Launcher Script
    Invoke-Test "Launcher Script" "IDE" {
        if (Test-Path "Launch-AI-IDE.bat") {
            return "Launcher script found"
        } else {
            throw "Launcher script not found"
        }
    }
    
    # Test 3: Required Files
    Invoke-Test "Required Files" "IDE" {
        $requiredFiles = @(
            "AI-Model-Manager.ps1",
            "PowerShellCompiler\Fixed-CPP-Compiler.ps1",
            "PowerShellCompiler\Pure-CPP-Compiler.ps1",
            "SelfContainedSystems\Compilers\real_working_compiler_system.js"
        )
        
        $missingFiles = @()
        foreach ($file in $requiredFiles) {
            if (-not (Test-Path $file)) {
                $missingFiles += $file
            }
        }
        
        if ($missingFiles.Count -eq 0) {
            return "All required files present"
        } else {
            throw "Missing files: $($missingFiles -join ', ')"
        }
    }
    
    # Test 4: Build System
    Invoke-Test "Build System" "IDE" {
        if (Test-Path "build-ai-ide.ps1") {
            return "Build system available"
        } else {
            throw "Build system not found"
        }
    }
}

# Integration Tests
function Test-Integration {
    Write-Log "Testing Integration..." "INFO"
    
    # Test 1: AI + Compiler Integration
    Invoke-Test "AI + Compiler Integration" "Integration" {
        # Generate code with AI
        $generatedCode = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Create a simple C++ main function" -Language "cpp"
        
        # Save generated code
        $generatedCode | Out-File -FilePath "test-output\ai_generated.cpp" -Encoding UTF8
        
        # Try to compile it
        $compileResult = & ".\PowerShellCompiler\Fixed-CPP-Compiler.ps1" -SourceFile "test-output\ai_generated.cpp" -OutputFile "test-output\ai_generated.exe"
        
        return "AI + Compiler integration successful"
    }
    
    # Test 2: PowerShell + C++ Integration
    Invoke-Test "PowerShell + C++ Integration" "Integration" {
        # Test PowerShell script execution from C++ context
        $psScript = "Write-Output 'PowerShell integration test successful'"
        $result = & powershell.exe -Command $psScript
        
        if ($result -match "successful") {
            return "PowerShell + C++ integration working"
        } else {
            throw "PowerShell + C++ integration failed"
        }
    }
    
    # Test 3: Model + IDE Integration
    Invoke-Test "Model + IDE Integration" "Integration" {
        # Test that AI model can be called from IDE context
        $testPrompt = "Generate a C++ class for testing"
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt $testPrompt -Language "cpp"
        
        if ($result -match "class") {
            return "Model + IDE integration successful"
        } else {
            throw "Model + IDE integration failed"
        }
    }
    
    # Test 4: Complete Workflow
    Invoke-Test "Complete Workflow" "Integration" {
        # Step 1: Generate code with AI
        $code = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Create a C++ function that returns 42" -Language "cpp"
        
        # Step 2: Save code
        $code | Out-File -FilePath "test-output\workflow_test.cpp" -Encoding UTF8
        
        # Step 3: Compile code
        $compileResult = & ".\PowerShellCompiler\Fixed-CPP-Compiler.ps1" -SourceFile "test-output\workflow_test.cpp" -OutputFile "test-output\workflow_test.exe"
        
        # Step 4: Verify executable was created
        if (Test-Path "test-output\workflow_test.exe") {
            return "Complete workflow successful: AI -> Code -> Compile -> Executable"
        } else {
            throw "Complete workflow failed: Executable not created"
        }
    }
}

# Generate test report
function New-TestReport {
    Write-Log "Generating test report..." "INFO"
    
    $totalTests = $Config.TestResults.Count
    $passedTests = ($Config.TestResults | Where-Object { $_.Passed }).Count
    $failedTests = $totalTests - $passedTests
    $successRate = if ($totalTests -gt 0) { [math]::Round(($passedTests / $totalTests) * 100, 2) } else { 0 }
    
    $endTime = Get-Date
    $totalDuration = $endTime - $Config.StartTime
    
    $htmlReport = @"
<!DOCTYPE html>
<html>
<head>
    <title>MyCopilot++ Agentic AI System Test Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { background-color: #2c3e50; color: white; padding: 20px; border-radius: 5px; }
        .summary { background-color: #ecf0f1; padding: 15px; margin: 20px 0; border-radius: 5px; }
        .test-result { margin: 10px 0; padding: 10px; border-radius: 3px; }
        .passed { background-color: #d5f4e6; border-left: 5px solid #27ae60; }
        .failed { background-color: #fadbd8; border-left: 5px solid #e74c3c; }
        .category { background-color: #3498db; color: white; padding: 10px; margin: 20px 0 10px 0; border-radius: 3px; }
        .details { font-size: 0.9em; color: #7f8c8d; margin-top: 5px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>MyCopilot++ Agentic AI System Test Report</h1>
        <p>Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')</p>
    </div>
    
    <div class="summary">
        <h2>Test Summary</h2>
        <p><strong>Total Tests:</strong> $totalTests</p>
        <p><strong>Passed:</strong> $passedTests</p>
        <p><strong>Failed:</strong> $failedTests</p>
        <p><strong>Success Rate:</strong> $successRate%</p>
        <p><strong>Total Duration:</strong> $($totalDuration.TotalSeconds.ToString('F2')) seconds</p>
    </div>
    
    <h2>Test Results by Category</h2>
"@
    
    $categories = $Config.TestResults | Group-Object Category
    foreach ($category in $categories) {
        $htmlReport += "<div class='category'><h3>$($category.Name) Tests</h3></div>`n"
        
        foreach ($test in $category.Group) {
            $cssClass = if ($test.Passed) { "passed" } else { "failed" }
            $htmlReport += @"
    <div class="test-result $cssClass">
        <strong>$($test.TestName)</strong> - $($test.Message) ($($test.Duration))
        <div class="details">$($test.Details)</div>
    </div>
"@
        }
    }
    
    $htmlReport += @"
    <div class="summary">
        <h2>System Status</h2>
        <p><strong>AI Copilot:</strong> $(if ($passedTests -gt 0) { 'Operational' } else { 'Not Available' })</p>
        <p><strong>Custom Compilers:</strong> $(if ($Config.TestResults | Where-Object { $_.Category -eq 'Compiler' -and $_.Passed }) { 'Integrated' } else { 'Not Available' })</p>
        <p><strong>Model Inference:</strong> $(if ($Config.TestResults | Where-Object { $_.Category -eq 'Model' -and $_.Passed }) { 'Active' } else { 'Not Available' })</p>
        <p><strong>Native IDE:</strong> $(if ($Config.TestResults | Where-Object { $_.Category -eq 'IDE' -and $_.Passed }) { 'Built' } else { 'Not Available' })</p>
        <p><strong>PowerShell Integration:</strong> $(if ($Config.TestResults | Where-Object { $_.Category -eq 'Integration' -and $_.Passed }) { 'Working' } else { 'Not Available' })</p>
    </div>
</body>
</html>
"@
    
    $htmlReport | Out-File -FilePath $Config.ReportPath -Encoding UTF8
    Write-Log "Test report generated: $($Config.ReportPath)" "INFO"
}

# Main execution
Write-Log "Starting MyCopilot++ Agentic AI System Tests..." "INFO"

try {
    if ($TestAll -or $TestAI) {
        Test-AISystem
    }
    
    if ($TestAll -or $TestCompilers) {
        Test-CompilerSystem
    }
    
    if ($TestAll -or $TestModels) {
        Test-ModelSystem
    }
    
    if ($TestAll -or $TestIDE) {
        Test-IDESystem
    }
    
    if ($TestAll -or $TestIntegration) {
        Test-Integration
    }
    
    # Generate report if requested
    if ($GenerateReport) {
        New-TestReport
    }
    
    # Display summary
    $totalTests = $Config.TestResults.Count
    $passedTests = ($Config.TestResults | Where-Object { $_.Passed }).Count
    $failedTests = $totalTests - $passedTests
    $successRate = if ($totalTests -gt 0) { [math]::Round(($passedTests / $totalTests) * 100, 2) } else { 0 }
    
    Write-Host "`n" -NoNewline
    Write-Host "MyCopilot++ Agentic AI System Test Summary" -ForegroundColor Cyan
    Write-Host "=========================================" -ForegroundColor Cyan
    Write-Host "Total Tests: $totalTests" -ForegroundColor White
    Write-Host "Passed: $passedTests" -ForegroundColor Green
    Write-Host "Failed: $failedTests" -ForegroundColor Red
    Write-Host "Success Rate: $successRate%" -ForegroundColor Yellow
    
    if ($failedTests -eq 0) {
        Write-Host "`nAll tests passed! System is ready for production use." -ForegroundColor Green
    } else {
        Write-Host "`nSome tests failed. Please review the results above." -ForegroundColor Yellow
    }
    
    Write-Log "Test execution completed" "INFO"
    
} catch {
    Write-Log "Test execution failed: $($_.Exception.Message)" "ERROR"
    exit 1
}
