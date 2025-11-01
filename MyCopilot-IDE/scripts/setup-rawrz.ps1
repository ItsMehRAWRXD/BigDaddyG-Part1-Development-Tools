# RawrZ Underground AI Stack - Complete Setup Script
param(
    [switch]$Force,
    [switch]$SkipDependencies,
    [switch]$Verbose
)

$ErrorActionPreference = 'Stop'

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $color = switch ($Level) {
        "ERROR" { "Red" }
        "WARN" { "Yellow" }
        "SUCCESS" { "Green" }
        "INFO" { "Cyan" }
        default { "White" }
    }
    Write-Host "[$timestamp] [$Level] $Message" -ForegroundColor $color
}

function Test-Command {
    param([string]$Command)
    try {
        & $Command --version | Out-Null
        return $true
    } catch {
        return $false
    }
}

function Install-NodeDependencies {
    Write-Log "Installing Node.js dependencies..." "INFO"
    
    # Install global dependencies
    $globalPackages = @('vsce', 'typescript')
    foreach ($package in $globalPackages) {
        Write-Log "Installing $package globally..." "INFO"
        npm install -g $package
        if ($LASTEXITCODE -ne 0) {
            Write-Log "Failed to install $package globally" "ERROR"
            return $false
        }
    }
    
    return $true
}

function Setup-Extension {
    Write-Log "Setting up RawrZ extension..." "INFO"
    
    $extensionPath = "extensions\rawrz-agentic"
    
    if (-not (Test-Path $extensionPath)) {
        Write-Log "Extension directory not found: $extensionPath" "ERROR"
        return $false
    }
    
    Push-Location $extensionPath
    try {
        # Install extension dependencies
        if (-not (Test-Path "node_modules")) {
            Write-Log "Installing extension dependencies..." "INFO"
            npm install
            if ($LASTEXITCODE -ne 0) {
                throw "npm install failed"
            }
        }
        
        # Build extension
        Write-Log "Building extension..." "INFO"
        npm run compile
        if ($LASTEXITCODE -ne 0) {
            throw "Extension compilation failed"
        }
        
        Write-Log "Extension setup completed successfully" "SUCCESS"
        return $true
    } catch {
        Write-Log "Extension setup failed: $($_.Exception.Message)" "ERROR"
        return $false
    } finally {
        Pop-Location
    }
}

function Test-Servers {
    Write-Log "Testing server functionality..." "INFO"
    
    # Test model server
    try {
        $health = Invoke-RestMethod -Uri "http://localhost:11438/health" -TimeoutSec 5
        Write-Log "Model server health: $($health.status)" "SUCCESS"
    } catch {
        Write-Log "Model server not responding" "WARN"
    }
    
    # Test context engine
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11439/status" -TimeoutSec 5
        Write-Log "Context engine status: OK" "SUCCESS"
    } catch {
        Write-Log "Context engine not responding" "WARN"
    }
}

function Create-ModelDirectory {
    Write-Log "Creating model directory structure..." "INFO"
    
    $modelDir = "models\your-custom-model"
    if (-not (Test-Path $modelDir)) {
        New-Item -ItemType Directory -Path $modelDir -Force | Out-Null
        Write-Log "Created model directory: $modelDir" "SUCCESS"
    }
    
    # Create a sample model configuration
    $configPath = "$modelDir\model-config.json"
    if (-not (Test-Path $configPath)) {
        $config = @{
            name = "your-custom-model"
            type = "custom"
            version = "1.0.0"
            description = "Your custom AI model for RawrZ"
            command = "python"
            script = "generate.py"
            parameters = @{
                temperature = 0.7
                max_tokens = 2000
                top_p = 0.9
            }
        } | ConvertTo-Json -Depth 3
        
        $config | Out-File -FilePath $configPath -Encoding UTF8
        Write-Log "Created model configuration: $configPath" "SUCCESS"
    }
}

function Show-SetupSummary {
    Write-Log "RawrZ Underground AI Stack Setup Summary:" "INFO"
    Write-Log "=======================================" "INFO"
    
    # Check Node.js
    if (Test-Command "node") {
        $nodeVersion = node --version
        Write-Log "✅ Node.js: $nodeVersion" "SUCCESS"
    } else {
        Write-Log "❌ Node.js: Not installed" "ERROR"
    }
    
    # Check npm
    if (Test-Command "npm") {
        $npmVersion = npm --version
        Write-Log "✅ npm: $npmVersion" "SUCCESS"
    } else {
        Write-Log "❌ npm: Not installed" "ERROR"
    }
    
    # Check extension
    if (Test-Path "extensions\rawrz-agentic\out\extension.js") {
        Write-Log "✅ Extension: Built successfully" "SUCCESS"
    } else {
        Write-Log "❌ Extension: Not built" "ERROR"
    }
    
    # Check servers
    if (Test-Path "servers\rawrz-model-server.js") {
        Write-Log "✅ Model Server: Ready" "SUCCESS"
    } else {
        Write-Log "❌ Model Server: Missing" "ERROR"
    }
    
    if (Test-Path "servers\context-engine.js") {
        Write-Log "✅ Context Engine: Ready" "SUCCESS"
    } else {
        Write-Log "❌ Context Engine: Missing" "ERROR"
    }
    
    Write-Log "" "INFO"
    Write-Log "🎯 NEXT STEPS:" "INFO"
    Write-Log "1. Start the AI stack: .\scripts\start-rawrz.ps1" "INFO"
    Write-Log "2. Build and package extension: .\scripts\build-rawrz-extension.ps1 -Package" "INFO"
    Write-Log "3. Install the VSIX in your IDE" "INFO"
    Write-Log "4. Configure your custom model in servers\rawrz-model-server.js" "INFO"
    Write-Log "5. Run 'RawrZ: Learn from Workspace' in your IDE" "INFO"
}

# Main execution
Write-Log "🚀 Setting up RawrZ Underground AI Stack..." "INFO"
Write-Log "===========================================" "INFO"

# Check dependencies
if (-not $SkipDependencies) {
    if (-not (Test-Command "node")) {
        Write-Log "Node.js not found. Please install Node.js first." "ERROR"
        Write-Log "Download from: https://nodejs.org/" "INFO"
        exit 1
    }
    
    if (-not (Test-Command "npm")) {
        Write-Log "npm not found. Please install npm first." "ERROR"
        exit 1
    }
    
    Install-NodeDependencies
}

# Setup extension
Setup-Extension

# Create model directory
Create-ModelDirectory

# Test servers if they're running
Test-Servers

# Show summary
Show-SetupSummary

Write-Log "" "INFO"
Write-Log "🎉 RawrZ setup completed!" "SUCCESS"
Write-Log "Your underground AI stack is ready to RAW RZ! 🐾💥" "SUCCESS"
