#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Demo: Self-Narrating Development OS
.DESCRIPTION
    Demonstrates Layer 7 (Narrative Intelligence) in action.
    Watch as your OS explains every action it takes in plain English!
#>

param(
    [switch]$QuickDemo
)

$ErrorActionPreference = 'Stop'

Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║           SELF-NARRATING DEVELOPMENT OS DEMO                              ║
║                                                                           ║
║  Your toolchain now explains itself as it works!                          ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# ============================================================================
# DEMO 1: Basic ChatGPT Brain
# ============================================================================

Write-Host "`n[DEMO 1] RawrZ-ChatGPT Multi-Brain AI" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] Testing AI brain with simple query..." -ForegroundColor Cyan

& .\RawrZ-ChatGPT.ps1 -Prompt "What is fibonacci?" 

Start-Sleep -Seconds 2

Write-Host "`n[INFO] Testing code generation..." -ForegroundColor Cyan

& .\RawrZ-ChatGPT.ps1 -Prompt "Write a hello world in rust"

Start-Sleep -Seconds 2

if (-not $QuickDemo) {
    Write-Host "`n[INFO] Testing streaming mode..." -ForegroundColor Cyan
    & .\RawrZ-ChatGPT.ps1 -Prompt "Tell me a programming joke" -Stream
    
    Start-Sleep -Seconds 2
}

# ============================================================================
# DEMO 2: Narrated Compilation
# ============================================================================

Write-Host "`n`n[DEMO 2] Narrated Compilation" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

# Create a test file
$testDir = Join-Path $PSScriptRoot "demo-narration"
if (-not (Test-Path $testDir)) {
    New-Item -ItemType Directory -Path $testDir | Out-Null
}

$testFile = Join-Path $testDir "hello.py"
@"
def greet(name):
    return f"Hello, {name}!"

result = greet("RawrZ")
print(result)
"@ | Set-Content $testFile

Write-Host "`n[INFO] Created test file: $testFile" -ForegroundColor Cyan
Write-Host "[INFO] Compiling with narration..." -ForegroundColor Cyan

& .\RawrZ-Narrator.ps1 -Event Compile -Project "HelloDemo" -Language "Python" -Script {
    python -m py_compile $testFile
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[SUCCESS] Compilation successful!" -ForegroundColor Green
    }
}

Start-Sleep -Seconds 2

# ============================================================================
# DEMO 3: Narrated Execution
# ============================================================================

Write-Host "`n`n[DEMO 3] Narrated Execution" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] Executing with narration..." -ForegroundColor Cyan

& .\RawrZ-Narrator.ps1 -Event Run -Project "HelloDemo" -Language "Python" -Script {
    python $testFile
}

Start-Sleep -Seconds 2

# ============================================================================
# DEMO 4: Narrated Build
# ============================================================================

Write-Host "`n`n[DEMO 4] Narrated Build Process" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[INFO] Simulating build with narration..." -ForegroundColor Cyan

& .\RawrZ-Narrator.ps1 -Event Build -Project "MultiFile" -Language "Python" -Script {
    Write-Host "[BUILD] Step 1: Compiling main.py" -ForegroundColor Gray
    Start-Sleep -Milliseconds 500
    Write-Host "[BUILD] Step 2: Compiling utils.py" -ForegroundColor Gray
    Start-Sleep -Milliseconds 500
    Write-Host "[BUILD] Step 3: Linking modules" -ForegroundColor Gray
    Start-Sleep -Milliseconds 500
    Write-Host "[BUILD] Step 4: Creating executable" -ForegroundColor Gray
    Start-Sleep -Milliseconds 500
    Write-Host "[SUCCESS] Build complete!" -ForegroundColor Green
}

Start-Sleep -Seconds 2

# ============================================================================
# DEMO 5: Integration with Existing Tools
# ============================================================================

Write-Host "`n`n[DEMO 5] Integration with Existing Toolchain" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

Write-Host "`n[SIMULATION] How Layer 7 integrates:" -ForegroundColor Cyan

Write-Host "`n  [LAYER 1] Compilation happens" -ForegroundColor White
Write-Host "    Pure-Python-Compiler.ps1 compiles code" -ForegroundColor Gray
Write-Host "    → Narrator explains: 'Python compiler transformed source...'" -ForegroundColor Magenta

Write-Host "`n  [LAYER 2] Build system runs" -ForegroundColor White
Write-Host "    Universal-Build-System.ps1 orchestrates build" -ForegroundColor Gray
Write-Host "    → Narrator explains: 'Build completed successfully...'" -ForegroundColor Magenta

Write-Host "`n  [LAYER 3] Cache kicks in" -ForegroundColor White
Write-Host "    SmartCompilerCache.ps1 skips unchanged files" -ForegroundColor Gray
Write-Host "    → Narrator explains: 'Cache hit! Saved 10 seconds...'" -ForegroundColor Magenta

Write-Host "`n  [LAYER 4] Metrics collected" -ForegroundColor White
Write-Host "    Cursor hooks track duration" -ForegroundColor Gray
Write-Host "    → Narrator explains: 'Build took 2.3s, faster than average...'" -ForegroundColor Magenta

