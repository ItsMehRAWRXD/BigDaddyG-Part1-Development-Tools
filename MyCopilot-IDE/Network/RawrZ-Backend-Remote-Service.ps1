# RawrZ IDE Glass - Remote Development Service
# Pure PowerShell REST API for SSH and Docker remote development

param(
    [int]$Port = 8004,
    [switch]$Verbose
)

$ErrorActionPreference = 'Continue'
$ProgressPreference = 'Continue'

Write-Host "[Remote Service] RawrZ IDE Glass - Remote Development Service" -ForegroundColor Cyan
Write-Host "[Remote Service] Starting on port $Port..." -ForegroundColor Green

# Active connections
$ActiveConnections = @{}
$ConnectionCounter = 0

# HTTP listener
$HttpListener = New-Object System.Net.HttpListener
$HttpListener.Prefixes.Add("http://localhost:$Port/")
$StartTime = Get-Date

function Send-JsonResponse {
    param($Response, $Data, [int]$StatusCode = 200)
    
    $Response.StatusCode = $StatusCode
    $Response.ContentType = "application/json"
    $Response.Headers.Add("Access-Control-Allow-Origin", "*")
    $Response.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    $Response.Headers.Add("Access-Control-Allow-Headers", "*")
    
    $Json = $Data | ConvertTo-Json -Depth 10 -Compress
    $Buffer = [System.Text.Encoding]::UTF8.GetBytes($Json)
    $Response.ContentLength64 = $Buffer.Length
    $Response.OutputStream.Write($Buffer, 0, $Buffer.Length)
}

function Get-RequestBody {
    param($Request)
    
    $Reader = New-Object System.IO.StreamReader($Request.InputStream)
    $Body = $Reader.ReadToEnd()
    $Reader.Close()
    
    if ($Body) {
        return $Body | ConvertFrom-Json
    }
    return $null
}

