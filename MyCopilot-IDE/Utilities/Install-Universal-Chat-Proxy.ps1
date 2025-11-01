#Requires -Version 5.1
<#
.SYNOPSIS
    Installs Universal Chat Proxy for Cursor IDE
    
.DESCRIPTION
    - Installs Node.js dependencies (puppeteer, express, etc.)
    - Configures Cursor settings.json
    - Creates desktop shortcuts
    - Tests the proxy
    
.EXAMPLE
    pwsh Install-Universal-Chat-Proxy.ps1
#>

param(
    [ValidateSet('chatgpt','claude','kimi','gemini','perplexity')]
    [string]$DefaultProvider = 'chatgpt',
    
    [switch]$SkipCursorConfig,
    
    [switch]$TestOnly
)

$ErrorActionPreference = 'Stop'

function Write-Step { 
    param($Message) 
    Write-Host "`n[$([char]0x2713)] $Message" -ForegroundColor Cyan 
}

function Write-Success { 
    param($Message) 
    Write-Host "  [SUCCESS] $Message" -ForegroundColor Green 
}

function Write-Info { 
    param($Message) 
    Write-Host "  [INFO] $Message" -ForegroundColor Gray 
}

function Write-Warning { 
    param($Message) 
    Write-Host "  [WARNING] $Message" -ForegroundColor Yellow 
}

function Write-Error2 { 
    param($Message) 
    Write-Host "  [ERROR] $Message" -ForegroundColor Red 
}

Write-Host @"

╔══════════════════════════════════════════════════════════════════════╗
║        Universal Chat Proxy Installer                                ║
║        Use your paid ChatGPT, Claude in Cursor - NO API KEYS!        ║
╚══════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# ──────────────── 1. Check Node.js ────────────────
Write-Step "Checking Node.js installation"

$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
    Write-Error2 "Node.js not found!"
    Write-Info "Download from: https://nodejs.org/"
    Write-Info "Or run: winget install OpenJS.NodeJS"
    exit 1
}

$nodeVersion = & node --version
Write-Success "Node.js $nodeVersion found"

# ──────────────── 2. Install dependencies ────────────────
if (-not $TestOnly) {
    Write-Step "Installing Node.js dependencies"
    Write-Info "This will download puppeteer (~300MB) - please wait..."
    
    Set-Location $PSScriptRoot
    
    try {
        $output = & npm install 2>&1
        if ($LASTEXITCODE -ne 0) {
            throw "npm install failed"
        }
        Write-Success "Dependencies installed"
    } catch {
        Write-Error2 "Failed to install dependencies: $_"
        exit 1
    }
}

# ──────────────── 3. Configure Cursor ────────────────
if (-not $SkipCursorConfig) {
    Write-Step "Configuring Cursor IDE"
    
    $cursorSettings = "$env:APPDATA\Cursor\User\settings.json"
    
    if (Test-Path $cursorSettings) {
        try {
            $settings = Get-Content $cursorSettings -Raw | ConvertFrom-Json
            
            # Update Multi-AI settings
            $settings | Add-Member -NotePropertyName 'multiAI.preferredAI' -NotePropertyValue 'custom' -Force
            $settings | Add-Member -NotePropertyName 'multiAI.serverUrl' -NotePropertyValue 'http://localhost:3030/v1' -Force
            $settings | Add-Member -NotePropertyName 'multiAI.apiKey' -NotePropertyValue 'not-needed' -Force
            $settings | Add-Member -NotePropertyName 'multiAI.model' -NotePropertyValue $DefaultProvider -Force
            
            # Save
            $settings | ConvertTo-Json -Depth 100 | Set-Content $cursorSettings -Encoding UTF8
            
            Write-Success "Cursor configured for: $DefaultProvider"
            Write-Info "Settings: $cursorSettings"
        } catch {
            Write-Warning "Could not update Cursor settings automatically"
            Write-Info "Please add manually to settings.json:"
            Write-Host @"
  
  "multiAI.preferredAI": "custom",
  "multiAI.serverUrl": "http://localhost:3030/v1",
  "multiAI.apiKey": "not-needed",
  "multiAI.model": "$DefaultProvider"
"@ -ForegroundColor White
        }
    } else {
        Write-Warning "Cursor settings.json not found"
        Write-Info "Cursor may not be installed or you need to run it once"
    }
}

