# Source Converter Agent - Multi-Language Code Conversion Engine
# Converts source code between different programming languages using PowerShell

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

# Language Database with conversion rules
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
        }
    }
    "cpp" = @{
        name = "C++"
        extension = ".cpp"
        keywords = @("int", "void", "string", "bool", "if", "else", "for", "while", "try", "catch", "class", "public", "private", "protected")
        syntax = @{
            comment = "//"
            string = '"'
            blockStart = "{"
            blockEnd = "}"
            lineEnd = ";"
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
        }
    }
}

# Conversion Rules Database
$ConversionRules = @{
    "powershell_to_python" = @{
        "function" = "def"
        "param(" = "def function_name("
        "Write-Host" = "print"
        "Get-Content" = "open().read()"
        "Set-Content" = "open().write()"
        "if (" = "if "
        "else {" = "else:"
        "foreach (" = "for "
        "while (" = "while "
        "$" = ""
        "-eq" = "=="
        "-ne" = "!="
        "-lt" = "<"
        "-gt" = ">"
        "-le" = "<="
        "-ge" = ">="
        "-like" = "in"
        "-match" = "re.search"
        "|" = "."
        "Out-File" = "open().write()"
    }
    "python_to_powershell" = @{
        "def " = "function "
        "print(" = "Write-Host "
        "open(" = "Get-Content "
        "if " = "if ("
        "else:" = "else {"
        "for " = "foreach ("
        "while " = "while ("
        "import " = "# Import: "
        "from " = "# From: "
        "==" = "-eq"
        "!=" = "-ne"
        "<" = "-lt"
        ">" = "-gt"
        "<=" = "-le"
        ">=" = "-ge"
        "in " = "-in "
        "re.search" = "-match"
        "." = "|"
        "len(" = "("
        "range(" = "1.."
    }
    "javascript_to_powershell" = @{
        "function " = "function "
        "console.log(" = "Write-Host "
        "if (" = "if ("
        "else {" = "else {"
        "for (" = "foreach ("
        "while (" = "while ("
        "var " = "$"
        "let " = "$"
        "const " = "$"
        "===" = "-eq"
        "!==" = "-ne"
        "&&" = "-and"
        "||" = "-or"
        "!" = "-not"
        "true" = "$true"
        "false" = "$false"
        "null" = "$null"
        "undefined" = "$null"
    }
    "powershell_to_javascript" = @{
        "function " = "function "
        "Write-Host " = "console.log("
        "if (" = "if ("
        "else {" = "else {"
        "foreach (" = "for ("
        "while (" = "while ("
        "$" = ""
        "-eq" = "==="
        "-ne" = "!=="
        "-and" = "&&"
        "-or" = "||"
        "-not" = "!"
        "$true" = "true"
        "$false" = "false"
        "$null" = "null"
        "Get-Content" = "fs.readFileSync"
        "Set-Content" = "fs.writeFileSync"
    }
    "csharp_to_powershell" = @{
        "public static void" = "function"
        "Console.WriteLine(" = "Write-Host "
        "if (" = "if ("
        "else {" = "else {"
        "for (" = "foreach ("
        "while (" = "while ("
        "int " = "[int] "
        "string " = "[string] "
        "bool " = "[bool] "
        "true" = "$true"
        "false" = "$false"
        "null" = "$null"
        "==" = "-eq"
        "!=" = "-ne"
        "&&" = "-and"
        "||" = "-or"
        "!" = "-not"
    }
    "powershell_to_csharp" = @{
        "function " = "public static void "
        "Write-Host " = "Console.WriteLine("
        "if (" = "if ("
        "else {" = "else {"
        "foreach (" = "foreach ("
        "while (" = "while ("
        "[int] " = "int "
        "[string] " = "string "
        "[bool] " = "bool "
        "$true" = "true"
        "$false" = "false"
        "$null" = "null"
        "-eq" = "=="
        "-ne" = "!="
        "-and" = "&&"
        "-or" = "||"
        "-not" = "!"
    }
    "asm_to_powershell" = @{
        "mov " = "$"
        "add " = "+="
        "sub " = "-="
        "jmp " = "goto "
        "je " = "if ("
        "jne " = "if (-not "
        "call " = "& "
        "ret" = "return"
        "push " = "Push-Location "
        "pop " = "Pop-Location "
        "cmp " = "if ("
        "test " = "if ("
    }
    "powershell_to_asm" = @{
        "Write-Host " = "invoke MessageBox, 0, addr msg, addr title, MB_OK"
        "if (" = "cmp "
        "else {" = "jne "
        "foreach (" = "mov ecx, "
        "while (" = "cmp "
        "$" = ""
        "-eq" = "je"
        "-ne" = "jne"
        "Get-Content" = "invoke ReadFile"
        "Set-Content" = "invoke WriteFile"
    }
}

