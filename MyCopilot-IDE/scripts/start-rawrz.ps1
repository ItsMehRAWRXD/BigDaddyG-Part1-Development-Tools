# RawrZ Underground AI Stack - PowerShell Launcher
Write-Host "🚀 Starting RawrZ Underground AI Stack..." -ForegroundColor Green

# Check if Node.js is available
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion detected" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Start servers in background
Write-Host "🤖 Starting Model Server..." -ForegroundColor Yellow
Start-Process -FilePath "node" -ArgumentList "servers/rawrz-model-server.js" -WindowStyle Hidden

Write-Host "🧠 Starting Context Engine..." -ForegroundColor Yellow  
Start-Process -FilePath "node" -ArgumentList "servers/context-engine.js" -WindowStyle Hidden

# Wait for servers to initialize
Write-Host "⏳ Waiting for servers to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Test server health
try {
    $health = Invoke-RestMethod -Uri "http://localhost:11438/health" -TimeoutSec 5
    Write-Host "✅ Model Server: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "❌ Model Server not responding" -ForegroundColor Red
}

try {
    $health = Invoke-RestMethod -Uri "http://localhost:11439/context" -Method Post -Body '{"query":"test"}' -TimeoutSec 5
    Write-Host "✅ Context Engine: Running" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Context Engine may still be starting..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎯 RAW RZ UNDERGROUND AI STACK READY!" -ForegroundColor Green
Write-Host "   Model Server: http://localhost:11438" -ForegroundColor Cyan
Write-Host "   Context Engine: http://localhost:11439" -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 NEXT STEPS:" -ForegroundColor White
Write-Host "   1. Install the RawrZ VSIX extension in your IDE" -ForegroundColor Gray
Write-Host "   2. Run 'RawrZ: Learn from Workspace' command" -ForegroundColor Gray  
Write-Host "   3. Select code and right-click for RawrZ commands!" -ForegroundColor Gray
Write-Host ""
Write-Host "🔧 To stop: Get-Process node | Stop-Process" -ForegroundColor DarkYellow
Write-Host ""

# Keep PowerShell open
Write-Host "Press any key to stop servers and exit..." -ForegroundColor DarkYellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Cleanup
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { 
    $_.CommandLine -like "*rawrz*" -or $_.CommandLine -like "*server*" 
} | Stop-Process -Force

Write-Host "✅ RawrZ servers stopped" -ForegroundColor Green