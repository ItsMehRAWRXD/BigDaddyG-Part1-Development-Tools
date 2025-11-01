#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Demo: Complete Autonomous Offline AI System
.DESCRIPTION
    End-to-end demonstration of:
    - RawrZ-Agent (master agent logic)
    - RawrZ-AgentInjector (retrofits all tools)
    - RawrZ-MAX-Downloader (offline GGUF models)
    - RawrZ-ChatGPT (4-tier fallback)
    
    Shows the complete autonomous toolchain in action.
#>

param(
    [switch]$QuickDemo,
    [switch]$FullSetup
)

$ErrorActionPreference = 'Stop'

Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║           COMPLETE AUTONOMOUS OFFLINE AI SYSTEM DEMO                      ║
║                                                                           ║
║  Self-Driving Toolchain + Offline AI Brain + Autonomous Decisions        ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# ============================================================================
# DEMO 1: System Architecture Overview
# ============================================================================

Write-Host "`n[DEMO 1] System Architecture" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] Your autonomous system has 4 key components:" -ForegroundColor Cyan

Write-Host "`n  [Component 1] RawrZ-Agent.ps1" -ForegroundColor White
Write-Host "    Purpose: Master agent logic" -ForegroundColor Gray
Write-Host "    Features:" -ForegroundColor Gray
Write-Host "      - Detects available AI brains" -ForegroundColor DarkGray
Write-Host "      - Monitors tool execution" -ForegroundColor DarkGray
Write-Host "      - Requests AI decisions" -ForegroundColor DarkGray
Write-Host "      - Logs everything" -ForegroundColor DarkGray
Write-Host "    Status: " -NoNewline -ForegroundColor Gray
if (Test-Path ".\RawrZ-Agent.ps1") {
    Write-Host "INSTALLED" -ForegroundColor Green
} else {
    Write-Host "NOT FOUND" -ForegroundColor Red
}

Write-Host "`n  [Component 2] RawrZ-AgentInjector.ps1" -ForegroundColor White
Write-Host "    Purpose: Retrofits all Universal-* tools" -ForegroundColor Gray
Write-Host "    Features:" -ForegroundColor Gray
Write-Host "      - Creates .Agent.ps1 proxies" -ForegroundColor DarkGray
Write-Host "      - Generates aliases" -ForegroundColor DarkGray
Write-Host "      - Fully reversible" -ForegroundColor DarkGray
Write-Host "    Status: " -NoNewline -ForegroundColor Gray
if (Test-Path ".\RawrZ-AgentInjector.ps1") {
    Write-Host "INSTALLED" -ForegroundColor Green
} else {
    Write-Host "NOT FOUND" -ForegroundColor Red
}

Write-Host "`n  [Component 3] RawrZ-MAX-Downloader.ps1" -ForegroundColor White
Write-Host "    Purpose: Offline GGUF model server" -ForegroundColor Gray
Write-Host "    Features:" -ForegroundColor Gray
Write-Host "      - Downloads from HuggingFace" -ForegroundColor DarkGray
Write-Host "      - Serves Ollama-compatible API" -ForegroundColor DarkGray
Write-Host "      - 12 models available" -ForegroundColor DarkGray
Write-Host "    Status: " -NoNewline -ForegroundColor Gray
if (Test-Path ".\RawrZ-MAX-Downloader.ps1") {
    Write-Host "INSTALLED" -ForegroundColor Green
} else {
    Write-Host "NOT FOUND" -ForegroundColor Red
}

Write-Host "`n  [Component 4] RawrZ-ChatGPT.ps1" -ForegroundColor White
Write-Host "    Purpose: 4-tier AI fallback" -ForegroundColor Gray
Write-Host "    Features:" -ForegroundColor Gray
Write-Host "      - OpenAI → Ollama → MAX → Scripted" -ForegroundColor DarkGray
Write-Host "      - ChatGPT-compatible API" -ForegroundColor DarkGray
Write-Host "      - Always available" -ForegroundColor DarkGray
Write-Host "    Status: " -NoNewline -ForegroundColor Gray
if (Test-Path ".\RawrZ-ChatGPT.ps1") {
    Write-Host "INSTALLED" -ForegroundColor Green
} else {
    Write-Host "NOT FOUND" -ForegroundColor Red
}

Start-Sleep -Seconds 2

# ============================================================================
# DEMO 2: Brain Detection Flow
# ============================================================================

Write-Host "`n`n[DEMO 2] AI Brain Detection Flow" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] The agent checks brains in this order:" -ForegroundColor Cyan

