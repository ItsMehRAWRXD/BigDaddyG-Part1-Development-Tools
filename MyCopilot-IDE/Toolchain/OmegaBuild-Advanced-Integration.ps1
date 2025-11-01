#!/usr/bin/env pwsh
<#
.SYNOPSIS
    OmegaBuild Advanced Integration - Complete Compiler System

.DESCRIPTION
    Integrates all "All of It.txt" features with existing OmegaBuild:
    - Lexical Analysis
    - Parsing
    - Semantic Analysis
    - Code Generation
    - Optimization
    - Self-hosting compiler
    
.NOTES
    Complete integration of compiler framework with OmegaBuild
#>

$ErrorActionPreference = 'Stop'

# Import existing OmegaBuild
$omegaBuildPath = Join-Path $PSScriptRoot "OmegaBuild.psm1"
if (Test-Path $omegaBuildPath) {
    Import-Module $omegaBuildPath -Force -Global
}

# Import compiler framework
$frameworkPath = Join-Path $PSScriptRoot "Compiler-Framework.ps1"
if (Test-Path $frameworkPath) {
    . $frameworkPath
}

# Import self-hosting compiler
$selfHostingPath = Join-Path $PSScriptRoot "Self-Hosting-Compiler.ps1"
if (Test-Path $selfHostingPath) {
    . $selfHostingPath
}

<#
.SYNOPSIS
    Enhanced Build-Language with advanced compiler features
#>
function Build-LanguageAdvanced {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory, ValueFromPipeline)]
        [ValidateScript({Test-Path $_ -PathType Leaf})]
        [string]$Path,
        
        [string]$OutDir = '.\bin',
        
        [switch]$Force,
        
        [switch]$UseAdvancedCompiler,
        
        [switch]$Optimize,
        
        [switch]$ShowTokens,
        
        [switch]$ShowAST,
        
        [switch]$SelfHost
    )
    
    process {
        $file = Get-Item $Path
        $ext = $file.Extension.TrimStart('.')
        
        Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
        Write-Host "  OMEGABUILD ADVANCED COMPILATION" -ForegroundColor Cyan
        Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "[FILE] $($file.Name)" -ForegroundColor Yellow
        Write-Host "[TYPE] $ext" -ForegroundColor Yellow
        Write-Host "[MODE] $(if ($UseAdvancedCompiler) { 'Advanced Compiler Framework' } else { 'Standard OmegaBuild' })" -ForegroundColor Yellow
        Write-Host ""
        
        # Determine compilation strategy
        if ($UseAdvancedCompiler -and $ext -in @('rs', 'c', 'cpp', 'py', 'js', 'pwl')) {
            # Use advanced compiler framework
            $this.CompileWithAdvancedFramework($file, $OutDir, $Optimize, $ShowTokens, $ShowAST)
        }
        elseif ($SelfHost) {
            # Use self-hosting compiler
            $this.CompileWithSelfHosting($file, $OutDir)
        }
        else {
            # Use standard OmegaBuild
            if (Get-Command Build-Language -ErrorAction SilentlyContinue) {
                Build-Language -Path $Path -OutDir $OutDir -Force:$Force
            } else {
                Write-Host "[WARNING] Standard OmegaBuild not available" -ForegroundColor Yellow
                $this.CompileWithAdvancedFramework($file, $OutDir, $Optimize, $ShowTokens, $ShowAST)
            }
        }
    }
}

function CompileWithAdvancedFramework {
    param($file, $outDir, $optimize, $showTokens, $showAST)
    
    Write-Host "[ADVANCED] Using Compiler Framework..." -ForegroundColor Cyan
    
    # Read source code
    $sourceCode = Get-Content $file.FullName -Raw
    
    # Compile with framework
    $result = Invoke-CompilerFramework -SourceCode $sourceCode -ShowTokens:$showTokens -ShowAST:$showAST -Optimize:$optimize
    
    if ($null -ne $result) {
        # Save assembly output
        $outFile = Join-Path $outDir "$($file.BaseName).asm"
        $result.AssemblyCode | Out-File -FilePath $outFile -Encoding UTF8
        
        Write-Host ""
        Write-Host "[SUCCESS] Advanced compilation complete!" -ForegroundColor Green
        Write-Host "  Tokens: $($result.Tokens.Count)" -ForegroundColor White
        Write-Host "  AST Nodes: $($result.AST.Children.Count)" -ForegroundColor White
        Write-Host "  Symbols: $($result.SymbolTable.Count)" -ForegroundColor White
        Write-Host "  Output: $outFile" -ForegroundColor White
        
        return $outFile
    } else {
        Write-Host "[ERROR] Advanced compilation failed" -ForegroundColor Red
        return $null
    }
}

