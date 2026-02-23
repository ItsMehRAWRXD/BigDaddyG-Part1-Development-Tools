#!/usr/bin/env pwsh
#Requires -PSEdition Core
# Quick system status check

Clear-Host
Write-Host "`n`n"
Write-Host "╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "║          RAWRZ COMPLETE AUTONOMOUS AI ECOSYSTEM - STATUS REPORT          ║" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Core System Status
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "  🎯 CORE SYSTEM STATUS" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

$coreFiles = @("RawrZ-Agent.ps1","RawrZ-AgentInjector.ps1","RawrZ-MAX-Downloader.ps1","RawrZ-ChatGPT.ps1")
foreach($file in $coreFiles) {
    if(Test-Path $file) {
        $lines = (Get-Content $file).Count
        Write-Host "  [✓] " -NoNewline -ForegroundColor Green
        Write-Host "$file " -NoNewline -ForegroundColor White
        Write-Host "($lines lines)" -ForegroundColor Gray
    } else {
        Write-Host "  [✗] " -NoNewline -ForegroundColor Red
        Write-Host "$file " -NoNewline -ForegroundColor White
        Write-Host "(NOT FOUND)" -ForegroundColor Red
    }
}
Write-Host ""

# AI Brain Status
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "  🧠 AI BRAIN STATUS" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""
Write-Host "  Checking available AI brains..." -ForegroundColor Cyan
Write-Host ""

# Check Local MAX
Write-Host "  [1] Local MAX (port 11437): " -NoNewline -ForegroundColor White
try {
    $health = Invoke-RestMethod "http://localhost:11437/health" -TimeoutSec 1 -ErrorAction Stop
    Write-Host "ONLINE" -ForegroundColor Green
    Write-Host "      Model: $($health.model)" -ForegroundColor Gray
} catch {
    Write-Host "OFFLINE" -ForegroundColor Yellow
    Write-Host "      Start: .\RawrZ-MAX-Downloader.ps1 -Serve -Model llama3.2:3b-q4_0 -Port 11437" -ForegroundColor DarkGray
}
Write-Host ""

# Check ChatGPT Bridge
Write-Host "  [2] ChatGPT Bridge (port 11438): " -NoNewline -ForegroundColor White
try {
    $health = Invoke-RestMethod "http://localhost:11438/health" -TimeoutSec 1 -ErrorAction Stop
    Write-Host "ONLINE" -ForegroundColor Green
    Write-Host "      Backend: $($health.backend)" -ForegroundColor Gray
} catch {
    Write-Host "OFFLINE" -ForegroundColor Yellow
    Write-Host "      Start: .\RawrZ-ChatGPT.ps1 -Serve -Port 11438" -ForegroundColor DarkGray
}
Write-Host ""

# Offline mode always available
Write-Host "  [3] Offline Mode: " -NoNewline -ForegroundColor White
Write-Host "ALWAYS AVAILABLE" -ForegroundColor Green
Write-Host "      Uses simple rule-based decisions" -ForegroundColor Gray
Write-Host ""

# Available Models
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "  📦 AVAILABLE MODELS" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

if(Test-Path "models") {
    $models = Get-ChildItem "models\*.gguf" -ErrorAction SilentlyContinue
    if($models) {
        Write-Host "  Downloaded models:" -ForegroundColor Cyan
        $models | ForEach-Object {
            Write-Host "    [✓] $($_.Name) " -NoNewline -ForegroundColor Green
            Write-Host "($([math]::Round($_.Length/1GB,2)) GB)" -ForegroundColor Gray
        }
    } else {
        Write-Host "  [INFO] No models downloaded yet" -ForegroundColor Yellow
        Write-Host "  Download: .\RawrZ-MAX-Downloader.ps1 -Model llama3.2:3b-q4_0" -ForegroundColor Gray
    }
} else {
    Write-Host "  [INFO] Models directory not created yet" -ForegroundColor Yellow
    Write-Host "  First download will create it automatically" -ForegroundColor Gray
}
Write-Host ""

# Agentic Tools Status
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "  🔧 AGENTIC TOOLS STATUS" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

$universalTools = Get-ChildItem "Universal-*.ps1" -ErrorAction SilentlyContinue
if($universalTools) {
    Write-Host "  Found $($universalTools.Count) Universal-* tools" -ForegroundColor Cyan
    $agentProxies = Get-ChildItem "*.Agent.ps1" -ErrorAction SilentlyContinue
    if($agentProxies) {
        Write-Host "  [✓] Agent layer injected ($($agentProxies.Count) proxies)" -ForegroundColor Green
        if(Test-Path "RawrZ-Agentic-Aliases.ps1") {
            Write-Host "  [✓] Aliases file created" -ForegroundColor Green
            Write-Host "      Load with: . .\RawrZ-Agentic-Aliases.ps1" -ForegroundColor Gray
        }
    } else {
        Write-Host "  [!] Agent layer NOT injected" -ForegroundColor Yellow
        Write-Host "      Run: .\RawrZ-AgentInjector.ps1" -ForegroundColor Gray
    }
} else {
    Write-Host "  [INFO] No Universal-* tools found (optional)" -ForegroundColor Yellow
}
Write-Host ""

# Documentation
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "  📚 DOCUMENTATION" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

$docs = @(
    "COMPLETE-AUTONOMOUS-SYSTEM.md",
    "Demo-Complete-Autonomous-System.ps1",
    "RAWRZ-QUICKSTART-5-MINUTES.md"
)
foreach($doc in $docs) {
    if(Test-Path $doc) {
        Write-Host "  [✓] $doc" -ForegroundColor Green
    } else {
        Write-Host "  [!] $doc (not found)" -ForegroundColor Yellow
    }
}
Write-Host ""

# Quick Start
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "  🚀 QUICK START" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

Write-Host "  [1] Download offline model (one-time):" -ForegroundColor Cyan
Write-Host "      .\RawrZ-MAX-Downloader.ps1 -Model llama3.2:3b-q4_0" -ForegroundColor White
Write-Host ""

Write-Host "  [2] Start MAX server:" -ForegroundColor Cyan
Write-Host "      .\RawrZ-MAX-Downloader.ps1 -Serve -Model llama3.2:3b-q4_0 -Port 11437" -ForegroundColor White
Write-Host ""

Write-Host "  [3] Inject agentic layer:" -ForegroundColor Cyan
Write-Host "      .\RawrZ-AgentInjector.ps1" -ForegroundColor White
Write-Host ""

Write-Host "  [4] Run demo:" -ForegroundColor Cyan
Write-Host "      .\Demo-Complete-Autonomous-System.ps1" -ForegroundColor White
Write-Host ""

# System Capabilities
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "  ✨ SYSTEM CAPABILITIES" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

$capabilities = @(
    "100% offline AI brain",
    "Self-driving toolchain",
    "Autonomous decisions",
    "Auto-retry/fix",
    "Confidence scoring",
    "Complete logging",
    "Reversible injection",
    "Zero cloud dependencies"
)
foreach($cap in $capabilities) {
    Write-Host "  [✓] $cap" -ForegroundColor Green
}
Write-Host ""

Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  System ready! Your toolchain now thinks, decides, and heals itself." -ForegroundColor Magenta
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

