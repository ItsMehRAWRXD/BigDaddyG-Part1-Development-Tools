#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Enhanced Compiler Error Reporter
.DESCRIPTION
    Provides detailed, helpful error messages with:
    - Line numbers and column positions
    - Source code context
    - Suggestions for fixes
    - Color-coded output
.EXAMPLE
    Report-CompilerError -Type "SyntaxError" -Message "Expected semicolon" -Line 5 -Column 10 -SourceFile "test.c"
#>

class CompilerError {
    [string]$Type
    [string]$Message
    [int]$Line
    [int]$Column
    [string]$SourceFile
    [string]$SourceLine
    [string]$Suggestion
    [string]$ErrorCode
}

function Report-CompilerError {
    param(
        [Parameter(Mandatory=$true)]
        [ValidateSet('SyntaxError', 'TypeError', 'LinkError', 'Warning', 'Info')]
        [string]$Type,
        
        [Parameter(Mandatory=$true)]
        [string]$Message,
        
        [Parameter(Mandatory=$false)]
        [int]$Line = 0,
        
        [Parameter(Mandatory=$false)]
        [int]$Column = 0,
        
        [Parameter(Mandatory=$false)]
        [string]$SourceFile = '',
        
        [Parameter(Mandatory=$false)]
        [string]$Suggestion = '',
        
        [Parameter(Mandatory=$false)]
        [string]$ErrorCode = ''
    )
    
    # Determine color based on error type
    $color = switch ($Type) {
        'SyntaxError' { 'Red' }
        'TypeError' { 'Red' }
        'LinkError' { 'Red' }
        'Warning' { 'Yellow' }
        'Info' { 'Cyan' }
    }
    
    $icon = switch ($Type) {
        'SyntaxError' { '❌' }
        'TypeError' { '❌' }
        'LinkError' { '❌' }
        'Warning' { '⚠️ ' }
        'Info' { 'ℹ️ ' }
    }
    
    Write-Host ""
    Write-Host "$icon $Type" -ForegroundColor $color -NoNewline
    
    if ($ErrorCode) {
        Write-Host " [$ErrorCode]" -ForegroundColor Gray -NoNewline
    }
    
    Write-Host ": $Message" -ForegroundColor $color
    
    # Show file location
    if ($SourceFile -and $Line -gt 0) {
        Write-Host "  at $SourceFile" -ForegroundColor Gray -NoNewline
        Write-Host ":$Line" -ForegroundColor White -NoNewline
        if ($Column -gt 0) {
            Write-Host ":$Column" -ForegroundColor White
        } else {
            Write-Host ""
        }
        
        # Show source code context
        if (Test-Path $SourceFile) {
            Show-SourceContext -File $SourceFile -Line $Line -Column $Column
        }
    }
    
    # Show suggestion if provided
    if ($Suggestion) {
        Write-Host ""
        Write-Host "  💡 Suggestion: $Suggestion" -ForegroundColor Cyan
    }
    
    Write-Host ""
}

function Show-SourceContext {
    param(
        [string]$File,
        [int]$Line,
        [int]$Column
    )
    
    try {
        $lines = Get-Content $File
        
        # Show 2 lines before, the error line, and 2 lines after
        $start = [Math]::Max(0, $Line - 3)
        $end = [Math]::Min($lines.Count - 1, $Line + 1)
        
        Write-Host ""
        for ($i = $start; $i -le $end; $i++) {
            $lineNum = $i + 1
            $isErrorLine = ($lineNum -eq $Line)
            
            # Line number
            if ($isErrorLine) {
                Write-Host "  →" -ForegroundColor Red -NoNewline
                Write-Host " $($lineNum.ToString().PadLeft(4)) │ " -ForegroundColor Red -NoNewline
                Write-Host $lines[$i] -ForegroundColor White
                
                # Show column indicator
                if ($Column -gt 0) {
                    $spaces = ' ' * ($Column + 8)
                    Write-Host "$spaces^" -ForegroundColor Red
                    Write-Host "$spaces│" -ForegroundColor Red
                }
            } else {
                Write-Host "    $($lineNum.ToString().PadLeft(4)) │ " -ForegroundColor Gray -NoNewline
                Write-Host $lines[$i] -ForegroundColor Gray
            }
        }
    } catch {
        # Silently fail if we can't read the file
    }
}

