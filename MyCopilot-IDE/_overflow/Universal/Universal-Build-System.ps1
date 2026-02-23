#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Universal Build System - Orchestrate complex multi-language builds
.DESCRIPTION
    Like Make/CMake/Gradle combined - build any project with any compiler
    Supports dependency graphs, incremental builds, multi-target builds
#>

param(
    [string]$BuildFile = "build.rawrz.json",
    [string[]]$Targets = @('default'),
    [switch]$Clean,
    [switch]$Verbose,
    [switch]$DryRun,
    [int]$Jobs = 0
)

$ErrorActionPreference = 'Stop'

# ---- BUILD GRAPH ----
class BuildTask {
    [string]$Name
    [string[]]$Inputs
    [string[]]$Outputs
    [string[]]$Dependencies
    [scriptblock]$Action
    [bool]$Completed = $false
    [bool]$InProgress = $false
}

function Get-BuildGraph {
    param($BuildConfig)
    
    $graph = @{}
    
    foreach ($task in $BuildConfig.tasks.PSObject.Properties) {
        $taskName = $task.Name
        $taskDef = $task.Value
        
        $buildTask = [BuildTask]@{
            Name = $taskName
            Inputs = $taskDef.inputs
            Outputs = $taskDef.outputs
            Dependencies = $taskDef.depends
            Action = [scriptblock]::Create($taskDef.script)
        }
        
        $graph[$taskName] = $buildTask
    }
    
    return $graph
}

# ---- DEPENDENCY RESOLVER ----
function Resolve-BuildOrder {
    param($Graph, $Target)
    
    $visited = @{}
    $order = [System.Collections.Generic.List[string]]::new()
    
    function Visit {
        param($Node)
        
        if ($visited[$Node] -eq 'visiting') {
            throw "Circular dependency detected at: $Node"
        }
        
        if ($visited[$Node] -eq 'visited') {
            return
        }
        
        $visited[$Node] = 'visiting'
        
        $task = $Graph[$Node]
        if ($task.Dependencies) {
            foreach ($dep in $task.Dependencies) {
                Visit $dep
            }
        }
        
        $visited[$Node] = 'visited'
        $order.Add($Node)
    }
    
    Visit $Target
    return $order
}

# ---- INCREMENTAL BUILD DETECTION ----
function Test-NeedsRebuild {
    param($Task)
    
    # Check if outputs exist
    $allOutputsExist = $true
    foreach ($output in $Task.Outputs) {
        if (-not (Test-Path $output)) {
            $allOutputsExist = $false
            break
        }
    }
    
    if (-not $allOutputsExist) {
        return $true
    }
    
    # Check if inputs are newer than outputs
    $newestOutput = ($Task.Outputs | ForEach-Object { Get-Item $_ } | Measure-Object LastWriteTime -Maximum).Maximum
    
    foreach ($input in $Task.Inputs) {
        if (Test-Path $input) {
            $inputTime = (Get-Item $input).LastWriteTime
            if ($inputTime -gt $newestOutput) {
                return $true
            }
        }
    }
    
    return $false
}

# ---- TASK EXECUTOR ----
function Invoke-BuildTask {
    param($Task, $DryRun, $Verbose)
    
    Write-Host "[BUILD] $($Task.Name)" -ForegroundColor Yellow
    
    if ($Verbose) {
        Write-Host "  Inputs:  $($Task.Inputs -join ', ')" -ForegroundColor Gray
        Write-Host "  Outputs: $($Task.Outputs -join ', ')" -ForegroundColor Gray
    }
    
    if (-not (Test-NeedsRebuild $Task)) {
        Write-Host "  [SKIP] Up to date" -ForegroundColor Green
        $Task.Completed = $true
        return
    }
    
    if ($DryRun) {
        Write-Host "  [DRY-RUN] Would execute: $($Task.Action)" -ForegroundColor Cyan
    }
    else {
        try {
            $Task.InProgress = $true
            $startTime = Get-Date
            
            & $Task.Action
            
            $duration = ((Get-Date) - $startTime).TotalSeconds
            Write-Host "  [SUCCESS] Completed in $([math]::Round($duration, 2))s" -ForegroundColor Green
            
            $Task.Completed = $true
        }
        catch {
            Write-Error "Task '$($Task.Name)' failed: $_"
        }
        finally {
            $Task.InProgress = $false
        }
    }
}

# ---- PARALLEL BUILD ENGINE ----
function Start-ParallelBuild {
    param($Graph, $Order, $MaxJobs)
    
    if ($MaxJobs -eq 0) {
        $MaxJobs = [Environment]::ProcessorCount
    }
    
    Write-Host "[INFO] Building with $MaxJobs parallel jobs" -ForegroundColor Cyan
    
    $completed = 0
    $total = $Order.Count
    
    while ($completed -lt $total) {
        # Find tasks ready to execute
        $ready = $Order | Where-Object {
            $task = $Graph[$_]
            -not $task.Completed -and -not $task.InProgress -and
            ($task.Dependencies | ForEach-Object { $Graph[$_].Completed }) -notcontains $false
        }
        
        $running = $Order | Where-Object { $Graph[$_].InProgress }
        $available = $MaxJobs - $running.Count
        
        $toStart = $ready | Select-Object -First $available
        
        foreach ($taskName in $toStart) {
            $task = $Graph[$taskName]
            
            Start-Job -Name $taskName -ScriptBlock {
                param($TaskAction)
                & $TaskAction
            } -ArgumentList $task.Action | Out-Null
            
            $task.InProgress = $true
        }
        
        # Check completed jobs
        $jobs = Get-Job | Where-Object { $_.Name -in $Order }
        foreach ($job in $jobs) {
            if ($job.State -eq 'Completed') {
                $task = $Graph[$job.Name]
                Receive-Job $job
                Remove-Job $job
                $task.Completed = $true
                $task.InProgress = $false
                $completed++
                
                Write-Progress -Activity "Building" -Status "$completed/$total tasks" -PercentComplete (100 * $completed / $total)
            }
            elseif ($job.State -eq 'Failed') {
                Receive-Job $job
                Remove-Job $job
                throw "Task $($job.Name) failed"
            }
        }
        
        Start-Sleep -Milliseconds 100
    }
}