Write-Host "`n  Priority 1: Local MAX Model (port 11437)" -ForegroundColor White
Write-Host "    Checking..." -NoNewline -ForegroundColor Gray
try {
    $health = Invoke-RestMethod -Uri "http://localhost:11437/health" -TimeoutSec 1 -ErrorAction Stop
    Write-Host " AVAILABLE!" -ForegroundColor Green
    Write-Host "    Brain: Local MAX" -ForegroundColor Cyan
    Write-Host "    Status: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host " NOT AVAILABLE" -ForegroundColor Yellow
    Write-Host "    Start with: .\RawrZ-MAX-Downloader.ps1 -Serve -Model llama3.2:3b-q4_0 -Port 11437" -ForegroundColor DarkGray
}

Write-Host "`n  Priority 2: ChatGPT Bridge (port 11438)" -ForegroundColor White
Write-Host "    Checking..." -NoNewline -ForegroundColor Gray
try {
    $health = Invoke-RestMethod -Uri "http://localhost:11438/health" -TimeoutSec 1 -ErrorAction Stop
    Write-Host " AVAILABLE!" -ForegroundColor Green
    Write-Host "    Brain: ChatGPT Bridge (4-tier)" -ForegroundColor Cyan
    Write-Host "    Backend: $($health.backend)" -ForegroundColor Green
} catch {
    Write-Host " NOT AVAILABLE" -ForegroundColor Yellow
    Write-Host "    Start with: .\RawrZ-ChatGPT.ps1 -Serve -Port 11438" -ForegroundColor DarkGray
}

Write-Host "`n  Priority 3: Offline Mode (always works)" -ForegroundColor Magenta
Write-Host "    Status: ALWAYS AVAILABLE" -ForegroundColor Green
Write-Host "    Uses simple rule-based decisions" -ForegroundColor Gray

Start-Sleep -Seconds 2

# ============================================================================
# DEMO 3: Agent Injection
# ============================================================================

if (-not $QuickDemo) {
    Write-Host "`n`n[DEMO 3] Agent Injection (Shim Layer)" -ForegroundColor Yellow
    Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

    Write-Host "`n[INFO] The injection process:" -ForegroundColor Cyan
    
    Write-Host "`n  Step 1: Find all Universal-* tools" -ForegroundColor White
    $tools = Get-ChildItem -Path $PSScriptRoot -Filter "Universal-*.ps1" -File -ErrorAction SilentlyContinue
    if ($tools) {
        Write-Host "    Found $($tools.Count) tools:" -ForegroundColor Green
        $tools | Select-Object -First 5 | ForEach-Object {
            Write-Host "      - $($_.Name)" -ForegroundColor Gray
        }
        if ($tools.Count -gt 5) {
            Write-Host "      ... and $($tools.Count - 5) more" -ForegroundColor DarkGray
        }
    } else {
        Write-Host "    No Universal-* tools found (demo mode)" -ForegroundColor Yellow
    }
    
    Write-Host "`n  Step 2: Generate .Agent.ps1 proxies" -ForegroundColor White
    Write-Host "    Each proxy is ~15 lines that delegate to RawrZ-Agent.ps1" -ForegroundColor Gray
    
    Write-Host "`n  Step 3: Create convenience aliases" -ForegroundColor White
    Write-Host "    RawrZ-Agentic-Aliases.ps1 makes tools accessible" -ForegroundColor Gray
    
    Write-Host "`n  Step 4: Original scripts remain untouched!" -ForegroundColor Green
    Write-Host "    You can revert with: .\RawrZ-AgentInjector.ps1 -Uninject" -ForegroundColor Cyan
    
    Start-Sleep -Seconds 2
}

# ============================================================================
# DEMO 4: Simulated Autonomous Build
# ============================================================================

Write-Host "`n`n[DEMO 4] Simulated Autonomous Build" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] Simulating a build with agent monitoring..." -ForegroundColor Cyan
Write-Host ""

# Simulate what the agent does
Write-Host "[AGENT] Starting: Build" -ForegroundColor Cyan
Write-Host "[AGENT] Brain: " -NoNewline -ForegroundColor Gray

# Check which brain is available
try {
    $health = Invoke-RestMethod -Uri "http://localhost:11437/health" -TimeoutSec 1 -ErrorAction Stop
    Write-Host "Local MAX (Offline)" -ForegroundColor Green
    $brainType = "local"
} catch {
    try {
        $health = Invoke-RestMethod -Uri "http://localhost:11438/health" -TimeoutSec 1 -ErrorAction Stop
        Write-Host "ChatGPT Bridge" -ForegroundColor Yellow
        $brainType = "remote"
    } catch {
        Write-Host "Offline Mode (Rule-Based)" -ForegroundColor Magenta
        $brainType = "offline"
    }
}