function CompileWithSelfHosting {
    param($file, $outDir)
    
    Write-Host "[SELF-HOST] Using Self-Hosting Compiler..." -ForegroundColor Cyan
    
    $ext = $file.Extension.TrimStart('.')
    $outFile = Join-Path $outDir "$($file.BaseName).exe"
    
    Invoke-MultiLanguageCompile -Language $ext -SourceFile $file.FullName -OutputFile $outFile
    
    return $outFile
}

<#
.SYNOPSIS
    Batch compile multiple files with advanced features
#>
function Build-LanguageBatch {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)]
        [string]$Path,
        
        [string]$OutDir = '.\bin',
        
        [switch]$Recursive,
        
        [switch]$UseAdvancedCompiler,
        
        [switch]$Optimize,
        
        [switch]$Parallel,
        
        [int]$ThrottleLimit = 4
    )
    
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  OMEGABUILD BATCH COMPILATION" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    
    # Scan for source files
    $searchOption = if ($Recursive) { 'AllDirectories' } else { 'TopDirectoryOnly' }
    $extensions = @('*.rs', '*.c', '*.cpp', '*.py', '*.js', '*.go', '*.java', '*.cs')
    
    $files = Get-ChildItem -Path $Path -Include $extensions -Recurse:$Recursive
    
    Write-Host "[SCAN] Found $($files.Count) files" -ForegroundColor Yellow
    Write-Host ""
    
    if ($files.Count -eq 0) {
        Write-Host "[INFO] No source files found" -ForegroundColor Yellow
        return
    }
    
    # Compile files
    $results = @{
        Success = 0
        Failed = 0
        Total = $files.Count
    }
    
    if ($Parallel) {
        Write-Host "[MODE] Parallel compilation (Throttle: $ThrottleLimit)" -ForegroundColor Cyan
        
        $files | ForEach-Object -ThrottleLimit $ThrottleLimit -Parallel {
            try {
                Build-LanguageAdvanced -Path $_.FullName -OutDir $using:OutDir -UseAdvancedCompiler:$using:UseAdvancedCompiler -Optimize:$using:Optimize
                return @{ Status = 'Success'; File = $_.Name }
            } catch {
                return @{ Status = 'Failed'; File = $_.Name; Error = $_.Exception.Message }
            }
        } | ForEach-Object {
            if ($_.Status -eq 'Success') {
                $results.Success++
                Write-Host "  ✓ $($_.File)" -ForegroundColor Green
            } else {
                $results.Failed++
                Write-Host "  ✗ $($_.File) - $($_.Error)" -ForegroundColor Red
            }
        }
    } else {
        Write-Host "[MODE] Sequential compilation" -ForegroundColor Cyan
        
        foreach ($file in $files) {
            try {
                Build-LanguageAdvanced -Path $file.FullName -OutDir $OutDir -UseAdvancedCompiler:$UseAdvancedCompiler -Optimize:$Optimize
                $results.Success++
                Write-Host "  ✓ $($file.Name)" -ForegroundColor Green
            } catch {
                $results.Failed++
                Write-Host "  ✗ $($file.Name) - $($_.Exception.Message)" -ForegroundColor Red
            }
        }
    }
    
    Write-Host ""
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  BATCH COMPILATION COMPLETE" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  Total: $($results.Total)" -ForegroundColor White
    Write-Host "  Success: $($results.Success)" -ForegroundColor Green
    Write-Host "  Failed: $($results.Failed)" -ForegroundColor Red
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    
    return $results
}

<#
.SYNOPSIS
    Initialize complete compiler system
