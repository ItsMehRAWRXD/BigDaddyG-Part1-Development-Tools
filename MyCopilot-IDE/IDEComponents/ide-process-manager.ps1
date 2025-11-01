# IDE Process Manager - Kill IDE-related processes and servers
# Comprehensive task manager for development environments

param(
    [Parameter(Mandatory=$false)]
    [string]$Action = "list",  # list, kill, restart, status
    [Parameter(Mandatory=$false)]
    [switch]$Force,
    [Parameter(Mandatory=$false)]
    [string]$Port
)

Write-Host "IDE Process Manager" -ForegroundColor Green
Write-Host "==================" -ForegroundColor Green
Write-Host ""

# Define IDE-related process patterns
$IDEProcesses = @(
    @{ Name = "node"; Pattern = "node"; Description = "Node.js servers" },
    @{ Name = "cursor"; Pattern = "cursor"; Description = "Cursor IDE" },
    @{ Name = "vscode"; Pattern = "code"; Description = "VS Code" },
    @{ Name = "server"; Pattern = "server"; Description = "Development servers" },
    @{ Name = "backend"; Pattern = "backend"; Description = "Backend processes" },
    @{ Name = "amazonq"; Pattern = "amazonq"; Description = "Amazon Q processes" },
    @{ Name = "copilot"; Pattern = "copilot"; Description = "Copilot processes" },
    @{ Name = "monaco"; Pattern = "monaco"; Description = "Monaco editor" },
    @{ Name = "websocket"; Pattern = "ws"; Description = "WebSocket servers" }
)

# Define common development ports
$IDEPorts = @(
    @{ Port = 8080; Description = "Main IDE server" },
    @{ Port = 3000; Description = "Development server" },
    @{ Port = 8081; Description = "Alternative server" },
    @{ Port = 9000; Description = "WebSocket server" },
    @{ Port = 5000; Description = "API server" },
    @{ Port = 4000; Description = "Backend server" },
    @{ Port = 11434; Description = "Ollama server" }
)

function Get-IDEDProcesses {
    Write-Host "Scanning for IDE-related processes..." -ForegroundColor Yellow
    
    $processes = @()
    
    foreach ($process in $IDEProcesses) {
        $found = Get-Process | Where-Object { $_.ProcessName -like "*$($process.Pattern)*" } -ErrorAction SilentlyContinue
        
        foreach ($proc in $found) {
            $processes += @{
                Id = $proc.Id
                Name = $proc.ProcessName
                Description = $process.Description
                CPU = $proc.CPU
                Memory = $proc.WorkingSet
                Path = $proc.Path
                StartTime = $proc.StartTime
            }
        }
    }
    
    return $processes
}

function Get-IDEPorts {
    Write-Host "Scanning for IDE-related ports..." -ForegroundColor Yellow
    
    $ports = @()
    
    foreach ($portInfo in $IDEPorts) {
        $connections = netstat -ano | findstr ":$($portInfo.Port) "
        if ($connections) {
            $ports += @{
                Port = $portInfo.Port
                Description = $portInfo.Description
                Connections = $connections
            }
        }
    }
    
    return $ports
}

function Show-ProcessStatus {
    $processes = Get-IDEDProcesses
    $ports = Get-IDEPorts
    
    Write-Host "IDE Process Status" -ForegroundColor Cyan
    Write-Host "=================" -ForegroundColor Cyan
    
    if ($processes.Count -gt 0) {
        Write-Host ""
        Write-Host "Active Processes ($($processes.Count) found):" -ForegroundColor Yellow
        Write-Host ""
        
        foreach ($proc in $processes) {
            Write-Host "PID: $($proc.Id)" -ForegroundColor White -NoNewline
            Write-Host " | $($proc.Name)" -ForegroundColor Green -NoNewline
            Write-Host " | $($proc.Description)" -ForegroundColor Gray
            Write-Host "    Memory: $([math]::Round($proc.Memory/1MB, 2)) MB" -ForegroundColor Gray
            Write-Host "    Path: $($proc.Path)" -ForegroundColor Gray
            Write-Host ""
        }
    } else {
        Write-Host "No IDE processes found" -ForegroundColor Green
    }
    
    if ($ports.Count -gt 0) {
        Write-Host ""
        Write-Host "Active Ports ($($ports.Count) found):" -ForegroundColor Yellow
        Write-Host ""
        
        foreach ($port in $ports) {
            Write-Host "Port: $($port.Port)" -ForegroundColor White -NoNewline
            Write-Host " | $($port.Description)" -ForegroundColor Green
            Write-Host "    Connections:" -ForegroundColor Gray
            Write-Host "    $($port.Connections)" -ForegroundColor Gray
            Write-Host ""
        }
    } else {
        Write-Host "No IDE ports found" -ForegroundColor Green
    }
}