# ──────────────── 4. Create launcher script ────────────────
if (-not $TestOnly) {
    Write-Step "Creating launcher scripts"
    
    # PowerShell launcher
    @'
#Requires -Version 5.1
Write-Host "`n[STARTING] Universal Chat Proxy..." -ForegroundColor Cyan
Write-Host "[INFO] First run will open browser for Gmail login" -ForegroundColor Yellow
Write-Host "[INFO] Press Ctrl+C to stop`n" -ForegroundColor Gray

Set-Location $PSScriptRoot
& node Universal-Chat-Proxy.js
'@ | Out-File -FilePath "$PSScriptRoot\Start-Proxy.ps1" -Encoding UTF8 -Force

    # Batch launcher
    @'
@echo off
echo.
echo [STARTING] Universal Chat Proxy...
echo [INFO] First run will open browser for Gmail login
echo [INFO] Press Ctrl+C to stop
echo.
node "%~dp0Universal-Chat-Proxy.js"
pause
'@ | Out-File -FilePath "$PSScriptRoot\Start-Proxy.bat" -Encoding ASCII -Force

    Write-Success "Launchers created:"
    Write-Info "  - Start-Proxy.ps1"
    Write-Info "  - Start-Proxy.bat"
}

# ──────────────── 5. Create desktop shortcut ────────────────
if (-not $TestOnly) {
    Write-Step "Creating desktop shortcut"
    
    try {
        $WshShell = New-Object -ComObject WScript.Shell
        $Shortcut = $WshShell.CreateShortcut("$env:USERPROFILE\Desktop\Universal Chat Proxy.lnk")
        $Shortcut.TargetPath = "powershell.exe"
        $Shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$PSScriptRoot\Start-Proxy.ps1`""
        $Shortcut.WorkingDirectory = $PSScriptRoot
        $Shortcut.IconLocation = "powershell.exe,0"
        $Shortcut.Description = "Universal Chat Proxy for Cursor"
        $Shortcut.Save()
        
        Write-Success "Desktop shortcut created"
    } catch {
        Write-Info "Could not create shortcut (non-critical)"
    }
}

# ──────────────── 6. Test the proxy ────────────────
Write-Step "Testing proxy startup"

try {
    # Start proxy in background
    $job = Start-Job -ScriptBlock {
        param($dir)
        Set-Location $dir
        & node Universal-Chat-Proxy.js 2>&1
    } -ArgumentList $PSScriptRoot
    
    Write-Info "Waiting for proxy to start..."
    Start-Sleep -Seconds 5
    
    # Check if it's running
    $output = Receive-Job -Job $job -ErrorAction SilentlyContinue
    
    if ($output -match 'localhost:3030') {
        Write-Success "Proxy started successfully!"
        Write-Info "Stopping test instance..."
        Stop-Job -Job $job
        Remove-Job -Job $job -Force
    } else {
        throw "Proxy did not start correctly"
    }
    
} catch {
    Write-Warning "Could not verify proxy startup: $_"
    Write-Info "Try running manually: .\Start-Proxy.ps1"
}

# ──────────────── Summary ────────────────
Write-Host @"

╔══════════════════════════════════════════════════════════════════════╗
║                    INSTALLATION COMPLETE                             ║
╚══════════════════════════════════════════════════════════════════════╝

[NEXT STEPS]

1. Start the proxy:
   .\Start-Proxy.ps1
   OR
   Double-click: Universal Chat Proxy.lnk on desktop

2. On FIRST RUN:
   - Browser window will open for Gmail login
   - Log in to ChatGPT/Claude/etc with your Gmail
   - Session is saved - future runs are automatic!

3. Use in Cursor:
   - Open Cursor IDE
   - Use AI chat normally (Ctrl+K, Ctrl+L)
   - It now uses YOUR ChatGPT subscription!

[SUPPORTED PROVIDERS]
  - chatgpt    (paid/free via chatgpt.com)
  - claude     (paid/free via claude.ai)
  - kimi       (free via kimi.moonshot.cn)
  - gemini     (free via gemini.google.com)
  - perplexity (free via perplexity.ai)

[SWITCH PROVIDERS]
  Edit Cursor settings.json:
    "multiAI.model": "chatgpt"  ← change to claude, kimi, etc.

[FILES CREATED]
  - Universal-Chat-Proxy.js  (main proxy)
  - package.json             (dependencies)
  - Start-Proxy.ps1         (launcher)
  - Start-Proxy.bat         (launcher)
  - .chat-proxy-sessions/   (saved logins)

[TROUBLESHOOTING]
  - Proxy not starting? Check Node.js version (need 16+)
  - Login issues? Delete .chat-proxy-sessions/ and retry
  - Cursor not connecting? Verify settings.json

"@ -ForegroundColor Green

Write-Host "[SUCCESS] Ready to use your paid ChatGPT in Cursor!" -ForegroundColor Cyan
Write-Host ""

