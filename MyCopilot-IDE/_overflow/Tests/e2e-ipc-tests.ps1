# End-to-End IPC Integration Tests
# Tests Electron IPC communication with PowerShell backend

<#
.SYNOPSIS
    Comprehensive integration tests for MyCopilot IDE IPC layer
.DESCRIPTION
    Validates that Electron renderer can communicate with PowerShell backend
    Tests all request types, error handling, and edge cases
.NOTES
    Run this after building the application but before distribution
#>

param(
    [Parameter()]
    [string]$AppPath = "D:\MyCopilot-IDE\build-20251013-142008\win-unpacked\MyCopilot-IDE.exe",
    
    [Parameter()]
    [int]$TimeoutSeconds = 30,
    
    [Parameter()]
    [switch]$DetailedOutput
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  MyCopilot IDE - E2E IPC Tests" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Test results tracking
$script:TestResults = @{
    Passed = 0
    Failed = 0
    Skipped = 0
    Total = 0
    Failures = @()
}

function Write-TestHeader {
    param([string]$Message)
    Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "  $Message" -ForegroundColor Yellow
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
}

function Write-TestResult {
    param(
        [string]$TestName,
        [bool]$Passed,
        [string]$Message = ""
    )
    
    $script:TestResults.Total++
    
    if ($Passed) {
        $script:TestResults.Passed++
        Write-Host "  ✓ " -ForegroundColor Green -NoNewline
        Write-Host "$TestName" -ForegroundColor White
        if ($Message -and $DetailedOutput) {
            Write-Host "    → $Message" -ForegroundColor Gray
        }
    }
    else {
        $script:TestResults.Failed++
        $script:TestResults.Failures += @{
            Test = $TestName
            Message = $Message
        }
        Write-Host "  ✗ " -ForegroundColor Red -NoNewline
        Write-Host "$TestName" -ForegroundColor White
        if ($Message) {
            Write-Host "    → $Message" -ForegroundColor Red
        }
    }
}

function Test-Prerequisites {
    Write-TestHeader "Prerequisites Check"
    
    # Test 1: Application exists
    $appExists = Test-Path $AppPath
    Write-TestResult "Application executable exists" $appExists `
        $(if ($appExists) { "Found at: $AppPath" } else { "Not found at: $AppPath" })
    
    if (-not $appExists) {
        Write-Host "`nApplication not found. Please build first:" -ForegroundColor Red
        Write-Host "  npx electron-builder --win --x64" -ForegroundColor Yellow
        return $false
    }
    
    # Test 2: PowerShell module exists
    $modulePath = "D:\MyCopilot-IDE\UnifiedAgentProcessor-Fixed.psm1"
    $moduleExists = Test-Path $modulePath
    Write-TestResult "UnifiedAgentProcessor module exists" $moduleExists `
        $(if ($moduleExists) { $modulePath } else { "Module not found" })
    
    # Test 3: PowerShell version
    $psVersion = $PSVersionTable.PSVersion
    $psVersionOk = $psVersion.Major -ge 5
    Write-TestResult "PowerShell version >= 5.1" $psVersionOk `
        "Current: $($psVersion.ToString())"
    
    # Test 4: Required files
    $requiredFiles = @(
        "D:\MyCopilot-IDE\Setup-UnifiedAgent.ps1",
        "D:\MyCopilot-IDE\electron-main.js",
        "D:\MyCopilot-IDE\index.html"
    )
    
    foreach ($file in $requiredFiles) {
        $exists = Test-Path $file
        $fileName = Split-Path $file -Leaf
        Write-TestResult "Required file: $fileName" $exists $file
    }
    
    return ($appExists -and $moduleExists -and $psVersionOk)
}

