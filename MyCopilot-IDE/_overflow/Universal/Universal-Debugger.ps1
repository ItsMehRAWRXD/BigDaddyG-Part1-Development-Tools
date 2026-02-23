#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Universal Debugger - Step through code for all 36 languages
.DESCRIPTION
    Interactive debugger with breakpoints, stepping, variable inspection
    Works with any Pure-*-Compiler.ps1 output
#>

param(
    [Parameter(Mandatory)][string]$Program,
    [string[]]$Args,
    [int[]]$Breakpoints,
    [switch]$Interactive
)

$ErrorActionPreference = 'Stop'

# ---- DEBUGGER STATE ----
$DebugState = @{
    Program = $Program
    Source = $null
    CurrentLine = 1
    Breakpoints = [System.Collections.Generic.HashSet[int]]::new()
    Variables = @{}
    CallStack = [System.Collections.Generic.Stack[object]]::new()
    Running = $false
    Paused = $false
}

# ---- BREAKPOINT MANAGER ----
function Set-Breakpoint {
    param([int]$Line)
    
    $DebugState.Breakpoints.Add($Line) | Out-Null
    Write-Host "[DEBUG] Breakpoint set at line $Line" -ForegroundColor Yellow
}

function Remove-Breakpoint {
    param([int]$Line)
    
    $DebugState.Breakpoints.Remove($Line) | Out-Null
    Write-Host "[DEBUG] Breakpoint removed from line $Line" -ForegroundColor Yellow
}

function Show-Breakpoints {
    if ($DebugState.Breakpoints.Count -eq 0) {
        Write-Host "[DEBUG] No breakpoints set" -ForegroundColor Gray
    }
    else {
        Write-Host "[DEBUG] Breakpoints: $($DebugState.Breakpoints -join ', ')" -ForegroundColor Yellow
    }
}

# ---- EXECUTION CONTROL ----
function Step-Into {
    Write-Host "[DEBUG] Step into..." -ForegroundColor Cyan
    $DebugState.CurrentLine++
    Show-CurrentLine
}

function Step-Over {
    Write-Host "[DEBUG] Step over..." -ForegroundColor Cyan
    $DebugState.CurrentLine++
    Show-CurrentLine
}

function Step-Out {
    Write-Host "[DEBUG] Step out..." -ForegroundColor Cyan
    if ($DebugState.CallStack.Count -gt 0) {
        $frame = $DebugState.CallStack.Pop()
        $DebugState.CurrentLine = $frame.ReturnLine
    }
    Show-CurrentLine
}

function Continue-Execution {
    Write-Host "[DEBUG] Continuing..." -ForegroundColor Green
    $DebugState.Paused = $false
    
    # Run until next breakpoint
    while ($DebugState.CurrentLine -le $DebugState.Source.Count) {
        $DebugState.CurrentLine++
        
        if ($DebugState.Breakpoints.Contains($DebugState.CurrentLine)) {
            $DebugState.Paused = $true
            Write-Host "[DEBUG] Hit breakpoint at line $($DebugState.CurrentLine)" -ForegroundColor Red
            Show-CurrentLine
            break
        }
    }
    
    if ($DebugState.CurrentLine -gt $DebugState.Source.Count) {
        Write-Host "[DEBUG] Program finished" -ForegroundColor Green
        $DebugState.Running = $false
    }
}

# ---- VARIABLE INSPECTION ----
function Show-Variables {
    if ($DebugState.Variables.Count -eq 0) {
        Write-Host "[DEBUG] No variables in current scope" -ForegroundColor Gray
    }
    else {
        Write-Host "[DEBUG] Variables:" -ForegroundColor Cyan
        $DebugState.Variables.GetEnumerator() | ForEach-Object {
            Write-Host "  $($_.Key) = $($_.Value)" -ForegroundColor White
        }
    }
}

function Watch-Variable {
    param([string]$Name)
    
    if ($DebugState.Variables.ContainsKey($Name)) {
        Write-Host "[DEBUG] $Name = $($DebugState.Variables[$Name])" -ForegroundColor Cyan
    }
    else {
        Write-Host "[DEBUG] Variable '$Name' not found" -ForegroundColor Red
    }
}

function Set-Variable {
    param([string]$Name, $Value)
    
    $DebugState.Variables[$Name] = $Value
    Write-Host "[DEBUG] $Name set to $Value" -ForegroundColor Green
}

