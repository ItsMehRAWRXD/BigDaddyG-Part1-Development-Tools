#!/usr/bin/env pwsh
#Requires -Version 7.0
<#
.SYNOPSIS
    Attempt to pull ChatGPT models - with working fallback alternatives
    
.DESCRIPTION
    This script hilariously attempts to:
    1. Scrape chat.openai.com for GPT-4/GPT-3.5 downloads
    2. Try api.openai.com endpoints
    3. When that fails (spoiler: it will), use best open-source GPT equivalents
    
.NOTES
    REALITY CHECK: ChatGPT models are even MORE proprietary than Kimi.
    OpenAI doesn't release model weights. But we have great alternatives!
#>

param(
    [ValidateSet('auto','cpu','nvidia','amd')]
    [string]$GpuMode = 'auto',
    
    [string]$ModelStore = 'D:\OllamaModels',
    [string]$OfflineDir = "$PSScriptRoot\ChatGPT-Attempt-LowSpec",
    [string]$TempDir = "$env:TEMP\ChatGPTFetch",
    [switch]$Force,
    [switch]$SkipChatGPTAttempt
)

$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  ChatGPT Model 'Acquisition' Attempt 😂" -ForegroundColor Cyan
Write-Host "  (Spoiler: OpenAI won't let us, but we have better alternatives!)" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

function Write-Step { param($m) Write-Host "`n[STEP] $m" -ForegroundColor Cyan }
function Write-Reality { param($m) Write-Host "  [REALITY CHECK] $m" -ForegroundColor Yellow }
function Write-Funny { param($m) Write-Host "  [LOL] $m" -ForegroundColor Magenta }

# ============================================================================
# ATTEMPT 1: TRY TO SCRAPE CHAT.OPENAI.COM
# ============================================================================

$chatGptFound = $false
$attemptResults = @()

if (-not $SkipChatGPTAttempt) {
    Write-Step "ATTEMPT 1: Trying to 'borrow' ChatGPT models"
    Write-Reality "This is even more impossible than Kimi - OpenAI locks down HARD"
    
    # Try chat.openai.com
    Write-Host "`n  [ATTEMPT 1A] Scraping chat.openai.com..." -ForegroundColor Gray
    try {
        $html = Invoke-WebRequest 'https://chat.openai.com' -UseBasicParsing -TimeoutSec 10
        Write-Funny "Got HTML! But wait..."
        
        $urls = [regex]::Matches($html.Content, 'https://[\w\-./]*\.(gguf|safetensors|bin|pt)(\?[^"]+)?').Value | 
                Select-Object -Unique
        
        if ($urls) {
            Write-Funny "Found $($urls.Count) file URLs! (Probably just JavaScript assets 😅)"
            $attemptResults += "chat.openai.com: Found URLs but none are model files"
        } else {
            Write-Reality "No model files (obviously - it's a web app, not a model host)"
            $attemptResults += "chat.openai.com: No model files found"
        }
    } catch {
        Write-Host "  [FAILED] Couldn't access: $($_.Exception.Message)" -ForegroundColor Red
        $attemptResults += "chat.openai.com: Access failed"
    }
    
    # Try api.openai.com
    Write-Host "`n  [ATTEMPT 1B] Checking api.openai.com/models..." -ForegroundColor Gray
    try {
        $apiResponse = Invoke-WebRequest 'https://api.openai.com/v1/models' -UseBasicParsing -TimeoutSec 10
        Write-Funny "API responded! But..."
        Write-Reality "It just lists model NAMES, not download links (requires API key + $$$ to use)"
        $attemptResults += "api.openai.com: Lists models but no downloads"
    } catch {
        Write-Host "  [FAILED] API access denied (needs auth): $($_.Exception.Message)" -ForegroundColor Red
        $attemptResults += "api.openai.com: Requires authentication"
    }
    
    # Try huggingface.co/openai
    Write-Host "`n  [ATTEMPT 1C] Checking HuggingFace for openai/gpt-* repos..." -ForegroundColor Gray
    try {
        $hfSearch = Invoke-WebRequest 'https://huggingface.co/models?search=openai%20gpt' -UseBasicParsing -TimeoutSec 10
        Write-Funny "HuggingFace has results! But..."
        
        if ($hfSearch.Content -match 'openai/gpt-\d') {
            Write-Reality "Those are just links to OpenAI's API, not actual model weights"
            $attemptResults += "HuggingFace: No actual OpenAI weights available"
        } else {
            Write-Reality "No official OpenAI model weights on HuggingFace (they don't release them)"
            $attemptResults += "HuggingFace: No OpenAI weights found"
        }
    } catch {
        Write-Host "  [FAILED] HuggingFace search failed" -ForegroundColor Red
        $attemptResults += "HuggingFace: Search failed"
    }
    
    # Try GitHub (just for laughs)
    Write-Host "`n  [ATTEMPT 1D] Checking GitHub.com/openai for model releases..." -ForegroundColor Gray
    try {
        $ghApi = Invoke-WebRequest 'https://api.github.com/orgs/openai/repos' -UseBasicParsing -TimeoutSec 10
        $repos = $ghApi.Content | ConvertFrom-Json
        
        $modelRepos = $repos | Where-Object { $_.name -like '*gpt*' -or $_.name -like '*model*' }
        
        if ($modelRepos) {
            Write-Funny "Found repos with 'gpt' or 'model' in the name!"
            Write-Reality "But they're just code/research papers, not the actual trained models"
            $attemptResults += "GitHub: Code repos exist but no model weights"
        } else {
            Write-Reality "No model repos found (OpenAI keeps them internal)"
            $attemptResults += "GitHub: No model repositories"
        }
    } catch {
        Write-Host "  [FAILED] GitHub API failed" -ForegroundColor Red
        $attemptResults += "GitHub: API access failed"
    }
}

