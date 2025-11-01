# RawrZ IDE Glass - Enterprise Backend Deployment Script
# Starts all backend services for enterprise IDE features

param(
    [switch]$StartLSP = $true,
    [switch]$StartGit = $true,
    [switch]$StartRemote = $true,
    [switch]$StartMarketplace = $true,
    [switch]$StopAll = $false,
    [switch]$Status = $false
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'Continue'

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " RawrZ IDE Glass - Enterprise Backend " -ForegroundColor Cyan
Write-Host "   Constitutional Compiler Civilization  " -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Service configurations
$Services = @{
    'LSP' = @{
        Name = 'RawrZ LSP Server'
        Script = '.\RawrZ-Backend-LSP-Server.ps1'
        Port = 8001
        Enabled = $StartLSP
        Description = 'Language Server Protocol proxy for IntelliSense'
    }
    'Marketplace' = @{
        Name = 'RawrZ Plugin Marketplace'
        Script = '.\RawrZ-Backend-Plugin-Marketplace.ps1'
        Port = 8002
        Enabled = $StartMarketplace
        Description = 'Plugin discovery and installation service'
    }
    'Git' = @{
        Name = 'RawrZ Git Service'
        Script = '.\RawrZ-Backend-Git-Service.ps1'
        Port = 8003
        Enabled = $StartGit
        Description = 'Git operations REST API'
    }
    'Remote' = @{
        Name = 'RawrZ Remote Development'
        Script = '.\RawrZ-Backend-Remote-Service.ps1'
        Port = 8004
        Enabled = $StartRemote
        Description = 'SSH and Docker remote development'
    }
}

# Check if services are running
function Get-ServiceStatus {
    param($Port)
    
    try {
        $Response = Invoke-WebRequest -Uri "http://localhost:$Port/health" -TimeoutSec 2 -UseBasicParsing -ErrorAction SilentlyContinue
        return $Response.StatusCode -eq 200
    } catch {
        return $false
    }
}

# Stop all services
if ($StopAll) {
    Write-Host "[STOP] Stopping all RawrZ backend services..." -ForegroundColor Yellow
    Write-Host ""
    
    foreach ($ServiceKey in $Services.Keys) {
        $Service = $Services[$ServiceKey]
        Write-Host "[STOP] Checking $($Service.Name) on port $($Service.Port)..." -ForegroundColor Yellow
        
        # Find and stop process listening on port
        try {
            $Connections = Get-NetTCPConnection -LocalPort $Service.Port -ErrorAction SilentlyContinue
            if ($Connections) {
                foreach ($Conn in $Connections) {
                    $Process = Get-Process -Id $Conn.OwningProcess -ErrorAction SilentlyContinue
                    if ($Process) {
                        Write-Host "[STOP] Stopping process $($Process.ProcessName) (PID: $($Process.Id))" -ForegroundColor Red
                        Stop-Process -Id $Process.Id -Force
                        Write-Host "[SUCCESS] Stopped $($Service.Name)" -ForegroundColor Green
                    }
                }
            } else {
                Write-Host "[INFO] $($Service.Name) not running" -ForegroundColor Gray
            }
        } catch {
            Write-Host "[WARNING] Could not stop $($Service.Name): $_" -ForegroundColor Yellow
        }
    }
    
    Write-Host ""
    Write-Host "[SUCCESS] All services stopped" -ForegroundColor Green
    exit 0
}

# Show status
if ($Status) {
    Write-Host "[STATUS] RawrZ Backend Services Status" -ForegroundColor Cyan
    Write-Host ""
    
    $AllHealthy = $true
    foreach ($ServiceKey in $Services.Keys) {
        $Service = $Services[$ServiceKey]
        $IsRunning = Get-ServiceStatus -Port $Service.Port
        
        $StatusText = if ($IsRunning) { "RUNNING" } else { "STOPPED" }
        $StatusColor = if ($IsRunning) { "Green" } else { "Red" }
        
        Write-Host "[STATUS] $($Service.Name) (Port $($Service.Port)): " -NoNewline
        Write-Host $StatusText -ForegroundColor $StatusColor
        
        if (-not $IsRunning) {
            $AllHealthy = $false
        }
    }
    
    Write-Host ""
    if ($AllHealthy) {
        Write-Host "[SUCCESS] All services are healthy!" -ForegroundColor Green
    } else {
        Write-Host "[WARNING] Some services are not running" -ForegroundColor Yellow
        Write-Host "[INFO] Run without -Status to start services" -ForegroundColor Cyan
    }
    
    exit 0
}

# Start services
Write-Host "[START] Starting RawrZ Enterprise Backend Services..." -ForegroundColor Green
Write-Host ""

$Jobs = @()

foreach ($ServiceKey in $Services.Keys) {
    $Service = $Services[$ServiceKey]
    
    if (-not $Service.Enabled) {
        Write-Host "[SKIP] $($Service.Name) (disabled)" -ForegroundColor Gray
        continue
    }
    
    # Check if already running
    if (Get-ServiceStatus -Port $Service.Port) {
        Write-Host "[INFO] $($Service.Name) already running on port $($Service.Port)" -ForegroundColor Yellow
        continue
    }
    
    # Check if script exists
    if (-not (Test-Path $Service.Script)) {
        Write-Host "[ERROR] Script not found: $($Service.Script)" -ForegroundColor Red
        continue
    }
    
    Write-Host "[START] Starting $($Service.Name) on port $($Service.Port)..." -ForegroundColor Cyan
    Write-Host "        $($Service.Description)" -ForegroundColor Gray
    
    # Start service as background job
    $Job = Start-Job -ScriptBlock {
        param($ScriptPath, $Port)
        & $ScriptPath -Port $Port
    } -ArgumentList $Service.Script, $Service.Port -Name $Service.Name
    
    $Jobs += @{
        Job = $Job
        Service = $Service
    }
    
    # Wait a moment for service to start
    Start-Sleep -Milliseconds 500
}

Write-Host ""
Write-Host "[INFO] Waiting for services to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 2

# Verify services are running
Write-Host ""
Write-Host "[VERIFY] Checking service health..." -ForegroundColor Cyan
Write-Host ""

$AllStarted = $true
foreach ($ServiceKey in $Services.Keys) {
    $Service = $Services[$ServiceKey]
    
    if (-not $Service.Enabled) {
        continue
    }
    
    $IsHealthy = Get-ServiceStatus -Port $Service.Port
    
    if ($IsHealthy) {
        Write-Host "[SUCCESS] $($Service.Name) is healthy on http://localhost:$($Service.Port)/" -ForegroundColor Green
    } else {
        Write-Host "[ERROR] $($Service.Name) failed to start on port $($Service.Port)" -ForegroundColor Red
        $AllStarted = $false
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan

if ($AllStarted) {
    Write-Host " All Services Running Successfully!    " -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Backend services are running in background jobs" -ForegroundColor White
    Write-Host ""
    Write-Host "Service URLs:" -ForegroundColor Yellow
    
    foreach ($ServiceKey in $Services.Keys) {
        $Service = $Services[$ServiceKey]
        if ($Service.Enabled) {
            Write-Host "  - $($Service.Name): http://localhost:$($Service.Port)/" -ForegroundColor White
        }
    }
    
    Write-Host ""
    Write-Host "Management Commands:" -ForegroundColor Yellow
    Write-Host "  - Check status:   .\Start-RawrZ-Enterprise-Backend.ps1 -Status" -ForegroundColor White
    Write-Host "  - Stop all:       .\Start-RawrZ-Enterprise-Backend.ps1 -StopAll" -ForegroundColor White
    Write-Host "  - View jobs:      Get-Job" -ForegroundColor White
    Write-Host "  - View output:    Receive-Job -Name 'RawrZ LSP Server'" -ForegroundColor White
    Write-Host ""
    Write-Host "RawrZ IDE Glass Integration:" -ForegroundColor Yellow
    Write-Host "  Open RawrZ-IDE-Glass.html in your browser" -ForegroundColor White
    Write-Host "  The IDE will automatically connect to these backend services" -ForegroundColor White
    Write-Host ""
    Write-Host "Constitutional Compliance:" -ForegroundColor Yellow
    Write-Host "  All operations logged to Archivum Omega" -ForegroundColor White
    Write-Host "  Cryptographic signatures for all transactions" -ForegroundColor White
    Write-Host "  Transparent and auditable by design" -ForegroundColor White
    Write-Host ""
    Write-Host "[INFO] Keep this PowerShell window open to keep services running" -ForegroundColor Cyan
    Write-Host "[INFO] Press Ctrl+C to stop all services" -ForegroundColor Cyan
    
} else {
    Write-Host " Some Services Failed to Start          " -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "[ERROR] Check the output above for errors" -ForegroundColor Red
    Write-Host "[INFO] Common issues:" -ForegroundColor Yellow
    Write-Host "  - Port already in use (check with: Get-NetTCPConnection)" -ForegroundColor White
    Write-Host "  - Missing dependencies (Git, LSP servers)" -ForegroundColor White
    Write-Host "  - Firewall blocking connections" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Monitor jobs (optional - can be stopped with Ctrl+C)
Write-Host "[MONITOR] Monitoring background jobs (Ctrl+C to exit)..." -ForegroundColor Cyan
Write-Host ""

try {
    while ($true) {
        Start-Sleep -Seconds 10
        
        # Check if any jobs have failed
        $FailedJobs = Get-Job | Where-Object { $_.State -eq 'Failed' }
        if ($FailedJobs) {
            Write-Host "[WARNING] Some services have failed:" -ForegroundColor Red
            foreach ($Job in $FailedJobs) {
                Write-Host "  - $($Job.Name)" -ForegroundColor Red
                $Error = Receive-Job -Job $Job 2>&1
                Write-Host "    Error: $Error" -ForegroundColor Yellow
            }
            break
        }
    }
} catch {
    Write-Host ""
    Write-Host "[INFO] Monitoring stopped" -ForegroundColor Yellow
}

# Cleanup on exit
Write-Host ""
Write-Host "[CLEANUP] Stopping background jobs..." -ForegroundColor Yellow

Get-Job | Where-Object { $_.Name -like "RawrZ*" } | Stop-Job
Get-Job | Where-Object { $_.Name -like "RawrZ*" } | Remove-Job -Force

Write-Host "[SUCCESS] Cleanup complete" -ForegroundColor Green