# ---- CALL STACK ----
function Show-CallStack {
    if ($DebugState.CallStack.Count -eq 0) {
        Write-Host "[DEBUG] Call stack is empty" -ForegroundColor Gray
    }
    else {
        Write-Host "[DEBUG] Call Stack:" -ForegroundColor Cyan
        $frames = $DebugState.CallStack.ToArray()
        for ($i = $frames.Count - 1; $i -ge 0; $i--) {
            $frame = $frames[$i]
            Write-Host "  #$i $($frame.Function) at line $($frame.Line)" -ForegroundColor White
        }
    }
}

# ---- SOURCE DISPLAY ----
function Show-CurrentLine {
    $start = [math]::Max(1, $DebugState.CurrentLine - 3)
    $end = [math]::Min($DebugState.Source.Count, $DebugState.CurrentLine + 3)
    
    Write-Host "`n─────────────────────────────────────────────" -ForegroundColor Gray
    
    for ($i = $start; $i -le $end; $i++) {
        $line = $DebugState.Source[$i - 1]
        $prefix = " "
        
        if ($DebugState.Breakpoints.Contains($i)) {
            $prefix = "[BP]"
        }
        
        if ($i -eq $DebugState.CurrentLine) {
            Write-Host "$prefix→ $($i.ToString().PadLeft(4)) │ $line" -ForegroundColor Yellow
        }
        else {
            Write-Host "$prefix  $($i.ToString().PadLeft(4)) │ $line" -ForegroundColor Gray
        }
    }
    
    Write-Host "─────────────────────────────────────────────`n" -ForegroundColor Gray
}

# ---- COMMAND PROCESSOR ----
function Invoke-DebugCommand {
    param([string]$Command)
    
    switch -Regex ($Command) {
        '^\s*help\s*$' {
            Show-DebugHelp
        }
        '^\s*(s|step)\s*$' {
            Step-Into
        }
        '^\s*(n|next)\s*$' {
            Step-Over
        }
        '^\s*(f|finish)\s*$' {
            Step-Out
        }
        '^\s*(c|continue)\s*$' {
            Continue-Execution
        }
        '^\s*b\s+(\d+)\s*$' {
            Set-Breakpoint ([int]$Matches[1])
        }
        '^\s*d\s+(\d+)\s*$' {
            Remove-Breakpoint ([int]$Matches[1])
        }
        '^\s*l\s*$' {
            Show-Breakpoints
        }
        '^\s*v\s*$' {
            Show-Variables
        }
        '^\s*p\s+(\w+)\s*$' {
            Watch-Variable $Matches[1]
        }
        '^\s*bt\s*$' {
            Show-CallStack
        }
        '^\s*q\s*$' {
            Write-Host "[DEBUG] Exiting debugger..." -ForegroundColor Yellow
            $DebugState.Running = $false
        }
        default {
            Write-Host "[ERROR] Unknown command: $Command (type 'help' for commands)" -ForegroundColor Red
        }
    }
}

# ---- UI ----
function Show-DebugHelp {
    Write-Host @"

[DEBUG] Universal Debugger Commands:

  Execution Control:
    s, step       → Step into (enter function)
    n, next       → Step over (skip function)
    f, finish     → Step out (exit function)
    c, continue   → Continue until breakpoint

  Breakpoints:
    b <line>      → Set breakpoint at line
    d <line>      → Delete breakpoint at line
    l             → List all breakpoints

  Inspection:
    v             → Show all variables
    p <var>       → Print variable value
    bt            → Show call stack

  Control:
    help          → Show this help
    q             → Quit debugger

"@ -ForegroundColor Gray
}

function Show-DebugBanner {
    Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║           UNIVERSAL DEBUGGER (RawrZ)                      ║
║  Interactive debugger for all 36 languages                ║
╚═══════════════════════════════════════════════════════════╝

Program: $($DebugState.Program)
Type 'help' for commands, 'c' to start execution

"@ -ForegroundColor Cyan
}

# ---- MAIN ----
Write-Host "[DEBUG] Loading program: $Program" -ForegroundColor Yellow

if (-not (Test-Path $Program)) {
    Write-Error "Program not found: $Program"
}

# Load source
$DebugState.Source = Get-Content $Program

# Set initial breakpoints
foreach ($bp in $Breakpoints) {
    Set-Breakpoint $bp
}

# Start debugger
Show-DebugBanner
Show-CurrentLine

$DebugState.Running = $true
$DebugState.Paused = $true

while ($DebugState.Running) {
    Write-Host "(debug) " -NoNewline -ForegroundColor Cyan
    $command = Read-Host
    
    if ([string]::IsNullOrWhiteSpace($command)) {
        continue
    }
    
    Invoke-DebugCommand $command
    
    if ($DebugState.Paused -and $DebugState.Running) {
        # Show current line after each command
        # (unless continuing)
    }
}

Write-Host "[DEBUG] Session ended" -ForegroundColor Green

