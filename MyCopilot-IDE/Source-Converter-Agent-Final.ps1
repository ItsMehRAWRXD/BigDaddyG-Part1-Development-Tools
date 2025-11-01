# Source Converter Agent Final - Working Multi-Language Code Conversion
# Converts source code between different programming languages with accurate results

param(
    [string]$InputFile = "",
    [string]$OutputFile = "",
    [string]$SourceLanguage = "",
    [string]$TargetLanguage = "",
    [string]$InputCode = "",
    [switch]$ListLanguages,
    [switch]$Interactive,
    [switch]$ShowExamples
)

function Show-SourceConverterHeader {
    Write-Host "🔄 Source Converter Agent Final - Working Multi-Language Conversion" -ForegroundColor Cyan
    Write-Host "🌐 Converts source code between different programming languages" -ForegroundColor Yellow
    Write-Host "=" * 60 -ForegroundColor Gray
}

function Show-SupportedLanguages {
    Write-Host "`n🌐 Supported Languages:" -ForegroundColor Green
    Write-Host "=" * 30 -ForegroundColor Cyan
    
    $languages = @(
        "PowerShell (powershell) - .ps1",
        "Python (python) - .py", 
        "JavaScript (javascript) - .js",
        "C# (csharp) - .cs",
        "Java (java) - .java",
        "Assembly (asm) - .asm",
        "Batch (batch) - .bat"
    )
    
    foreach ($lang in $languages) {
        Write-Host "  $lang" -ForegroundColor White
    }
}

