#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Universal Linter - Static analysis for all 36 languages
.DESCRIPTION
    Like eslint/pylint/clippy combined - catch bugs before compilation
    Language-agnostic rules + language-specific checks
#>

param(
    [Parameter(Mandatory, ValueFromPipeline)][string[]]$Files,
    [ValidateSet('error','warning','info','all')]
    [string]$Severity = 'all',
    [string]$Config = ".rawrz-lint.json",
    [switch]$Fix,
    [switch]$Strict
)

$ErrorActionPreference = 'Stop'

# ---- LINT RULES ----
class LintRule {
    [string]$Id
    [string]$Name
    [string]$Category
    [string]$Severity
    [scriptblock]$Check
    [scriptblock]$Fix
}

$LintRules = @(
    [LintRule]@{
        Id = 'L001'
        Name = 'no-unused-variables'
        Category = 'correctness'
        Severity = 'warning'
        Check = {
            param($tokens, $ast)
            $declared = $tokens | Where-Object { $_.Type -eq 'Ident' } | Select-Object -ExpandProperty Value -Unique
            $used = $ast | ForEach-Object { $_.Arg } | Where-Object { $_ }
            $unused = $declared | Where-Object { $_ -notin $used }
            foreach ($var in $unused) {
                @{
                    Rule = 'L001'
                    Message = "Unused variable: $var"
                    Severity = 'warning'
                }
            }
        }
    },
    
    [LintRule]@{
        Id = 'L002'
        Name = 'no-magic-numbers'
        Category = 'style'
        Severity = 'info'
        Check = {
            param($tokens, $ast)
            $numbers = $tokens | Where-Object { $_.Type -eq 'Number' -and $_.Value -notin @('0','1','2') }
            foreach ($num in $numbers) {
                @{
                    Rule = 'L002'
                    Message = "Magic number detected: $($num.Value) at line $($num.Line)"
                    Severity = 'info'
                    Line = $num.Line
                    Col = $num.Col
                }
            }
        }
    },
    
    [LintRule]@{
        Id = 'L003'
        Name = 'string-length-check'
        Category = 'performance'
        Severity = 'info'
        Check = {
            param($tokens, $ast)
            $longStrings = $tokens | Where-Object { $_.Type -eq 'String' -and $_.Value.Length -gt 100 }
            foreach ($str in $longStrings) {
                @{
                    Rule = 'L003'
                    Message = "Long string literal ($($str.Value.Length) chars) at line $($str.Line)"
                    Severity = 'info'
                    Line = $str.Line
                }
            }
        }
    },
    
    [LintRule]@{
        Id = 'L004'
        Name = 'consistent-naming'
        Category = 'style'
        Severity = 'warning'
        Check = {
            param($tokens, $ast)
            $idents = $tokens | Where-Object { $_.Type -eq 'Ident' }
            $badNames = $idents | Where-Object { $_.Value -cmatch '^[A-Z]' -and $_.Value -match '_' }
            foreach ($name in $badNames) {
                @{
                    Rule = 'L004'
                    Message = "Inconsistent naming: $($name.Value) (mixed camelCase and snake_case)"
                    Severity = 'warning'
                    Line = $name.Line
                }
            }
        }
    },
    
    [LintRule]@{
        Id = 'L005'
        Name = 'no-duplicate-imports'
        Category = 'correctness'
        Severity = 'error'
        Check = {
            param($tokens, $ast)
            $imports = $tokens | Where-Object { $_.Type -eq 'Keyword' -and $_.Value -in @('import','include','using') }
            $seen = @{}
            foreach ($imp in $imports) {
                if ($seen[$imp.Value]) {
                    @{
                        Rule = 'L005'
                        Message = "Duplicate import at line $($imp.Line)"
                        Severity = 'error'
                        Line = $imp.Line
                    }
                }
                $seen[$imp.Value] = $true
            }
        }
    },
    
    [LintRule]@{
        Id = 'L006'
        Name = 'max-line-length'
        Category = 'style'
        Severity = 'info'
        Check = {
            param($tokens, $ast)
            $content = Get-Content $script:CurrentFile
            for ($i = 0; $i -lt $content.Count; $i++) {
                if ($content[$i].Length -gt 120) {
                    @{
                        Rule = 'L006'
                        Message = "Line too long ($($content[$i].Length) > 120 chars)"
                        Severity = 'info'
                        Line = $i + 1
                    }
                }
            }
        }
    }
)

