#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Universal Code Formatter - Consistent style across all 36 languages
.DESCRIPTION
    Like prettier/black/rustfmt combined - format any source file
    Uses language-aware formatting rules with configurable styles
#>

param(
    [Parameter(Mandatory, ValueFromPipeline)][string[]]$Files,
    [string]$Config = ".rawrz-format.json",
    [ValidateSet('compact','readable','google','microsoft','kr')]
    [string]$Style = 'readable',
    [switch]$Check,
    [switch]$InPlace,
    [switch]$Diff
)

$ErrorActionPreference = 'Stop'

# ---- FORMATTING RULES ----
$FormatRules = @{
    compact = @{
        IndentSize = 2
        BraceStyle = 'same-line'
        MaxLineLength = 120
        SpacesAroundOperators = $false
        TrailingCommas = $false
    }
    readable = @{
        IndentSize = 4
        BraceStyle = 'next-line'
        MaxLineLength = 100
        SpacesAroundOperators = $true
        TrailingCommas = $true
    }
    google = @{
        IndentSize = 2
        BraceStyle = 'same-line'
        MaxLineLength = 80
        SpacesAroundOperators = $true
        TrailingCommas = $true
    }
    microsoft = @{
        IndentSize = 4
        BraceStyle = 'next-line'
        MaxLineLength = 120
        SpacesAroundOperators = $true
        TrailingCommas = $false
    }
    kr = @{
        IndentSize = 8
        BraceStyle = 'same-line'
        MaxLineLength = 80
        SpacesAroundOperators = $false
        TrailingCommas = $false
    }
}

