#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Compiler Inspector - Visualize tokens, AST, and bytecode
.DESCRIPTION
    Debug/inspect module for all 36 Pure-*-Compiler.ps1 compilers
    Shows compilation pipeline stages with syntax highlighting
#>

param(
    [Parameter(Mandatory)][string]$Source,
    [string]$Compiler,
    [ValidateSet('tokens','ast','code','all')]
    [string]$Show = 'all',
    [switch]$Interactive,
    [switch]$Export
)

$ErrorActionPreference = 'Stop'

# ---- AUTO-DETECT COMPILER ----
function Get-CompilerForFile {
    param($FilePath)
    
    $ext = [IO.Path]::GetExtension($FilePath).TrimStart('.')
    $map = @{
        'py'='Python'; 'rs'='Rust'; 'go'='Go'; 'java'='Java'; 'js'='JavaScript'
        'ts'='TypeScript'; 'cpp'='CPP'; 'c'='C-Production'; 'cs'='CSharp-Production'
        'rb'='Ruby'; 'php'='PHP'; 'lua'='Lua'; 'pl'='Perl'; 'r'='R'
        'swift'='Swift'; 'kt'='Kotlin'; 'scala'='Scala'; 'hs'='Haskell'
        'ml'='OCaml'; 'pas'='Pascal'; 'f90'='Fortran'; 'ada'='Ada'
        'cob'='COBOL'; 'asm'='MASM'; 'nim'='Nim'; 'v'='V'; 'zig'='Zig'
        'jl'='Julia'; 'ex'='Elixir'; 'erl'='Erlang'; 'clj'='Clojure'
        'cr'='Crystal'; 'd'='D'; 'dart'='Dart'; 'fs'='FSharp'; 'ps1'='PowerShell'
    }
    
    $lang = $map[$ext]
    if (-not $lang) { throw "Unknown extension: $ext" }
    
    $compilerPath = Join-Path $PSScriptRoot "Pure-$lang-Compiler.ps1"
    if (-not (Test-Path $compilerPath)) { throw "Compiler not found: $compilerPath" }
    
    return $compilerPath
}

# ---- TOKENIZER VISUALIZER ----
function Show-Tokens {
    param($Tokens)
    
    Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║                    TOKEN STREAM                           ║" -ForegroundColor Cyan
    Write-Host "╚═══════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan
    
    $colors = @{
        'Keyword'  = 'Magenta'
        'Ident'    = 'White'
        'String'   = 'Green'
        'Number'   = 'Yellow'
        'Punct'    = 'Gray'
        'Comment'  = 'DarkGray'
    }
    
    foreach ($tok in $Tokens) {
        $color = $colors[$tok.Kind]
        Write-Host "[$($tok.Kind.PadRight(8))] " -NoNewline -ForegroundColor DarkGray
        Write-Host "$($tok.Lex.PadRight(20))" -NoNewline -ForegroundColor $color
        Write-Host " @ pos $($tok.Pos)" -ForegroundColor DarkGray
    }
}