# ---- BUILD FILE TEMPLATES ----
function New-BuildFile {
    param($ProjectDir, $Language)
    
    $template = @{
        version = "1.0"
        project = @{
            name = (Split-Path $ProjectDir -Leaf)
            language = $Language
            compiler = "Pure-$Language-Compiler.ps1"
        }
        tasks = @{
            clean = @{
                inputs = @()
                outputs = @()
                depends = @()
                script = 'Remove-Item *.exe,*.ps1 -Force -ErrorAction SilentlyContinue'
            }
            compile = @{
                inputs = @("src/*.txt")
                outputs = @("bin/output.exe")
                depends = @()
                script = @"
New-Item -ItemType Directory -Force bin | Out-Null
`$compiler = Join-Path `$PSScriptRoot "Pure-$Language-Compiler.ps1"
`$sources = Get-ChildItem src/*.txt
foreach (`$src in `$sources) {
    & `$compiler -Source `$src.FullName -OutFile "bin/`$(`$src.BaseName).exe"
}
"@
            }
            link = @{
                inputs = @("bin/*.exe")
                outputs = @("dist/app.exe")
                depends = @("compile")
                script = @"
New-Item -ItemType Directory -Force dist | Out-Null
`$linker = Join-Path `$PSScriptRoot "Universal-Linker.ps1"
& `$linker -Inputs (Get-ChildItem bin/*.exe) -Output dist/app.exe -Type exe
"@
            }
            test = @{
                inputs = @("dist/app.exe")
                outputs = @()
                depends = @("link")
                script = '& dist/app.exe'
            }
            default = @{
                inputs = @()
                outputs = @()
                depends = @("test")
                script = 'Write-Host "[SUCCESS] Build complete!" -ForegroundColor Green'
            }
        }
    }
    
    $buildFile = Join-Path $ProjectDir "build.rawrz.json"
    $template | ConvertTo-Json -Depth 10 | Set-Content $buildFile
    
    Write-Host "[SUCCESS] Created: $buildFile" -ForegroundColor Green
}

# ---- MAIN ----
Write-Host "`n[INFO] ================================================================" -ForegroundColor Cyan
Write-Host "[INFO]        UNIVERSAL BUILD SYSTEM (RawrZ)" -ForegroundColor Cyan
Write-Host "[INFO] ================================================================`n" -ForegroundColor Cyan

if (-not (Test-Path $BuildFile)) {
    Write-Host "[ERROR] Build file not found: $BuildFile" -ForegroundColor Red
    Write-Host "[INFO] Create one with:" -ForegroundColor Yellow
    Write-Host "  New-BuildFile -ProjectDir . -Language Python" -ForegroundColor Gray
    exit 1
}

# Load build configuration
$buildConfig = Get-Content $BuildFile -Raw | ConvertFrom-Json

Write-Host "[INFO] Project: $($buildConfig.project.name)" -ForegroundColor Cyan
Write-Host "[INFO] Language: $($buildConfig.project.language)" -ForegroundColor Cyan
Write-Host "[INFO] Targets: $($Targets -join ', ')`n" -ForegroundColor Cyan

# Clean if requested
if ($Clean) {
    Write-Host "[CLEAN] Removing build artifacts..." -ForegroundColor Yellow
    $cleanTask = $buildConfig.tasks.clean
    if ($cleanTask) {
        Invoke-Expression $cleanTask.script
    }
    Write-Host "[SUCCESS] Clean complete`n" -ForegroundColor Green
}

# Build dependency graph
$graph = Get-BuildGraph $buildConfig

# Build each target
foreach ($target in $Targets) {
    if (-not $graph.ContainsKey($target)) {
        Write-Error "Unknown target: $target"
    }
    
    Write-Host "[INFO] Building target: $target" -ForegroundColor Yellow
    
    # Resolve build order
    $order = Resolve-BuildOrder $graph $target
    
    Write-Host "[INFO] Build order: $($order -join ' → ')`n" -ForegroundColor Gray
    
    # Execute tasks
    if ($Jobs -gt 1) {
        Start-ParallelBuild $graph $order $Jobs
    }
    else {
        foreach ($taskName in $order) {
            $task = $graph[$taskName]
            Invoke-BuildTask $task $DryRun $Verbose
        }
    }
}

Write-Host "`n[SUCCESS] ================================================================" -ForegroundColor Green
Write-Host "[SUCCESS] All targets built successfully!" -ForegroundColor Green
Write-Host "[SUCCESS] ================================================================`n" -ForegroundColor Green

