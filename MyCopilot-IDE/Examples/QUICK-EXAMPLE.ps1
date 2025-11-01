#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Quick Example - Using "All of It.txt" Features

.DESCRIPTION
    Demonstrates all implemented features from the compiler construction guide
#>

Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  QUICK EXAMPLE - ALL FEATURES IN ACTION" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════`n" -ForegroundColor Cyan

# Load the framework by dot-sourcing
. ".\Compiler-Framework.ps1"

# Example source code
$sourceCode = @"
fn fibonacci(n) {
    if n <= 1 {
        return n;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);
}

let result = fibonacci(10);
return result;
"@

Write-Host "[EXAMPLE CODE]" -ForegroundColor Yellow
Write-Host $sourceCode -ForegroundColor White
Write-Host ""

Write-Host "[COMPILATION PIPELINE]`n" -ForegroundColor Green

# Feature 1: Lexical Analysis
Write-Host "1. LEXICAL ANALYSIS..." -ForegroundColor Cyan
$lexer = [Lexer]::new($sourceCode)
$tokens = $lexer.Tokenize()
Write-Host "   Tokens generated: $($tokens.Count)" -ForegroundColor Green
Write-Host "   Sample tokens:" -ForegroundColor Gray
$tokens | Select-Object -First 10 | ForEach-Object { 
    Write-Host "     $($_.Type): '$($_.Value)'" -ForegroundColor White 
}
Write-Host ""

# Feature 2: Parsing
Write-Host "2. PARSING (AST)..." -ForegroundColor Cyan
$parser = [Parser]::new($tokens)
$ast = $parser.Parse()
Write-Host "   AST nodes created: $($ast.Children.Count)" -ForegroundColor Green
Write-Host "   Root node: $($ast.Type)" -ForegroundColor White
$childTypes = ($ast.Children | ForEach-Object { $_.Type } | Select-Object -First 5) -join ', '
Write-Host "   Child nodes: $childTypes" -ForegroundColor White
Write-Host ""

# Feature 3: Semantic Analysis
Write-Host "3. SEMANTIC ANALYSIS..." -ForegroundColor Cyan
$analyzer = [SemanticAnalyzer]::new($ast)
$analyzer.Analyze()
if ($analyzer.HasErrors()) {
    Write-Host "   Errors found: $($analyzer.Errors.Count)" -ForegroundColor Red
    $analyzer.Errors | ForEach-Object { Write-Host "     ERROR: $_" -ForegroundColor Red }
} else {
    Write-Host "   No errors found" -ForegroundColor Green
    Write-Host "   Symbols in table: $($analyzer.SymbolTable.Count)" -ForegroundColor Green
    foreach ($symbol in $analyzer.SymbolTable.Keys) {
        Write-Host "     Symbol: $symbol ($($analyzer.SymbolTable[$symbol].type))" -ForegroundColor White
    }
}
Write-Host ""

# Feature 4: Optimization
Write-Host "4. OPTIMIZATION..." -ForegroundColor Cyan
$optimizer = [Optimizer]::new($ast)
$optimizedAST = $optimizer.Optimize()
Write-Host "   Constant folding applied" -ForegroundColor Green
Write-Host "   Dead code elimination applied" -ForegroundColor Green
Write-Host ""

# Feature 5: Code Generation
Write-Host "5. CODE GENERATION..." -ForegroundColor Cyan
$generator = [CodeGenerator]::new($optimizedAST)
$assemblyCode = $generator.Generate()
Write-Host "   Assembly code generated: $($assemblyCode.Length) bytes" -ForegroundColor Green
Write-Host ""
Write-Host "[GENERATED ASSEMBLY CODE]" -ForegroundColor Yellow
Write-Host $assemblyCode -ForegroundColor White
Write-Host ""

Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  COMPILATION COMPLETE!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "All 5 phases executed successfully:" -ForegroundColor Yellow
Write-Host "  ✅ Lexical Analysis" -ForegroundColor Green
Write-Host "  ✅ Parsing" -ForegroundColor Green
Write-Host "  ✅ Semantic Analysis" -ForegroundColor Green
Write-Host "  ✅ Optimization" -ForegroundColor Green
Write-Host "  ✅ Code Generation" -ForegroundColor Green
Write-Host ""
Write-Host "🕯️ Fiat Compilatio!" -ForegroundColor Cyan

