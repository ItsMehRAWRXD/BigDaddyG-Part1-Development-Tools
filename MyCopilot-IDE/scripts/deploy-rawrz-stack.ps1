#!/usr/bin/env pwsh
# RawrZ AI Stack Deployment Script
# Deploys the complete underground AI development environment

param(
    [switch]$SkipServers,
    [switch]$SkipExtension,
    [switch]$Force,
    [string]$ExtensionPath = "D:\MyCopilot-IDE\extensions\rawrz-agentic\rawrz-agentic-1.0.0.vsix"
)

Write-Host "🚀 RawrZ AI Stack Deployment" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

# Function to check if port is in use
function Test-Port {
    param([int]$Port)
    try {
        $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        return $connection -ne $null
    } catch {
        return $false
    }
}

# Function to wait for service
function Wait-ForService {
    param([int]$Port, [int]$MaxAttempts = 10)
    
    for ($i = 0; $i -lt $MaxAttempts; $i++) {
        if (Test-Port $Port) {
            return $true
        }
        Start-Sleep -Milliseconds 500
    }
    return $false
}

# Clean up existing processes
Write-Host "🧹 Cleaning up existing processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Deploy Model Server
if (-not $SkipServers) {
    Write-Host "🤖 Starting RawrZ Model Server..." -ForegroundColor Green
    
    if (Test-Port 11438) {
        Write-Host "⚠️  Port 11438 is already in use. Use -Force to override." -ForegroundColor Yellow
        if (-not $Force) {
            Write-Host "Skipping model server deployment." -ForegroundColor Yellow
        } else {
            Write-Host "Force mode: Continuing with deployment..." -ForegroundColor Yellow
        }
    }
    
    if (-not (Test-Port 11438) -or $Force) {
        Start-Process -FilePath "node" -ArgumentList "servers/rawrz-model-server.js" -WorkingDirectory "D:\MyCopilot-IDE" -WindowStyle Hidden
        Start-Sleep -Seconds 2
        
        if (Wait-ForService 11438) {
            Write-Host "✅ Model Server running on http://localhost:11438" -ForegroundColor Green
        } else {
            Write-Host "❌ Model Server failed to start" -ForegroundColor Red
        }
    }
    
    # Deploy Context Engine
    Write-Host "🧠 Starting RawrZ Context Engine..." -ForegroundColor Green
    
    if (Test-Port 11440) {
        Write-Host "⚠️  Port 11440 is already in use. Use -Force to override." -ForegroundColor Yellow
        if (-not $Force) {
            Write-Host "Skipping context engine deployment." -ForegroundColor Yellow
        }
    }
    
    if (-not (Test-Port 11440) -or $Force) {
        Start-Process -FilePath "node" -ArgumentList "servers/rawrz-context-engine.js" -WorkingDirectory "D:\MyCopilot-IDE" -WindowStyle Hidden
        Start-Sleep -Seconds 2
        
        if (Wait-ForService 11440) {
            Write-Host "✅ Context Engine running on http://localhost:11440" -ForegroundColor Green
        } else {
            Write-Host "❌ Context Engine failed to start" -ForegroundColor Red
        }
    }
}

# Deploy VSIX Extension
if (-not $SkipExtension) {
    Write-Host "📦 Deploying RawrZ VSIX Extension..." -ForegroundColor Green
    
    if (Test-Path $ExtensionPath) {
        Write-Host "✅ Extension found: $ExtensionPath" -ForegroundColor Green
        Write-Host "📋 Extension Details:" -ForegroundColor Cyan
        Write-Host "   - Name: RawrZ Agentic AI" -ForegroundColor White
        Write-Host "   - Version: 1.0.0" -ForegroundColor White
        Write-Host "   - Publisher: rawrz-underground" -ForegroundColor White
        Write-Host "   - Size: 4.64MB" -ForegroundColor White
        
        Write-Host "`n🔧 Installation Instructions:" -ForegroundColor Cyan
        Write-Host "1. Open your custom IDE" -ForegroundColor White
        Write-Host "2. Go to Extensions (Ctrl+Shift+X)" -ForegroundColor White
        Write-Host "3. Click '...' menu → 'Install from VSIX...'" -ForegroundColor White
        Write-Host "4. Select: $ExtensionPath" -ForegroundColor White
        Write-Host "5. Restart your IDE" -ForegroundColor White
        
    } else {
        Write-Host "❌ Extension not found: $ExtensionPath" -ForegroundColor Red
        Write-Host "Run the build script first to create the extension." -ForegroundColor Yellow
    }
}

