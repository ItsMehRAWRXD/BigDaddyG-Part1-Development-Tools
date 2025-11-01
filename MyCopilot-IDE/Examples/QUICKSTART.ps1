# RawrZ IDE Glass Enterprise - Quick Start Script
# One-command setup and launch

param(
    [switch]$Help
)

if ($Help) {
    Write-Host ""
    Write-Host "RawrZ IDE Glass Enterprise - Quick Start" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "This script will:" -ForegroundColor Yellow
    Write-Host "  1. Check prerequisites (Git, PowerShell)" -ForegroundColor White
    Write-Host "  2. Start all backend services" -ForegroundColor White
    Write-Host "  3. Open the IDE in your browser" -ForegroundColor White
    Write-Host ""
    Write-Host "Usage:" -ForegroundColor Yellow
    Write-Host "  .\QUICKSTART.ps1           # Start everything" -ForegroundColor White
    Write-Host "  .\QUICKSTART.ps1 -Help     # Show this help" -ForegroundColor White
    Write-Host ""
    exit 0
}

$ErrorActionPreference = 'Continue'

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " RawrZ IDE Glass Enterprise QuickStart " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check prerequisites
Write-Host "[STEP 1] Checking prerequisites..." -ForegroundColor Yellow
Write-Host ""

$AllGood = $true

# Check PowerShell version
$PSVer = $PSVersionTable.PSVersion
Write-Host "[CHECK] PowerShell version: $($PSVer.Major).$($PSVer.Minor)" -ForegroundColor $(if ($PSVer.Major -ge 5) { "Green" } else { "Red" })
if ($PSVer.Major -lt 5) {
    Write-Host "        ERROR: PowerShell 5.0+ required" -ForegroundColor Red
    $AllGood = $false
}

# Check Git
try {
    $GitVer = git --version
    Write-Host "[CHECK] Git: $GitVer" -ForegroundColor Green
} catch {
    Write-Host "[CHECK] Git: NOT FOUND" -ForegroundColor Red
    Write-Host "        Install from: https://git-scm.com/" -ForegroundColor Yellow
    $AllGood = $false
}

# Check if files exist
$RequiredFiles = @(
    "Start-RawrZ-Enterprise-Backend.ps1",
    "RawrZ-Backend-LSP-Server.ps1",
    "RawrZ-Backend-Git-Service.ps1",
    "RawrZ-Backend-Remote-Service.ps1",
    "RawrZ-Backend-Plugin-Marketplace.ps1",
    "RawrZ-LSP-Integration.js",
    "RawrZ-Plugin-System.js",
    "RawrZ-IDE-Enterprise.html"
)

foreach ($File in $RequiredFiles) {
    if (Test-Path $File) {
        Write-Host "[CHECK] File: $File" -ForegroundColor Green
    } else {
        Write-Host "[CHECK] File: $File (MISSING)" -ForegroundColor Red
        $AllGood = $false
    }
}

Write-Host ""

if (-not $AllGood) {
    Write-Host "[ERROR] Prerequisites not met. Please resolve issues above." -ForegroundColor Red
    Write-Host ""
    exit 1
}

# Step 2: Start backend services
Write-Host "[STEP 2] Starting backend services..." -ForegroundColor Yellow
Write-Host ""

# Check if already running
$AlreadyRunning = $false
try {
    $Response = Invoke-WebRequest -Uri "http://localhost:8001/health" -TimeoutSec 2 -UseBasicParsing -ErrorAction SilentlyContinue
    if ($Response.StatusCode -eq 200) {
        $AlreadyRunning = $true
        Write-Host "[INFO] Backend services already running!" -ForegroundColor Green
        Write-Host ""
    }
} catch {
    # Not running, will start
}

