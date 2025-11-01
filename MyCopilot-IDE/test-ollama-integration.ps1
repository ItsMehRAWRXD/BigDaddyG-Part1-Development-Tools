#!/usr/bin/env pwsh
# Test Ollama Integration for Cursor IDE
# Comprehensive testing of local model integration

param(
    [switch]$Verbose,
    [string]$TestModel = "qwen2.5-coder"
)

# Color functions
function Write-Success { param($Message) Write-Host "[SUCCESS] $Message" -ForegroundColor Green }
function Write-Info { param($Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
function Write-Warning { param($Message) Write-Host "[WARNING] $Message" -ForegroundColor Yellow }
function Write-Error { param($Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }
function Write-Test { param($Message) Write-Host "[TEST] $Message" -ForegroundColor Magenta }

# Test results tracking
$testResults = @{
    "Ollama Service" = $false
    "Proxy Server" = $false
    "Model Availability" = $false
    "Chat Completion" = $false
    "Text Completion" = $false
    "Context Engine" = $false
    "Cursor Hook" = $false
    "BigDaddyG Models" = $false
}

# Test Ollama service
function Test-OllamaService {
    Write-Test "Testing Ollama service..."
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 10
        if ($response.models -and $response.models.Count -gt 0) {
            Write-Success "Ollama service is running with $($response.models.Count) models"
            $testResults["Ollama Service"] = $true
            return $response.models
        } else {
            Write-Error "Ollama service is running but no models found"
            return $null
        }
    } catch {
        Write-Error "Ollama service is not accessible: $($_.Exception.Message)"
        return $null
    }
}

# Test proxy server
function Test-ProxyServer {
    Write-Test "Testing proxy server..."
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11438/health" -TimeoutSec 10
        if ($response.status -eq "healthy") {
            Write-Success "Proxy server is healthy"
            $testResults["Proxy Server"] = $true
            return $true
        } else {
            Write-Error "Proxy server is unhealthy: $($response.error)"
            return $false
        }
    } catch {
        Write-Error "Proxy server is not accessible: $($_.Exception.Message)"
        return $false
    }
}

# Test model availability
function Test-ModelAvailability {
    param($Models)
    
    Write-Test "Testing model availability..."
    try {
        # Try the models endpoint first
        $response = Invoke-RestMethod -Uri "http://localhost:11438/models" -TimeoutSec 10
        if ($response.models -and $response.models.Count -gt 0) {
            Write-Success "Proxy server reports $($response.models.Count) models available"
            $testResults["Model Availability"] = $true
            
            # Check if test model is available
            $testModelAvailable = $response.models | Where-Object { $_.name -eq $TestModel }
            if ($testModelAvailable) {
                Write-Success "Test model '$TestModel' is available"
            } else {
                Write-Warning "Test model '$TestModel' not found, using first available model"
                $TestModel = $response.models[0].name
            }
            return $true
        } else {
            Write-Error "No models available through proxy server"
            return $false
        }
    } catch {
        # Fallback to health check
        try {
            $healthResponse = Invoke-RestMethod -Uri "http://localhost:11438/health" -TimeoutSec 10
            if ($healthResponse.ollama -eq "connected") {
                Write-Success "Proxy server is connected to Ollama with $($healthResponse.models) models"
                $testResults["Model Availability"] = $true
                return $true
            } else {
                Write-Error "Proxy server is not connected to Ollama"
                return $false
            }
        } catch {
            Write-Error "Failed to test model availability: $($_.Exception.Message)"
            return $false
        }
    }
}

# Test chat completion
function Test-ChatCompletion {
    Write-Test "Testing chat completion..."
    try {
        $requestBody = @{
            messages = @(
                @{
                    role = "user"
                    content = "Write a simple 'Hello World' function in Python"
                }
            )
            model = $TestModel
            temperature = 0.3
            max_tokens = 200
        } | ConvertTo-Json -Depth 3
        
        $response = Invoke-RestMethod -Uri "http://localhost:11438/v1/chat/completions" -Method Post -Body $requestBody -ContentType "application/json" -TimeoutSec 60
        
        if ($response.choices -and $response.choices[0].message.content) {
            Write-Success "Chat completion test passed"
            if ($Verbose) {
                Write-Info "Response: $($response.choices[0].message.content)"
            }
            $testResults["Chat Completion"] = $true
            return $true
        } else {
            Write-Error "Chat completion returned invalid response"
            return $false
        }
    } catch {
        Write-Error "Chat completion test failed: $($_.Exception.Message)"
        return $false
    }
}

# Test text completion
function Test-TextCompletion {
    Write-Test "Testing text completion..."
    try {
        $requestBody = @{
            prompt = "def fibonacci(n):"
            model = $TestModel
            temperature = 0.3
            max_tokens = 100
        } | ConvertTo-Json -Depth 3
        
        $response = Invoke-RestMethod -Uri "http://localhost:11438/v1/completions" -Method Post -Body $requestBody -ContentType "application/json" -TimeoutSec 60
        
        if ($response.choices -and $response.choices[0].text) {
            Write-Success "Text completion test passed"
            if ($Verbose) {
                Write-Info "Response: $($response.choices[0].text)"
            }
            $testResults["Text Completion"] = $true
            return $true
        } else {
            Write-Error "Text completion returned invalid response"
            return $false
        }
    } catch {
        Write-Error "Text completion test failed: $($_.Exception.Message)"
        return $false
    }
}

# Test context engine
function Test-ContextEngine {
    Write-Test "Testing context engine..."
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11439/health" -TimeoutSec 10
        if ($response.status -eq "healthy") {
            Write-Success "Context engine is healthy"
            $testResults["Context Engine"] = $true
            return $true
        } else {
            Write-Warning "Context engine is not running (optional component)"
            return $false
        }
    } catch {
        Write-Warning "Context engine is not accessible (optional component): $($_.Exception.Message)"
        return $false
    }
}

