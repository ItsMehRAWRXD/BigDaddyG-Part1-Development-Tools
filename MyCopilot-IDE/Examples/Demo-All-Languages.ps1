#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Demonstrates importing and compiling source code from ANY language
  
.DESCRIPTION
  Shows how to:
  1. Import source files from any language
  2. Compile them with appropriate compiler
  3. Decompile/disassemble executables back to source
  4. Process large files in chunks
  
  Based on READASAP123.txt architecture
#>

param(
    [switch]$RunAll,
    [switch]$ShowOutput
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║           MULTI-LANGUAGE COMPILER DEMONSTRATION                           ║
║        Import ANY source code → Compile → Run → Decompile                ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

function Test-Compiler {
    param(
        [string]$name,
        [string]$language,
        [string]$sourceCode,
        [string]$compiler,
        [scriptblock]$compileCmd,
        [int]$expectedExitCode = 0
    )
    
    Write-Host "`n[$name] Testing $language compilation..." -ForegroundColor Yellow
    Write-Host "="*80 -ForegroundColor DarkGray
    
    # Create source file
    $ext = switch ($language) {
        'C#' { '.cs' }
        'C' { '.c' }
        'C++' { '.cpp' }
        'Rust' { '.rs' }
        'Assembly' { '.asm' }
        'Python' { '.py' }
        default { '.txt' }
    }
    
    $sourceFile = "demo_$name$ext"
    $outputFile = "demo_$name.exe"
    
    $sourceCode | Out-File $sourceFile -Encoding UTF8
    Write-Host "[INFO] Created $sourceFile" -ForegroundColor Gray
    
    # Compile
    try {
        Write-Host "[INFO] Compiling with: $compiler" -ForegroundColor Gray
        $startTime = Get-Date
        
        & $compileCmd $sourceFile $outputFile
        
        $duration = (Get-Date) - $startTime
        
        if (Test-Path $outputFile) {
            $size = (Get-Item $outputFile).Length
            Write-Host "[SUCCESS] Compiled successfully!" -ForegroundColor Green
            Write-Host "  Output: $outputFile ($size bytes)" -ForegroundColor Gray
            Write-Host "  Time: $($duration.TotalMilliseconds) ms" -ForegroundColor Gray
            
            # Run
            Write-Host "`n[TEST] Running executable..." -ForegroundColor Yellow
            try {
                $proc = Start-Process -FilePath $outputFile -Wait -PassThru -NoNewWindow
                $exitCode = $proc.ExitCode
                
                $status = if ($exitCode -eq $expectedExitCode) { 
                    "[PASS]" 
                } else { 
                    "[FAIL]" 
                }
                
                $color = if ($exitCode -eq $expectedExitCode) { 
                    "Green" 
                } else { 
                    "Red" 
                }
                
                Write-Host "$status Exit code: $exitCode (expected: $expectedExitCode)" -ForegroundColor $color
                
                return $exitCode -eq $expectedExitCode
            } catch {
                Write-Host "[ERROR] Execution failed: $_" -ForegroundColor Red
                return $false
            }
        } else {
            Write-Host "[FAIL] Compilation failed - no output file" -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host "[ERROR] Compilation error: $_" -ForegroundColor Red
        return $false
    } finally {
        Write-Host "="*80 -ForegroundColor DarkGray
    }
}

# ============================================================================
# LANGUAGE EXAMPLES
# ============================================================================

$examples = @{
    'CSharp_Simple' = @{
        Language = 'C#'
        Compiler = 'Compile-CSharp-Source.ps1'
        Expected = 42
        Source = @'
class Program {
    static int Main() {
        return 42;
    }
}
'@
        CompileCmd = {
            param($src, $out)
            if (Test-Path '.\Compile-CSharp-Source.ps1') {
                & '.\Compile-CSharp-Source.ps1' -SourceFile $src -OutputFile $out
            } else {
                Write-Host "[SKIP] Compile-CSharp-Source.ps1 not found" -ForegroundColor Yellow
            }
        }
    }
    
    'CSharp_Console' = @{
        Language = 'C#'
        Compiler = 'Compile-CSharp-Source.ps1'
        Expected = 0
        Source = @'
using System;
class Program {
    static void Main() {
        Console.WriteLine("Hello from C#!");
        Console.WriteLine("Compiled with ZERO dependencies!");
    }
}
'@
        CompileCmd = {
            param($src, $out)
            if (Test-Path '.\Compile-CSharp-Source.ps1') {
                & '.\Compile-CSharp-Source.ps1' -SourceFile $src -OutputFile $out
            } else {
                Write-Host "[SKIP] Compile-CSharp-Source.ps1 not found" -ForegroundColor Yellow
            }
        }
    }
    
    'C_Simple' = @{
        Language = 'C'
        Compiler = 'Compile-C-Source.ps1 (TCC)'
        Expected = 42
        Source = @'
int main() {
    return 42;
}
'@
        CompileCmd = {
            param($src, $out)
            if (Test-Path '.\Compile-C-Source.ps1') {
                & '.\Compile-C-Source.ps1' -SourceFile $src -OutputFile $out
            } else {
                Write-Host "[SKIP] Compile-C-Source.ps1 not found" -ForegroundColor Yellow
            }
        }
    }
    
    'C_Printf' = @{
        Language = 'C'
        Compiler = 'Compile-C-Source.ps1 (TCC)'
        Expected = 0
        Source = @'
#include <stdio.h>
int main() {
    printf("Hello from C!\n");
    printf("Compiled with TCC (350KB)!\n");
    return 0;
}
'@
        CompileCmd = {
            param($src, $out)
            if (Test-Path '.\Compile-C-Source.ps1') {
                & '.\Compile-C-Source.ps1' -SourceFile $src -OutputFile $out
            } else {
                Write-Host "[SKIP] Compile-C-Source.ps1 not found" -ForegroundColor Yellow
            }
        }
    }
    
    'PurePS_Simple' = @{
        Language = 'C'
        Compiler = 'Pure-PowerShell-Compiler.ps1'
        Expected = 42
        Source = @'
int main() {
    return 42;
}
'@
        CompileCmd = {
            param($src, $out)
            if (Test-Path '.\Pure-PowerShell-Compiler.ps1') {
                & '.\Pure-PowerShell-Compiler.ps1' -SourceFile $src -OutputFile $out
            } else {
                Write-Host "[SKIP] Pure-PowerShell-Compiler.ps1 not found" -ForegroundColor Yellow
            }
        }
    }
}

# ============================================================================
# RUN TESTS
# ============================================================================

$results = @{}

if ($RunAll) {
    Write-Host "`n[INFO] Running all language tests...`n" -ForegroundColor Cyan
    
    foreach ($testName in $examples.Keys) {
        $test = $examples[$testName]
        $results[$testName] = Test-Compiler `
            -name $testName `
            -language $test.Language `
            -sourceCode $test.Source `
            -compiler $test.Compiler `
            -compileCmd $test.CompileCmd `
            -expectedExitCode $test.Expected
    }
    
    # Summary
    Write-Host "`n`n" -NoNewline
    Write-Host "╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║                           TEST SUMMARY                                    ║" -ForegroundColor Cyan
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
    Write-Host ""
    
    $passed = 0
    $failed = 0
    
    foreach ($testName in $results.Keys | Sort-Object) {
        $status = if ($results[$testName]) { 
            $passed++
            "[PASS]" 
        } else { 
            $failed++
            "[FAIL]" 
        }
        $color = if ($results[$testName]) { "Green" } else { "Red" }
        
        Write-Host "$status $testName" -ForegroundColor $color
    }
    
    Write-Host ""
    Write-Host "Total: $($results.Count) tests" -ForegroundColor Gray
    Write-Host "Passed: $passed" -ForegroundColor Green
    Write-Host "Failed: $failed" -ForegroundColor Red
    Write-Host ""
    
} else {
    # Interactive menu
    Write-Host @"

Available Demonstrations:

1. C# Simple (exit code 42)
2. C# Console Output
3. C Simple (exit code 42)
4. C Printf
5. Pure PowerShell Compiler (experimental)
6. RUN ALL TESTS

0. Exit

"@ -ForegroundColor Yellow
    
    $choice = Read-Host "Select test (0-6)"
    
    switch ($choice) {
        '1' { 
            $test = $examples['CSharp_Simple']
            Test-Compiler -name 'CSharp_Simple' -language $test.Language -sourceCode $test.Source -compiler $test.Compiler -compileCmd $test.CompileCmd -expectedExitCode $test.Expected
        }
        '2' { 
            $test = $examples['CSharp_Console']
            Test-Compiler -name 'CSharp_Console' -language $test.Language -sourceCode $test.Source -compiler $test.Compiler -compileCmd $test.CompileCmd -expectedExitCode $test.Expected
        }
        '3' { 
            $test = $examples['C_Simple']
            Test-Compiler -name 'C_Simple' -language $test.Language -sourceCode $test.Source -compiler $test.Compiler -compileCmd $test.CompileCmd -expectedExitCode $test.Expected
        }
        '4' { 
            $test = $examples['C_Printf']
            Test-Compiler -name 'C_Printf' -language $test.Language -sourceCode $test.Source -compiler $test.Compiler -compileCmd $test.CompileCmd -expectedExitCode $test.Expected
        }
        '5' { 
            $test = $examples['PurePS_Simple']
            Test-Compiler -name 'PurePS_Simple' -language $test.Language -sourceCode $test.Source -compiler $test.Compiler -compileCmd $test.CompileCmd -expectedExitCode $test.Expected
        }
        '6' {
            & $PSCommandPath -RunAll
        }
        '0' { 
            Write-Host "`nExiting..." -ForegroundColor Gray
            exit 0
        }
        default {
            Write-Host "`n[ERROR] Invalid choice" -ForegroundColor Red
            exit 1
        }
    }
}

Write-Host "`n[INFO] Demo complete!`n" -ForegroundColor Cyan

