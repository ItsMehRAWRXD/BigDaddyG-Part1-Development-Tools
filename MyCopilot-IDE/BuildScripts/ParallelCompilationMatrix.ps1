# ParallelCompilationMatrix.ps1 - Parallel Compilation Matrix
# Full CPU utilization through parallel compilation
# Zero external dependencies - Production-ready code only

param(
    [ValidateSet('Initialize', 'Compile', 'Monitor', 'Shutdown')]
    [string]$Action = 'Initialize',
    
    [string[]]$SourceFiles = @(),
    [string]$Language = 'auto',
    [string]$OutputDir = '.',
    [int]$MaxThreads = [Environment]::ProcessorCount,
    [switch]$LoadBalance,
    [switch]$ShowProgress
)

$ErrorActionPreference = 'Stop'

# Global parallel configuration
$script:ParallelConfig = @{
    MaxThreads = $MaxThreads
    ThreadPool = $null
    CompilationQueue = [System.Collections.Concurrent.ConcurrentQueue[object]]::new()
    ActiveJobs = [System.Collections.Concurrent.ConcurrentDictionary[string, object]]::new()
    Results = [System.Collections.Concurrent.ConcurrentBag[object]]::new()
    IsInitialized = $false
}

# Performance monitoring
$script:PerfMonitor = @{
    StartTime = $null
    CompletedJobs = 0
    TotalJobs = 0
    CPUSamples = @()
    ThreadUtilization = @{}
}

#region Initialization Functions

function Initialize-ParallelSystem {
    Write-Host "[INFO] ========================================" -ForegroundColor Cyan
    Write-Host "[INFO] PARALLEL COMPILATION MATRIX" -ForegroundColor Cyan
    Write-Host "[INFO] ========================================" -ForegroundColor Cyan
    
    # Detect CPU capabilities
    $cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
    $physicalCores = $cpu.NumberOfCores
    $logicalCores = $cpu.NumberOfLogicalProcessors
    
    Write-Host "[INFO] CPU: $($cpu.Name)"
    Write-Host "[INFO] Physical Cores: $physicalCores"
    Write-Host "[INFO] Logical Cores: $logicalCores"
    Write-Host "[INFO] Max Threads: $($script:ParallelConfig.MaxThreads)"
    
    # Create runspace pool for parallel execution
    $runspacePool = [runspacefactory]::CreateRunspacePool(1, $script:ParallelConfig.MaxThreads)
    $runspacePool.Open()
    $script:ParallelConfig.ThreadPool = $runspacePool
    $script:ParallelConfig.IsInitialized = $true
    
    Write-Host "[SUCCESS] Parallel system initialized" -ForegroundColor Green
    Write-Host "[INFO] Ready for parallel compilation!" -ForegroundColor Cyan
    Write-Host ""
}

#endregion

#region Job Management Functions

function New-CompilationJob {
    param(
        [string]$SourceFile,
        [string]$OutputFile,
        [string]$Language,
        [string[]]$Arguments = @(),
        [int]$JobId
    )
    
    return @{
        JobId = $JobId
        SourceFile = $SourceFile
        OutputFile = $OutputFile
        Language = $Language
        Arguments = $Arguments
        Priority = Get-JobPriority -SourceFile $SourceFile
        Complexity = Measure-FileComplexity -SourceFile $SourceFile
        Status = 'Queued'
        ThreadId = $null
        StartTime = $null
        EndTime = $null
        CompileTimeMs = 0
    }
}

function Get-JobPriority {
    param([string]$SourceFile)
    
    $fileName = Split-Path $SourceFile -Leaf
    
    # Higher priority for main/entry files
    if ($fileName -match '^(main|program|entry)') {
        return 10
    }
    
    # Medium priority for headers
    if ($fileName -match '\.(h|hpp)$') {
        return 5
    }
    
    # Normal priority
    return 1
}

function Measure-FileComplexity {
    param([string]$SourceFile)
    
    if (-not (Test-Path $SourceFile)) {
        return 1
    }
    
    $fileSize = (Get-Item $SourceFile).Length
    $lineCount = (Get-Content $SourceFile).Count
    
    # Simple heuristic: larger files = more complex
    $complexity = [math]::Log($fileSize + 1) * [math]::Log($lineCount + 1)
    
    return [math]::Round($complexity, 0)
}

