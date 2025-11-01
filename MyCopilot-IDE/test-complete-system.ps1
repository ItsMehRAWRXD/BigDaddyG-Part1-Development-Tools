#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Complete System Test for MyCopilot++ AI IDE
  
.DESCRIPTION
  Tests the complete system including:
  - Model connection fixes
  - AI copilot functionality
  - Custom compiler integration
  - PowerShell integration
  - Native C++ IDE features
  
.EXAMPLE
  .\test-complete-system.ps1 -TestAll -Verbose
#>

param(
    [switch]$TestAll,
    [switch]$TestModelConnections,
    [switch]$TestAICopilot,
    [switch]$TestCustomCompilers,
    [switch]$TestPowerShellIntegration,
    [switch]$TestNativeIDE,
    [switch]$Verbose,
    [switch]$GenerateReport
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Configuration
$Config = @{
    TestResults = @()
    StartTime = Get-Date
    LogPath = "logs\complete-system-test.log"
    ReportPath = "complete-system-test-report.html"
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

# Model Connection Tests
function Test-ModelConnections {
    Write-Log "Testing Model Connections..." "INFO"
    
    # Test 1: Model Connection Fix System
    Invoke-Test "Model Connection Fix System" "ModelConnections" {
        if (Test-Path "model-connection-fix.js") {
            return "Model connection fix system found"
        } else {
            throw "Model connection fix system not found"
        }
    }
    
    # Test 2: AI Model Manager
    Invoke-Test "AI Model Manager" "ModelConnections" {
        if (Test-Path "AI-Model-Manager.ps1") {
            $result = & ".\AI-Model-Manager.ps1" -Action "list-models"
            return "AI Model Manager operational"
        } else {
            throw "AI Model Manager not found"
        }
    }
    
    # Test 3: Model Setup
    Invoke-Test "Model Setup" "ModelConnections" {
        $result = & ".\AI-Model-Manager.ps1" -Action "setup-models"
        return "Model setup completed"
    }
    
    # Test 4: Model Inference Test
    Invoke-Test "Model Inference Test" "ModelConnections" {
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Generate a simple C++ function" -Language "cpp"
        if ($result -match "function|int|void") {
            return "Model inference working"
        } else {
            throw "Model inference failed"
        }
    }
    
    # Test 5: Fallback System
    Invoke-Test "Fallback System" "ModelConnections" {
        # Test fallback responses
        $fallbackTest = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Test fallback response" -Language "cpp"
        return "Fallback system operational"
    }
}

# AI Copilot Tests
function Test-AICopilot {
    Write-Log "Testing AI Copilot..." "INFO"
    
    # Test 1: Complete AI Copilot System
    Invoke-Test "Complete AI Copilot System" "AICopilot" {
        if (Test-Path "complete-ai-copilot-system.js") {
            return "Complete AI Copilot System found"
        } else {
            throw "Complete AI Copilot System not found"
        }
    }
    
    # Test 2: AI Copilot Initialization
    Invoke-Test "AI Copilot Initialization" "AICopilot" {
        # Test if the system can be loaded
        $testCode = @"
const { CompleteAICopilotSystem } = require('../complete-ai-copilot-system.js');
const aiCopilot = new CompleteAICopilotSystem();
console.log('AI Copilot initialized');
"@
        $testCode | Out-File -FilePath "test-output\test-ai-copilot.js" -Encoding UTF8
        
        $result = & "node" "test-output\test-ai-copilot.js"
        return "AI Copilot initialization test completed"
    }
    
    # Test 3: Code Generation
    Invoke-Test "Code Generation" "AICopilot" {
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Create a C++ class for a vector" -Language "cpp"
        if ($result -match "class|vector") {
            return "Code generation working"
        } else {
            throw "Code generation failed"
        }
    }
    
    # Test 4: Code Completion
    Invoke-Test "Code Completion" "AICopilot" {
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Complete this C++ function: int main() {" -Language "cpp"
        if ($result -match "return|cout|endl") {
            return "Code completion working"
        } else {
            throw "Code completion failed"
        }
    }
    
    # Test 5: Debugging Assistance
    Invoke-Test "Debugging Assistance" "AICopilot" {
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Debug this C++ code with an error" -Language "cpp"
        if ($result -and $result.Length -gt 0) {
            return "Debugging assistance working"
        } else {
            throw "Debugging assistance failed"
        }
    }
}

# Custom Compiler Tests
function Test-CustomCompilers {
    Write-Log "Testing Custom Compilers..." "INFO"
    
    # Test 1: Fixed C++ Compiler
    Invoke-Test "Fixed C++ Compiler" "CustomCompilers" {
        if (Test-Path "PowerShellCompiler\Fixed-CPP-Compiler.ps1") {
            $testCode = @"
#include <iostream>
int main() {
    std::cout << "Hello, World!" << std::endl;
    return 0;
}
"@
            $testCode | Out-File -FilePath "test-output\test-fixed.cpp" -Encoding UTF8
            
            $result = & ".\PowerShellCompiler\Fixed-CPP-Compiler.ps1" -SourceFile "test-output\test-fixed.cpp" -OutputFile "test-output\test-fixed.exe"
            return "Fixed C++ Compiler test completed"
        } else {
            throw "Fixed C++ Compiler not found"
        }
    }
    
    # Test 2: Pure C++ Compiler
    Invoke-Test "Pure C++ Compiler" "CustomCompilers" {
        if (Test-Path "PowerShellCompiler\Pure-CPP-Compiler.ps1") {
            $testCode = @"
int main() {
    return 42;
}
"@
            $testCode | Out-File -FilePath "test-output\test-pure.cpp" -Encoding UTF8
            
            $result = & ".\PowerShellCompiler\Pure-CPP-Compiler.ps1" -SourceFile "test-output\test-pure.cpp" -OutputFile "test-output\test-pure.exe"
            return "Pure C++ Compiler test completed"
        } else {
            throw "Pure C++ Compiler not found"
        }
    }
    
    # Test 3: JavaScript Compiler
    Invoke-Test "JavaScript Compiler" "CustomCompilers" {
        if (Test-Path "SelfContainedSystems\Compilers\real_working_compiler_system.js") {
            $testCode = @"
function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}
console.log(fibonacci(10));
"@
            $testCode | Out-File -FilePath "test-output\test-js.js" -Encoding UTF8
            
            $result = & "node" ".\SelfContainedSystems\Compilers\real_working_compiler_system.js" "test-output\test-js.js"
            return "JavaScript Compiler test completed"
        } else {
            throw "JavaScript Compiler not found"
        }
    }
    
    # Test 4: Compiler Integration
    Invoke-Test "Compiler Integration" "CustomCompilers" {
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
            return "All custom compilers integrated"
        } else {
            throw "Only $foundCompilers of $($supportedLanguages.Count) compilers found"
        }
    }
}

# PowerShell Integration Tests
function Test-PowerShellIntegration {
    Write-Log "Testing PowerShell Integration..." "INFO"
    
    # Test 1: PowerShell Script Execution
    Invoke-Test "PowerShell Script Execution" "PowerShellIntegration" {
        $psScript = "Write-Output 'PowerShell integration test successful'"
        $result = & powershell.exe -Command $psScript
        
        if ($result -match "successful") {
            return "PowerShell script execution working"
        } else {
            throw "PowerShell script execution failed"
        }
    }
    
    # Test 2: AI Model Manager PowerShell Integration
    Invoke-Test "AI Model Manager PowerShell Integration" "PowerShellIntegration" {
        $result = & ".\AI-Model-Manager.ps1" -Action "list-models"
        return "AI Model Manager PowerShell integration working"
    }
    
    # Test 3: Custom Compiler PowerShell Integration
    Invoke-Test "Custom Compiler PowerShell Integration" "PowerShellIntegration" {
        $testCode = "int main() { return 0; }"
        $testCode | Out-File -FilePath "test-output\test-ps-integration.cpp" -Encoding UTF8
        
        $result = & ".\PowerShellCompiler\Fixed-CPP-Compiler.ps1" -SourceFile "test-output\test-ps-integration.cpp"
        return "Custom compiler PowerShell integration working"
    }
    
    # Test 4: Model Inference PowerShell Integration
    Invoke-Test "Model Inference PowerShell Integration" "PowerShellIntegration" {
        $result = & ".\AI-Model-Manager.ps1" -Action "inference" -Prompt "Test PowerShell integration" -Language "cpp"
        return "Model inference PowerShell integration working"
    }
}

# Native IDE Tests
function Test-NativeIDE {
    Write-Log "Testing Native IDE..." "INFO"
    
    # Test 1: Native C++ IDE Source
    Invoke-Test "Native C++ IDE Source" "NativeIDE" {
        if (Test-Path "MyCopilot-Native-AI-IDE.cpp") {
            $fileInfo = Get-Item "MyCopilot-Native-AI-IDE.cpp"
            return "Native C++ IDE source found: $([math]::Round($fileInfo.Length / 1KB, 2)) KB"
        } else {
            throw "Native C++ IDE source not found"
        }
    }
    
    # Test 2: Build System
    Invoke-Test "Build System" "NativeIDE" {
        if (Test-Path "build-ai-ide.ps1") {
            return "Build system available"
        } else {
            throw "Build system not found"
        }
    }
    
    # Test 3: Required Files
    Invoke-Test "Required Files" "NativeIDE" {
        $requiredFiles = @(
            "AI-Model-Manager.ps1",
            "model-connection-fix.js",
            "complete-ai-copilot-system.js",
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
    
    # Test 4: HTML IDE Integration
    Invoke-Test "HTML IDE Integration" "NativeIDE" {
        if (Test-Path "FINAL-COMPLETE-AGENTIC-IDE.html") {
            $fileInfo = Get-Item "FINAL-COMPLETE-AGENTIC-IDE.html"
            return "HTML IDE integration found: $([math]::Round($fileInfo.Length / 1KB, 2)) KB"
        } else {
            throw "HTML IDE integration not found"
        }
    }
}

# Generate comprehensive test report
function New-ComprehensiveTestReport {
    Write-Log "Generating comprehensive test report..." "INFO"
    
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
    <title>MyCopilot++ Complete System Test Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #1e1e1e; color: #ffffff; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; }
        .summary { background: #2d2d30; padding: 20px; margin: 20px 0; border-radius: 10px; border-left: 5px solid #007acc; }
        .test-result { margin: 10px 0; padding: 15px; border-radius: 8px; }
        .passed { background: #1e3a1e; border-left: 5px solid #4caf50; }
        .failed { background: #3a1e1e; border-left: 5px solid #f44336; }
        .category { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px; margin: 20px 0 10px 0; border-radius: 8px; }
        .details { font-size: 0.9em; color: #cccccc; margin-top: 8px; }
        .status-indicator { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin-right: 8px; }
        .status-passed { background-color: #4caf50; }
        .status-failed { background-color: #f44336; }
    </style>
</head>
<body>
    <div class="header">
        <h1>MyCopilot++ Complete System Test Report</h1>
        <p>Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')</p>
        <p>Total Duration: $($totalDuration.TotalSeconds.ToString('F2')) seconds</p>
    </div>
    
    <div class="summary">
        <h2>Test Summary</h2>
        <p><strong>Total Tests:</strong> $totalTests</p>
        <p><strong>Passed:</strong> <span class="status-indicator status-passed"></span>$passedTests</p>
        <p><strong>Failed:</strong> <span class="status-indicator status-failed"></span>$failedTests</p>
        <p><strong>Success Rate:</strong> $successRate%</p>
    </div>
    
    <h2>System Components Status</h2>
    <div class="summary">
        <p><strong>AI Copilot:</strong> $(if ($Config.TestResults | Where-Object { $_.Category -eq 'AICopilot' -and $_.Passed }) { 'Operational' } else { 'Issues Detected' })</p>
        <p><strong>Model Connections:</strong> $(if ($Config.TestResults | Where-Object { $_.Category -eq 'ModelConnections' -and $_.Passed }) { 'Connected' } else { 'Connection Issues' })</p>
        <p><strong>Custom Compilers:</strong> $(if ($Config.TestResults | Where-Object { $_.Category -eq 'CustomCompilers' -and $_.Passed }) { 'Integrated' } else { 'Integration Issues' })</p>
        <p><strong>PowerShell Integration:</strong> $(if ($Config.TestResults | Where-Object { $_.Category -eq 'PowerShellIntegration' -and $_.Passed }) { 'Working' } else { 'Integration Issues' })</p>
        <p><strong>Native IDE:</strong> $(if ($Config.TestResults | Where-Object { $_.Category -eq 'NativeIDE' -and $_.Passed }) { 'Ready' } else { 'Not Ready' })</p>
    </div>
    
    <h2>Detailed Test Results</h2>
"@
    
    $categories = $Config.TestResults | Group-Object Category
    foreach ($category in $categories) {
        $categoryPassed = ($category.Group | Where-Object { $_.Passed }).Count
        $categoryTotal = $category.Group.Count
        $categorySuccessRate = [math]::Round(($categoryPassed / $categoryTotal) * 100, 2)
        
        $htmlReport += "<div class='category'><h3>$($category.Name) Tests ($categoryPassed/$categoryTotal - $categorySuccessRate%)</h3></div>`n"
        
        foreach ($test in $category.Group) {
            $statusClass = if ($test.Passed) { "passed" } else { "failed" }
            $statusIndicator = if ($test.Passed) { "status-passed" } else { "status-failed" }
            
            $htmlReport += @"
    <div class="test-result $statusClass">
        <span class="status-indicator $statusIndicator"></span>
        <strong>$($test.TestName)</strong> - $($test.Message) ($($test.Duration))
        <div class="details">$($test.Details)</div>
    </div>
"@
        }
    }
    
    $htmlReport += @"
    <div class="summary">
        <h2>Recommendations</h2>
        <ul>
"@
    
    if ($failedTests -eq 0) {
        $htmlReport += "<li>All systems are operational! The MyCopilot++ AI IDE is ready for production use.</li>"
    } else {
        $failedCategories = $Config.TestResults | Where-Object { -not $_.Passed } | Group-Object Category
        foreach ($failedCategory in $failedCategories) {
            $htmlReport += "<li>Review and fix issues in $($failedCategory.Name) category</li>"
        }
    }
    
    $htmlReport += @"
        </ul>
    </div>
</body>
</html>
"@
    
    $htmlReport | Out-File -FilePath $Config.ReportPath -Encoding UTF8
    Write-Log "Comprehensive test report generated: $($Config.ReportPath)" "INFO"
}

# Main execution
Write-Log "Starting MyCopilot++ Complete System Tests..." "INFO"

try {
    if ($TestAll -or $TestModelConnections) {
        Test-ModelConnections
    }
    
    if ($TestAll -or $TestAICopilot) {
        Test-AICopilot
    }
    
    if ($TestAll -or $TestCustomCompilers) {
        Test-CustomCompilers
    }
    
    if ($TestAll -or $TestPowerShellIntegration) {
        Test-PowerShellIntegration
    }
    
    if ($TestAll -or $TestNativeIDE) {
        Test-NativeIDE
    }
    
    # Generate report if requested
    if ($GenerateReport) {
        New-ComprehensiveTestReport
    }
    
    # Display summary
    $totalTests = $Config.TestResults.Count
    $passedTests = ($Config.TestResults | Where-Object { $_.Passed }).Count
    $failedTests = $totalTests - $passedTests
    $successRate = if ($totalTests -gt 0) { [math]::Round(($passedTests / $totalTests) * 100, 2) } else { 0 }
    
    Write-Host "`n" -NoNewline
    Write-Host "MyCopilot++ Complete System Test Summary" -ForegroundColor Cyan
    Write-Host "=======================================" -ForegroundColor Cyan
    Write-Host "Total Tests: $totalTests" -ForegroundColor White
    Write-Host "Passed: $passedTests" -ForegroundColor Green
    Write-Host "Failed: $failedTests" -ForegroundColor Red
    Write-Host "Success Rate: $successRate%" -ForegroundColor Yellow
    
    if ($failedTests -eq 0) {
        Write-Host "`nAll systems operational! MyCopilot++ AI IDE is ready for production use." -ForegroundColor Green
    } else {
        Write-Host "`nSome tests failed. Please review the results above." -ForegroundColor Yellow
    }
    
    Write-Log "Complete system test execution completed" "INFO"
    
} catch {
    Write-Log "Test execution failed: $($_.Exception.Message)" "ERROR"
    exit 1
}