if (-not $AlreadyRunning) {
    Write-Host "[START] Launching backend services..." -ForegroundColor Cyan
    
    # Start backend in background
    Start-Process pwsh -ArgumentList "-NoExit", "-Command", ".\Start-RawrZ-Enterprise-Backend.ps1" -WindowStyle Normal
    
    Write-Host "[WAIT] Waiting for services to initialize..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
    
    # Verify startup
    $Attempts = 0
    $MaxAttempts = 10
    $AllStarted = $false
    
    while ($Attempts -lt $MaxAttempts -and -not $AllStarted) {
        try {
            $Response = Invoke-WebRequest -Uri "http://localhost:8001/health" -TimeoutSec 2 -UseBasicParsing -ErrorAction SilentlyContinue
            if ($Response.StatusCode -eq 200) {
                $AllStarted = $true
                Write-Host "[SUCCESS] Backend services are running!" -ForegroundColor Green
            }
        } catch {
            Write-Host "[WAIT] Attempt $($Attempts + 1)/$MaxAttempts..." -ForegroundColor Gray
            Start-Sleep -Seconds 2
            $Attempts++
        }
    }
    
    if (-not $AllStarted) {
        Write-Host "[WARNING] Backend services may not have started. Check the backend window." -ForegroundColor Yellow
    }
    
    Write-Host ""
}

# Step 3: Open IDE in browser
Write-Host "[STEP 3] Opening RawrZ IDE Glass Enterprise..." -ForegroundColor Yellow
Write-Host ""

$IdePath = Join-Path $PSScriptRoot "RawrZ-IDE-Enterprise.html"

if (Test-Path $IdePath) {
    Write-Host "[LAUNCH] Opening IDE in browser..." -ForegroundColor Cyan
    Start-Process $IdePath
    Start-Sleep -Seconds 2
    Write-Host "[SUCCESS] IDE launched!" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Cannot find RawrZ-IDE-Enterprise.html" -ForegroundColor Red
    Write-Host ""
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " RawrZ IDE Glass Enterprise is READY!  " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "What's Running:" -ForegroundColor Yellow
Write-Host "  Backend Services:" -ForegroundColor White
Write-Host "    - LSP Server:     http://localhost:8001" -ForegroundColor Gray
Write-Host "    - Marketplace:    http://localhost:8002" -ForegroundColor Gray
Write-Host "    - Git Service:    http://localhost:8003" -ForegroundColor Gray
Write-Host "    - Remote Dev:     http://localhost:8004" -ForegroundColor Gray
Write-Host ""
Write-Host "  Frontend:" -ForegroundColor White
Write-Host "    - RawrZ IDE Enterprise (opened in browser)" -ForegroundColor Gray
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Check Settings panel (S icon) for backend status" -ForegroundColor White
Write-Host "  2. Start coding in the editor" -ForegroundColor White
Write-Host "  3. Explore Git (G icon) for version control" -ForegroundColor White
Write-Host "  4. Browse Plugins (P icon) for extensions" -ForegroundColor White
Write-Host "  5. Try Remote Dev (R icon) for SSH/Docker" -ForegroundColor White
Write-Host ""
Write-Host "Management:" -ForegroundColor Yellow
Write-Host "  - Backend window: Keep open (running services)" -ForegroundColor White
Write-Host "  - Stop services: Press Ctrl+C in backend window" -ForegroundColor White
Write-Host "  - Check status:  .\Start-RawrZ-Enterprise-Backend.ps1 -Status" -ForegroundColor White
Write-Host "  - Full docs:     See RAWRZ-ENTERPRISE-README.md" -ForegroundColor White
Write-Host ""
Write-Host "Constitutional Compliance:" -ForegroundColor Yellow
Write-Host "  All operations are logged to Archivum Omega" -ForegroundColor White
Write-Host "  Magna Codexa (11 Articles) enforced" -ForegroundColor White
Write-Host "  Transparent, auditable, and eternal" -ForegroundColor White
Write-Host ""
Write-Host "Fiat Compilatio. Fiat Memoria. Fiat Omega." -ForegroundColor Cyan
Write-Host ""