function Report-SyntaxError {
    param(
        [string]$Message,
        [int]$Line,
        [int]$Column,
        [string]$SourceFile,
        [string]$Expected = '',
        [string]$Got = ''
    )
    
    $fullMessage = $Message
    if ($Expected -and $Got) {
        $fullMessage += " (expected '$Expected', got '$Got')"
    }
    
    $suggestion = ""
    if ($Got -eq ';') {
        $suggestion = "Add a semicolon at the end of the statement"
    } elseif ($Expected -eq ')') {
        $suggestion = "Missing closing parenthesis"
    } elseif ($Expected -eq '}') {
        $suggestion = "Missing closing brace - check your code blocks"
    }
    
    Report-CompilerError -Type 'SyntaxError' -Message $fullMessage -Line $Line -Column $Column `
        -SourceFile $SourceFile -Suggestion $suggestion -ErrorCode 'E001'
}

function Report-TypeError {
    param(
        [string]$Message,
        [int]$Line,
        [string]$SourceFile,
        [string]$ExpectedType = '',
        [string]$ActualType = ''
    )
    
    $fullMessage = $Message
    if ($ExpectedType -and $ActualType) {
        $fullMessage += " (expected type '$ExpectedType', got '$ActualType')"
    }
    
    Report-CompilerError -Type 'TypeError' -Message $fullMessage -Line $Line `
        -SourceFile $SourceFile -ErrorCode 'E002'
}

function Report-Warning {
    param(
        [string]$Message,
        [int]$Line,
        [string]$SourceFile,
        [string]$WarningCode = 'W001'
    )
    
    Report-CompilerError -Type 'Warning' -Message $Message -Line $Line `
        -SourceFile $SourceFile -ErrorCode $WarningCode
}

function New-ErrorSummary {
    param(
        [int]$Errors = 0,
        [int]$Warnings = 0
    )
    
    Write-Host ""
    Write-Host "╔═══════════════════════════════════════╗" -ForegroundColor Gray
    Write-Host "║ " -ForegroundColor Gray -NoNewline
    
    if ($Errors -eq 0 -and $Warnings -eq 0) {
        Write-Host "✅ Compilation successful!          " -ForegroundColor Green -NoNewline
    } else {
        Write-Host "Compilation failed:                " -ForegroundColor Red -NoNewline
    }
    
    Write-Host "║" -ForegroundColor Gray
    
    if ($Errors -gt 0) {
        Write-Host "║ " -ForegroundColor Gray -NoNewline
        Write-Host "❌ $Errors error(s)                     " -ForegroundColor Red -NoNewline
        Write-Host "║" -ForegroundColor Gray
    }
    
    if ($Warnings -gt 0) {
        Write-Host "║ " -ForegroundColor Gray -NoNewline
        Write-Host "⚠️  $Warnings warning(s)                   " -ForegroundColor Yellow -NoNewline
        Write-Host "║" -ForegroundColor Gray
    }
    
    Write-Host "╚═══════════════════════════════════════╝" -ForegroundColor Gray
    Write-Host ""
}

# Export functions
Export-ModuleMember -Function Report-CompilerError, Report-SyntaxError, Report-TypeError, Report-Warning, Show-SourceContext, New-ErrorSummary

# Module initialization
Write-Host "`n╔════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  Enhanced Error Reporter Module Loaded           ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "Available error types:" -ForegroundColor Cyan
Write-Host "  • SyntaxError  - Code syntax issues" -ForegroundColor Gray
Write-Host "  • TypeError    - Type mismatches" -ForegroundColor Gray
Write-Host "  • LinkError    - Linking failures" -ForegroundColor Gray
Write-Host "  • Warning      - Non-critical issues" -ForegroundColor Gray
Write-Host "  • Info         - Informational messages" -ForegroundColor Gray
Write-Host ""
Write-Host "Features:" -ForegroundColor Cyan
Write-Host "  ✅ Line numbers and columns" -ForegroundColor Gray
Write-Host "  ✅ Source code context" -ForegroundColor Gray
Write-Host "  ✅ Helpful suggestions" -ForegroundColor Gray
Write-Host "  ✅ Color-coded output" -ForegroundColor Gray
Write-Host ""