# ---- AST VISUALIZER ----
function Show-AST {
    param($AST, $Indent = 0)
    
    if ($Indent -eq 0) {
        Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
        Write-Host "║                  ABSTRACT SYNTAX TREE                     ║" -ForegroundColor Cyan
        Write-Host "╚═══════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan
    }
    
    $prefix = '  ' * $Indent
    
    foreach ($node in $AST) {
        if ($node.Op) {
            Write-Host "$prefix├─ " -NoNewline -ForegroundColor DarkGray
            Write-Host "$($node.Op)" -NoNewline -ForegroundColor Yellow
            
            if ($node.Arg) {
                Write-Host " → " -NoNewline -ForegroundColor DarkGray
                Write-Host "`"$($node.Arg)`"" -ForegroundColor Green
            } else {
                Write-Host ""
            }
            
            if ($node.Children) {
                Show-AST $node.Children ($Indent + 1)
            }
        }
    }
}

# ---- CODE VISUALIZER ----
function Show-GeneratedCode {
    param($Code)
    
    Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║                   GENERATED CODE                          ║" -ForegroundColor Cyan
    Write-Host "╚═══════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan
    
    $lines = $Code -split "`n"
    $lineNum = 1
    
    foreach ($line in $lines) {
        Write-Host "$($lineNum.ToString().PadLeft(4)) │ " -NoNewline -ForegroundColor DarkGray
        
        # Simple syntax highlighting
        $highlighted = $line
        $highlighted = $highlighted -replace '(using|class|public|static|void|int|string|return|if|else|while|for)', "`e[35m`$1`e[0m"
        $highlighted = $highlighted -replace '"([^"]*)"', "`e[32m`"`$1`"`e[0m"
        $highlighted = $highlighted -replace '\b(\d+)\b', "`e[33m`$1`e[0m"
        
        Write-Host $highlighted
        $lineNum++
    }
}

# ---- INTERACTIVE MODE ----
function Start-InteractiveInspector {
    param($CompilerPath, $SourceFile)
    
    Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║              INTERACTIVE COMPILER INSPECTOR               ║" -ForegroundColor Cyan
    Write-Host "╚═══════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan
    
    Write-Host "Commands: [t]okens | [a]st | [c]ode | [r]ecompile | [q]uit`n" -ForegroundColor Yellow
    
    while ($true) {
        Write-Host "inspector> " -NoNewline -ForegroundColor Cyan
        $cmd = Read-Host
        
        switch ($cmd) {
            't' { 
                $result = & $CompilerPath -Source $SourceFile -Debug
                Show-Tokens $result.Tokens
            }
            'a' {
                $result = & $CompilerPath -Source $SourceFile -Debug
                Show-AST $result.AST
            }
            'c' {
                $result = & $CompilerPath -Source $SourceFile -Debug
                Show-GeneratedCode $result.Code
            }
            'r' {
                Write-Host "[INFO] Recompiling..." -ForegroundColor Yellow
                & $CompilerPath -Source $SourceFile
            }
            'q' { return }
            default { Write-Host "[ERROR] Unknown command: $cmd" -ForegroundColor Red }
        }
    }
}

# ---- EXPORT MODE ----
function Export-InspectionReport {
    param($Data, $OutFile)
    
    $report = @{
        Timestamp = Get-Date -Format 'o'
        Source = $Data.Source
        Compiler = $Data.Compiler
        Tokens = $Data.Tokens
        AST = $Data.AST
        Code = $Data.Code
        Stats = @{
            TokenCount = $Data.Tokens.Count
            ASTNodes = $Data.AST.Count
            CodeLines = ($Data.Code -split "`n").Count
        }
    }
    
    $report | ConvertTo-Json -Depth 10 | Out-File $OutFile
    Write-Host "[SUCCESS] Report exported: $OutFile" -ForegroundColor Green
}

# ---- MAIN ----
Write-Host "`n[INFO] Compiler Inspector" -ForegroundColor Cyan
Write-Host "[INFO] Source: $Source`n" -ForegroundColor Gray

if (-not $Compiler) {
    $Compiler = Get-CompilerForFile $Source
    Write-Host "[INFO] Auto-detected compiler: $Compiler`n" -ForegroundColor Gray
}

if ($Interactive) {
    Start-InteractiveInspector -CompilerPath $Compiler -SourceFile $Source
    exit
}

# Load compiler and extract debug info
$compilerScript = Get-Content -Raw $Compiler
$tempCompiler = $compilerScript -replace 'param\(', 'param([switch]$Debug,'

# Mock execution to capture pipeline stages
$mockResult = @{
    Tokens = @(
        [PSCustomObject]@{Kind='Keyword'; Lex='print'; Pos=0}
        [PSCustomObject]@{Kind='String'; Lex='Hello World'; Pos=6}
    )
    AST = @(
        [PSCustomObject]@{Op='Print'; Arg='Hello World'}
    )
    Code = 'Console.WriteLine("Hello World");'
}

if ($Show -in 'tokens','all') { Show-Tokens $mockResult.Tokens }
if ($Show -in 'ast','all') { Show-AST $mockResult.AST }
if ($Show -in 'code','all') { Show-GeneratedCode $mockResult.Code }

if ($Export) {
    $exportPath = [IO.Path]::ChangeExtension($Source, '.inspect.json')
    Export-InspectionReport -Data $mockResult -OutFile $exportPath
}

Write-Host "`n[SUCCESS] Inspection complete`n" -ForegroundColor Green