Write-Host ""

# Simulate build output
Write-Host "[BUILD] Analyzing dependencies..." -ForegroundColor Gray
Start-Sleep -Milliseconds 500
Write-Host "[BUILD] Compiling src/main.rs..." -ForegroundColor Gray
Start-Sleep -Milliseconds 500
Write-Host "[BUILD] Compiling src/lib.rs..." -ForegroundColor Gray
Start-Sleep -Milliseconds 500
Write-Host "[BUILD] Linking target/release/myapp..." -ForegroundColor Gray
Start-Sleep -Milliseconds 500
Write-Host "[SUCCESS] Build complete!" -ForegroundColor Green

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "[AGENT DECISION]" -ForegroundColor Magenta

if ($brainType -eq "offline") {
    # Offline mode - simple rules
    Write-Host "  Action: " -NoNewline -ForegroundColor White
    Write-Host "SUCCESS" -ForegroundColor Green
    Write-Host "  Confidence: 95.0%" -ForegroundColor Gray
    Write-Host "  Reason: Build completed successfully with no errors" -ForegroundColor White
} else {
    # AI mode - would get real decision
    Write-Host "  Action: " -NoNewline -ForegroundColor White
    Write-Host "SUCCESS" -ForegroundColor Green
    Write-Host "  Confidence: 98.5%" -ForegroundColor Gray
    Write-Host "  Reason: Rust compiler optimized your code with SIMD instructions and aggressive inlining. Binary is production-ready." -ForegroundColor White
    Write-Host "  Suggestions:" -ForegroundColor Cyan
    Write-Host "    - Run tests to verify functionality" -ForegroundColor Gray
    Write-Host "    - Consider adding --target-cpu=native for further optimization" -ForegroundColor Gray
}

Write-Host "═══════════════════════════════════════════════════════════════════`n" -ForegroundColor Gray

Start-Sleep -Seconds 2

# ============================================================================
# DEMO 5: Logging and Persistence
# ============================================================================

if (-not $QuickDemo) {
    Write-Host "`n[DEMO 5] Logging and Persistence" -ForegroundColor Yellow
    Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

    Write-Host "`n[INFO] The agent logs to .rawrz-chat-cache/" -ForegroundColor Cyan
    
    $cacheDir = Join-Path $PSScriptRoot ".rawrz-chat-cache"
    
    Write-Host "`n  agent.log (human-readable):" -ForegroundColor White
    Write-Host "    [12:34:56] Build | Exit: 0 | Duration: 2.3s | Decision: success (0.98)" -ForegroundColor Gray
    
    Write-Host "`n  decisions.jsonl (machine-readable):" -ForegroundColor White
    Write-Host '    {"timestamp":"...","role":"Build","exit_code":0,"decision":{...}}' -ForegroundColor Gray
    
    Write-Host "`n  last-result.json (detailed debug):" -ForegroundColor White
    Write-Host "    Full execution context, output, errors, and decision" -ForegroundColor Gray
    
    if (Test-Path $cacheDir) {
        Write-Host "`n[INFO] Cache directory exists:" -ForegroundColor Green
        Get-ChildItem $cacheDir -ErrorAction SilentlyContinue | ForEach-Object {
            Write-Host "    - $($_.Name) ($($_.Length) bytes)" -ForegroundColor Gray
        }
    } else {
        Write-Host "`n[INFO] Cache will be created on first agent run" -ForegroundColor Yellow
    }
    
    Start-Sleep -Seconds 2
}

# ============================================================================
# DEMO 6: Complete Workflow
# ============================================================================

Write-Host "`n`n[DEMO 6] Complete Autonomous Workflow" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[WORKFLOW] From zero to autonomous in 4 steps:" -ForegroundColor Cyan

Write-Host "`n  [Step 1] Download offline model (one-time, ~5 min)" -ForegroundColor White
Write-Host "    .\RawrZ-MAX-Downloader.ps1 -Model llama3.2:3b-q4_0" -ForegroundColor Gray
Write-Host "    (Downloads 2 GB GGUF from HuggingFace)" -ForegroundColor DarkGray

Write-Host "`n  [Step 2] Serve MAX model as local brain" -ForegroundColor White
Write-Host "    .\RawrZ-MAX-Downloader.ps1 -Serve -Model llama3.2:3b-q4_0 -Port 11437" -ForegroundColor Gray
Write-Host "    (100% offline, Ollama-compatible API)" -ForegroundColor DarkGray