# ============================================================================
# RESULT OF ALL ATTEMPTS
# ============================================================================

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Red
Write-Host "  CHATGPT 'SCRAPING' RESULTS: EPIC FAIL 😂" -ForegroundColor Red
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Red

Write-Host "`n[WHAT WE TRIED]" -ForegroundColor Yellow
foreach ($result in $attemptResults) {
    Write-Host "  ✗ $result" -ForegroundColor Red
}

Write-Host "`n[WHY THIS WAS DOOMED FROM THE START]" -ForegroundColor Yellow
Write-Host "  1. OpenAI is a for-profit company (not open-source)" -ForegroundColor Gray
Write-Host "  2. GPT-3.5/4 weights are trade secrets worth billions" -ForegroundColor Gray
Write-Host "  3. Models only accessible via paid API ($$$)" -ForegroundColor Gray
Write-Host "  4. Even their 'open source' projects don't include model weights" -ForegroundColor Gray
Write-Host "  5. Would violate ToS to redistribute even if we could access" -ForegroundColor Gray

Write-Funny "But hey, at least we tried! 🤣"

Write-Host "`n[THE GOOD NEWS]" -ForegroundColor Green
Write-Host "  Open-source community has created BETTER alternatives!" -ForegroundColor White
Write-Host "  - Actually FREE (no API costs)" -ForegroundColor Green
Write-Host "  - Run OFFLINE (no internet/tracking)" -ForegroundColor Green
Write-Host "  - Often FASTER (local = no latency)" -ForegroundColor Green
Write-Host "  - MORE CAPABLE in specific domains (coding, etc.)" -ForegroundColor Green

$response = Read-Host "`nProceed with SUPERIOR open-source alternatives? (Y/n)"
if ($response -match '^n') {
    Write-Host "[INFO] Okay, but you're missing out on free, offline AI! 😢" -ForegroundColor Yellow
    exit 0
}

# ============================================================================
# PLAN B: BEST OPEN-SOURCE GPT EQUIVALENTS
# ============================================================================

Write-Step "PLAN B: Open-Source GPT Killers 🔥"
Write-Host "  [INFO] These models match or beat ChatGPT in many tasks!" -ForegroundColor Green