function Show-SourceConverterHeader {
    Write-Host "🔄 Source Converter Agent - Multi-Language Code Conversion Engine" -ForegroundColor Cyan
    Write-Host "🌐 Converts code between different programming languages" -ForegroundColor Yellow
    Write-Host "=" * 60 -ForegroundColor Gray
}

function Show-SupportedLanguages {
    Write-Host "`n🌐 Supported Languages:" -ForegroundColor Green
    Write-Host "=" * 30 -ForegroundColor Cyan
    
    foreach ($lang in $LanguageDatabase.Keys) {
        $info = $LanguageDatabase[$lang]
        Write-Host "  $($info.name) ($lang) - $($info.extension)" -ForegroundColor White
    }
    
    Write-Host "`n🔄 Available Conversions:" -ForegroundColor Yellow
    foreach ($rule in $ConversionRules.Keys) {
        Write-Host "  $rule" -ForegroundColor White
    }
}

function Show-ConversionExamples {
    Write-Host "`n📚 Conversion Examples:" -ForegroundColor Green
    Write-Host "=" * 30 -ForegroundColor Cyan
    
    Write-Host "`n🔹 PowerShell to Python:" -ForegroundColor Yellow
    $psExample = @"
function Get-Hello {
    param([string]$name)
    Write-Host "Hello, $name!"
}

Get-Hello "World"
"@
    Write-Host "Input (PowerShell):" -ForegroundColor White
    Write-Host $psExample -ForegroundColor Gray
    
    $pythonResult = Convert-SourceCode -SourceCode $psExample -SourceLanguage "powershell" -TargetLanguage "python"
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
    
    $psResult = Convert-SourceCode -SourceCode $jsExample -SourceLanguage "javascript" -TargetLanguage "powershell"
    Write-Host "`nOutput (PowerShell):" -ForegroundColor White
    Write-Host $psResult -ForegroundColor Green
}

function Convert-SourceCode {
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
    
    $conversionKey = "$($SourceLanguage.ToLower())_to_$($TargetLanguage.ToLower())"
    
    if (-not $ConversionRules.ContainsKey($conversionKey)) {
        # Try reverse conversion
        $reverseKey = "$($TargetLanguage.ToLower())_to_$($SourceLanguage.ToLower())"
        if ($ConversionRules.ContainsKey($reverseKey)) {
            $conversionKey = $reverseKey
            $rules = $ConversionRules[$conversionKey]
            # Reverse the rules
            $reversedRules = @{}
            foreach ($rule in $rules.Keys) {
                $reversedRules[$rules[$rule]] = $rule
            }
            $rules = $reversedRules
        } else {
            throw "No conversion rules available for $SourceLanguage to $TargetLanguage"
        }
    } else {
        $rules = $ConversionRules[$conversionKey]
    }
    
    $convertedCode = $SourceCode
    
    # Apply conversion rules
    foreach ($rule in $rules.Keys) {
        $replacement = $rules[$rule]
        $convertedCode = $convertedCode -replace [regex]::Escape($rule), $replacement
    }
    
    # Apply language-specific transformations
    $convertedCode = Apply-LanguageTransformations -Code $convertedCode -SourceLanguage $SourceLanguage -TargetLanguage $TargetLanguage
    
    return $convertedCode
}