# Test Cursor hook
function Test-CursorHook {
    Write-Test "Testing Cursor hook..."
    $hookPath = "$env:USERPROFILE\.cursor\hooks\beforePromptSubmit.sh"
    if (Test-Path $hookPath) {
        Write-Success "Cursor hook file exists"
        $testResults["Cursor Hook"] = $true
        return $true
    } else {
        Write-Error "Cursor hook file not found: $hookPath"
        return $false
    }
}

# Test BigDaddyG models
function Test-BigDaddyGModels {
    Write-Test "Testing BigDaddyG models..."
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11440/health" -TimeoutSec 10
        if ($response.status -eq "healthy" -and $response.availableModels -gt 0) {
            Write-Success "BigDaddyG models are available: $($response.availableModels) models"
            $testResults["BigDaddyG Models"] = $true
            return $true
        } else {
            Write-Warning "BigDaddyG models server is not running (optional component)"
            return $false
        }
    } catch {
        Write-Warning "BigDaddyG models server is not accessible (optional component): $($_.Exception.Message)"
        return $false
    }
}

# Main execution
Write-Info "Starting comprehensive Ollama integration test..."
Write-Info "Test model: $TestModel"
Write-Info ""

# Run all tests
$models = Test-OllamaService
if ($models) {
    Test-ProxyServer
    Test-ModelAvailability -Models $models
    Test-ChatCompletion
    Test-TextCompletion
    Test-ContextEngine
    Test-CursorHook
    Test-BigDaddyGModels
}

# Summary
Write-Info ""
Write-Info "=== TEST SUMMARY ==="
$passedTests = 0
$totalTests = $testResults.Count

foreach ($test in $testResults.GetEnumerator()) {
    $status = if ($test.Value) { "[SUCCESS]" } else { "[FAILED]" }
    $color = if ($test.Value) { "Green" } else { "Red" }
    Write-Host "$status $($test.Key)" -ForegroundColor $color
    if ($test.Value) { $passedTests++ }
}

Write-Info ""
Write-Info "Passed: $passedTests/$totalTests tests"

if ($passedTests -eq $totalTests) {
    Write-Success "All tests passed! Ollama integration is working correctly."
    Write-Info "You can now use local models in Cursor."
} elseif ($passedTests -ge 4) {
    Write-Warning "Most tests passed. Integration is mostly working."
    Write-Info "Check failed tests and restart services if needed."
} else {
    Write-Error "Multiple tests failed. Integration needs attention."
    Write-Info "Please check the error messages above and fix issues."
}

Write-Info ""
Write-Info "Next steps:"
Write-Info "1. Run: .\configure-cursor-ollama.ps1 -Test"
Write-Info "2. Restart Cursor"
Write-Info "3. Test AI features in Cursor"