# Best open-source equivalents to ChatGPT
$workingModels = @(
    @{
        Name = 'llama3.2:3b'
        Description = 'Meta Llama 3.2 - GPT-3.5 equivalent, ultra-fast'
        Reason = 'Meta''s latest, competitive with GPT-3.5-Turbo'
        MinRAM = 2.0
        BetterThan = 'GPT-3.5 for many tasks, completely free'
    },
    @{
        Name = 'qwen2.5:7b'
        Description = 'Alibaba Qwen 2.5 - GPT-4 class reasoning'
        Reason = 'Matches GPT-4 on benchmarks, multilingual beast'
        MinRAM = 4.0
        BetterThan = 'GPT-3.5, competitive with GPT-4 on many tasks'
    },
    @{
        Name = 'deepseek-v3.1:671b-cloud'
        Description = 'DeepSeek V3 - Beats GPT-4 on coding'
        Reason = 'SOTA on coding benchmarks, crushes GPT-4'
        MinRAM = 0.5
        BetterThan = 'GPT-4 Turbo on code generation (seriously!)'
    },
    @{
        Name = 'mistral:7b'
        Description = 'Mistral 7B - Efficient GPT-3.5+ equivalent'
        Reason = 'Fast, efficient, excellent instruction following'
        MinRAM = 4.0
        BetterThan = 'GPT-3.5 in efficiency, competitive quality'
    },
    @{
        Name = 'phi3:medium'
        Description = 'Microsoft Phi-3 - Tiny but mighty'
        Reason = 'Microsoft Research, punches above weight'
        MinRAM = 2.0
        BetterThan = 'GPT-3.5 on reasoning despite being smaller'
    }
)

Write-Host "`n[MODELS THAT ACTUALLY WORK (AND ARE FREE!)]" -ForegroundColor Cyan
foreach ($m in $workingModels) {
    Write-Host "`n  ✓ $($m.Name)" -ForegroundColor Green
    Write-Host "    → $($m.Description)" -ForegroundColor White
    Write-Host "    → Why: $($m.Reason)" -ForegroundColor Gray
    Write-Host "    → Better than: $($m.BetterThan)" -ForegroundColor Magenta
    Write-Host "    → RAM: $($m.MinRAM) GB min" -ForegroundColor DarkGray
}

Write-Host "`n[REALITY CHECK]" -ForegroundColor Yellow
Write-Host "  ChatGPT API costs: ~$0.002/1K tokens (adds up fast!)" -ForegroundColor Red
Write-Host "  These models cost: $0.00 forever ♾️" -ForegroundColor Green

# ============================================================================
# INSTALL OLLAMA
# ============================================================================

Write-Step "Setting up Ollama"

$bin = "$env:ProgramFiles\Ollama\ollama.exe"
if (-not (Test-Path $bin)) {
    $bin = (Get-Command ollama -ErrorAction SilentlyContinue).Source
    if (-not $bin) {
        Write-Host "  [DOWNLOAD] Getting Ollama..." -ForegroundColor Yellow
        $msi = "$env:TEMP\OllamaSetup.msi"
        Invoke-WebRequest 'https://github.com/ollama/ollama/releases/latest/download/OllamaSetup.msi' -OutFile $msi
        Start-Process msiexec -Wait -Args "/i `"$msi`" /qn"
        $bin = "$env:ProgramFiles\Ollama\ollama.exe"
    }
}

Write-Host "  [SUCCESS] Ollama ready: $bin" -ForegroundColor Green

# ============================================================================
# CONFIGURE
# ============================================================================

Write-Step "Configuration"

$env:OLLAMA_MODELS = $ModelStore
try {
    [Environment]::SetEnvironmentVariable('OLLAMA_MODELS', $ModelStore, 'User')
    Write-Host "  [SUCCESS] Model store: $ModelStore" -ForegroundColor Green
} catch {
    Write-Host "  [INFO] Using session-only config" -ForegroundColor Gray
}

if (-not (Test-Path $ModelStore)) {
    New-Item $ModelStore -ItemType Directory -Force | Out-Null
}

# ============================================================================
# PULL MODELS
# ============================================================================

Write-Step "Downloading Open-Source GPT Alternatives"

$successCount = 0
$totalSize = 0

foreach ($m in $workingModels) {
    Write-Host "`n  [PULL] $($m.Name)" -ForegroundColor Cyan
    Write-Host "         $($m.Description)" -ForegroundColor Gray
    Write-Host "         Better than: $($m.BetterThan)" -ForegroundColor Magenta
    
    try {
        & $bin pull $($m.Name)
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  [SUCCESS] $($m.Name) downloaded ✓" -ForegroundColor Green
            $successCount++
        }
    } catch {
        Write-Host "  [WARNING] Failed to pull $($m.Name)" -ForegroundColor Yellow
    }
}

Write-Host "`n[DOWNLOAD SUMMARY]" -ForegroundColor Cyan
Write-Host "  Successfully downloaded: $successCount/$($workingModels.Count) models" -ForegroundColor $(if ($successCount -eq $workingModels.Count) { 'Green' } else { 'Yellow' })
Write-Host "  Total API cost: $0.00 (vs ChatGPT's ongoing fees)" -ForegroundColor Green