Write-Host "`n  [LAYER 5] Adaptive controller decides" -ForegroundColor White
Write-Host "    Adaptive-Compilation-Controller.ps1 chooses strategy" -ForegroundColor Gray
Write-Host "    → Narrator explains: 'Switched to parallel mode due to...'" -ForegroundColor Magenta

Write-Host "`n  [LAYER 6] Meta-compiler generates" -ForegroundColor White
Write-Host "    Meta-Compiler-Generator.ps1 creates new compiler" -ForegroundColor Gray
Write-Host "    → Narrator explains: 'Generated Rust compiler in 5 minutes...'" -ForegroundColor Magenta

Write-Host "`n  [LAYER 7] AI narrates everything" -ForegroundColor Magenta
Write-Host "    RawrZ-ChatGPT provides intelligence" -ForegroundColor Gray
Write-Host "    RawrZ-Narrator wraps all events" -ForegroundColor Gray

# ============================================================================
# DEMO 6: ChatGPT Server Mode (Quick Test)
# ============================================================================

if (-not $QuickDemo) {
    Write-Host "`n`n[DEMO 6] ChatGPT Server Mode" -ForegroundColor Yellow
    Write-Host "════════════════════════════════════════════════════════════════════" -ForegroundColor Gray

    Write-Host "`n[INFO] Starting ChatGPT server in background..." -ForegroundColor Cyan
    
    $serverJob = Start-Job -ScriptBlock {
        Set-Location $using:PSScriptRoot
        & .\RawrZ-ChatGPT.ps1 -Serve -Port 11438
    }
    
    Start-Sleep -Seconds 3
    
    Write-Host "[INFO] Testing server endpoint..." -ForegroundColor Cyan
    
    try {
        $body = @{
            messages = @(
                @{role = "user"; content = "Say hello to RawrZ!"}
            )
        } | ConvertTo-Json -Depth 5
        
        $response = Invoke-RestMethod -Uri "http://localhost:11438/v1/chat/completions" `
            -Method Post -Body $body -ContentType "application/json"
        
        Write-Host "`n[SERVER RESPONSE]" -ForegroundColor Green
        Write-Host $response.choices[0].message.content -ForegroundColor White
    }
    catch {
        Write-Warning "Server test failed: $_"
    }
    finally {
        Write-Host "`n[INFO] Stopping server..." -ForegroundColor Gray
        Stop-Job $serverJob
        Remove-Job $serverJob
    }
}

# ============================================================================
# SUMMARY
# ============================================================================

Write-Host "`n`n" -NoNewline
Write-Host "╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "║                        DEMO COMPLETE!                                     ║" -ForegroundColor Cyan
Write-Host "║                                                                           ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

Write-Host "`n[SUMMARY] Layer 7 Capabilities:" -ForegroundColor Yellow
Write-Host "  [✓] Multi-brain AI (OpenAI → Ollama → Scripted)" -ForegroundColor Green
Write-Host "  [✓] Real-time event narration" -ForegroundColor Green
Write-Host "  [✓] ChatGPT-compatible REST API" -ForegroundColor Green
Write-Host "  [✓] Streaming support" -ForegroundColor Green
Write-Host "  [✓] Graceful degradation" -ForegroundColor Green
Write-Host "  [✓] UDP broadcast to listeners" -ForegroundColor Green

Write-Host "`n[ECOSYSTEM] Complete 7-Layer Self-Narrating OS:" -ForegroundColor Yellow
Write-Host "  LAYER 1: Language Core (36 compilers)" -ForegroundColor White
Write-Host "  LAYER 2: Toolchain Core (build/test/lint/debug)" -ForegroundColor White
Write-Host "  LAYER 3: Infrastructure Core (cache/parallel/distributed)" -ForegroundColor White
Write-Host "  LAYER 4: Observability Core (hooks/logs/metrics)" -ForegroundColor White
Write-Host "  LAYER 5: Autonomy Core (adaptive/learning)" -ForegroundColor White
Write-Host "  LAYER 6: Meta-Compilation Core (factory/execution/debugging)" -ForegroundColor White
Write-Host "  LAYER 7: Narrative Intelligence (AI brain/narrator)" -ForegroundColor Magenta

Write-Host "`n[INFO] Usage Examples:" -ForegroundColor Cyan
Write-Host "  Chat:    .\RawrZ-ChatGPT.ps1 -Prompt 'your question'" -ForegroundColor Gray
Write-Host "  Narrate: .\RawrZ-Narrator.ps1 -Event Build -Script { ... }" -ForegroundColor Gray
Write-Host "  Server:  .\RawrZ-ChatGPT.ps1 -Serve" -ForegroundColor Gray
Write-Host "  Listen:  .\RawrZ-Narrator.ps1 -Serve" -ForegroundColor Gray

Write-Host "`n[SUCCESS] Your OS now explains itself as it works!" -ForegroundColor Green
Write-Host ""

# Cleanup
if (Test-Path $testDir) {
    Write-Host "[CLEANUP] Removing demo files..." -ForegroundColor Gray
    Remove-Item $testDir -Recurse -Force
}

Write-Host "`n[SUCCESS] Self-narrating OS demo complete!`n" -ForegroundColor Green

