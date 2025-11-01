# Direct IDE Launcher - Bypasses npx issues
# This script launches the IDE directly without using npx

Write-Host "🚀 Launching MyCopilot-IDE directly..." -ForegroundColor Green

# Check if Node.js is available
try {
    $nodeVersion = node --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
    } else {
        throw "Node.js not found"
    }
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js first." -ForegroundColor Red
    Write-Host "Download from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check if Electron is installed
try {
    $electronVersion = npx electron --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Electron found: $electronVersion" -ForegroundColor Green
    } else {
        throw "Electron not found"
    }
} catch {
    Write-Host "❌ Electron not found. Installing..." -ForegroundColor Yellow
    npm install electron --save-dev
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install Electron" -ForegroundColor Red
        exit 1
    }
}

# Kill any existing Electron processes
Write-Host "🧹 Cleaning up existing processes..." -ForegroundColor Yellow
Get-Process | Where-Object {$_.ProcessName -eq "electron"} | Stop-Process -Force -ErrorAction SilentlyContinue

# Launch IDE directly
Write-Host "🚀 Starting MyCopilot-IDE..." -ForegroundColor Green
Write-Host "   Main file: main.js" -ForegroundColor Cyan
Write-Host "   Working directory: $PWD" -ForegroundColor Cyan

# Use direct node execution instead of npx
Start-Process -FilePath "node" -ArgumentList "node_modules/electron/cli.js", "." -WorkingDirectory $PWD -WindowStyle Normal

Write-Host "✅ IDE launch command sent!" -ForegroundColor Green
Write-Host "The IDE window should open shortly..." -ForegroundColor Cyan
