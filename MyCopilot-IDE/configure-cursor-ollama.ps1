#!/usr/bin/env pwsh
# Configure Cursor to use local Ollama models
# This script sets up Cursor to connect to your local Ollama instance

param(
    [switch]$Force,
    [switch]$Test,
    [string]$CursorConfigPath = "$env:APPDATA\Cursor\User\settings.json"
)

# Color functions for better output
function Write-Success { param($Message) Write-Host "[SUCCESS] $Message" -ForegroundColor Green }
function Write-Info { param($Message) Write-Host "[INFO] $Message" -ForegroundColor Cyan }
function Write-Warning { param($Message) Write-Host "[WARNING] $Message" -ForegroundColor Yellow }
function Write-Error { param($Message) Write-Host "[ERROR] $Message" -ForegroundColor Red }

# Check if Ollama is running
function Test-OllamaRunning {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 5
        return $true
    }
    catch {
        return $false
    }
}

# Check if our proxy server is running
function Test-ProxyServerRunning {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11438/health" -TimeoutSec 5
        return $true
    }
    catch {
        return $false
    }
}

# Get available models from Ollama
function Get-OllamaModels {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 10
        return $response.models
    }
    catch {
        Write-Error "Failed to fetch models from Ollama: $($_.Exception.Message)"
        return @()
    }
}

# Create Cursor settings
function New-CursorSettings {
    $settings = @{
        "ai.provider" = "custom"
        "ai.customProvider" = @{
            "baseUrl" = "http://localhost:11438"
            "apiKey" = "ollama-local"
            "models" = @()
        }
        "ai.defaultModel" = "qwen2.5-coder"
        "ai.enableCodeCompletion" = $true
        "ai.enableChat" = $true
        "ai.enableInlineCompletion" = $true
        "ai.maxTokens" = 4096
        "ai.temperature" = 0.7
        "ai.timeout" = 300000
        "ai.retryAttempts" = 3
        "ai.retryDelay" = 1000
    }
    
    return $settings
}

# Main execution
Write-Info "Starting Cursor Ollama configuration..."

# Check prerequisites
Write-Info "Checking prerequisites..."

if (-not (Test-OllamaRunning)) {
    Write-Error "Ollama is not running on localhost:11434"
    Write-Info "Please start Ollama first: ollama serve"
    exit 1
}
Write-Success "Ollama is running"

if (-not (Test-ProxyServerRunning)) {
    Write-Warning "Proxy server is not running on localhost:11438"
    Write-Info "Starting proxy server..."
    
    $scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
    $proxyScript = Join-Path $scriptPath "servers\ollama-server.js"
    
    if (Test-Path $proxyScript) {
        Start-Process -FilePath "node" -ArgumentList $proxyScript -WindowStyle Hidden
        Start-Sleep -Seconds 3
        
        if (Test-ProxyServerRunning) {
            Write-Success "Proxy server started successfully"
        } else {
            Write-Error "Failed to start proxy server"
            exit 1
        }
    } else {
        Write-Error "Proxy server script not found: $proxyScript"
        exit 1
    }
} else {
    Write-Success "Proxy server is running"
}

# Get available models
Write-Info "Fetching available models..."
$models = Get-OllamaModels

if ($models.Count -eq 0) {
    Write-Error "No models found in Ollama"
    Write-Info "Please pull some models first: ollama pull llama2"
    exit 1
}

Write-Success "Found $($models.Count) models"

# Create model configurations
$modelConfigs = @()

# Add Ollama models
foreach ($model in $models) {
    $modelConfig = @{
        "id" = $model.name
        "name" = $model.name -replace ':', ' '
        "description" = "Local $($model.name) model via Ollama"
        "maxTokens" = 4096
        "temperature" = if ($model.name -like "*coder*" -or $model.name -like "*code*") { 0.3 } else { 0.7 }
    }
    $modelConfigs += $modelConfig
}

# Add BigDaddyG models
$bigdaddygModels = @(
    @{
        id = "bigdaddyg-assembly"
        name = "BigDaddyG Assembly Model"
        description = "Pure assembly model for reverse engineering"
        maxTokens = 4096
        temperature = 0.3
    },
    @{
        id = "bigdaddyg-ensemble"
        name = "BigDaddyG Ensemble Model"
        description = "Ensemble model combining multiple capabilities"
        maxTokens = 4096
        temperature = 0.5
    },
    @{
        id = "bigdaddyg-pe"
        name = "BigDaddyG PE Model"
        description = "PE analysis and generation model"
        maxTokens = 4096
        temperature = 0.3
    },
    @{
        id = "bigdaddyg-reverse"
        name = "BigDaddyG Reverse Model"
        description = "Reverse engineering and analysis model"
        maxTokens = 4096
        temperature = 0.3
    }
)

$modelConfigs += $bigdaddygModels

# Create settings
$settings = New-CursorSettings
$settings["ai.customProvider"]["models"] = $modelConfigs

# Set default model (prefer coding models)
$codingModels = $models | Where-Object { $_.name -like "*coder*" -or $_.name -like "*code*" }
if ($codingModels.Count -gt 0) {
    $settings["ai.defaultModel"] = $codingModels[0].name
} else {
    $settings["ai.defaultModel"] = $models[0].name
}

Write-Info "Default model set to: $($settings['ai.defaultModel'])"

# Backup existing settings
if (Test-Path $CursorConfigPath) {
    $backupPath = "$CursorConfigPath.backup.$(Get-Date -Format 'yyyyMMdd-HHmmss')"
    Copy-Item $CursorConfigPath $backupPath
    Write-Info "Backed up existing settings to: $backupPath"
}

# Create Cursor config directory if it doesn't exist
$configDir = Split-Path -Parent $CursorConfigPath
if (-not (Test-Path $configDir)) {
    New-Item -ItemType Directory -Path $configDir -Force | Out-Null
    Write-Info "Created Cursor config directory: $configDir"
}

# Write settings
try {
    $settingsJson = $settings | ConvertTo-Json -Depth 10
    Set-Content -Path $CursorConfigPath -Value $settingsJson -Encoding UTF8
    Write-Success "Cursor settings updated successfully"
    Write-Info "Configuration saved to: $CursorConfigPath"
} catch {
    Write-Error "Failed to write settings: $($_.Exception.Message)"
    exit 1
}

# Test configuration
if ($Test) {
    Write-Info "Testing configuration..."
    
    try {
        $testResponse = Invoke-RestMethod -Uri "http://localhost:11438/models" -TimeoutSec 10
        Write-Success "Configuration test passed - $($testResponse.models.Count) models available"
    } catch {
        # Fallback to health check
        try {
            $healthResponse = Invoke-RestMethod -Uri "http://localhost:11438/health" -TimeoutSec 10
            Write-Success "Configuration test passed - Ollama connected with $($healthResponse.models) models"
        } catch {
            Write-Error "Configuration test failed: $($_.Exception.Message)"
            exit 1
        }
    }
}

Write-Success "Cursor Ollama configuration completed!"
Write-Info "Restart Cursor to apply the new settings"
Write-Info "Available models:"
foreach ($model in $models) {
    Write-Info "  - $($model.name)"
}