function Sort-JobsByComplexity {
    param([array]$Jobs, [bool]$LoadBalance)
    
    if ($LoadBalance) {
        # Sort by complexity (descending) for better load balancing
        # Complex jobs start first to maximize parallelism
        return $Jobs | Sort-Object @{Expression={$_.Complexity}; Descending=$true}, @{Expression={$_.Priority}; Descending=$true}
    }
    else {
        # Sort by priority only
        return $Jobs | Sort-Object @{Expression={$_.Priority}; Descending=$true}
    }
}

#endregion

#region Parallel Execution Functions

function Invoke-ParallelCompilation {
    param(
        [Parameter(Mandatory)]
        [array]$Jobs,
        
        [bool]$LoadBalance = $false,
        [bool]$ShowProgress = $false
    )
    
    if (-not $script:ParallelConfig.IsInitialized) {
        Initialize-ParallelSystem
    }
    
    $script:PerfMonitor.StartTime = Get-Date
    $script:PerfMonitor.TotalJobs = $Jobs.Count
    $script:PerfMonitor.CompletedJobs = 0
    
    Write-Host "[INFO] Starting parallel compilation of $($Jobs.Count) files"
    Write-Host "[INFO] Threads: $($script:ParallelConfig.MaxThreads)"
    Write-Host "[INFO] Load Balancing: $(if ($LoadBalance) { 'ENABLED' } else { 'DISABLED' })"
    Write-Host ""
    
    # Sort jobs for optimal execution
    $sortedJobs = Sort-JobsByComplexity -Jobs $Jobs -LoadBalance $LoadBalance
    
    # Create compilation script block
    $compilationScript = {
        param($Job)
        
        $result = @{
            JobId = $Job.JobId
            SourceFile = $Job.SourceFile
            OutputFile = $Job.OutputFile
            Success = $false
            Output = ""
            CompileTimeMs = 0
            ThreadId = [System.Threading.Thread]::CurrentThread.ManagedThreadId
            StartTime = Get-Date
        }
        
        try {
            $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
            
            # Determine compiler
            $extension = [System.IO.Path]::GetExtension($Job.SourceFile).ToLower()
            $compiler = switch ($extension) {
                '.cpp' { 'cl.exe' }
                '.c'   { 'cl.exe' }
                '.cs'  { 'csc.exe' }
                '.java' { 'javac.exe' }
                '.rs'  { 'rustc.exe' }
                default { $null }
            }
            
            if ($compiler) {
                # Check if compiler exists
                $compilerPath = Get-Command $compiler -ErrorAction SilentlyContinue
                
                if ($compilerPath) {
                    # Execute compilation
                    $allArgs = $Job.Arguments + @($Job.SourceFile, "/Fe:$($Job.OutputFile)")
                    $output = & $compiler @allArgs 2>&1
                    $success = $LASTEXITCODE -eq 0
                    
                    $result.Success = $success
                    $result.Output = $output -join "`n"
                }
                else {
                    $result.Output = "Compiler not found: $compiler"
                }
            }
            else {
                $result.Output = "Unknown file type: $extension"
            }
            
            $stopwatch.Stop()
            $result.CompileTimeMs = $stopwatch.ElapsedMilliseconds
            $result.EndTime = Get-Date
        }
        catch {
            $result.Output = $_.Exception.Message
        }
        
        return $result
    }
    
    # Launch parallel jobs
    $runningJobs = @()
    
    foreach ($job in $sortedJobs) {
        $powerShell = [powershell]::Create()
        $powerShell.RunspacePool = $script:ParallelConfig.ThreadPool
        
        $null = $powerShell.AddScript($compilationScript)
        $null = $powerShell.AddParameter("Job", $job)
        
        $handle = $powerShell.BeginInvoke()
        
        $runningJobs += @{
            PowerShell = $powerShell
            Handle = $handle
            Job = $job
            StartTime = Get-Date
        }
    }
    
    Write-Host "[INFO] Launched $($runningJobs.Count) parallel compilation jobs"
    
    # Monitor and collect results
    $results = @()
    $progressId = 1
    
    while ($runningJobs.Count -gt 0) {
        $completedJobs = $runningJobs | Where-Object { $_.Handle.IsCompleted }
        
        foreach ($completedJob in $completedJobs) {
            try {
                $result = $completedJob.PowerShell.EndInvoke($completedJob.Handle)
                $results += $result
                
                $script:PerfMonitor.CompletedJobs++
                
                # Track thread utilization
                $threadId = $result.ThreadId
                if (-not $script:PerfMonitor.ThreadUtilization.ContainsKey($threadId)) {
                    $script:PerfMonitor.ThreadUtilization[$threadId] = 0
                }
                $script:PerfMonitor.ThreadUtilization[$threadId]++
                
                if ($ShowProgress) {
                    $percentComplete = ($script:PerfMonitor.CompletedJobs / $script:PerfMonitor.TotalJobs) * 100
                    $fileName = Split-Path $result.SourceFile -Leaf
                    $status = if ($result.Success) { "[SUCCESS]" } else { "[ERROR]" }
                    
                    Write-Progress -Id $progressId -Activity "Parallel Compilation" `
                        -Status "$status $fileName (Thread $($result.ThreadId))" `
                        -PercentComplete $percentComplete `
                        -CurrentOperation "Completed: $($script:PerfMonitor.CompletedJobs)/$($script:PerfMonitor.TotalJobs) | Time: $($result.CompileTimeMs)ms"
                }
                
                $completedJob.PowerShell.Dispose()
            }
            catch {
                Write-Warning "Error collecting result: $_"
            }
        }
        
        # Remove completed jobs
        $runningJobs = $runningJobs | Where-Object { -not $_.Handle.IsCompleted }
        
        if ($runningJobs.Count -gt 0) {
            # Sample CPU usage
            $cpuUsage = Get-CpuUsage
            $script:PerfMonitor.CPUSamples += $cpuUsage
            
            Start-Sleep -Milliseconds 100
        }
    }
    
    if ($ShowProgress) {
        Write-Progress -Id $progressId -Activity "Parallel Compilation" -Completed
    }
    
    # Calculate statistics
    $totalTime = ((Get-Date) - $script:PerfMonitor.StartTime).TotalSeconds
    $successful = ($results | Where-Object Success).Count
    $failed = ($results | Where-Object { -not $_.Success }).Count
    
    # Calculate speedup
    $sequentialTime = ($results.CompileTimeMs | Measure-Object -Sum).Sum / 1000
    $speedup = if ($totalTime -gt 0) { [math]::Round($sequentialTime / $totalTime, 2) } else { 1.0 }
    $efficiency = [math]::Round(($speedup / $script:ParallelConfig.MaxThreads) * 100, 1)
    
    # Average CPU usage
    $avgCpu = if ($script:PerfMonitor.CPUSamples.Count -gt 0) {
        [math]::Round(($script:PerfMonitor.CPUSamples | Measure-Object -Average).Average, 1)
    } else { 0 }
    
    # Display results
    Write-Host ""
    Write-Host "[INFO] ========================================" -ForegroundColor Cyan
    Write-Host "[INFO] PARALLEL COMPILATION COMPLETE" -ForegroundColor Cyan
    Write-Host "[INFO] ========================================" -ForegroundColor Cyan
    Write-Host "[SUCCESS] Successful: $successful" -ForegroundColor Green
    Write-Host "[ERROR] Failed: $failed" -ForegroundColor $(if ($failed -gt 0) { 'Red' } else { 'Gray' })
    Write-Host "[INFO] Parallel Time: $([math]::Round($totalTime, 2))s"
    Write-Host "[INFO] Sequential Time: $([math]::Round($sequentialTime, 2))s"
    Write-Host "[INFO] Speedup: ${speedup}x"
    Write-Host "[INFO] Efficiency: $efficiency%"
    Write-Host "[INFO] Avg CPU Usage: $avgCpu%"
    Write-Host "[INFO] Threads Used: $($script:PerfMonitor.ThreadUtilization.Count)"
    
    # Thread utilization breakdown
    if ($script:PerfMonitor.ThreadUtilization.Count -gt 0) {
        Write-Host ""
        Write-Host "[INFO] Thread Utilization:" -ForegroundColor Yellow
        foreach ($thread in ($script:PerfMonitor.ThreadUtilization.GetEnumerator() | Sort-Object Value -Descending)) {
            $bar = "#" * [math]::Min($thread.Value, 50)
            Write-Host "[INFO]   Thread $($thread.Key.ToString().PadLeft(3)): $bar ($($thread.Value) jobs)"
        }
    }
    
    Write-Host ""
    
    return @{
        Results = $results
        Statistics = @{
            TotalTime = $totalTime
            SequentialTime = $sequentialTime
            Speedup = $speedup
            Efficiency = $efficiency
            AvgCpuUsage = $avgCpu
            Successful = $successful
            Failed = $failed
            ThreadCount = $script:PerfMonitor.ThreadUtilization.Count
        }
    }
}

#endregion

#region Monitoring Functions

function Get-CpuUsage {
    try {
        $cpuCounter = Get-Counter '\Processor(_Total)\% Processor Time' -ErrorAction SilentlyContinue
        if ($cpuCounter) {
            return [math]::Round($cpuCounter.CounterSamples[0].CookedValue, 1)
        }
    }
    catch {
        # Fallback method using WMI
        try {
            $cpu = Get-CimInstance Win32_Processor
            return [math]::Round($cpu.LoadPercentage, 1)
        }
        catch {
            return 0
        }
    }
    return 0
}

function Show-ParallelMonitor {
    Write-Host "`n[INFO] Parallel Compilation Monitor" -ForegroundColor Cyan
    Write-Host "[INFO] Press Ctrl+C to stop monitoring`n"
    
    $previousCpu = 0
    $previousCompleted = 0
    
    while ($true) {
        $cpuUsage = Get-CpuUsage
        $completed = $script:PerfMonitor.CompletedJobs
        $total = $script:PerfMonitor.TotalJobs
        
        # Calculate compilation rate
        $compilationRate = $completed - $previousCompleted
        $previousCompleted = $completed
        
        # CPU trend
        $cpuTrend = if ($cpuUsage -gt $previousCpu + 5) { "↑" } 
                    elseif ($cpuUsage -lt $previousCpu - 5) { "↓" } 
                    else { "→" }
        $previousCpu = $cpuUsage
        
        # Progress bar
        $progressPercent = if ($total -gt 0) { [math]::Round(($completed / $total) * 100) } else { 0 }
        $progressBar = ("█" * ($progressPercent / 2)) + ("░" * (50 - ($progressPercent / 2)))
        
        # Clear and redraw
        Clear-Host
        Write-Host "[INFO] ========================================" -ForegroundColor Cyan
        Write-Host "[INFO] PARALLEL COMPILATION MONITOR" -ForegroundColor Cyan
        Write-Host "[INFO] ========================================" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "[INFO] Progress: $progressBar $progressPercent%"
        Write-Host "[INFO] Completed: $completed / $total"
        Write-Host "[INFO] CPU Usage: $cpuUsage% $cpuTrend"
        Write-Host "[INFO] Compile Rate: $compilationRate files/sec"
        Write-Host "[INFO] Active Threads: $($script:ParallelConfig.MaxThreads)"
        Write-Host ""
        
        if ($completed -ge $total -and $total -gt 0) {
            Write-Host "[SUCCESS] All compilations complete!" -ForegroundColor Green
            break
        }
        
        Start-Sleep -Seconds 1
    }
}

function Optimize-ThreadCount {
    param([int]$TargetCpuUsage = 90)
    
    $currentCpu = Get-CpuUsage
    $optimalThreads = $script:ParallelConfig.MaxThreads
    
    Write-Host "[INFO] Current CPU: $currentCpu%"
    Write-Host "[INFO] Target CPU: $TargetCpuUsage%"
    
    # Dynamic thread adjustment
    if ($currentCpu -lt $TargetCpuUsage * 0.7) {
        # Underutilized - could use more threads
        $optimalThreads = [math]::Min([Environment]::ProcessorCount * 2, $script:ParallelConfig.MaxThreads * 1.5)
        Write-Host "[INFO] CPU underutilized - suggest increasing threads to $optimalThreads"
    }
    elseif ($currentCpu -gt 95) {
        # Overloaded - reduce threads
        $optimalThreads = [math]::Max([int]($script:ParallelConfig.MaxThreads * 0.75), 1)
        Write-Host "[INFO] CPU overloaded - suggest reducing threads to $optimalThreads"
    }
    else {
        Write-Host "[SUCCESS] CPU utilization is optimal"
    }
    
    return $optimalThreads
}

#endregion

#region Batch Compilation Functions

function Invoke-BatchParallelCompilation {
    param(
        [string[]]$SourceFiles,
        [string]$Language = 'auto',
        [string]$OutputDir = '.',
        [bool]$LoadBalance = $false,
        [bool]$ShowProgress = $false
    )
    
    if ($SourceFiles.Count -eq 0) {
        Write-Error "No source files provided"
        return
    }
    
    Write-Host "[INFO] Preparing batch compilation: $($SourceFiles.Count) files"
    
    # Create compilation jobs
    $jobs = @()
    $jobId = 1
    
    foreach ($sourceFile in $SourceFiles) {
        if (-not (Test-Path $sourceFile)) {
            Write-Warning "Source file not found: $sourceFile"
            continue
        }
        
        $baseName = [System.IO.Path]::GetFileNameWithoutExtension($sourceFile)
        $outputFile = Join-Path $OutputDir "$baseName.exe"
        
        # Auto-detect language if needed
        $fileLang = if ($Language -eq 'auto') {
            Get-LanguageFromFile -FilePath $sourceFile
        } else {
            $Language
        }
        
        $job = New-CompilationJob -SourceFile $sourceFile -OutputFile $outputFile `
            -Language $fileLang -JobId $jobId
        
        $jobs += $job
        $jobId++
    }
    
    Write-Host "[INFO] Created $($jobs.Count) compilation jobs"
    
    # Execute parallel compilation
    $result = Invoke-ParallelCompilation -Jobs $jobs -LoadBalance $LoadBalance -ShowProgress $ShowProgress
    
    return $result
}

function Get-LanguageFromFile {
    param([string]$FilePath)
    
    $extension = [System.IO.Path]::GetExtension($FilePath).ToLower()
    
    $langMap = @{
        '.cpp' = 'C++'
        '.c' = 'C'
        '.cs' = 'C#'
        '.java' = 'Java'
        '.rs' = 'Rust'
        '.go' = 'Go'
    }
    
    if ($langMap.ContainsKey($extension)) {
        return $langMap[$extension]
    }
    
    return 'Unknown'
}

#endregion

#region Cleanup Functions

function Stop-ParallelSystem {
    Write-Host "[INFO] Shutting down parallel system..."
    
    if ($script:ParallelConfig.ThreadPool) {
        $script:ParallelConfig.ThreadPool.Close()
        $script:ParallelConfig.ThreadPool.Dispose()
        $script:ParallelConfig.ThreadPool = $null
    }
    
    $script:ParallelConfig.IsInitialized = $false
    
    Write-Host "[SUCCESS] Parallel system shut down"
}

#endregion

#region Main Execution

switch ($Action) {
    'Initialize' {
        Initialize-ParallelSystem
    }
    
    'Compile' {
        if ($SourceFiles.Count -eq 0) {
            Write-Error "No source files provided. Use -SourceFiles parameter."
            exit 1
        }
        
        $result = Invoke-BatchParallelCompilation -SourceFiles $SourceFiles -Language $Language `
            -OutputDir $OutputDir -LoadBalance:$LoadBalance -ShowProgress:$ShowProgress
        
        if ($result.Statistics.Failed -gt 0) {
            exit 1
        }
    }
    
    'Monitor' {
        Show-ParallelMonitor
    }
    
    'Shutdown' {
        Stop-ParallelSystem
    }
}

#endregion