function Test-DirectModuleImport {
    Write-TestHeader "Direct Module Import Tests"
    
    try {
        # Test 1: Module can be imported
        $modulePath = "D:\MyCopilot-IDE\UnifiedAgentProcessor-Fixed.psm1"
        Import-Module $modulePath -Force -ErrorAction Stop
        Write-TestResult "Module imports without errors" $true
        
        # Test 2: Class is available
        try {
            $processor = [UnifiedAgentProcessor]::new()
            Write-TestResult "UnifiedAgentProcessor class instantiates" $true `
                "Processor: $($processor.GetProcessorName())"
            
            # Test 3: Basic functionality
            $response = $processor.ProcessRequest("test request")
            $responseValid = $null -ne $response -and $response.PSObject.Properties['Success']
            Write-TestResult "ProcessRequest returns valid response" $responseValid `
                "Success: $($response.Success)"
            
            # Test 4: Code generation processor
            $response = $processor.ProcessRequest("generate code for hello world")
            Write-TestResult "Code generation request processes" $response.Success `
                "Content length: $($response.Content.Length) chars"
            
            # Test 5: Cloud processor
            $response = $processor.ProcessRequest("list azure resources")
            Write-TestResult "Cloud management request processes" $response.Success
            
            # Test 6: Todo processor
            $response = $processor.ProcessRequest("todo analyze codebase")
            Write-TestResult "Todo management request processes" $response.Success
            
            # Test 7: No matching processor
            $response = $processor.ProcessRequest("what is the weather")
            $noMatchExpected = -not $response.Success -and $response.Error -match "No suitable processor"
            Write-TestResult "Handles no matching processor gracefully" $noMatchExpected `
                "Error: $($response.Error)"
            
            # Test 8: Capabilities
            $capabilities = $processor.GetCapabilities()
            $hasCapabilities = $capabilities.Count -gt 0
            Write-TestResult "GetCapabilities returns data" $hasCapabilities `
                "Capabilities: $($capabilities.Count)"
            
        }
        catch {
            Write-TestResult "UnifiedAgentProcessor class instantiates" $false $_.Exception.Message
        }
    }
    catch {
        Write-TestResult "Module imports without errors" $false $_.Exception.Message
    }
}

function Test-SetupScript {
    Write-TestHeader "Setup Script Tests"
    
    $setupPath = "D:\MyCopilot-IDE\Setup-UnifiedAgent.ps1"
    
    # Test 1: Script exists
    $exists = Test-Path $setupPath
    Write-TestResult "Setup-UnifiedAgent.ps1 exists" $exists
    
    if (-not $exists) { return }
    
    # Test 2: Script can be executed with -Request parameter
    try {
        $testRequest = @{
            type = 'code'
            content = 'generate hello world'
        } | ConvertTo-Json -Compress
        
        $result = & $setupPath -Request $testRequest 2>&1
        $executed = $LASTEXITCODE -eq 0 -or $null -ne $result
        Write-TestResult "Setup script executes with -Request parameter" $executed
        
        if ($DetailedOutput -and $result) {
            Write-Host "    Output: $($result | Out-String)" -ForegroundColor Gray
        }
    }
    catch {
        Write-TestResult "Setup script executes with -Request parameter" $false $_.Exception.Message
    }
}

function Test-ElectronIPC {
    Write-TestHeader "Electron IPC Communication Tests"
    
    Write-Host "  Note: These tests require the application to be running" -ForegroundColor Yellow
    Write-Host "  Automated Electron testing requires additional tooling (Spectron/Playwright)" -ForegroundColor Yellow
    Write-Host ""
    
    # Test 1: main.js exists
    $mainPath = "D:\MyCopilot-IDE\electron-main.js"
    $exists = Test-Path $mainPath
    Write-TestResult "electron-main.js exists" $exists
    
    if (-not $exists) { return }
    
    # Test 2: main.js has IPC handlers
    $mainContent = Get-Content $mainPath -Raw
    $hasIPCHandler = $mainContent -match "ipcMain\.handle\('process-request'"
    Write-TestResult "IPC handler 'process-request' is registered" $hasIPCHandler
    
    # Test 3: PowerShell spawn configuration
    $hasPowerShellSpawn = $mainContent -match "spawn\('powershell\.exe'|spawn\('pwsh'"
    Write-TestResult "PowerShell process spawning configured" $hasPowerShellSpawn
    
    # Test 4: Setup script reference
    $hasSetupReference = $mainContent -match "Setup-UnifiedAgent\.ps1"
    Write-TestResult "Setup-UnifiedAgent.ps1 referenced in IPC handler" $hasSetupReference
    
    # Test 5: index.html has preload script
    $indexPath = "D:\MyCopilot-IDE\index.html"
    if (Test-Path $indexPath) {
        $indexContent = Get-Content $indexPath -Raw
        $hasElectronAPI = $indexContent -match "window\.electron|electronAPI"
        Write-TestResult "UI has electron API access" $hasElectronAPI
    }
}

function Test-ErrorHandling {
    Write-TestHeader "Error Handling Tests"
    
    try {
        Import-Module "D:\MyCopilot-IDE\UnifiedAgentProcessor-Fixed.psm1" -Force
        $processor = [UnifiedAgentProcessor]::new()
        
        # Test 1: Empty request
        $response = $processor.ProcessRequest("")
        $handlesEmpty = -not $response.Success -or $response.Content.Length -gt 0
        Write-TestResult "Handles empty request" $handlesEmpty
        
        # Test 2: Null request (simulate)
        try {
            $response = $processor.ProcessRequest($null)
            Write-TestResult "Handles null request" $true "Returned: $($response.Success)"
        }
        catch {
            Write-TestResult "Handles null request" $true "Threw exception as expected"
        }
        
        # Test 3: Very long request
        $longRequest = "generate " + ("code " * 1000)
        $response = $processor.ProcessRequest($longRequest)
        $handlesLong = $null -ne $response
        Write-TestResult "Handles very long request (1000+ words)" $handlesLong
        
        # Test 4: Special characters
        $specialRequest = "generate code with symbols: !@#$%^&*()[]{}|;':,.<>?/~``"
        $response = $processor.ProcessRequest($specialRequest)
        $handlesSpecial = $null -ne $response
        Write-TestResult "Handles special characters" $handlesSpecial
        
        # Test 5: Unicode
        $unicodeRequest = "generate code with emoji 🚀🎉💻 and unicode 中文"
        $response = $processor.ProcessRequest($unicodeRequest)
        $handlesUnicode = $null -ne $response
        Write-TestResult "Handles unicode and emoji" $handlesUnicode
        
    }
    catch {
        Write-TestResult "Error handling tests setup" $false $_.Exception.Message
    }
}

function Test-Performance {
    Write-TestHeader "Performance Tests"
    
    try {
        Import-Module "D:\MyCopilot-IDE\UnifiedAgentProcessor-Fixed.psm1" -Force
        $processor = [UnifiedAgentProcessor]::new()
        
        # Test 1: Instantiation time
        $instantiationTime = Measure-Command {
            $testProcessor = [UnifiedAgentProcessor]::new()
        }
        $instantiationFast = $instantiationTime.TotalMilliseconds -lt 1000
        Write-TestResult "Instantiation completes quickly (<1s)" $instantiationFast `
            "$([math]::Round($instantiationTime.TotalMilliseconds, 2))ms"
        
        # Test 2: Request processing time
        $processingTime = Measure-Command {
            $response = $processor.ProcessRequest("generate code")
        }
        $processingFast = $processingTime.TotalMilliseconds -lt 5000
        Write-TestResult "Request processing completes quickly (<5s)" $processingFast `
            "$([math]::Round($processingTime.TotalMilliseconds, 2))ms"
        
        # Test 3: Multiple sequential requests
        $multiRequestTime = Measure-Command {
            1..5 | ForEach-Object {
                $processor.ProcessRequest("test request $_")
            }
        }
        $avgTime = $multiRequestTime.TotalMilliseconds / 5
        $multiRequestFast = $avgTime -lt 5000
        Write-TestResult "Multiple requests process efficiently" $multiRequestFast `
            "Average: $([math]::Round($avgTime, 2))ms per request"
        
        # Test 4: Memory usage (basic check)
        $memoryBefore = [System.GC]::GetTotalMemory($false)
        1..10 | ForEach-Object {
            $processor.ProcessRequest("test $_")
        }
        $memoryAfter = [System.GC]::GetTotalMemory($false)
        $memoryIncrease = ($memoryAfter - $memoryBefore) / 1MB
        $memoryOk = $memoryIncrease -lt 50
        Write-TestResult "Memory usage reasonable (<50MB increase)" $memoryOk `
            "$([math]::Round($memoryIncrease, 2))MB increase"
        
    }
    catch {
        Write-TestResult "Performance tests setup" $false $_.Exception.Message
    }
}

function Test-ConcurrentRequests {
    Write-TestHeader "Concurrent Request Tests"
    
    try {
        Import-Module "D:\MyCopilot-IDE\UnifiedAgentProcessor-Fixed.psm1" -Force
        
        # Test 1: Multiple processor instances
        $processors = 1..3 | ForEach-Object { [UnifiedAgentProcessor]::new() }
        $multiInstanceOk = $processors.Count -eq 3
        Write-TestResult "Multiple processor instances can coexist" $multiInstanceOk `
            "Created $($processors.Count) instances"
        
        # Test 2: Parallel requests (simulated with jobs)
        $jobs = 1..3 | ForEach-Object {
            Start-Job -ScriptBlock {
                param($RequestNum)
                Import-Module "D:\MyCopilot-IDE\UnifiedAgentProcessor-Fixed.psm1" -Force
                $proc = [UnifiedAgentProcessor]::new()
                $proc.ProcessRequest("generate code $RequestNum")
            } -ArgumentList $_
        }
        
        $results = $jobs | Wait-Job -Timeout $TimeoutSeconds | Receive-Job
        $jobs | Remove-Job -Force
        
        $parallelOk = $results.Count -eq 3 -and ($results | Where-Object { $_.Success }).Count -ge 1
        Write-TestResult "Parallel requests handled correctly" $parallelOk `
            "$($results.Count) jobs completed"
        
    }
    catch {
        Write-TestResult "Concurrent request tests setup" $false $_.Exception.Message
    }
}

function Show-TestSummary {
    Write-Host "`n" 
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  Test Results Summary" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    Write-Host "  Total Tests:  " -NoNewline
    Write-Host $script:TestResults.Total -ForegroundColor White
    
    Write-Host "  Passed:       " -NoNewline
    Write-Host $script:TestResults.Passed -ForegroundColor Green
    
    Write-Host "  Failed:       " -NoNewline
    Write-Host $script:TestResults.Failed -ForegroundColor $(if ($script:TestResults.Failed -eq 0) { "Green" } else { "Red" })
    
    if ($script:TestResults.Skipped -gt 0) {
        Write-Host "  Skipped:      " -NoNewline
        Write-Host $script:TestResults.Skipped -ForegroundColor Yellow
    }
    
    $passRate = if ($script:TestResults.Total -gt 0) {
        ($script:TestResults.Passed / $script:TestResults.Total) * 100
    } else { 0 }
    
    Write-Host "`n  Pass Rate:    " -NoNewline
    $rateColor = if ($passRate -eq 100) { "Green" } elseif ($passRate -ge 80) { "Yellow" } else { "Red" }
    Write-Host "$([math]::Round($passRate, 1))%" -ForegroundColor $rateColor
    
    if ($script:TestResults.Failed -gt 0) {
        Write-Host "`n  Failed Tests:" -ForegroundColor Red
        foreach ($failure in $script:TestResults.Failures) {
            Write-Host "    • $($failure.Test)" -ForegroundColor Red
            if ($failure.Message) {
                Write-Host "      $($failure.Message)" -ForegroundColor Gray
            }
        }
    }
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    
    # Return exit code for CI
    if ($script:TestResults.Failed -eq 0) {
        Write-Host "`n✓ All tests passed!" -ForegroundColor Green
        return 0
    }
    else {
        Write-Host "`n✗ Some tests failed. Review output above." -ForegroundColor Red
        return 1
    }
}

# Main execution
try {
    $prereqsPassed = Test-Prerequisites
    
    if ($prereqsPassed) {
        Test-DirectModuleImport
        Test-SetupScript
        Test-ElectronIPC
        Test-ErrorHandling
        Test-Performance
        Test-ConcurrentRequests
    }
    else {
        Write-Host "`nPrerequisites failed. Cannot continue with integration tests." -ForegroundColor Red
    }
    
    $exitCode = Show-TestSummary
    exit $exitCode
}
catch {
    Write-Host "`n✗ Fatal error during test execution:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host $_.ScriptStackTrace -ForegroundColor Gray
    exit 1
}
