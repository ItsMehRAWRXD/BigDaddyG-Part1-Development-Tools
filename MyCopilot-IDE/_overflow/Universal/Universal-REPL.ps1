#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Universal REPL - Interactive shell for all 36 languages
.DESCRIPTION
    Read-Eval-Print-Loop for any Pure-*-Compiler.ps1
    Instant compilation and execution with history and autocomplete
#>

param(
    [string]$Language = 'Python',
    [string]$Prompt = '>>> ',
    [switch]$MultiLine,
    [string]$HistoryFile = ".rawrz-repl-history.json"
)

$ErrorActionPreference = 'Stop'

# ---- REPL STATE ----
$State = @{
    Language = $Language
    Compiler = Join-Path $PSScriptRoot "Pure-$Language-Compiler.ps1"
    History = [System.Collections.Generic.List[string]]::new()
    Context = @{}
    LineCount = 0
}

# ---- HISTORY MANAGER ----
function Save-History {
    param($HistoryFile)
    
    $historyPath = Join-Path (Get-Location) $HistoryFile
    $State.History | ConvertTo-Json | Set-Content $historyPath
}

function Load-History {
    param($HistoryFile)
    
    $historyPath = Join-Path (Get-Location) $HistoryFile
    if (Test-Path $historyPath) {
        $loaded = Get-Content $historyPath -Raw | ConvertFrom-Json
        foreach ($item in $loaded) {
            $State.History.Add($item)
        }
    }
}

# ---- EVALUATOR ----
function Invoke-REPLEval {
    param($Code)
    
    $State.LineCount++
    
    # Create temp source file
    $tempSource = Join-Path $env:TEMP "repl_$($State.LineCount).txt"
    $Code | Set-Content $tempSource
    
    try {
        # Compile
        $tempOutput = [IO.Path]::ChangeExtension($tempSource, '.exe')
        & $State.Compiler -Source $tempSource -OutFile $tempOutput -ErrorAction Stop 2>&1 | Out-Null
        
        # Execute
        if (Test-Path $tempOutput) {
            $result = & $tempOutput 2>&1
            return $result
        }
        else {
            return "[ERROR] Compilation produced no output"
        }
    }
    catch {
        return "[ERROR] $($_.Exception.Message)"
    }
    finally {
        # Cleanup
        Remove-Item $tempSource -ErrorAction SilentlyContinue
        Remove-Item $tempOutput -ErrorAction SilentlyContinue
    }
}

# ---- AUTOCOMPLETION ----
function Get-Completions {
    param($Partial)
    
    $keywords = @('print','if','else','while','for','fn','func','def','return','let','var','const')
    $builtins = @('len','max','min','abs','sqrt')
    
    $all = $keywords + $builtins + $State.Context.Keys
    
    return $all | Where-Object { $_ -like "$Partial*" }
}

# ---- MULTI-LINE MODE ----
function Read-MultiLine {
    param($InitialPrompt)
    
    $lines = [System.Collections.Generic.List[string]]::new()
    $lines.Add((Read-Host $InitialPrompt))
    
    while ($true) {
        $line = Read-Host "... "
        if ([string]::IsNullOrWhiteSpace($line)) {
            break
        }
        $lines.Add($line)
    }
    
    return $lines -join "`n"
}

# ---- SPECIAL COMMANDS ----
function Invoke-SpecialCommand {
    param($Command)
    
    switch -Regex ($Command) {
        '^\s*:help\s*$' {
            Show-Help
            return $true
        }
        '^\s*:exit\s*$' {
            Write-Host "[INFO] Exiting REPL..." -ForegroundColor Yellow
            Save-History $HistoryFile
            exit 0
        }
        '^\s*:clear\s*$' {
            Clear-Host
            Show-Banner
            return $true
        }
        '^\s*:history\s*$' {
            for ($i = 0; $i -lt $State.History.Count; $i++) {
                Write-Host "[$i] $($State.History[$i])" -ForegroundColor Gray
            }
            return $true
        }
        '^\s*:vars\s*$' {
            $State.Context.GetEnumerator() | ForEach-Object {
                Write-Host "$($_.Key) = $($_.Value)" -ForegroundColor Cyan
            }
            return $true
        }
        '^\s*:lang\s+(\w+)\s*$' {
            $newLang = $Matches[1]
            $newCompiler = Join-Path $PSScriptRoot "Pure-$newLang-Compiler.ps1"
            if (Test-Path $newCompiler) {
                $State.Language = $newLang
                $State.Compiler = $newCompiler
                Write-Host "[INFO] Switched to $newLang" -ForegroundColor Green
            }
            else {
                Write-Host "[ERROR] Compiler not found for $newLang" -ForegroundColor Red
            }
            return $true
        }
        default {
            return $false
        }
    }
}

# ---- UI ----
function Show-Banner {
    Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║           UNIVERSAL REPL (RawrZ)                          ║
║  Interactive shell for all 36 languages                   ║
╚═══════════════════════════════════════════════════════════╝

Language: $($State.Language)
Compiler: $($State.Compiler)

Special commands:
  :help     - Show help
  :exit     - Exit REPL
  :clear    - Clear screen
  :history  - Show command history
  :vars     - Show variables
  :lang <L> - Switch language

"@ -ForegroundColor Cyan
}

function Show-Help {
    Write-Host @"

[HELP] Universal REPL Commands:

  Basic Usage:
    $Prompt print "Hello World"    → Execute immediately
    $Prompt let x = 42               → Define variable
    $Prompt print x                  → Use variable

  Special Commands:
    :help                            → Show this help
    :exit                            → Exit REPL
    :clear                           → Clear screen
    :history                         → Show command history
    :vars                            → Show defined variables
    :lang <language>                 → Switch language

  Keyboard Shortcuts:
    Tab                              → Autocomplete
    Ctrl+C                           → Cancel current line
    Ctrl+D                           → Exit

"@ -ForegroundColor Gray
}

# ---- MAIN LOOP ----
Load-History $HistoryFile
Show-Banner

while ($true) {
    try {
        # Read input
        Write-Host $Prompt -NoNewline -ForegroundColor Green
        
        $input = if ($MultiLine) {
            Read-MultiLine $Prompt
        }
        else {
            Read-Host
        }
        
        if ([string]::IsNullOrWhiteSpace($input)) {
            continue
        }
        
        # Check for special commands
        if (Invoke-SpecialCommand $input) {
            continue
        }
        
        # Add to history
        $State.History.Add($input)
        
        # Evaluate
        $result = Invoke-REPLEval $input
        
        # Print result
        if ($result) {
            Write-Host $result -ForegroundColor White
        }
    }
    catch {
        Write-Host "[ERROR] $($_.Exception.Message)" -ForegroundColor Red
    }
}