#>
function Initialize-OmegaBuildAdvanced {
    [CmdletBinding()]
    param(
        [switch]$CreateSelfHostingCompiler,
        [switch]$RunTests
    )
    
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  OMEGABUILD ADVANCED - INITIALIZATION" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    
    # Check components
    Write-Host "[CHECK] Verifying components..." -ForegroundColor Yellow
    
    $components = @{
        'OmegaBuild' = Test-Path $omegaBuildPath
        'Compiler Framework' = Test-Path $frameworkPath
        'Self-Hosting Compiler' = Test-Path $selfHostingPath
    }
    
    foreach ($comp in $components.Keys) {
        $status = if ($components[$comp]) { '✓' } else { '✗' }
        $color = if ($components[$comp]) { 'Green' } else { 'Red' }
        Write-Host "  $status $comp" -ForegroundColor $color
    }
    
    Write-Host ""
    
    # Create self-hosting compiler if requested
    if ($CreateSelfHostingCompiler) {
        Write-Host "[INIT] Creating self-hosting compiler..." -ForegroundColor Yellow
        New-SelfHostingCompiler -OutputPath ".\compiler-output"
    }
    
    # Run tests if requested
    if ($RunTests) {
        Write-Host "[TEST] Running integration tests..." -ForegroundColor Yellow
        Test-OmegaBuildAdvanced
    }
    
    Write-Host ""
    Write-Host "[SUCCESS] OmegaBuild Advanced initialized!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Available commands:" -ForegroundColor Yellow
    Write-Host "  Build-LanguageAdvanced    - Enhanced compilation with advanced features" -ForegroundColor White
    Write-Host "  Build-LanguageBatch       - Batch compilation with parallelization" -ForegroundColor White
    Write-Host "  New-SelfHostingCompiler   - Create self-hosting compiler" -ForegroundColor White
    Write-Host "  Test-OmegaBuildAdvanced   - Run integration tests" -ForegroundColor White
}

<#
.SYNOPSIS
    Test the advanced system
#>
function Test-OmegaBuildAdvanced {
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  OMEGABUILD ADVANCED - TESTS" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    
    # Test 1: Lexer
    Write-Host "[TEST 1] Lexical Analysis..." -ForegroundColor Yellow
    $testCode = "let x = 5 + 3;"
    $lexer = [Lexer]::new($testCode)
    $tokens = $lexer.Tokenize()
    
    if ($tokens.Count -gt 0) {
        Write-Host "  ✓ Lexer working ($($tokens.Count) tokens)" -ForegroundColor Green
    } else {
        Write-Host "  ✗ Lexer failed" -ForegroundColor Red
    }
    
    # Test 2: Parser
    Write-Host "[TEST 2] Parsing..." -ForegroundColor Yellow
    $parser = [Parser]::new($tokens)
    $ast = $parser.Parse()
    
    if ($null -ne $ast) {
        Write-Host "  ✓ Parser working ($($ast.Children.Count) nodes)" -ForegroundColor Green
    } else {
        Write-Host "  ✗ Parser failed" -ForegroundColor Red
    }
    
    # Test 3: Semantic Analysis
    Write-Host "[TEST 3] Semantic Analysis..." -ForegroundColor Yellow
    $analyzer = [SemanticAnalyzer]::new($ast)
    $analyzer.Analyze()
    
    if (-not $analyzer.HasErrors()) {
        Write-Host "  ✓ Semantic analyzer working" -ForegroundColor Green
    } else {
        Write-Host "  ✗ Semantic analyzer found errors" -ForegroundColor Red
    }
    
    # Test 4: Code Generation
    Write-Host "[TEST 4] Code Generation..." -ForegroundColor Yellow
    $generator = [CodeGenerator]::new($ast)
    $code = $generator.Generate()
    
    if ($code.Length -gt 0) {
        Write-Host "  ✓ Code generator working ($($code.Length) bytes)" -ForegroundColor Green
    } else {
        Write-Host "  ✗ Code generator failed" -ForegroundColor Red
    }
    
    # Test 5: Optimization
    Write-Host "[TEST 5] Optimization..." -ForegroundColor Yellow
    $optimizer = [Optimizer]::new($ast)
    $optimizedAST = $optimizer.Optimize()
    
    if ($null -ne $optimizedAST) {
        Write-Host "  ✓ Optimizer working" -ForegroundColor Green
    } else {
        Write-Host "  ✗ Optimizer failed" -ForegroundColor Red
    }
    
    Write-Host ""
    Write-Host "[SUCCESS] All tests completed!" -ForegroundColor Green
}

# Export functions
Export-ModuleMember -Function `
    Build-LanguageAdvanced, `
    Build-LanguageBatch, `
    Initialize-OmegaBuildAdvanced, `
    Test-OmegaBuildAdvanced

# Auto-initialize
Write-Host "[OMEGABUILD-ADVANCED] Module loaded successfully" -ForegroundColor Green
Write-Host "  Features: Advanced Compiler | Self-Hosting | Batch Processing | Parallelization" -ForegroundColor Gray
Write-Host "  Run: Initialize-OmegaBuildAdvanced" -ForegroundColor Yellow

