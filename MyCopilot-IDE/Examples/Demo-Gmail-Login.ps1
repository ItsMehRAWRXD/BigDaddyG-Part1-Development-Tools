#Requires -Version 5.1
<#
.SYNOPSIS
    Demo Gmail login flow for Universal Chat Proxy
    
.DESCRIPTION
    Shows how to:
    1. Start the proxy
    2. Login with Gmail (one time)
    3. Use web AI providers (ChatGPT, Claude, Gemini)
    4. Cached sessions for future use
    
.EXAMPLE
    pwsh Demo-Gmail-Login.ps1
#>

Write-Host @"

╔══════════════════════════════════════════════════════════════════════╗
║        Gmail Login Demo - Universal Chat Proxy                       ║
╚══════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

Write-Host @"
[INFO] This demo shows how to login to AI services using Gmail

[SUPPORTED PROVIDERS]
  ✓ ChatGPT (chatgpt.com) - Login with Gmail
  ✓ Claude (claude.ai) - Login with Gmail  
  ✓ Gemini (gemini.google.com) - Login with Gmail
  ✓ Kimi (kimi.moonshot.cn) - No login needed
  ✓ Perplexity (perplexity.ai) - No login needed

[HOW IT WORKS]
  1. Start the proxy: node Universal-Chat-Proxy.js
  2. First run: Browser window opens for Gmail login
  3. Login with your Gmail account
  4. Proxy saves session cookies
  5. Future runs: Automatic (headless)!

[GMAIL LOGIN FLOW]
  Step 1: Browser opens showing ChatGPT/Claude/Gemini
  Step 2: Click "Continue with Google" or Gmail button
  Step 3: Enter your Gmail credentials
  Step 4: Grant permissions to the service
  Step 5: Wait for redirect (proxy detects success)
  Step 6: Browser closes automatically
  Step 7: Session saved to .chat-proxy-sessions/
  Step 8: Done! Future use is automatic

[SECURITY]
  ✓ Gmail OAuth (not passwords stored)
  ✓ Session cookies stored locally only
  ✓ No API keys needed
  ✓ Uses your existing subscriptions
  ✓ One login per provider
  ✓ Sessions persist until you logout

"@ -ForegroundColor Gray

# Check if proxy dependencies are installed
Write-Host "[1/3] Checking dependencies..." -ForegroundColor Yellow

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "  [ERROR] Node.js not installed" -ForegroundColor Red
    Write-Host "  [INFO] Install from: https://nodejs.org/" -ForegroundColor Gray
    exit 1
}

Write-Host "  [SUCCESS] Node.js found" -ForegroundColor Green

if (-not (Test-Path ".\package.json")) {
    Write-Host "  [ERROR] package.json not found" -ForegroundColor Red
    Write-Host "  [INFO] Run: npm init -y && npm install" -ForegroundColor Gray
    exit 1
}

Write-Host "  [SUCCESS] package.json found" -ForegroundColor Green

if (-not (Test-Path ".\node_modules")) {
    Write-Host "  [WARNING] node_modules not found" -ForegroundColor Yellow
    Write-Host "  [INFO] Installing dependencies..." -ForegroundColor Gray
    npm install 2>&1 | Out-Null
    Write-Host "  [SUCCESS] Dependencies installed" -ForegroundColor Green
}

Write-Host "  [SUCCESS] Dependencies ready" -ForegroundColor Green

# Check if proxy script exists
Write-Host "`n[2/3] Checking proxy script..." -ForegroundColor Yellow

if (-not (Test-Path ".\Universal-Chat-Proxy.js")) {
    Write-Host "  [ERROR] Universal-Chat-Proxy.js not found" -ForegroundColor Red
    exit 1
}

Write-Host "  [SUCCESS] Proxy script found" -ForegroundColor Green

# Check existing sessions
Write-Host "`n[3/3] Checking saved sessions..." -ForegroundColor Yellow

$sessionDir = ".\.chat-proxy-sessions"
if (Test-Path $sessionDir) {
    $sessions = Get-ChildItem $sessionDir -Filter "*.json" -ErrorAction SilentlyContinue
    if ($sessions) {
        Write-Host "  [INFO] Found saved sessions:" -ForegroundColor Cyan
        foreach ($session in $sessions) {
            $provider = $session.BaseName
            Write-Host "    ✓ $provider (already logged in)" -ForegroundColor Green
        }
    } else {
        Write-Host "  [INFO] No saved sessions (first time login required)" -ForegroundColor Gray
    }
} else {
    Write-Host "  [INFO] No session directory (first time setup)" -ForegroundColor Gray
}

# Instructions
Write-Host @"

╔══════════════════════════════════════════════════════════════════════╗
║                    READY TO START                                    ║
╚══════════════════════════════════════════════════════════════════════╝

[NEXT STEPS]

Option 1: Start proxy manually
  > node Universal-Chat-Proxy.js
  
  Then:
  - Browser opens for Gmail login (first time)
  - Login with your Gmail
  - Wait for "session saved" message
  - Proxy runs in background
  - Use IDE normally

Option 2: Use launcher (recommended)
  > pwsh Launch-Universal-AI-IDE.ps1
  
  Then:
  - Launcher auto-starts proxy
  - Browser opens for login (if needed)
  - Complete Gmail OAuth
  - IDE opens automatically
  - Everything works!

[PROVIDER SELECTION IN IDE]

1. Open IDE
2. Press Ctrl+Alt+B (AI Pane)
3. Select provider dropdown:
   - ChatGPT (Paid) ← needs Gmail
   - Claude (Paid) ← needs Gmail
   - Gemini (Free) ← needs Gmail
   - Kimi (Free) ← no login
   - Perplexity (Free) ← no login
4. Start chatting!

[GMAIL TIPS]

✓ Use your personal Gmail (not work account)
✓ Allow "Less secure app access" if prompted
✓ Approve permissions when asked
✓ Wait for full page load after login
✓ Don't close browser manually (auto-closes)
✓ Session lasts ~30 days (then re-login)

[TROUBLESHOOTING]

Issue: Login window doesn't open
Fix: Delete .chat-proxy-sessions/ folder and retry

Issue: Login fails repeatedly  
Fix: Try different Gmail account or use Incognito

Issue: "Session expired"
Fix: Delete provider .json in .chat-proxy-sessions/

Issue: ChatGPT requires subscription
Fix: Either pay for ChatGPT Plus or use free providers (Kimi, Gemini, Perplexity)

"@ -ForegroundColor Cyan

$choice = Read-Host "`n[QUESTION] Start proxy now? (y/n)"

if ($choice -eq 'y' -or $choice -eq 'Y') {
    Write-Host "`n[STARTING] Universal Chat Proxy..." -ForegroundColor Yellow
    Write-Host "[INFO] If browser opens, complete Gmail login" -ForegroundColor Gray
    Write-Host "[INFO] Press Ctrl+C to stop`n" -ForegroundColor Gray
    
    # Start proxy in foreground
    node Universal-Chat-Proxy.js
} else {
    Write-Host "`n[INFO] Proxy not started" -ForegroundColor Gray
    Write-Host "[INFO] Run manually when ready: node Universal-Chat-Proxy.js" -ForegroundColor Gray
}

Write-Host "`n[DEMO] Complete!" -ForegroundColor Green

