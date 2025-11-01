# RawrZ Model Server - IAM Integration Setup Script
# This script sets up Amazon IAM awareness for your custom model

param(
    [switch]$SkipDependencies,
    [switch]$TestOnly,
    [string]$AWSProfile = "default"
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'Continue'

Write-Host "[INFO] RawrZ Model Server - IAM Integration Setup" -ForegroundColor Cyan
Write-Host "[INFO] Setting up Amazon IAM awareness for your custom model..." -ForegroundColor Yellow

# Check if we're in the right directory
if (-not (Test-Path "servers\rawrz-model-server.js")) {
    Write-Error "[ERROR] Please run this script from the MyCopilot-IDE root directory"
    exit 1
}

# Function to check if command exists
function Test-Command($cmdname) {
    return [bool](Get-Command -Name $cmdname -ErrorAction SilentlyContinue)
}

# Check prerequisites
Write-Host "[INFO] Checking prerequisites..." -ForegroundColor Yellow

if (-not (Test-Command "node")) {
    Write-Error "[ERROR] Node.js is not installed or not in PATH"
    Write-Host "[INFO] Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Command "npm")) {
    Write-Error "[ERROR] npm is not installed or not in PATH"
    exit 1
}

$nodeVersion = node --version
$npmVersion = npm --version
Write-Host "[SUCCESS] Node.js version: $nodeVersion" -ForegroundColor Green
Write-Host "[SUCCESS] npm version: $npmVersion" -ForegroundColor Green

# Install dependencies if not skipped
if (-not $SkipDependencies) {
    Write-Host "[INFO] Installing AWS SDK dependencies..." -ForegroundColor Yellow
    
    Push-Location "servers"
    try {
        npm install
        if ($LASTEXITCODE -ne 0) {
            throw "npm install failed"
        }
        Write-Host "[SUCCESS] Dependencies installed successfully" -ForegroundColor Green
    }
    catch {
        Write-Error "[ERROR] Failed to install dependencies: $_"
        exit 1
    }
    finally {
        Pop-Location
    }
}

# Check AWS CLI availability
Write-Host "[INFO] Checking AWS CLI availability..." -ForegroundColor Yellow

if (Test-Command "aws") {
    $awsVersion = aws --version
    Write-Host "[SUCCESS] AWS CLI available: $awsVersion" -ForegroundColor Green
    
    # Test AWS credentials
    Write-Host "[INFO] Testing AWS credentials..." -ForegroundColor Yellow
    try {
        $awsIdentity = aws sts get-caller-identity --profile $AWSProfile 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[SUCCESS] AWS credentials validated" -ForegroundColor Green
            $identity = $awsIdentity | ConvertFrom-Json
            Write-Host "[INFO] Account ID: $($identity.Account)" -ForegroundColor Cyan
            Write-Host "[INFO] User/Role: $($identity.Arn)" -ForegroundColor Cyan
        } else {
            Write-Warning "[WARN] AWS credentials not configured or invalid"
            Write-Host "[INFO] You can still use the model server in local-only mode" -ForegroundColor Yellow
        }
    }
    catch {
        Write-Warning "[WARN] Could not validate AWS credentials: $_"
    }
} else {
    Write-Warning "[WARN] AWS CLI not found - IAM features will be limited"
    Write-Host "[INFO] Install AWS CLI for full IAM functionality: https://aws.amazon.com/cli/" -ForegroundColor Yellow
}

# Initialize IAM configuration
Write-Host "[INFO] Initializing IAM configuration..." -ForegroundColor Yellow

Push-Location "servers"
try {
    node iam-config.js init
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[SUCCESS] IAM configuration initialized" -ForegroundColor Green
    } else {
        Write-Warning "[WARN] IAM configuration initialization failed - continuing in local mode"
    }
}
catch {
    Write-Warning "[WARN] Could not initialize IAM configuration: $_"
}
finally {
    Pop-Location
}