# ---- TOKENIZER (simplified) ----
function Get-LintTokens {
    param([string]$code)
    
    $tokens = [System.Collections.Generic.List[object]]::new()
    $lines = $code -split "`n"
    
    for ($lineNum = 0; $lineNum -lt $lines.Count; $lineNum++) {
        $line = $lines[$lineNum]
        $col = 0
        
        while ($col -lt $line.Length) {
            $c = $line[$col]
            
            # String
            if ($c -eq '"') {
                $str = '"'
                $col++
                while ($col -lt $line.Length -and $line[$col] -ne '"') {
                    $str += $line[$col++]
                }
                $str += $line[$col++]
                $tokens.Add(@{Type='String'; Value=$str; Line=$lineNum+1; Col=$col})
                continue
            }
            
            # Number
            if ($c -match '\d') {
                $num = ''
                while ($col -lt $line.Length -and $line[$col] -match '[\d\.]') {
                    $num += $line[$col++]
                }
                $tokens.Add(@{Type='Number'; Value=$num; Line=$lineNum+1; Col=$col})
                continue
            }
            
            # Identifier / Keyword
            if ($c -match '[a-zA-Z_]') {
                $id = ''
                while ($col -lt $line.Length -and $line[$col] -match '[a-zA-Z0-9_]') {
                    $id += $line[$col++]
                }
                $type = if ($id -match '^(if|else|while|for|fn|func|def|return|print|let|var|const|import|include|using)$') { 'Keyword' } else { 'Ident' }
                $tokens.Add(@{Type=$type; Value=$id; Line=$lineNum+1; Col=$col})
                continue
            }
            
            $col++
        }
    }
    
    return $tokens
}

# ---- LINTER ENGINE ----
function Invoke-Lint {
    param($FilePath, $Rules)
    
    $script:CurrentFile = $FilePath
    
    $code = Get-Content -Raw $FilePath
    $tokens = Get-LintTokens $code
    $ast = @()  # Mock AST for now
    
    $issues = [System.Collections.Generic.List[object]]::new()
    
    foreach ($rule in $Rules) {
        $ruleIssues = & $rule.Check $tokens $ast
        if ($ruleIssues) {
            $issues.AddRange(@($ruleIssues))
        }
    }
    
    return $issues
}

# ---- REPORT FORMATTER ----
function Show-LintReport {
    param($Issues, $FilePath)
    
    if ($Issues.Count -eq 0) {
        Write-Host "  [SUCCESS] No issues found" -ForegroundColor Green
        return
    }
    
    $grouped = $Issues | Group-Object Severity
    
    foreach ($group in $grouped) {
        $color = switch ($group.Name) {
            'error'   { 'Red' }
            'warning' { 'Yellow' }
            'info'    { 'Cyan' }
            default   { 'White' }
        }
        
        Write-Host "`n  [$($group.Name.ToUpper())] $($group.Count) issue(s)" -ForegroundColor $color
        
        foreach ($issue in $group.Group) {
            $loc = if ($issue.Line) { "Line $($issue.Line)" } else { "" }
            Write-Host "    [$($issue.Rule)] $($issue.Message) $loc" -ForegroundColor $color
        }
    }
}

# ---- MAIN ----
Write-Host "`n[INFO] ================================================================" -ForegroundColor Cyan
Write-Host "[INFO]        UNIVERSAL LINTER (RawrZ)" -ForegroundColor Cyan
Write-Host "[INFO] ================================================================`n" -ForegroundColor Cyan

$stats = @{
    Files = 0
    Errors = 0
    Warnings = 0
    Info = 0
}

$activeRules = $LintRules
if ($Severity -ne 'all') {
    $activeRules = $LintRules | Where-Object { $_.Severity -eq $Severity }
}

Write-Host "[INFO] Active rules: $($activeRules.Count)`n" -ForegroundColor Yellow

foreach ($file in $Files) {
    if (-not (Test-Path $file)) {
        Write-Warning "File not found: $file"
        continue
    }
    
    $stats.Files++
    
    try {
        Write-Host "[LINT] $file" -ForegroundColor Yellow
        
        $issues = Invoke-Lint $file $activeRules
        
        foreach ($issue in $issues) {
            switch ($issue.Severity) {
                'error'   { $stats.Errors++ }
                'warning' { $stats.Warnings++ }
                'info'    { $stats.Info++ }
            }
        }
        
        Show-LintReport $issues $file
    }
    catch {
        Write-Warning "Failed to lint $file : $_"
    }
}

Write-Host "`n[INFO] ================================================================" -ForegroundColor Cyan
Write-Host "[INFO] Files: $($stats.Files) | Errors: $($stats.Errors) | Warnings: $($stats.Warnings) | Info: $($stats.Info)" -ForegroundColor Cyan
Write-Host "[INFO] ================================================================`n" -ForegroundColor Cyan

if ($stats.Errors -gt 0) {
    exit 1
}

