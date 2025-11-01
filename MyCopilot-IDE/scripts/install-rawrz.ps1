# RawrZ Agentic AI - Complete Installation Script
param(
    [switch]$InstallExtension,
    [switch]$StartServers,
    [switch]$LearnWorkspace,
    [string]$WorkspacePath = "."
)

Write-Host "🚀 RAW RZ AGENTIC AI - COMPLETE INSTALLATION" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green

# Configuration
$ExtensionPath = "D:\MyCopilot-IDE\Extensions\rawrz-agentic\rawrz-agentic-1.0.0.vsix"
$ServersScript = "D:\MyCopilot-IDE\scripts\start-rawrz.ps1"

# Check if we're in the right directory
if (-not (Test-Path $ExtensionPath)) {
    Write-Host "❌ Extension not found at: $ExtensionPath" -ForegroundColor Red
    Write-Host "💡 Run build script first: .\scripts\build-rawrz-extension.ps1 -Package" -ForegroundColor Yellow
    exit 1
}

# 1. Install Extension
if ($InstallExtension) {
    Write-Host "`n📦 STEP 1: Installing RawrZ Extension..." -ForegroundColor Cyan
    
    # This would be IDE-specific - adjust for your custom IDE
    Write-Host "💡 Manual installation required:" -ForegroundColor Yellow
    Write-Host "   - Open your IDE" -ForegroundColor White
    Write-Host "   - Install from VSIX: $ExtensionPath" -ForegroundColor White
    Write-Host "   - Restart IDE" -ForegroundColor White
    
    # For VS Code compatible IDEs, you could use:
    # code --install-extension $ExtensionPath
}

# 2. Start Servers
if ($StartServers) {
    Write-Host "`n🤖 STEP 2: Starting RawrZ AI Servers..." -ForegroundColor Cyan
    
    if (Test-Path $ServersScript) {
        Write-Host "Starting servers from: $ServersScript" -ForegroundColor Gray
        Start-Process -FilePath "powershell" -ArgumentList "-File `"$ServersScript`"" -WindowStyle Normal
    } else {
        Write-Host "❌ Servers script not found: $ServersScript" -ForegroundColor Red
    }
}

# 3. Learn Workspace
if ($LearnWorkspace) {
    Write-Host "`n🧠 STEP 3: Learning from Workspace..." -ForegroundColor Cyan
    
    Write-Host "💡 After installing the extension:" -ForegroundColor Yellow
    Write-Host "   - Open your workspace in IDE" -ForegroundColor White
    Write-Host "   - Run command: 'RawrZ: Learn from Workspace'" -ForegroundColor White
    Write-Host "   - Wait for indexing to complete" -ForegroundColor White
}

# Summary
Write-Host "`n🎯 INSTALLATION SUMMARY" -ForegroundColor Green
Write-Host "=====================" -ForegroundColor Green
Write-Host "✅ Extension built: $ExtensionPath" -ForegroundColor White
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Install VSIX in your IDE" -ForegroundColor Gray
Write-Host "   2. Start servers: .\scripts\start-rawrz.ps1" -ForegroundColor Gray
Write-Host "   3. Learn workspace via extension command" -ForegroundColor Gray
Write-Host "   4. Use RawrZ via right-click context menu!" -ForegroundColor Gray

Write-Host "`n🐾 RAW RZ IS READY TO POWER YOUR CODING!" -ForegroundColor Magenta