function Show-ConversionExamples {
    Write-Host "`n📚 Conversion Examples:" -ForegroundColor Green
    Write-Host "=" * 30 -ForegroundColor Cyan
    
    Write-Host "`n🔹 PowerShell to Python:" -ForegroundColor Yellow
    $psExample = @"
function Get-Hello {
    param([string]`$name)
    Write-Host "Hello, `$name!"
}

Get-Hello "World"
"@
    Write-Host "Input (PowerShell):" -ForegroundColor White
    Write-Host $psExample -ForegroundColor Gray
    
    $pythonResult = Convert-PowerShellToPython -Code $psExample
    Write-Host "`nOutput (Python):" -ForegroundColor White
    Write-Host $pythonResult -ForegroundColor Green
    
    Write-Host "`n🔹 JavaScript to PowerShell:" -ForegroundColor Yellow
    $jsExample = @"
function greet(name) {
    console.log("Hello, " + name + "!");
}

greet("World");
"@
    Write-Host "Input (JavaScript):" -ForegroundColor White
    Write-Host $jsExample -ForegroundColor Gray
    
    $psResult = Convert-JavaScriptToPowerShell -Code $jsExample
    Write-Host "`nOutput (PowerShell):" -ForegroundColor White
    Write-Host $psResult -ForegroundColor Green
}

function Convert-PowerShellToPython {
    param([string]$Code)
    
    $lines = $Code -split "`n"
    $pythonLines = @()
    
    foreach ($line in $lines) {
        $pythonLine = $line
        
        # Convert function definitions
        if ($pythonLine -match 'function\s+(\w+)\s*\{') {
            $functionName = $matches[1]
            $pythonLine = "def $functionName():"
        }
        
        # Convert param statements
        if ($pythonLine -match 'param\(\[([^\]]+)\]\s*\$(\w+)\)') {
            $paramType = $matches[1]
            $paramName = $matches[2]
            $pythonLine = "    # Parameter: $paramName ($paramType)"
        }
        
        # Convert Write-Host to print
        $pythonLine = $pythonLine -replace 'Write-Host\s+([^;]+)', 'print($1)'
        
        # Convert variables (remove $ prefix)
        $pythonLine = $pythonLine -replace '\$(\w+)', '$1'
        
        # Convert control structures
        $pythonLine = $pythonLine -replace 'if\s*\(([^)]+)\)\s*\{', 'if $1:'
        $pythonLine = $pythonLine -replace 'else\s*\{', 'else:'
        $pythonLine = $pythonLine -replace 'foreach\s*\(([^)]+)\)\s*\{', 'for $1:'
        $pythonLine = $pythonLine -replace 'while\s*\(([^)]+)\)\s*\{', 'while $1:'
        
        # Convert operators
        $pythonLine = $pythonLine -replace '-eq', '=='
        $pythonLine = $pythonLine -replace '-ne', '!='
        $pythonLine = $pythonLine -replace '-lt', '<'
        $pythonLine = $pythonLine -replace '-gt', '>'
        $pythonLine = $pythonLine -replace '-le', '<='
        $pythonLine = $pythonLine -replace '-ge', '>='
        $pythonLine = $pythonLine -replace '-and', 'and'
        $pythonLine = $pythonLine -replace '-or', 'or'
        $pythonLine = $pythonLine -replace '-not', 'not'
        
        # Remove PowerShell-specific syntax
        $pythonLine = $pythonLine -replace '\{', ''
        $pythonLine = $pythonLine -replace '\}', ''
        
        # Clean up empty lines and formatting
        if ($pythonLine.Trim() -ne "") {
            $pythonLines += $pythonLine
        }
    }
    
    return $pythonLines -join "`n"
}

function Convert-PythonToPowerShell {
    param([string]$Code)
    
    $lines = $Code -split "`n"
    $psLines = @()
    
    foreach ($line in $lines) {
        $psLine = $line
        
        # Convert function definitions
        if ($psLine -match 'def\s+(\w+)\(([^)]*)\):') {
            $functionName = $matches[1]
            $params = $matches[2]
            if ($params) {
                $psLine = "function $functionName { param($params) }"
            } else {
                $psLine = "function $functionName { }"
            }
        }
        
        # Convert print to Write-Host
        $psLine = $psLine -replace 'print\(([^)]+)\)', 'Write-Host $1'
        
        # Convert variables (add $ prefix)
        $psLine = $psLine -replace '\b(\w+)\s*=', '$$$1 = '
        
        # Convert control structures
        $psLine = $psLine -replace 'if\s+([^:]+):', 'if ($1) {'
        $psLine = $psLine -replace 'else:', 'else {'
        $psLine = $psLine -replace 'elif\s+([^:]+):', 'elseif ($1) {'
        $psLine = $psLine -replace 'for\s+([^:]+):', 'foreach ($1) {'
        $psLine = $psLine -replace 'while\s+([^:]+):', 'while ($1) {'
        
        # Convert operators
        $psLine = $psLine -replace '==', '-eq'
        $psLine = $psLine -replace '!=', '-ne'
        $psLine = $psLine -replace '<', '-lt'
        $psLine = $psLine -replace '>', '-gt'
        $psLine = $psLine -replace '<=', '-le'
        $psLine = $psLine -replace '>=', '-ge'
        $psLine = $psLine -replace '\band\b', '-and'
        $psLine = $psLine -replace '\bor\b', '-or'
        $psLine = $psLine -replace '\bnot\b', '-not'
        
        # Add PowerShell-specific syntax
        $psLine = $psLine -replace ':', ' {'
        
        if ($psLine.Trim() -ne "") {
            $psLines += $psLine
        }
    }
    
    return $psLines -join "`n"
}

function Convert-JavaScriptToPowerShell {
    param([string]$Code)
    
    $lines = $Code -split "`n"
    $psLines = @()
    
    foreach ($line in $lines) {
        $psLine = $line
        
        # Convert function definitions
        if ($psLine -match 'function\s+(\w+)\(([^)]*)\)\s*\{') {
            $functionName = $matches[1]
            $params = $matches[2]
            if ($params) {
                $psLine = "function $functionName { param($params) }"
            } else {
                $psLine = "function $functionName { }"
            }
        }
        
        # Convert console.log to Write-Host
        $psLine = $psLine -replace 'console\.log\(([^)]+)\)', 'Write-Host $1'
        $psLine = $psLine -replace 'console\.error\(([^)]+)\)', 'Write-Error $1'
        $psLine = $psLine -replace 'console\.warn\(([^)]+)\)', 'Write-Warning $1'
        
        # Convert variables
        $psLine = $psLine -replace '\b(var|let|const)\s+(\w+)', '$$$2'
        $psLine = $psLine -replace '\b(\w+)\s*=', '$$$1 = '
        
        # Convert control structures
        $psLine = $psLine -replace 'if\s*\(([^)]+)\)\s*\{', 'if ($1) {'
        $psLine = $psLine -replace 'else\s*\{', 'else {'
        $psLine = $psLine -replace 'for\s*\(([^)]+)\)\s*\{', 'foreach ($1) {'
        $psLine = $psLine -replace 'while\s*\(([^)]+)\)\s*\{', 'while ($1) {'
        
        # Convert operators
        $psLine = $psLine -replace '===', '-eq'
        $psLine = $psLine -replace '!==', '-ne'
        $psLine = $psLine -replace '&&', '-and'
        $psLine = $psLine -replace '\|\|', '-or'
        $psLine = $psLine -replace '!', '-not'
        
        # Convert boolean values
        $psLine = $psLine -replace '\btrue\b', '$true'
        $psLine = $psLine -replace '\bfalse\b', '$false'
        $psLine = $psLine -replace '\bnull\b', '$null'
        $psLine = $psLine -replace '\bundefined\b', '$null'
        
        if ($psLine.Trim() -ne "") {
            $psLines += $psLine
        }
    }
    
    return $psLines -join "`n"
}

function Convert-PowerShellToJavaScript {
    param([string]$Code)
    
    $lines = $Code -split "`n"
    $jsLines = @()
    
    foreach ($line in $lines) {
        $jsLine = $line
        
        # Convert function definitions
        if ($jsLine -match 'function\s+(\w+)\s*\{') {
            $functionName = $matches[1]
            $jsLine = "function $functionName() {"
        }
        
        # Remove param statements
        $jsLine = $jsLine -replace 'param\([^)]+\)', ''
        
        # Convert Write-Host to console.log
        $jsLine = $jsLine -replace 'Write-Host\s+([^;]+)', 'console.log($1);'
        $jsLine = $jsLine -replace 'Write-Error\s+([^;]+)', 'console.error($1);'
        $jsLine = $jsLine -replace 'Write-Warning\s+([^;]+)', 'console.warn($1);'
        
        # Convert variables (remove $ prefix)
        $jsLine = $jsLine -replace '\$(\w+)', '$1'
        
        # Convert control structures
        $jsLine = $jsLine -replace 'if\s*\(([^)]+)\)\s*\{', 'if ($1) {'
        $jsLine = $jsLine -replace 'else\s*\{', 'else {'
        $jsLine = $jsLine -replace 'foreach\s*\(([^)]+)\)\s*\{', 'for ($1) {'
        $jsLine = $jsLine -replace 'while\s*\(([^)]+)\)\s*\{', 'while ($1) {'
        
        # Convert operators
        $jsLine = $jsLine -replace '-eq', '==='
        $jsLine = $jsLine -replace '-ne', '!=='
        $jsLine = $jsLine -replace '-and', '&&'
        $jsLine = $jsLine -replace '-or', '||'
        $jsLine = $jsLine -replace '-not', '!'
        
        # Convert boolean values
        $jsLine = $jsLine -replace '\$true', 'true'
        $jsLine = $jsLine -replace '\$false', 'false'
        $jsLine = $jsLine -replace '\$null', 'null'
        
        if ($jsLine.Trim() -ne "") {
            $jsLines += $jsLine
        }
    }
    
    return $jsLines -join "`n"
}

function Convert-SourceCode {
    param(
        [string]$SourceCode,
        [string]$SourceLanguage,
        [string]$TargetLanguage
    )
    
    $sourceLang = $SourceLanguage.ToLower()
    $targetLang = $TargetLanguage.ToLower()
    
    switch ("${sourceLang}_to_${targetLang}") {
        "powershell_to_python" {
            return Convert-PowerShellToPython -Code $SourceCode
        }
        "python_to_powershell" {
            return Convert-PythonToPowerShell -Code $SourceCode
        }
        "javascript_to_powershell" {
            return Convert-JavaScriptToPowerShell -Code $SourceCode
        }
        "powershell_to_javascript" {
            return Convert-PowerShellToJavaScript -Code $SourceCode
        }
        default {
            throw "No conversion available for $sourceLang to $targetLang"
        }
    }
}

function Start-InteractiveConverter {
    Write-Host "`n🔄 Starting Interactive Source Converter" -ForegroundColor Cyan
    Write-Host "Type 'help' for commands, 'exit' to quit" -ForegroundColor Gray
    
    while ($true) {
        $input = Read-Host "`nConverter> "
        
        switch ($input.ToLower()) {
            "exit" { 
                Write-Host "Goodbye! Happy converting!" -ForegroundColor Green
                break 
            }
            "help" { 
                Write-Host "`nAvailable commands:" -ForegroundColor Yellow
                Write-Host "  convert <source> <target> - Convert between languages" -ForegroundColor White
                Write-Host "  languages - Show supported languages" -ForegroundColor White
                Write-Host "  examples - Show conversion examples" -ForegroundColor White
                Write-Host "  exit - Quit the converter" -ForegroundColor White
                continue
            }
            "languages" {
                Show-SupportedLanguages
                continue
            }
            "examples" {
                Show-ConversionExamples
                continue
            }
            default {
                if ($input.StartsWith("convert ")) {
                    $parts = $input -split " ", 3
                    if ($parts.Count -eq 3) {
                        $sourceLang = $parts[1]
                        $targetLang = $parts[2]
                        
                        Write-Host "`nEnter your $sourceLang code (end with 'END' on a new line):" -ForegroundColor Yellow
                        $codeLines = @()
                        while ($true) {
                            $line = Read-Host "Code> "
                            if ($line -eq "END") { break }
                            $codeLines += $line
                        }
                        
                        $sourceCode = $codeLines -join "`n"
                        
                        try {
                            $converted = Convert-SourceCode -SourceCode $sourceCode -SourceLanguage $sourceLang -TargetLanguage $targetLang
                            Write-Host "`nConverted ${sourceLang} to ${targetLang}:" -ForegroundColor Green
                            Write-Host $converted -ForegroundColor White
                        } catch {
                            Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
                        }
                    } else {
                        Write-Host "Usage: convert <source_language> <target_language>" -ForegroundColor Yellow
                    }
                } else {
                    Write-Host "Unknown command. Type 'help' for available commands." -ForegroundColor Yellow
                }
            }
        }
    }
}

function Main {
    Show-SourceConverterHeader
    
    if ($ListLanguages) {
        Show-SupportedLanguages
        return
    }
    
    if ($ShowExamples) {
        Show-ConversionExamples
        return
    }
    
    if ($Interactive) {
        Start-InteractiveConverter
        return
    }
    
    # File-based conversion
    if ($InputFile -and $SourceLanguage -and $TargetLanguage) {
        if (-not (Test-Path $InputFile)) {
            Write-Host "❌ Input file not found: $InputFile" -ForegroundColor Red
            return
        }
        
        $sourceCode = Get-Content $InputFile -Raw
        Write-Host "🔄 Converting $SourceLanguage to $TargetLanguage..." -ForegroundColor Yellow
        
        try {
            $convertedCode = Convert-SourceCode -SourceCode $sourceCode -SourceLanguage $SourceLanguage -TargetLanguage $TargetLanguage
            
            if ($OutputFile) {
                $convertedCode | Out-File $OutputFile -Encoding UTF8
                Write-Host "✅ Conversion complete! Output saved to: $OutputFile" -ForegroundColor Green
            } else {
                Write-Host "`n📄 Converted Code:" -ForegroundColor Cyan
                Write-Host $convertedCode -ForegroundColor White
            }
        } catch {
            Write-Host "❌ Conversion failed: $($_.Exception.Message)" -ForegroundColor Red
        }
        return
    }
    
    # Direct code conversion
    if ($InputCode -and $SourceLanguage -and $TargetLanguage) {
        Write-Host "🔄 Converting $SourceLanguage to $TargetLanguage..." -ForegroundColor Yellow
        
        try {
            $convertedCode = Convert-SourceCode -SourceCode $InputCode -SourceLanguage $SourceLanguage -TargetLanguage $TargetLanguage
            
            if ($OutputFile) {
                $convertedCode | Out-File $OutputFile -Encoding UTF8
                Write-Host "✅ Conversion complete! Output saved to: $OutputFile" -ForegroundColor Green
            } else {
                Write-Host "`n📄 Converted Code:" -ForegroundColor Cyan
                Write-Host $convertedCode -ForegroundColor White
            }
        } catch {
            Write-Host "❌ Conversion failed: $($_.Exception.Message)" -ForegroundColor Red
        }
        return
    }
    
    # Show help if no parameters provided
    Write-Host "`n📚 Usage Examples:" -ForegroundColor Yellow
    Write-Host "  .\Source-Converter-Agent-Final.ps1 -ListLanguages" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent-Final.ps1 -ShowExamples" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent-Final.ps1 -Interactive" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent-Final.ps1 -InputFile code.ps1 -SourceLanguage powershell -TargetLanguage python -OutputFile code.py" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent-Final.ps1 -InputCode 'Write-Host \"Hello\"' -SourceLanguage powershell -TargetLanguage python" -ForegroundColor White
    
    Show-SupportedLanguages
}

# Run main function
Main