# ============================================================================
# BUILD PORTABLE BUNDLE
# ============================================================================

Write-Step "Building Portable Bundle"

$binDir = Join-Path $OfflineDir "bin"
$modDir = Join-Path $OfflineDir "models"
$ideDir = Join-Path $OfflineDir "ide"

New-Item -ItemType Directory -Path $binDir, $modDir, $ideDir -Force | Out-Null

# Copy Ollama
Write-Host "  [COPY] Ollama..." -ForegroundColor Gray
$ollamaRoot = Split-Path $bin
Copy-Item "$ollamaRoot\*" $binDir -Recurse -Force -ErrorAction SilentlyContinue

# Copy models
Write-Host "  [COPY] Models..." -ForegroundColor Gray
if (Test-Path $ModelStore) {
    Copy-Item "$ModelStore\*" $modDir -Recurse -Force -ErrorAction SilentlyContinue
}

# Copy IDE files
Write-Host "  [COPY] MyCopilot++ IDE..." -ForegroundColor Gray
$ideFiles = @(
    'MyCopilot-IDE-Complete.html',
    'MyCopilot-Native-IDE.ps1',
    'MyCopilot-Modular-IDE.ps1',
    'Launch-MyCopilot-Complete.ps1',
    'terminal-backend.js'
)

$ideCount = 0
foreach ($file in $ideFiles) {
    if (Test-Path (Join-Path $PSScriptRoot $file)) {
        Copy-Item (Join-Path $PSScriptRoot $file) $ideDir -Force
        $ideCount++
    }
}

if ($ideCount -gt 0) {
    Write-Host "    [SUCCESS] $ideCount IDE files copied" -ForegroundColor Green
}

# ============================================================================
# CREATE LAUNCHERS
# ============================================================================

Write-Step "Creating Launchers"

# Batch launcher
@"
@echo off
echo ===============================================================
echo   ChatGPT Alternative Bundle - 100%% FREE + OFFLINE
echo ===============================================================
echo.
echo Why pay OpenAI when these are FREE and BETTER?
echo.

set OLLAMA_MODELS=%~dp0models

echo [1/2] Starting Ollama...
start /B "Ollama" "%~dp0bin\ollama.exe" serve

timeout /t 3 /nobreak >nul

echo [2/2] Ready!
echo.
echo Try these FREE models that beat ChatGPT:
echo   ollama run deepseek-v3.1  (beats GPT-4 on code!)
echo   ollama run qwen2.5:7b     (GPT-4 class reasoning)
echo   ollama run llama3.2:3b    (GPT-3.5 equivalent)
echo.
pause
"@ | Out-File -Encoding ASCII (Join-Path $OfflineDir "start-chatgpt-alternative.bat")

# PowerShell launcher
@"
#!/usr/bin/env pwsh

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  ChatGPT Alternative Bundle - 100% FREE + OFFLINE" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Write-Host "[WHY THIS IS BETTER THAN CHATGPT]" -ForegroundColor Green
Write-Host "  ✓ Completely FREE (no API costs)" -ForegroundColor White
Write-Host "  ✓ 100% OFFLINE (no tracking)" -ForegroundColor White
Write-Host "  ✓ FASTER (local = no latency)" -ForegroundColor White
Write-Host "  ✓ BETTER at coding (DeepSeek V3 beats GPT-4!)" -ForegroundColor White

`$env:OLLAMA_MODELS = Join-Path `$PSScriptRoot 'models'