function Apply-LanguageTransformations {
    param(
        [string]$Code,
        [string]$SourceLanguage,
        [string]$TargetLanguage
    )
    
    $transformedCode = $Code
    
    # PowerShell to Python specific transformations
    if ($SourceLanguage.ToLower() -eq "powershell" -and $TargetLanguage.ToLower() -eq "python") {
        # Convert PowerShell function syntax to Python
        $transformedCode = $transformedCode -replace 'function\s+(\w+)\s*\{', 'def $1():'
        $transformedCode = $transformedCode -replace 'param\(\[([^\]]+)\]\s*\$(\w+)\)', 'def $1($2):'
        $transformedCode = $transformedCode -replace '\$(\w+)', '$1'
        $transformedCode = $transformedCode -replace '\{', ''
        $transformedCode = $transformedCode -replace '\}', ''
    }
    
    # Python to PowerShell specific transformations
    if ($SourceLanguage.ToLower() -eq "python" -and $TargetLanguage.ToLower() -eq "powershell") {
        # Convert Python function syntax to PowerShell
        $transformedCode = $transformedCode -replace 'def\s+(\w+)\(([^)]*)\):', 'function $1 { param($2) }'
        $transformedCode = $transformedCode -replace '(\w+)\s*=', '$$$1 = '
        $transformedCode = $transformedCode -replace 'print\(([^)]+)\)', 'Write-Host $1'
    }
    
    # JavaScript to PowerShell specific transformations
    if ($SourceLanguage.ToLower() -eq "javascript" -and $TargetLanguage.ToLower() -eq "powershell") {
        # Convert JavaScript function syntax to PowerShell
        $transformedCode = $transformedCode -replace 'function\s+(\w+)\(([^)]*)\)\s*\{', 'function $1 { param($2) }'
        $transformedCode = $transformedCode -replace '(\w+)\s*=', '$$$1 = '
        $transformedCode = $transformedCode -replace 'console\.log\(([^)]+)\)', 'Write-Host $1'
    }
    
    # PowerShell to JavaScript specific transformations
    if ($SourceLanguage.ToLower() -eq "powershell" -and $TargetLanguage.ToLower() -eq "javascript") {
        # Convert PowerShell function syntax to JavaScript
        $transformedCode = $transformedCode -replace 'function\s+(\w+)\s*\{', 'function $1() {'
        $transformedCode = $transformedCode -replace 'param\(([^)]+)\)', ''
        $transformedCode = $transformedCode -replace '\$(\w+)', '$1'
        $transformedCode = $transformedCode -replace 'Write-Host\s+([^;]+)', 'console.log($1);'
    }
    
    # Assembly to PowerShell specific transformations
    if ($SourceLanguage.ToLower() -eq "asm" -and $TargetLanguage.ToLower() -eq "powershell") {
        # Convert Assembly to PowerShell
        $transformedCode = $transformedCode -replace 'mov\s+(\w+),\s*(\w+)', '$$$1 = $$$2'
        $transformedCode = $transformedCode -replace 'add\s+(\w+),\s*(\w+)', '$$$1 += $$$2'
        $transformedCode = $transformedCode -replace 'sub\s+(\w+),\s*(\w+)', '$$$1 -= $$$2'
        $transformedCode = $transformedCode -replace 'jmp\s+(\w+)', 'goto $1'
        $transformedCode = $transformedCode -replace 'call\s+(\w+)', '& $1'
        $transformedCode = $transformedCode -replace 'ret', 'return'
    }
    
    return $transformedCode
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
    Write-Host "  .\Source-Converter-Agent.ps1 -ListLanguages" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent.ps1 -ShowExamples" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent.ps1 -Interactive" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent.ps1 -InputFile code.ps1 -SourceLanguage powershell -TargetLanguage python -OutputFile code.py" -ForegroundColor White
    Write-Host "  .\Source-Converter-Agent.ps1 -InputCode 'Write-Host \"Hello\"' -SourceLanguage powershell -TargetLanguage python" -ForegroundColor White
    
    Show-SupportedLanguages
}

# Run main function
Main
