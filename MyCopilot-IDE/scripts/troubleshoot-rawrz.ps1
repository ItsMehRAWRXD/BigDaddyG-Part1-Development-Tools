# RawrZ Troubleshooting Script
Write-Host "🔧 RAW RZ TROUBLESHOOTING" -ForegroundColor Yellow
Write-Host "=========================" -ForegroundColor Yellow

# Check servers
Write-Host "`n🤖 Checking AI Servers..." -ForegroundColor Cyan
try {
    $health = Invoke-RestMethod -Uri "http://localhost:11438/health" -TimeoutSec 3
    Write-Host "✅ Model Server: RUNNING" -ForegroundColor Green
} catch {
    Write-Host "❌ Model Server: OFFLINE" -ForegroundColor Red
    Write-Host "   Start with: .\scripts\start-rawrz.ps1" -ForegroundColor Gray
}

try {
    $test = Invoke-RestMethod -Uri "http://localhost:11439/context" -Method Post -Body '{"query":"test"}' -TimeoutSec 3
    Write-Host "✅ Context Engine: RUNNING" -ForegroundColor Green
} catch {
    Write-Host "❌ Context Engine: OFFLINE" -ForegroundColor Red
}

# Check extension
Write-Host "`n📦 Checking Extension..." -ForegroundColor Cyan
$vsixPath = "D:\MyCopilot-IDE\Extensions\rawrz-agentic\rawrz-agentic-1.0.0.vsix"
if (Test-Path $vsixPath) {
    Write-Host "✅ Extension VSIX: FOUND" -ForegroundColor Green
    $size = (Get-Item $vsixPath).Length / 1KB
    Write-Host "   Size: $([math]::Round($size, 2)) KB" -ForegroundColor Gray
} else {
    Write-Host "❌ Extension VSIX: MISSING" -ForegroundColor Red
    Write-Host "   Build with: .\scripts\build-rawrz-extension.ps1 -Package" -ForegroundColor Gray
}

# Check processes
Write-Host "`n📊 Checking Processes..." -ForegroundColor Cyan
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { 
    $_.CommandLine -like "*rawrz*" -or $_.CommandLine -like "*server*" 
}

if ($nodeProcesses) {
    Write-Host "✅ RawrZ Processes: RUNNING ($($nodeProcesses.Count) processes)" -ForegroundColor Green
    $nodeProcesses | ForEach-Object { Write-Host "   - PID $($_.Id): $($_.CommandLine)" -ForegroundColor Gray }
} else {
    Write-Host "❌ No RawrZ processes found" -ForegroundColor Red
}

Write-Host "`n🎯 QUICK FIXES:" -ForegroundColor Yellow
Write-Host "   - Servers offline? Run: .\scripts\start-rawrz.ps1" -ForegroundColor White
Write-Host "   - Extension missing? Run: .\scripts\build-rawrz-extension.ps1 -Package" -ForegroundColor White
Write-Host "   - Ports busy? Change ports in extension configuration" -ForegroundColor White