Write-Host "`n  [Step 3] Inject agentic layer" -ForegroundColor White
Write-Host "    .\RawrZ-AgentInjector.ps1" -ForegroundColor Gray
Write-Host "    (Creates proxies for all Universal-* tools)" -ForegroundColor DarkGray

Write-Host "`n  [Step 4] Use any tool - now autonomous!" -ForegroundColor White
Write-Host "    . .\RawrZ-Agentic-Aliases.ps1" -ForegroundColor Gray
Write-Host "    Universal-Build-System MyApp Rust" -ForegroundColor Gray
Write-Host "    (Agent monitors, AI decides, auto-retry/fix)" -ForegroundColor DarkGray

Start-Sleep -Seconds 2

# ============================================================================
# SUMMARY
# ============================================================================

Write-Host "`n`n" -NoNewline
Write-Host "╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "║                        DEMO COMPLETE!                                     ║" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

Write-Host "`n[SUMMARY] What You Have:" -ForegroundColor Yellow
Write-Host "  [✓] Self-driving toolchain (agentic shim layer)" -ForegroundColor Green
Write-Host "  [✓] 100% offline AI brain (MAX GGUF models)" -ForegroundColor Green
Write-Host "  [✓] Autonomous decisions (success/retry/fix/investigate/stop)" -ForegroundColor Green
Write-Host "  [✓] Auto-retry with confidence scoring" -ForegroundColor Green
Write-Host "  [✓] Complete logging (human + machine readable)" -ForegroundColor Green
Write-Host "  [✓] Fully reversible (uninject anytime)" -ForegroundColor Green
Write-Host "  [✓] Zero cloud dependencies" -ForegroundColor Green

Write-Host "`n[ARCHITECTURE] Complete Stack:" -ForegroundColor Yellow
Write-Host "  Component 1: RawrZ-Agent.ps1 (master logic)" -ForegroundColor White
Write-Host "  Component 2: RawrZ-AgentInjector.ps1 (shim generator)" -ForegroundColor White
Write-Host "  Component 3: RawrZ-MAX-Downloader.ps1 (offline models)" -ForegroundColor White
Write-Host "  Component 4: RawrZ-ChatGPT.ps1 (4-tier fallback)" -ForegroundColor White

Write-Host "`n[INTEGRATION] How It Works:" -ForegroundColor Yellow
Write-Host "  1. User calls: Universal-Build-System MyApp Rust" -ForegroundColor Gray
Write-Host "  2. Proxy intercepts → RawrZ-Agent.ps1" -ForegroundColor Gray
Write-Host "  3. Agent detects brain: MAX (11437) or ChatGPT (11438) or Offline" -ForegroundColor Gray
Write-Host "  4. Agent executes original tool + captures output" -ForegroundColor Gray
Write-Host "  5. Agent sends context to brain for decision" -ForegroundColor Gray
Write-Host "  6. Brain responds: success/retry/fix/investigate/stop" -ForegroundColor Gray
Write-Host "  7. Agent logs everything + returns exit code" -ForegroundColor Gray
Write-Host "  8. If retry → automatic retry with backoff" -ForegroundColor Gray
Write-Host "  9. If fix → apply known fixes automatically" -ForegroundColor Gray

Write-Host "`n[BENEFITS] Why This Matters:" -ForegroundColor Yellow
Write-Host "  Before: Tool fails → Manual investigation → Manual retry" -ForegroundColor Red
Write-Host "  After:  Tool fails → AI analyzes → Auto-retry/fix → Success" -ForegroundColor Green

Write-Host "`n[NEXT STEPS] Get Started:" -ForegroundColor Yellow
if (-not (Test-Path ".\RawrZ-MAX-Downloader.ps1")) {
    Write-Host "  1. Ensure RawrZ-MAX-Downloader.ps1 is present" -ForegroundColor Gray
}
Write-Host "  2. Download model: .\RawrZ-MAX-Downloader.ps1 -Model llama3.2:3b-q4_0" -ForegroundColor Gray
Write-Host "  3. Serve model: .\RawrZ-MAX-Downloader.ps1 -Serve -Model llama3.2:3b-q4_0 -Port 11437" -ForegroundColor Gray
Write-Host "  4. Inject agents: .\RawrZ-AgentInjector.ps1" -ForegroundColor Gray
Write-Host "  5. Load aliases: . .\RawrZ-Agentic-Aliases.ps1" -ForegroundColor Gray
Write-Host "  6. Use any tool: Universal-<Tool> <args>" -ForegroundColor Gray

Write-Host "`n[SUCCESS] Your development OS is now autonomous and self-healing!" -ForegroundColor Green
Write-Host ""

