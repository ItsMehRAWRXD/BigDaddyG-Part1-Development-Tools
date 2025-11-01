# NetworkCompilationClient.ps1 - Client interface for network compilation
# Helper functions to submit compilation jobs to the network cluster

param(
    [string]$ControllerIP = 'localhost',
    [int]$ControllerPort = 8842
)

$ErrorActionPreference = 'Stop'

#region Job Submission Functions

function Submit-NetworkCompilationJob {
    <#
    .SYNOPSIS
    Submit a compilation job to the network cluster
    
    .PARAMETER SourceFile
    Path to source file to compile
    
    .PARAMETER Language
    Programming language (C++, C#, Rust, etc.)
    
    .PARAMETER OutputFile
    Desired output file name
    
    .PARAMETER Arguments
    Additional compiler arguments
    
    .PARAMETER ControllerIP
    IP address of the network controller
    #>
    
    param(
        [Parameter(Mandatory)]
        [string]$SourceFile,
        
        [Parameter(Mandatory)]
        [string]$Language,
        
        [string]$OutputFile = '',
        
        [string[]]$Arguments = @(),
        
        [string]$ControllerIP = 'localhost',
        
        [int]$ControllerPort = 8842
    )
    
    if (-not (Test-Path $SourceFile)) {
        throw "Source file not found: $SourceFile"
    }
    
    $sourceCode = Get-Content $SourceFile -Raw
    $fileName = Split-Path $SourceFile -Leaf
    
    if (-not $OutputFile) {
        $baseName = [System.IO.Path]::GetFileNameWithoutExtension($fileName)
        $OutputFile = "$baseName.exe"
    }
    
    $job = @{
        JobId = [guid]::NewGuid().ToString()
        FileName = $fileName
        SourceCode = $sourceCode
        Language = $Language
        OutputFile = $OutputFile
        Arguments = $Arguments
        SubmittedAt = Get-Date
    }
    
    Write-Host "[INFO] Submitting compilation job: $fileName"
    Write-Host "[INFO] Language: $Language"
    Write-Host "[INFO] Controller: $ControllerIP:$ControllerPort"
    
    try {
        $client = New-Object System.Net.Sockets.TcpClient($ControllerIP, $ControllerPort)
        $stream = $client.GetStream()
        $writer = New-Object System.IO.StreamWriter($stream)
        
        $jobJson = $job | ConvertTo-Json -Compress
        $message = "COMPILE_JOB|$jobJson"
        
        $writer.WriteLine($message)
        $writer.Flush()
        
        # Wait for result
        $reader = New-Object System.IO.StreamReader($stream)
        $response = $reader.ReadLine()
        
        if ($response -match '^COMPILATION_RESULT\|') {
            $resultJson = $response.Substring('COMPILATION_RESULT|'.Length)
            $result = $resultJson | ConvertFrom-Json
            
            if ($result.Success) {
                Write-Host "[SUCCESS] Compilation successful on $($result.WorkerName)"
                Write-Host "[INFO] Compile time: $($result.CompileTime)ms"
                
                # Save binary if provided
                if ($result.BinaryData) {
                    $outputPath = Join-Path (Get-Location) $OutputFile
                    [System.IO.File]::WriteAllBytes($outputPath, [Convert]::FromBase64String($result.BinaryData))
                    Write-Host "[INFO] Binary saved to: $outputPath"
                }
            }
            else {
                Write-Host "[ERROR] Compilation failed: $($result.Output)"
            }
            
            return $result
        }
        
        $reader.Dispose()
        $writer.Dispose()
        $client.Close()
    }
    catch {
        Write-Error "Failed to submit job: $_"
    }
}

function Submit-BatchCompilationJobs {
    <#
    .SYNOPSIS
    Submit multiple compilation jobs to the network cluster
    
    .PARAMETER SourceFiles
    Array of source files to compile
    
    .PARAMETER Language
    Programming language (default: auto-detect)
    
    .PARAMETER ControllerIP
    IP address of the network controller
    #>
    
    param(
        [Parameter(Mandatory)]
        [string[]]$SourceFiles,
        
        [string]$Language = '',
        
        [string]$ControllerIP = 'localhost',
        
        [int]$ControllerPort = 8842
    )
    
    $results = @()
    $totalFiles = $SourceFiles.Count
    $currentFile = 0
    
    Write-Host "[INFO] Submitting batch compilation: $totalFiles files"
    
    foreach ($file in $SourceFiles) {
        $currentFile++
        Write-Host "`n[INFO] [$currentFile/$totalFiles] Processing: $file"
        
        $lang = if ($Language) { $Language } else { Get-LanguageFromExtension -FilePath $file }
        
        try {
            $result = Submit-NetworkCompilationJob -SourceFile $file -Language $lang `
                -ControllerIP $ControllerIP -ControllerPort $ControllerPort
            
            $results += $result
        }
        catch {
            Write-Warning "Failed to compile $file : $_"
            $results += [PSCustomObject]@{
                JobId = ''
                Success = $false
                Output = $_.Exception.Message
                CompileTime = 0
                WorkerName = 'N/A'
            }
        }
    }
    
    # Summary report
    $successful = ($results | Where-Object Success).Count
    $failed = $totalFiles - $successful
    
    Write-Host "`n[INFO] BATCH COMPILATION SUMMARY"
    Write-Host "[INFO] ========================================"
    Write-Host "[SUCCESS] Successful: $successful"
    Write-Host "[ERROR] Failed: $failed"
    Write-Host "[INFO] Total: $totalFiles"
    
    return $results
}

#endregion

#region Helper Functions

function Get-LanguageFromExtension {
    param([string]$FilePath)
    
    $extension = [System.IO.Path]::GetExtension($FilePath).ToLower()
    
    $languageMap = @{
        '.cpp' = 'C++'
        '.cxx' = 'C++'
        '.cc' = 'C++'
        '.c' = 'C'
        '.cs' = 'C#'
        '.rs' = 'Rust'
        '.go' = 'Go'
        '.java' = 'Java'
        '.py' = 'Python'
        '.js' = 'JavaScript'
        '.ts' = 'TypeScript'
        '.ps1' = 'PowerShell'
    }
    
    if ($languageMap.ContainsKey($extension)) {
        return $languageMap[$extension]
    }
    
    return 'Unknown'
}

function Test-NetworkController {
    <#
    .SYNOPSIS
    Test connectivity to network controller
    #>
    
    param(
        [string]$ControllerIP = 'localhost',
        [int]$ControllerPort = 8842
    )
    
    Write-Host "[INFO] Testing connection to $ControllerIP:$ControllerPort"
    
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $result = $client.BeginConnect($ControllerIP, $ControllerPort, $null, $null)
        $success = $result.AsyncWaitHandle.WaitOne(3000, $true)
        
        if ($success) {
            $client.EndConnect($result)
            Write-Host "[SUCCESS] Controller is reachable"
            $client.Close()
            return $true
        }
        else {
            Write-Host "[ERROR] Connection timeout"
            $client.Close()
            return $false
        }
    }
    catch {
        Write-Host "[ERROR] Connection failed: $_"
        return $false
    }
}

function Get-AvailableControllers {
    <#
    .SYNOPSIS
    Discover available network controllers
    #>
    
    Write-Host "[INFO] Discovering network controllers..."
    
    $udpClient = New-Object System.Net.Sockets.UdpClient
    $udpClient.Client.SetSocketOption([System.Net.Sockets.SocketOptionLevel]::Socket, 
                                       [System.Net.Sockets.SocketOptionName]::Broadcast, $true)
    $udpClient.Client.ReceiveTimeout = 3000
    
    $broadcastEP = New-Object System.Net.IPEndPoint([System.Net.IPAddress]::Broadcast, 8843)
    $discoveryMessage = 'DISCOVER_COMPILERS'
    $bytes = [System.Text.Encoding]::ASCII.GetBytes($discoveryMessage)
    
    $controllers = @()
    $udpClient.Send($bytes, $bytes.Length, $broadcastEP) | Out-Null
    
    $timeout = (Get-Date).AddSeconds(3)
    while ((Get-Date) -lt $timeout) {
        try {
            if ($udpClient.Available -gt 0) {
                $remoteEP = New-Object System.Net.IPEndPoint([System.Net.IPAddress]::Any, 0)
                $data = $udpClient.Receive([ref]$remoteEP)
                $response = [System.Text.Encoding]::ASCII.GetString($data)
                
                if ($response -match '^CONTROLLER\|') {
                    $parts = $response -split '\|'
                    $controllers += [PSCustomObject]@{
                        IP = $parts[1]
                        Port = $parts[2]
                        Name = $parts[3]
                        Status = 'Online'
                    }
                }
            }
        }
        catch {
            # Timeout, continue
        }
        Start-Sleep -Milliseconds 100
    }
    
    $udpClient.Close()
    
    if ($controllers.Count -gt 0) {
        Write-Host "[SUCCESS] Found $($controllers.Count) controller(s)"
        return $controllers
    }
    else {
        Write-Host "[INFO] No controllers found on network"
        return @()
    }
}

#endregion

#region Example Usage

if ($MyInvocation.InvocationName -ne '.') {
    Write-Host @"
[INFO] Network Compilation Client Helper

Usage Examples:

1. Discover controllers:
   Get-AvailableControllers

2. Test controller connection:
   Test-NetworkController -ControllerIP '192.168.1.100'

3. Submit single compilation:
   Submit-NetworkCompilationJob -SourceFile 'main.cpp' -Language 'C++' -ControllerIP '192.168.1.100'

4. Submit batch compilation:
   Submit-BatchCompilationJobs -SourceFiles (Get-ChildItem '*.cpp').FullName -Language 'C++' -ControllerIP '192.168.1.100'

5. Auto-discover and compile:
   `$controllers = Get-AvailableControllers
   Submit-NetworkCompilationJob -SourceFile 'test.cpp' -Language 'C++' -ControllerIP `$controllers[0].IP

"@
}

#endregion

# Export functions for module usage
Export-ModuleMember -Function Submit-NetworkCompilationJob, Submit-BatchCompilationJobs, `
    Test-NetworkController, Get-AvailableControllers, Get-LanguageFromExtension

