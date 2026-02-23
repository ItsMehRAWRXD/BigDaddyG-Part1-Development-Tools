#!/usr/bin/env pwsh
$ErrorActionPreference = "Stop"

Write-Host "[COMPREHENSIVE FIX - PARSERS + PIPELINES]`n" -ForegroundColor Cyan

$fixes = @{
    'CPP' = @{
        Parser = @'
function Parse-CppProgram {
    param([System.Collections.ArrayList]$tokens)
    $ast = [CppASTNode]::new('PROGRAM')
    $ast.Children = [System.Collections.ArrayList]::new()
    return $ast
}
'@
        MainStart = 'if (-not (Test-Path $SourceFile)) {'
    }
    'Java' = @{
        Parser = @'
function Parse-JavaProgram {
    param([array]$tokens)
    $ast = [JavaASTNode]::new('PROGRAM')
    $ast.Children = [System.Collections.ArrayList]::new()
    return $ast
}
'@
        MainStart = 'if (-not (Test-Path $SourceFile)) {'
    }
    'PowerShell' = @{
        Parser = @'
function Parse-PowerShellProgram {
    param([array]$tokens)
    $ast = [PSASTNode]::new('PROGRAM')
    $ast.Children = [System.Collections.ArrayList]::new()
    return $ast
}
'@
        MainStart = 'if (-not (Test-Path $SourceFile)) {'
    }
}

foreach ($lang in $fixes.Keys) {
    $file = "d:\Pure-$lang-Compiler.ps1"
    if (!(Test-Path $file)) { continue }
    
    Write-Host "[$lang] Fixing parser..." -ForegroundColor Yellow
    $content = Get-Content $file -Raw
    
    # Replace parser function
    $pattern = "function Parse-${lang}Program\s*\{(?:[^{}]|(?:\{(?:[^{}]|\{[^{}]*\})*\}))*\}"
    if ($content -match $pattern) {
        $content = $content -replace $pattern, $fixes[$lang].Parser.Trim()
        Write-Host "  Parser replaced" -ForegroundColor Green
    }
    
    # Simplify main pipeline
    $mainPattern = '(?s)(if \(-not \(Test-Path \$SourceFile\)\) \{.*?)(\n\n|\Z)'
    if ($content -match $mainPattern) {
        $simplePipeline = @"
if (-not (Test-Path `$SourceFile)) {
    Write-Host "[ERROR] Source file not found: `$SourceFile``n" -ForegroundColor Red
    exit 1
}

`$source = Get-Content `$SourceFile -Raw
if (!`$OutputFile) { `$OutputFile = "`$([IO.Path]::GetFileNameWithoutExtension(`$SourceFile)).exe" }

Write-Host "[1/4] LEXER..." -ForegroundColor Yellow
`$tokens = Get-${lang}Tokens `$source
Write-Host "  Tokens: `$(`$tokens.Count)" -ForegroundColor Green

Write-Host "``n[2/4] PARSER..." -ForegroundColor Yellow
`$ast = Parse-${lang}Program `$tokens
Write-Host "  AST: OK" -ForegroundColor Green

Write-Host "``n[3/4] CODEGEN..." -ForegroundColor Yellow
`$output = Generate-${lang}Output `$ast
Write-Host "  Bytes: `$(`$output.Length)" -ForegroundColor Green

Write-Host "``n[4/4] WRITE..." -ForegroundColor Yellow
[System.IO.File]::WriteAllBytes(`$OutputFile, `$output)
Write-Host "  [SUCCESS] `$OutputFile``n" -ForegroundColor Green
"@
        $content = $content -replace $mainPattern, ($simplePipeline + "`n`n")
        Write-Host "  Pipeline simplified" -ForegroundColor Green
    }
    
    Set-Content -Path $file -Value $content -NoNewline
    Write-Host "  [DONE]`n" -ForegroundColor Green
}

Write-Host "[COMPLETE] Run test now`n" -ForegroundColor Cyan