function Kill-IDEDProcesses {
    param([bool]$ForceKill = $false)
    
    $processes = Get-IDEDProcesses
    
    if ($processes.Count -eq 0) {
        Write-Host "No IDE processes to kill" -ForegroundColor Green
        return
    }
    
    Write-Host "Killing IDE processes..." -ForegroundColor Yellow
    Write-Host ""
    
    foreach ($proc in $processes) {
        try {
            if ($ForceKill) {
                Stop-Process -Id $proc.Id -Force -ErrorAction Stop
                Write-Host "Force killed PID $($proc.Id) - $($proc.Name)" -ForegroundColor Red
            } else {
                Stop-Process -Id $proc.Id -ErrorAction Stop
                Write-Host "Gracefully stopped PID $($proc.Id) - $($proc.Name)" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "Failed to kill PID $($proc.Id) - $($proc.Name): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    Write-Host ""
    Write-Host "Process cleanup complete" -ForegroundColor Green
}

function Kill-IDEPorts {
    param([string]$SpecificPort)
    
    $ports = Get-IDEPorts
    
    if ($SpecificPort) {
        $ports = $ports | Where-Object { $_.Port -eq $SpecificPort }
    }
    
    if ($ports.Count -eq 0) {
        Write-Host "No IDE ports to kill" -ForegroundColor Green
        return
    }
    
    Write-Host "Killing processes on IDE ports..." -ForegroundColor Yellow
    Write-Host ""
    
    foreach ($port in $ports) {
        try {
            $connections = netstat -ano | findstr ":$($port.Port) " | findstr "LISTENING"
            if ($connections) {
                $pids = ($connections | ForEach-Object { ($_ -split '\s+')[-1] }) | Sort-Object -Unique
                
                foreach ($pid in $pids) {
                    if ($pid -and $pid -ne "0") {
                        Stop-Process -Id $pid -Force -ErrorAction Stop
                        Write-Host "Killed process on port $($port.Port) (PID: $pid)" -ForegroundColor Red
                    }
                }
            }
        } catch {
            Write-Host "Failed to kill process on port $($port.Port): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    Write-Host ""
    Write-Host "Port cleanup complete" -ForegroundColor Green
}

function Restart-IDEServers {
    Write-Host "Restarting IDE servers..." -ForegroundColor Yellow
    
    # Kill existing processes
    Kill-IDEDProcesses -ForceKill $Force
    
    # Wait a moment
    Start-Sleep -Seconds 2
    
    # Start common IDE servers
    $servers = @(
        @{ Path = "D:\amazonq-ide\server.js"; Description = "Amazon Q IDE Server" },
        @{ Path = "D:\server.js"; Description = "Main IDE Server" }
    )
    
    foreach ($server in $servers) {
        if (Test-Path $server.Path) {
            try {
                Start-Process -FilePath "node" -ArgumentList $server.Path -WindowStyle Hidden
                Write-Host "Started: $($server.Description)" -ForegroundColor Green
            } catch {
                Write-Host "Failed to start: $($server.Description)" -ForegroundColor Red
            }
        }
    }
    
    Write-Host ""
    Write-Host "Server restart complete" -ForegroundColor Green
}

# Main execution
switch ($Action.ToLower()) {
    "list" {
        Show-ProcessStatus
    }
    "kill" {
        Kill-IDEDProcesses -ForceKill $Force
    }
    "kill-ports" {
        Kill-IDEPorts -SpecificPort $Port
    }
    "restart" {
        Restart-IDEServers
    }
    "status" {
        Show-ProcessStatus
    }
    default {
        Write-Host "Usage: .\ide-process-manager.ps1 -Action [list|kill|kill-ports|restart|status]" -ForegroundColor Yellow
        Write-Host "Options:" -ForegroundColor Yellow
        Write-Host "  -Action list     : List all IDE processes and ports" -ForegroundColor White
        Write-Host "  -Action kill     : Kill all IDE processes" -ForegroundColor White
        Write-Host "  -Action kill-ports : Kill processes on IDE ports" -ForegroundColor White
        Write-Host "  -Action restart  : Kill and restart IDE servers" -ForegroundColor White
        Write-Host "  -Action status   : Show status (same as list)" -ForegroundColor White
        Write-Host "  -Force          : Force kill processes" -ForegroundColor White
        Write-Host "  -Port           : Specific port for kill-ports" -ForegroundColor White
        Write-Host ""
        Show-ProcessStatus
    }
}

Write-Host ""
Write-Host "IDE Process Manager complete" -ForegroundColor Green