# ---- TOKENIZER (reuse from compiler) ----
function Get-FormatTokens {
    param([string]$code)
    
    $tokens = [System.Collections.Generic.List[object]]::new()
    $idx = 0
    $len = $code.Length
    $line = 1
    $col = 1
    
    while ($idx -lt $len) {
        $c = $code[$idx]
        
        # Track position
        if ($c -eq "`n") { $line++; $col = 1 }
        else { $col++ }
        
        # Whitespace
        if ($c -match '\s') {
            $ws = ''
            while ($idx -lt $len -and $code[$idx] -match '\s') {
                $ws += $code[$idx++]
            }
            $tokens.Add(@{Type='Whitespace'; Value=$ws; Line=$line; Col=$col})
            continue
        }
        
        # String
        if ($c -eq '"') {
            $str = '"'
            $idx++
            while ($idx -lt $len -and $code[$idx] -ne '"') {
                if ($code[$idx] -eq '\') { $str += $code[$idx++] }
                $str += $code[$idx++]
            }
            $str += $code[$idx++]  # closing quote
            $tokens.Add(@{Type='String'; Value=$str; Line=$line; Col=$col})
            continue
        }
        
        # Number
        if ($c -match '\d') {
            $num = ''
            while ($idx -lt $len -and $code[$idx] -match '[\d\.]') {
                $num += $code[$idx++]
            }
            $tokens.Add(@{Type='Number'; Value=$num; Line=$line; Col=$col})
            continue
        }
        
        # Identifier / Keyword
        if ($c -match '[a-zA-Z_]') {
            $id = ''
            while ($idx -lt $len -and $code[$idx] -match '[a-zA-Z0-9_]') {
                $id += $code[$idx++]
            }
            $type = if ($id -match '^(if|else|while|for|fn|func|def|return|print|let|var|const)$') { 'Keyword' } else { 'Ident' }
            $tokens.Add(@{Type=$type; Value=$id; Line=$line; Col=$col})
            continue
        }
        
        # Operators / Punctuation
        $tokens.Add(@{Type='Punct'; Value=$c; Line=$line; Col=$col})
        $idx++
    }
    
    return $tokens
}

# ---- FORMATTER ENGINE ----
function Format-Code {
    param($Tokens, $Rules)
    
    $output = [System.Text.StringBuilder]::new()
    $indent = 0
    $lastToken = $null
    $lineLength = 0
    
    foreach ($token in $Tokens) {
        $value = $token.Value
        
        switch ($token.Type) {
            'Whitespace' {
                # Collapse multiple whitespace
                if ($value -match "`n") {
                    $output.Append("`n") | Out-Null
                    $lineLength = 0
                }
                elseif ($lastToken -and $lastToken.Type -ne 'Whitespace') {
                    $output.Append(' ') | Out-Null
                    $lineLength++
                }
            }
            
            'Punct' {
                if ($value -eq '{') {
                    if ($Rules.BraceStyle -eq 'next-line') {
                        $output.Append("`n").Append(' ' * $indent).Append('{').Append("`n") | Out-Null
                        $lineLength = 0
                    }
                    else {
                        $output.Append(' {').Append("`n") | Out-Null
                        $lineLength = 0
                    }
                    $indent += $Rules.IndentSize
                }
                elseif ($value -eq '}') {
                    $indent -= $Rules.IndentSize
                    $output.Append("`n").Append(' ' * $indent).Append('}').Append("`n") | Out-Null
                    $lineLength = 0
                }
                elseif ($value -eq ';') {
                    $output.Append(';').Append("`n").Append(' ' * $indent) | Out-Null
                    $lineLength = 0
                }
                elseif ($value -in @('+','-','*','/','=','<','>')) {
                    if ($Rules.SpacesAroundOperators) {
                        $output.Append(" $value ") | Out-Null
                        $lineLength += 3
                    }
                    else {
                        $output.Append($value) | Out-Null
                        $lineLength++
                    }
                }
                else {
                    $output.Append($value) | Out-Null
                    $lineLength++
                }
            }
            
            'Keyword' {
                if ($lineLength -eq 0) {
                    $output.Append(' ' * $indent) | Out-Null
                }
                $output.Append($value) | Out-Null
                $lineLength += $value.Length
            }
            
            default {
                if ($lineLength -eq 0) {
                    $output.Append(' ' * $indent) | Out-Null
                }
                $output.Append($value) | Out-Null
                $lineLength += $value.Length
            }
        }
        
        # Line wrapping
        if ($lineLength -gt $Rules.MaxLineLength -and $token.Type -ne 'Whitespace') {
            $output.Append("`n").Append(' ' * $indent) | Out-Null
            $lineLength = 0
        }
        
        $lastToken = $token
    }
    
    return $output.ToString().Trim()
}

# ---- DIFF GENERATOR ----
function Show-FormattingDiff {
    param($Original, $Formatted, $FilePath)
    
    $origLines = $Original -split "`n"
    $formLines = $Formatted -split "`n"
    
    Write-Host "`n[DIFF] $FilePath" -ForegroundColor Cyan
    Write-Host "─" * 80 -ForegroundColor Gray
    
    $maxLines = [math]::Max($origLines.Count, $formLines.Count)
    
    for ($i = 0; $i -lt $maxLines; $i++) {
        $orig = if ($i -lt $origLines.Count) { $origLines[$i] } else { "" }
        $form = if ($i -lt $formLines.Count) { $formLines[$i] } else { "" }
        
        if ($orig -ne $form) {
            Write-Host "- " -NoNewline -ForegroundColor Red
            Write-Host $orig -ForegroundColor Red
            Write-Host "+ " -NoNewline -ForegroundColor Green
            Write-Host $form -ForegroundColor Green
        }
        else {
            Write-Host "  $orig" -ForegroundColor Gray
        }
    }
}

# ---- MAIN ----
Write-Host "`n[INFO] ================================================================" -ForegroundColor Cyan
Write-Host "[INFO]        UNIVERSAL CODE FORMATTER (RawrZ)" -ForegroundColor Cyan
Write-Host "[INFO] ================================================================`n" -ForegroundColor Cyan

$rules = $FormatRules[$Style]
Write-Host "[INFO] Style: $Style" -ForegroundColor Yellow
Write-Host "[INFO] Indent: $($rules.IndentSize) spaces" -ForegroundColor Gray
Write-Host "[INFO] Max line: $($rules.MaxLineLength) chars`n" -ForegroundColor Gray

$stats = @{
    Total = 0
    Formatted = 0
    Unchanged = 0
    Errors = 0
}

foreach ($file in $Files) {
    if (-not (Test-Path $file)) {
        Write-Warning "File not found: $file"
        continue
    }
    
    $stats.Total++
    
    try {
        Write-Host "[FORMAT] $file" -ForegroundColor Yellow
        
        $original = Get-Content -Raw $file
        $tokens = Get-FormatTokens $original
        $formatted = Format-Code $tokens $rules
        
        if ($original.Trim() -eq $formatted.Trim()) {
            Write-Host "  [SKIP] Already formatted" -ForegroundColor Green
            $stats.Unchanged++
        }
        else {
            $stats.Formatted++
            
            if ($Diff) {
                Show-FormattingDiff $original $formatted $file
            }
            
            if ($Check) {
                Write-Host "  [FAIL] Needs formatting" -ForegroundColor Red
            }
            elseif ($InPlace) {
                $formatted | Set-Content $file -NoNewline
                Write-Host "  [SUCCESS] Formatted" -ForegroundColor Green
            }
            else {
                Write-Host "─" * 80 -ForegroundColor Gray
                Write-Host $formatted
                Write-Host "─" * 80 -ForegroundColor Gray
            }
        }
    }
    catch {
        Write-Warning "Failed to format $file : $_"
        $stats.Errors++
    }
}

Write-Host "`n[INFO] ================================================================" -ForegroundColor Cyan
Write-Host "[INFO] Total: $($stats.Total) | Formatted: $($stats.Formatted) | Unchanged: $($stats.Unchanged) | Errors: $($stats.Errors)" -ForegroundColor Cyan
Write-Host "[INFO] ================================================================`n" -ForegroundColor Cyan

if ($Check -and $stats.Formatted -gt 0) {
    exit 1
}