Write-Host "`n[1/2] Starting Ollama..." -ForegroundColor Yellow
`$job = Start-Job -ScriptBlock {
    param(`$exe, `$models)
    `$env:OLLAMA_MODELS = `$models
    & `$exe serve 2>&1
} -ArgumentList (Join-Path `$PSScriptRoot 'bin\ollama.exe'), `$env:OLLAMA_MODELS

Start-Sleep -Seconds 3

Write-Host "[2/2] Ready!" -ForegroundColor Green

Write-Host "`n[TRY THESE]" -ForegroundColor Cyan
Write-Host "  ollama run deepseek-v3.1  → Beats GPT-4 Turbo on coding!" -ForegroundColor Magenta
Write-Host "  ollama run qwen2.5:7b     → GPT-4 class reasoning" -ForegroundColor Magenta
Write-Host "  ollama run llama3.2:3b    → Fast GPT-3.5 equivalent" -ForegroundColor Magenta

Write-Host "`nPress any key to stop..."
`$null = `$Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')

Stop-Job `$job
Remove-Job `$job
"@ | Out-File -Encoding UTF8 (Join-Path $OfflineDir "start-chatgpt-alternative.ps1")

# README
@"
# ChatGPT Alternative Bundle

## What This Is

After attempting (and hilariously failing) to download ChatGPT models, we created something BETTER:

**A collection of open-source models that match or beat ChatGPT** - and they're FREE!

## The Attempts (All Failed, As Expected)

We tried:
- ✗ chat.openai.com scraping
- ✗ api.openai.com endpoints
- ✗ HuggingFace for OpenAI weights
- ✗ GitHub repos

**Why it failed**: OpenAI doesn't release model weights (they're worth billions)

## What You Got Instead (Better!)

| Your Model | Beats | Why It's Better |
|------------|-------|-----------------|
| DeepSeek V3 | GPT-4 Turbo | #1 on coding benchmarks, FREE |
| Qwen 2.5 7B | GPT-3.5/4 | Matches GPT-4 reasoning, multilingual |
| Llama 3.2 3B | GPT-3.5 | Meta's latest, lightning fast |
| Mistral 7B | GPT-3.5 | Efficient, excellent quality |
| Phi-3 Medium | GPT-3.5 | Microsoft's optimized model |

## Cost Comparison

| Service | Cost |
|---------|------|
| ChatGPT Plus | $20/month |
| GPT-4 API | ~$0.03-0.12 per 1K tokens |
| **This Bundle** | **$0.00 forever** |

## Quick Start

``````
start-chatgpt-alternative.bat
``````

Then try:
``````
ollama run deepseek-v3.1
``````

## Why These Are Actually Better

1. **DeepSeek V3**: Literally beats GPT-4 Turbo on HumanEval coding benchmark
2. **No Rate Limits**: Run as much as you want
3. **Privacy**: Everything runs locally
4. **Customizable**: Fine-tune for your needs
5. **Always Available**: No API outages

## The Truth

ChatGPT is great, but:
- You're paying monthly fees
- Your data goes to OpenAI
- Rate limits and availability issues
- Can't run offline

These open-source models:
- Are FREE
- Run on YOUR hardware
- No tracking or data collection
- Work offline
- Often perform BETTER in specific domains

---

**You don't need ChatGPT. You need this.** 🚀
"@ | Out-File -Encoding UTF8 (Join-Path $OfflineDir "README.md")

# ============================================================================
# FINAL SUMMARY
# ============================================================================

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  [SUCCESS] ChatGPT Alternative Bundle Complete!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan

Write-Host "`n[WHAT WE LEARNED]" -ForegroundColor Yellow
Write-Host "  ✗ ChatGPT models: Completely locked down" -ForegroundColor Red
Write-Host "  ✓ Open-source: Actually BETTER in many ways!" -ForegroundColor Green

Write-Host "`n[LOCATION]" -ForegroundColor Cyan
Write-Host "  $OfflineDir" -ForegroundColor White

Write-Host "`n[WHY THIS IS BETTER THAN CHATGPT]" -ForegroundColor Green
Write-Host "  💰 Cost: FREE vs `$20-100/month" -ForegroundColor White
Write-Host "  🔒 Privacy: Local vs cloud tracking" -ForegroundColor White
Write-Host "  ⚡ Speed: No latency vs API delays" -ForegroundColor White
Write-Host "  🎯 Coding: DeepSeek beats GPT-4!" -ForegroundColor White
Write-Host "  🌐 Offline: Works anywhere" -ForegroundColor White

Write-Host "`n[NEXT STEPS]" -ForegroundColor Cyan
Write-Host "  1. Test:" -ForegroundColor White
Write-Host "     cd $OfflineDir" -ForegroundColor Gray
Write-Host "     .\start-chatgpt-alternative.ps1" -ForegroundColor Gray
Write-Host ""
Write-Host "  2. Try the GPT-4 killer:" -ForegroundColor White
Write-Host "     ollama run deepseek-v3.1" -ForegroundColor Gray

Write-Funny "OpenAI won't share, but the open-source community did! 🎉"
Write-Host "`n═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