# Health Check
Write-Host "`n🏥 Performing Health Check..." -ForegroundColor Cyan

$healthStatus = @{
    ModelServer = $false
    ContextEngine = $false
    Extension = $false
}

# Check Model Server
try {
    $response = Invoke-RestMethod -Uri "http://localhost:11438/health" -Method Get -TimeoutSec 5
    if ($response.status -eq "healthy") {
        $healthStatus.ModelServer = $true
        Write-Host "✅ Model Server: Healthy (Requests: $($response.requests))" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Model Server: Unhealthy" -ForegroundColor Red
}

# Check Context Engine
try {
    $response = Invoke-RestMethod -Uri "http://localhost:11440/health" -Method Get -TimeoutSec 5
    if ($response.status -eq "healthy") {
        $healthStatus.ContextEngine = $true
        Write-Host "✅ Context Engine: Healthy (Files: $($response.indexedFiles))" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Context Engine: Unhealthy" -ForegroundColor Red
}

# Check Extension
if (Test-Path $ExtensionPath) {
    $healthStatus.Extension = $true
    Write-Host "✅ Extension: Ready for installation" -ForegroundColor Green
} else {
    Write-Host "❌ Extension: Not found" -ForegroundColor Red
}

# Summary
Write-Host "`n📊 Deployment Summary:" -ForegroundColor Cyan
Write-Host "=====================" -ForegroundColor Cyan
Write-Host "Model Server: $(if ($healthStatus.ModelServer) { '✅ Ready' } else { '❌ Failed' })" -ForegroundColor $(if ($healthStatus.ModelServer) { 'Green' } else { 'Red' })
Write-Host "Context Engine: $(if ($healthStatus.ContextEngine) { '✅ Ready' } else { '❌ Failed' })" -ForegroundColor $(if ($healthStatus.ContextEngine) { 'Green' } else { 'Red' })
Write-Host "VSIX Extension: $(if ($healthStatus.Extension) { '✅ Ready' } else { '❌ Failed' })" -ForegroundColor $(if ($healthStatus.Extension) { 'Green' } else { 'Red' })

if ($healthStatus.ModelServer -and $healthStatus.ContextEngine -and $healthStatus.Extension) {
    Write-Host "`n🎉 RawrZ AI Stack deployment complete!" -ForegroundColor Green
    Write-Host "🚀 Your underground AI development environment is ready!" -ForegroundColor Green
    
    Write-Host "`n📝 Next Steps:" -ForegroundColor Cyan
    Write-Host "1. Install the VSIX extension in your IDE" -ForegroundColor White
    Write-Host "2. Open a workspace and run 'RawrZ: Learn from Workspace'" -ForegroundColor White
    Write-Host "3. Select code and use RawrZ context menu commands" -ForegroundColor White
    Write-Host "4. Toggle between Autonomous/Collaborative/Paranoid modes" -ForegroundColor White
    
} else {
    Write-Host "`n⚠️  Deployment incomplete. Check the errors above." -ForegroundColor Yellow
}

Write-Host "`n🔗 Endpoints:" -ForegroundColor Cyan
Write-Host "Model Server: http://localhost:11438" -ForegroundColor White
Write-Host "Context Engine: http://localhost:11440" -ForegroundColor White
Write-Host "Extension: $ExtensionPath" -ForegroundColor White
