# Source Converter Agent Enhanced - Advanced Multi-Language Code Conversion
# Converts source code between different programming languages with improved accuracy

param(
    [string]$InputFile = "",
    [string]$OutputFile = "",
    [string]$SourceLanguage = "",
    [string]$TargetLanguage = "",
    [string]$InputCode = "",
    [switch]$ListLanguages,
    [switch]$Interactive,
    [switch]$ShowExamples,
    [switch]$Verbose
)

# Enhanced Language Database
$LanguageDatabase = @{
    "powershell" = @{
        name = "PowerShell"
        extension = ".ps1"
        keywords = @("function", "param", "if", "else", "foreach", "while", "do", "switch", "try", "catch", "finally")
        syntax = @{
            comment = "#"
            string = '"'
            blockStart = "{"
            blockEnd = "}"
            lineEnd = ""
            variablePrefix = "$"
        }
    }
    "python" = @{
        name = "Python"
        extension = ".py"
        keywords = @("def", "if", "else", "elif", "for", "while", "try", "except", "finally", "class", "import")
        syntax = @{
            comment = "#"
            string = '"'
            blockStart = ":"
            blockEnd = ""
            lineEnd = ""
            variablePrefix = ""
        }
    }
    "javascript" = @{
        name = "JavaScript"
        extension = ".js"
        keywords = @("function", "if", "else", "for", "while", "try", "catch", "finally", "class", "const", "let", "var")
        syntax = @{
            comment = "//"
            string = '"'
            blockStart = "{"
            blockEnd = "}"
            lineEnd = ";"
            variablePrefix = ""
        }
    }
    "csharp" = @{
        name = "C#"
        extension = ".cs"
        keywords = @("public", "private", "protected", "static", "void", "int", "string", "bool", "if", "else", "for", "while", "try", "catch", "finally", "class")
        syntax = @{
            comment = "//"
            string = '"'
            blockStart = "{"
            blockEnd = "}"
            lineEnd = ";"
            variablePrefix = ""
        }
    }
    "java" = @{
        name = "Java"
        extension = ".java"
        keywords = @("public", "private", "protected", "static", "void", "int", "String", "boolean", "if", "else", "for", "while", "try", "catch", "finally", "class")
        syntax = @{
            comment = "//"
            string = '"'
            blockStart = "{"
            blockEnd = "}"
            lineEnd = ";"
            variablePrefix = ""
        }
    }
    "asm" = @{
        name = "Assembly"
        extension = ".asm"
        keywords = @("mov", "add", "sub", "mul", "div", "jmp", "je", "jne", "call", "ret", "push", "pop", "cmp", "test")
        syntax = @{
            comment = ";"
            string = '"'
            blockStart = ""
            blockEnd = ""
            lineEnd = ""
            variablePrefix = ""
        }
    }
    "batch" = @{
        name = "Batch"
        extension = ".bat"
        keywords = @("echo", "if", "else", "for", "goto", "call", "set", "cd", "dir", "copy", "move", "del")
        syntax = @{
            comment = "REM"
            string = '"'
            blockStart = "("
            blockEnd = ")"
            lineEnd = ""
            variablePrefix = "%"
        }
    }
}

function Show-SourceConverterHeader {
    Write-Host "🔄 Source Converter Agent Enhanced - Advanced Multi-Language Conversion" -ForegroundColor Cyan
    Write-Host "🌐 Converts code between different programming languages with improved accuracy" -ForegroundColor Yellow
    Write-Host "=" * 70 -ForegroundColor Gray
}