# Test the model server
if ($TestOnly -or -not $SkipDependencies) {
    Write-Host "[INFO] Testing model server startup..." -ForegroundColor Yellow
    
    # Start server in background for testing
    $serverProcess = Start-Process -FilePath "node" -ArgumentList "servers\rawrz-model-server.js" -PassThru -WindowStyle Hidden
    
    # Wait a moment for server to start
    Start-Sleep -Seconds 3
    
    try {
        # Test health endpoint
        $healthResponse = Invoke-RestMethod -Uri "http://localhost:11438/health" -Method Get -TimeoutSec 10
        Write-Host "[SUCCESS] Model server is running and healthy" -ForegroundColor Green
        Write-Host "[INFO] Available models: $($healthResponse.models -join ', ')" -ForegroundColor Cyan
        
        # Test IAM status endpoint
        try {
            $iamStatus = Invoke-RestMethod -Uri "http://localhost:11438/iam/status" -Method Get -TimeoutSec 10
            if ($iamStatus.available) {
                Write-Host "[SUCCESS] IAM awareness is active" -ForegroundColor Green
                Write-Host "[INFO] Account: $($iamStatus.credentials.account_id)" -ForegroundColor Cyan
            } else {
                Write-Host "[INFO] IAM awareness not available (local mode)" -ForegroundColor Yellow
            }
        }
        catch {
            Write-Host "[INFO] IAM status endpoint not responding (expected in local mode)" -ForegroundColor Yellow
        }
        
    }
    catch {
        Write-Warning "[WARN] Could not test model server: $_"
    }
    finally {
        # Stop the test server
        if ($serverProcess -and -not $serverProcess.HasExited) {
            $serverProcess.Kill()
            $serverProcess.WaitForExit(5000)
        }
    }
}

# Display configuration summary
Write-Host ""
Write-Host "[SUCCESS] IAM Integration Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Configuration Summary:" -ForegroundColor Cyan
Write-Host "=====================" -ForegroundColor Cyan
Write-Host "Model Server: http://localhost:11438" -ForegroundColor White
Write-Host "Health Check: http://localhost:11438/health" -ForegroundColor White
Write-Host "IAM Status: http://localhost:11438/iam/status" -ForegroundColor White
Write-Host "IAM Analysis: http://localhost:11438/iam/analyze/{role-name}" -ForegroundColor White
Write-Host ""
Write-Host "Available Commands:" -ForegroundColor Cyan
Write-Host "===================" -ForegroundColor Cyan
Write-Host "Start Server: node servers\rawrz-model-server.js" -ForegroundColor White
Write-Host "IAM Config: node servers\iam-config.js [init|validate|create-policy|test]" -ForegroundColor White
Write-Host "Test Server: .\setup-iam-integration.ps1 -TestOnly" -ForegroundColor White
Write-Host ""
Write-Host "IAM Features:" -ForegroundColor Cyan
Write-Host "=============" -ForegroundColor Cyan
Write-Host "- Role analysis and security validation" -ForegroundColor White
Write-Host "- Permission auditing and recommendations" -ForegroundColor White
Write-Host "- Cross-account access detection" -ForegroundColor White
Write-Host "- Security best practices enforcement" -ForegroundColor White
Write-Host "- Compliance framework support" -ForegroundColor White
Write-Host ""

if (-not (Test-Command "aws")) {
    Write-Host "Next Steps:" -ForegroundColor Yellow
    Write-Host "===========" -ForegroundColor Yellow
    Write-Host "1. Install AWS CLI: https://aws.amazon.com/cli/" -ForegroundColor White
    Write-Host "2. Configure AWS credentials: aws configure" -ForegroundColor White
    Write-Host "3. Run: node servers\iam-config.js init" -ForegroundColor White
    Write-Host "4. Start server: node servers\rawrz-model-server.js" -ForegroundColor White
}

Write-Host "[SUCCESS] Setup completed successfully!" -ForegroundColor Green