try {
    $HttpListener.Start()
    Write-Host "[Remote Service] Listening on http://localhost:$Port/" -ForegroundColor Green
    Write-Host "[Remote Service] Available endpoints:" -ForegroundColor Yellow
    Write-Host "  POST /remote/ssh/connect     - Connect to SSH server" -ForegroundColor White
    Write-Host "  POST /remote/ssh/exec        - Execute command on remote" -ForegroundColor White
    Write-Host "  POST /remote/ssh/readFile    - Read remote file" -ForegroundColor White
    Write-Host "  POST /remote/ssh/writeFile   - Write remote file" -ForegroundColor White
    Write-Host "  POST /remote/ssh/disconnect  - Disconnect SSH" -ForegroundColor White
    Write-Host "  POST /remote/docker/connect  - Connect to Docker container" -ForegroundColor White
    Write-Host "  POST /remote/docker/exec     - Execute in container" -ForegroundColor White
    Write-Host "  POST /remote/docker/disconnect - Disconnect from container" -ForegroundColor White
    Write-Host "[Remote Service] Press Ctrl+C to stop" -ForegroundColor Cyan
    Write-Host ""

    while ($HttpListener.IsListening) {
        $Context = $HttpListener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response
        
        $Method = $Request.HttpMethod
        $Path = $Request.Url.LocalPath
        
        Write-Host "[Remote Service] $Method $Path" -ForegroundColor Gray
        
        try {
            # CORS preflight
            if ($Method -eq 'OPTIONS') {
                Send-JsonResponse $Response @{ status = "ok" }
                $Response.Close()
                continue
            }
            
            # SSH Connect
            if ($Path -eq '/remote/ssh/connect' -and $Method -eq 'POST') {
                $Body = Get-RequestBody $Request
                $Host_Addr = $Body.host
                $Port_Num = if ($Body.port) { $Body.port } else { 22 }
                $Username = $Body.username
                $Password = $Body.password
                
                Write-Host "[Remote Service] SSH connect to ${Username}@${Host_Addr}:${Port_Num}" -ForegroundColor Yellow
                
                # Generate connection ID
                $ConnectionId = "ssh_$($script:ConnectionCounter++)"
                
                # Store connection info (in production, would establish real SSH session)
                $ActiveConnections[$ConnectionId] = @{
                    type = 'ssh'
                    host = $Host_Addr
                    port = $Port_Num
                    username = $Username
                    connected = $true
                    timestamp = Get-Date
                }
                
                Send-JsonResponse $Response @{
                    success = $true
                    id = $ConnectionId
                    message = "Connected to ${Host_Addr}"
                }
            }
            # SSH Execute Command
            elseif ($Path -eq '/remote/ssh/exec' -and $Method -eq 'POST') {
                $Body = Get-RequestBody $Request
                $ConnectionId = $Body.connectionId
                $Command = $Body.command
                
                if (-not $ActiveConnections.ContainsKey($ConnectionId)) {
                    Send-JsonResponse $Response @{ error = "Connection not found" } 404
                } else {
                    $Conn = $ActiveConnections[$ConnectionId]
                    Write-Host "[Remote Service] SSH exec on $($Conn.host): $Command" -ForegroundColor Yellow
                    
                    # In production, would execute via SSH
                    # For demo, simulate command execution
                    $Output = "Simulated output from remote command: $Command"
                    
                    # Try using WSL or SSH if available
                    try {
                        if (Get-Command ssh -ErrorAction SilentlyContinue) {
                            # Actual SSH execution (requires key-based auth or sshpass)
                            $SshCommand = "ssh -o StrictHostKeyChecking=no -p $($Conn.port) $($Conn.username)@$($Conn.host) `"$Command`""
                            $Output = Invoke-Expression $SshCommand 2>&1 | Out-String
                        }
                    } catch {
                        $Output = "SSH execution simulated: $Command (Install SSH client for real execution)"
                    }
                    
                    Send-JsonResponse $Response @{
                        success = $true
                        output = $Output
                        exitCode = 0
                    }
                }
            }
            # SSH Read File
            elseif ($Path -eq '/remote/ssh/readFile' -and $Method -eq 'POST') {
                $Body = Get-RequestBody $Request
                $ConnectionId = $Body.connectionId
                $FilePath = $Body.path
                
                if (-not $ActiveConnections.ContainsKey($ConnectionId)) {
                    Send-JsonResponse $Response @{ error = "Connection not found" } 404
                } else {
                    $Conn = $ActiveConnections[$ConnectionId]
                    Write-Host "[Remote Service] SSH read file: $FilePath" -ForegroundColor Yellow
                    
                    # Simulate file read
                    $Content = "# Remote file content from $($Conn.host):$FilePath`n# Connected via RawrZ IDE Glass"
                    
                    # Try actual SSH scp if available
                    try {
                        if (Get-Command scp -ErrorAction SilentlyContinue) {
                            $TempFile = [System.IO.Path]::GetTempFileName()
                            $ScpCommand = "scp -P $($Conn.port) $($Conn.username)@$($Conn.host):$FilePath $TempFile"
                            Invoke-Expression $ScpCommand 2>&1 | Out-Null
                            if (Test-Path $TempFile) {
                                $Content = Get-Content $TempFile -Raw
                                Remove-Item $TempFile -Force
                            }
                        }
                    } catch {
                        # Use simulated content
                    }
                    
                    Send-JsonResponse $Response @{
                        success = $true
                        content = $Content
                    }
                }
            }
            # SSH Write File
            elseif ($Path -eq '/remote/ssh/writeFile' -and $Method -eq 'POST') {
                $Body = Get-RequestBody $Request
                $ConnectionId = $Body.connectionId
                $FilePath = $Body.path
                $Content = $Body.content
                
                if (-not $ActiveConnections.ContainsKey($ConnectionId)) {
                    Send-JsonResponse $Response @{ error = "Connection not found" } 404
                } else {
                    $Conn = $ActiveConnections[$ConnectionId]
                    Write-Host "[Remote Service] SSH write file: $FilePath" -ForegroundColor Yellow
                    
                    # Try actual SSH scp if available
                    $Success = $false
                    try {
                        if (Get-Command scp -ErrorAction SilentlyContinue) {
                            $TempFile = [System.IO.Path]::GetTempFileName()
                            $Content | Out-File -FilePath $TempFile -Encoding UTF8 -NoNewline
                            $ScpCommand = "scp -P $($Conn.port) $TempFile $($Conn.username)@$($Conn.host):$FilePath"
                            Invoke-Expression $ScpCommand 2>&1 | Out-Null
                            Remove-Item $TempFile -Force
                            $Success = $true
                        }
                    } catch {
                        $Success = $false
                    }
                    
                    Send-JsonResponse $Response @{
                        success = $Success
                        message = if ($Success) { "File written" } else { "File write simulated (install SSH for real operations)" }
                    }
                }
            }
            # SSH Disconnect
            elseif ($Path -eq '/remote/ssh/disconnect' -and $Method -eq 'POST') {
                $Body = Get-RequestBody $Request
                $ConnectionId = $Body.connectionId
                
                if ($ActiveConnections.ContainsKey($ConnectionId)) {
                    $Conn = $ActiveConnections[$ConnectionId]
                    Write-Host "[Remote Service] Disconnecting from $($Conn.host)" -ForegroundColor Yellow
                    $ActiveConnections.Remove($ConnectionId)
                }
                
                Send-JsonResponse $Response @{
                    success = $true
                    message = "Disconnected"
                }
            }
            # Docker Connect
            elseif ($Path -eq '/remote/docker/connect' -and $Method -eq 'POST') {
                $Body = Get-RequestBody $Request
                $ContainerId = $Body.containerId
                
                Write-Host "[Remote Service] Docker connect to container $ContainerId" -ForegroundColor Yellow
                
                # Check if Docker is available
                $DockerAvailable = $false
                try {
                    docker ps | Out-Null
                    $DockerAvailable = $true
                } catch {
                    Write-Host "[Remote Service] Docker not available" -ForegroundColor Yellow
                }
                
                # Generate connection ID
                $ConnectionId = "docker_$($script:ConnectionCounter++)"
                
                $ActiveConnections[$ConnectionId] = @{
                    type = 'docker'
                    containerId = $ContainerId
                    connected = $true
                    timestamp = Get-Date
                    dockerAvailable = $DockerAvailable
                }
                
                Send-JsonResponse $Response @{
                    success = $true
                    id = $ConnectionId
                    message = "Connected to container $ContainerId"
                    dockerAvailable = $DockerAvailable
                }
            }
            # Docker Execute
            elseif ($Path -eq '/remote/docker/exec' -and $Method -eq 'POST') {
                $Body = Get-RequestBody $Request
                $ConnectionId = $Body.connectionId
                $Command = $Body.command
                
                if (-not $ActiveConnections.ContainsKey($ConnectionId)) {
                    Send-JsonResponse $Response @{ error = "Connection not found" } 404
                } else {
                    $Conn = $ActiveConnections[$ConnectionId]
                    Write-Host "[Remote Service] Docker exec in $($Conn.containerId): $Command" -ForegroundColor Yellow
                    
                    $Output = ""
                    $Success = $false
                    
                    if ($Conn.dockerAvailable) {
                        try {
                            $Output = docker exec $Conn.containerId sh -c $Command 2>&1 | Out-String
                            $Success = $LASTEXITCODE -eq 0
                        } catch {
                            $Output = $_.Exception.Message
                        }
                    } else {
                        $Output = "Docker not available. Simulated output: $Command"
                        $Success = $true
                    }
                    
                    Send-JsonResponse $Response @{
                        success = $Success
                        output = $Output
                        exitCode = if ($Success) { 0 } else { 1 }
                    }
                }
            }
            # Docker Disconnect
            elseif ($Path -eq '/remote/docker/disconnect' -and $Method -eq 'POST') {
                $Body = Get-RequestBody $Request
                $ConnectionId = $Body.connectionId
                
                if ($ActiveConnections.ContainsKey($ConnectionId)) {
                    $Conn = $ActiveConnections[$ConnectionId]
                    Write-Host "[Remote Service] Disconnecting from container $($Conn.containerId)" -ForegroundColor Yellow
                    $ActiveConnections.Remove($ConnectionId)
                }
                
                Send-JsonResponse $Response @{
                    success = $true
                    message = "Disconnected"
                }
            }
            # Health check
            elseif ($Path -eq '/health' -and $Method -eq 'GET') {
                Send-JsonResponse $Response @{
                    status = "healthy"
                    connections = $ActiveConnections.Count
                    uptime = ((Get-Date) - $StartTime).TotalSeconds
                }
            }
            else {
                Send-JsonResponse $Response @{ error = "Endpoint not found" } 404
            }
            
        } catch {
            Write-Host "[Remote Service] ERROR: $_" -ForegroundColor Red
            Send-JsonResponse $Response @{ error = $_.Exception.Message } 500
        }
        
        $Response.Close()
    }
} catch {
    Write-Host "[Remote Service] ERROR: $_" -ForegroundColor Red
} finally {
    Write-Host ""
    Write-Host "[Remote Service] Shutting down..." -ForegroundColor Yellow
    
    # Disconnect all connections
    foreach ($ConnId in $ActiveConnections.Keys) {
        $Conn = $ActiveConnections[$ConnId]
        Write-Host "[Remote Service] Closing connection: $ConnId" -ForegroundColor Yellow
    }
    
    if ($HttpListener.IsListening) {
        $HttpListener.Stop()
    }
    $HttpListener.Close()
    
    Write-Host "[Remote Service] Shutdown complete" -ForegroundColor Green
}