function Show-SupportedLanguages {
    Write-Host "`n🌐 Supported Languages:" -ForegroundColor Green
    Write-Host "=" * 30 -ForegroundColor Cyan
    
    foreach ($lang in $LanguageDatabase.Keys) {
        $info = $LanguageDatabase[$lang]
        Write-Host "  $($info.name) ($lang) - $($info.extension)" -ForegroundColor White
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
    
    $pythonResult = Convert-SourceCodeEnhanced -SourceCode $psExample -SourceLanguage "powershell" -TargetLanguage "python"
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
    
    $psResult = Convert-SourceCodeEnhanced -SourceCode $jsExample -SourceLanguage "javascript" -TargetLanguage "powershell"
    Write-Host "`nOutput (PowerShell):" -ForegroundColor White
    Write-Host $psResult -ForegroundColor Green
}

function Convert-SourceCodeEnhanced {
    param(
        [string]$SourceCode,
        [string]$SourceLanguage,
        [string]$TargetLanguage
    )
    
    if (-not $LanguageDatabase.ContainsKey($SourceLanguage.ToLower())) {
        throw "Unsupported source language: $SourceLanguage"
    }
    
    if (-not $LanguageDatabase.ContainsKey($TargetLanguage.ToLower())) {
        throw "Unsupported target language: $TargetLanguage"
    }
    
    $sourceLang = $SourceLanguage.ToLower()
    $targetLang = $TargetLanguage.ToLower()
    
    if ($Verbose) {
        Write-Host "Converting from $sourceLang to $targetLang..." -ForegroundColor Yellow
    }
    
    $convertedCode = $SourceCode
    
    # Apply specific conversion logic based on language pairs
    switch ("${sourceLang}_to_${targetLang}") {
        "powershell_to_python" {
            $convertedCode = Convert-PowerShellToPython -Code $convertedCode
        }
        "python_to_powershell" {
            $convertedCode = Convert-PythonToPowerShell -Code $convertedCode
        }
        "javascript_to_powershell" {
            $convertedCode = Convert-JavaScriptToPowerShell -Code $convertedCode
        }
        "powershell_to_javascript" {
            $convertedCode = Convert-PowerShellToJavaScript -Code $convertedCode
        }
        "csharp_to_powershell" {
            $convertedCode = Convert-CSharpToPowerShell -Code $convertedCode
        }
        "powershell_to_csharp" {
            $convertedCode = Convert-PowerShellToCSharp -Code $convertedCode
        }
        "asm_to_powershell" {
            $convertedCode = Convert-AssemblyToPowerShell -Code $convertedCode
        }
        "powershell_to_asm" {
            $convertedCode = Convert-PowerShellToAssembly -Code $convertedCode
        }
        default {
            throw "No conversion available for $sourceLang to $targetLang"
        }
    }
    
    return $convertedCode
}

function Convert-PowerShellToPython {
    param([string]$Code)
    
    $converted = $Code
    
    # Convert function definitions
    $converted = $converted -replace 'function\s+(\w+)\s*\{', 'def $1():'
    $converted = $converted -replace 'param\(\[([^\]]+)\]\s*\$(\w+)\)', 'def $1($2):'
    $converted = $converted -replace 'param\(([^)]+)\)', 'def function_name($1):'
    
    # Convert variables
    $converted = $converted -replace '\$(\w+)', '$1'
    
    # Convert output commands
    $converted = $converted -replace 'Write-Host\s+([^;]+)', 'print($1)'
    $converted = $converted -replace 'Write-Output\s+([^;]+)', 'print($1)'
    
    # Convert control structures
    $converted = $converted -replace 'if\s*\(([^)]+)\)\s*\{', 'if $1:'
    $converted = $converted -replace 'else\s*\{', 'else:'
    $converted = $converted -replace 'foreach\s*\(([^)]+)\)\s*\{', 'for $1:'
    $converted = $converted -replace 'while\s*\(([^)]+)\)\s*\{', 'while $1:'
    
    # Convert operators
    $converted = $converted -replace '-eq', '=='
    $converted = $converted -replace '-ne', '!='
    $converted = $converted -replace '-lt', '<'
    $converted = $converted -replace '-gt', '>'
    $converted = $converted -replace '-le', '<='
    $converted = $converted -replace '-ge', '>='
    $converted = $converted -replace '-and', 'and'
    $converted = $converted -replace '-or', 'or'
    $converted = $converted -replace '-not', 'not'
    
    # Remove PowerShell-specific syntax
    $converted = $converted -replace '\{', ''
    $converted = $converted -replace '\}', ''
    
    # Clean up formatting
    $converted = $converted -replace '\s+', ' '
    $converted = $converted -replace 'def def ', 'def '
    
    return $converted
}

function Convert-PythonToPowerShell {
    param([string]$Code)
    
    $converted = $Code
    
    # Convert function definitions
    $converted = $converted -replace 'def\s+(\w+)\(([^)]*)\):', 'function $1 { param($2) }'
    $converted = $converted -replace 'def\s+(\w+)\(\):', 'function $1 { }'
    
    # Convert variables
    $converted = $converted -replace '\b(\w+)\s*=', '$$$1 = '
    
    # Convert output commands
    $converted = $converted -replace 'print\(([^)]+)\)', 'Write-Host $1'
    
    # Convert control structures
    $converted = $converted -replace 'if\s+([^:]+):', 'if ($1) {'
    $converted = $converted -replace 'else:', 'else {'
    $converted = $converted -replace 'elif\s+([^:]+):', 'elseif ($1) {'
    $converted = $converted -replace 'for\s+([^:]+):', 'foreach ($1) {'
    $converted = $converted -replace 'while\s+([^:]+):', 'while ($1) {'
    
    # Convert operators
    $converted = $converted -replace '==', '-eq'
    $converted = $converted -replace '!=', '-ne'
    $converted = $converted -replace '<', '-lt'
    $converted = $converted -replace '>', '-gt'
    $converted = $converted -replace '<=', '-le'
    $converted = $converted -replace '>=', '-ge'
    $converted = $converted -replace '\band\b', '-and'
    $converted = $converted -replace '\bor\b', '-or'
    $converted = $converted -replace '\bnot\b', '-not'
    
    # Add PowerShell-specific syntax
    $converted = $converted -replace ':', ' {'
    $converted = $converted -replace '(\w+)\s*\{', '$1 {'
    
    return $converted
}

function Convert-JavaScriptToPowerShell {
    param([string]$Code)
    
    $converted = $Code
    
    # Convert function definitions
    $converted = $converted -replace 'function\s+(\w+)\(([^)]*)\)\s*\{', 'function $1 { param($2) }'
    $converted = $converted -replace 'function\s+(\w+)\(\)\s*\{', 'function $1 { }'
    
    # Convert variables
    $converted = $converted -replace '\b(var|let|const)\s+(\w+)', '$$$2'
    $converted = $converted -replace '\b(\w+)\s*=', '$$$1 = '
    
    # Convert output commands
    $converted = $converted -replace 'console\.log\(([^)]+)\)', 'Write-Host $1'
    $converted = $converted -replace 'console\.error\(([^)]+)\)', 'Write-Error $1'
    $converted = $converted -replace 'console\.warn\(([^)]+)\)', 'Write-Warning $1'
    
    # Convert control structures
    $converted = $converted -replace 'if\s*\(([^)]+)\)\s*\{', 'if ($1) {'
    $converted = $converted -replace 'else\s*\{', 'else {'
    $converted = $converted -replace 'for\s*\(([^)]+)\)\s*\{', 'foreach ($1) {'
    $converted = $converted -replace 'while\s*\(([^)]+)\)\s*\{', 'while ($1) {'
    
    # Convert operators
    $converted = $converted -replace '===', '-eq'
    $converted = $converted -replace '!==', '-ne'
    $converted = $converted -replace '&&', '-and'
    $converted = $converted -replace '\|\|', '-or'
    $converted = $converted -replace '!', '-not'
    
    # Convert boolean values
    $converted = $converted -replace '\btrue\b', '$true'
    $converted = $converted -replace '\bfalse\b', '$false'
    $converted = $converted -replace '\bnull\b', '$null'
    $converted = $converted -replace '\bundefined\b', '$null'
    
    return $converted
}

function Convert-PowerShellToJavaScript {
    param([string]$Code)
    
    $converted = $Code
    
    # Convert function definitions
    $converted = $converted -replace 'function\s+(\w+)\s*\{', 'function $1() {'
    $converted = $converted -replace 'param\(([^)]+)\)', ''
    
    # Convert variables
    $converted = $converted -replace '\$(\w+)', '$1'
    
    # Convert output commands
    $converted = $converted -replace 'Write-Host\s+([^;]+)', 'console.log($1);'
    $converted = $converted -replace 'Write-Error\s+([^;]+)', 'console.error($1);'
    $converted = $converted -replace 'Write-Warning\s+([^;]+)', 'console.warn($1);'
    
    # Convert control structures
    $converted = $converted -replace 'if\s*\(([^)]+)\)\s*\{', 'if ($1) {'
    $converted = $converted -replace 'else\s*\{', 'else {'
    $converted = $converted -replace 'foreach\s*\(([^)]+)\)\s*\{', 'for ($1) {'
    $converted = $converted -replace 'while\s*\(([^)]+)\)\s*\{', 'while ($1) {'
    
    # Convert operators
    $converted = $converted -replace '-eq', '==='
    $converted = $converted -replace '-ne', '!=='
    $converted = $converted -replace '-and', '&&'
    $converted = $converted -replace '-or', '||'
    $converted = $converted -replace '-not', '!'
    
    # Convert boolean values
    $converted = $converted -replace '\$true', 'true'
    $converted = $converted -replace '\$false', 'false'
    $converted = $converted -replace '\$null', 'null'
    
    return $converted
}

function Convert-CSharpToPowerShell {
    param([string]$Code)
    
    $converted = $Code
    
    # Convert method definitions
    $converted = $converted -replace 'public\s+static\s+void\s+(\w+)\(([^)]*)\)', 'function $1 { param($2) }'
    $converted = $converted -replace 'private\s+static\s+void\s+(\w+)\(([^)]*)\)', 'function $1 { param($2) }'
    
    # Convert output commands
    $converted = $converted -replace 'Console\.WriteLine\(([^)]+)\)', 'Write-Host $1'
    $converted = $converted -replace 'Console\.Write\(([^)]+)\)', 'Write-Host $1 -NoNewline'
    
    # Convert variables
    $converted = $converted -replace '\b(int|string|bool)\s+(\w+)', '$$$2'
    
    # Convert control structures
    $converted = $converted -replace 'if\s*\(([^)]+)\)\s*\{', 'if ($1) {'
    $converted = $converted -replace 'else\s*\{', 'else {'
    $converted = $converted -replace 'for\s*\(([^)]+)\)\s*\{', 'foreach ($1) {'
    $converted = $converted -replace 'while\s*\(([^)]+)\)\s*\{', 'while ($1) {'
    
    # Convert operators
    $converted = $converted -replace '==', '-eq'
    $converted = $converted -replace '!=', '-ne'
    $converted = $converted -replace '&&', '-and'
    $converted = $converted -replace '\|\|', '-or'
    $converted = $converted -replace '!', '-not'
    
    # Convert boolean values
    $converted = $converted -replace '\btrue\b', '$true'
    $converted = $converted -replace '\bfalse\b', '$false'
    $converted = $converted -replace '\bnull\b', '$null'
    
    return $converted
}

function Convert-PowerShellToCSharp {
    param([string]$Code)
    
    $converted = $Code
    
    # Convert function definitions
    $converted = $converted -replace 'function\s+(\w+)\s*\{', 'public static void $1() {'
    $converted = $converted -replace 'param\(([^)]+)\)', ''
    
    # Convert output commands
    $converted = $converted -replace 'Write-Host\s+([^;]+)', 'Console.WriteLine($1);'
    $converted = $converted -replace 'Write-Output\s+([^;]+)', 'Console.WriteLine($1);'
    
    # Convert variables
    $converted = $converted -replace '\$(\w+)', '$1'
    
    # Convert control structures
    $converted = $converted -replace 'if\s*\(([^)]+)\)\s*\{', 'if ($1) {'
    $converted = $converted -replace 'else\s*\{', 'else {'
    $converted = $converted -replace 'foreach\s*\(([^)]+)\)\s*\{', 'foreach ($1) {'
    $converted = $converted -replace 'while\s*\(([^)]+)\)\s*\{', 'while ($1) {'
    
    # Convert operators
    $converted = $converted -replace '-eq', '=='
    $converted = $converted -replace '-ne', '!='
    $converted = $converted -replace '-and', '&&'
    $converted = $converted -replace '-or', '||'
    $converted = $converted -replace '-not', '!'
    
    # Convert boolean values
    $converted = $converted -replace '\$true', 'true'
    $converted = $converted -replace '\$false', 'false'
    $converted = $converted -replace '\$null', 'null'
    
    return $converted
}

function Convert-AssemblyToPowerShell {
    param([string]$Code)
    
    $converted = $Code
    
    # Convert assembly instructions to PowerShell
    $converted = $converted -replace 'mov\s+(\w+),\s*(\w+)', '$$$1 = $$$2'
    $converted = $converted -replace 'add\s+(\w+),\s*(\w+)', '$$$1 += $$$2'
    $converted = $converted -replace 'sub\s+(\w+),\s*(\w+)', '$$$1 -= $$$2'
    $converted = $converted -replace 'mul\s+(\w+)', '$$$1 *= $$$1'
    $converted = $converted -replace 'div\s+(\w+)', '$$$1 /= $$$1'
    $converted = $converted -replace 'inc\s+(\w+)', '$$$1++'
    $converted = $converted -replace 'dec\s+(\w+)', '$$$1--'
    
    # Convert control flow
    $converted = $converted -replace 'jmp\s+(\w+)', 'goto $1'
    $converted = $converted -replace 'je\s+(\w+)', 'if ($lastResult -eq 0) { goto $1 }'
    $converted = $converted -replace 'jne\s+(\w+)', 'if ($lastResult -ne 0) { goto $1 }'
    $converted = $converted -replace 'call\s+(\w+)', '& $1'
    $converted = $converted -replace 'ret', 'return'
    
    # Convert stack operations
    $converted = $converted -replace 'push\s+(\w+)', 'Push-Location $$$1'
    $converted = $converted -replace 'pop\s+(\w+)', '$$$1 = Pop-Location'
    
    # Convert comparisons
    $converted = $converted -replace 'cmp\s+(\w+),\s*(\w+)', '$lastResult = ($$$1 - $$$2)'
    $converted = $converted -replace 'test\s+(\w+),\s*(\w+)', '$lastResult = ($$$1 -band $$$2)'
    
    return $converted
}

function Convert-PowerShellToAssembly {
    param([string]$Code)
    
    $converted = $Code
    
    # Convert PowerShell to assembly
    $converted = $converted -replace '\$(\w+)\s*=\s*\$(\w+)', 'mov $1, $2'
    $converted = $converted -replace '\$(\w+)\s*\+=\s*\$(\w+)', 'add $1, $2'
    $converted = $converted -replace '\$(\w+)\s*-=\s*\$(\w+)', 'sub $1, $2'
    $converted = $converted -replace '\$(\w+)\+\+', 'inc $1'
    $converted = $converted -replace '\$(\w+)--', 'dec $1'
    
    # Convert control flow
    $converted = $converted -replace 'goto\s+(\w+)', 'jmp $1'
    $converted = $converted -replace 'if\s*\(([^)]+)\)\s*\{', 'cmp $1'
    $converted = $converted -replace '& (\w+)', 'call $1'
    $converted = $converted -replace 'return', 'ret'
    
    # Convert output
    $converted = $converted -replace 'Write-Host\s+([^;]+)', 'invoke MessageBox, 0, addr msg, addr title, MB_OK'
    
    return $converted
}

function Start-InteractiveConverter {
    Write-Host "`n🔄 Starting Interactive Source Converter Enhanced" -ForegroundColor Cyan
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
                            $converted = Convert-SourceCodeEnhanced -SourceCode $sourceCode -SourceLanguage $sourceLang -TargetLanguage $targetLang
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
            $convertedCode = Convert-SourceCodeEnhanced -SourceCode $sourceCode -SourceLanguage $SourceLanguage -TargetLanguage $TargetLanguage
            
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
            $convertedCode = Convert-SourceCodeEnhanced -SourceCode $InputCode -SourceLanguage $SourceLanguage -TargetLanguage $TargetLanguage
            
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
    Write-Host "  .\Source-Converter-Agent-Enhanced.ps1 -ListLanguages" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent-Enhanced.ps1 -ShowExamples" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent-Enhanced.ps1 -Interactive" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent-Enhanced.ps1 -InputFile code.ps1 -SourceLanguage powershell -TargetLanguage python -OutputFile code.py" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent-Enhanced.ps1 -InputCode 'Write-Host \"Hello\"' -SourceLanguage powershell -TargetLanguage python" -ForegroundColor White
    
    Show-SupportedLanguages
}

# Run main function
Main
