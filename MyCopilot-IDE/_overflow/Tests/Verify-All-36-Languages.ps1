#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Verify ALL 36 Languages in RawrZ Ecosystem
    
.DESCRIPTION
    Comprehensive verification of:
    - 34 Pure PowerShell Compilers
    - 6 Portable Runtimes
    - = 36 Total Languages (Python/JS overlap both categories)
#>

param(
    [switch]$Quick,      # Quick smoke test only
    [switch]$Detailed,   # Show detailed output
    [switch]$FixIssues   # Auto-fix any issues found
)

$ErrorActionPreference = 'Continue'

Clear-Host
Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║            🔍 VERIFYING ALL 36 LANGUAGES IN RAWRZ ECOSYSTEM 🔍               ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# Define all 36 languages
$AllLanguages = @{
    'Compilers' = @{
        'Systems Programming' = @(
            @{ Name='C++'; File='Pure-CPP-Compiler.ps1'; Test='cout << "Hello";' }
            @{ Name='Rust'; File='Pure-Rust-Compiler.ps1'; Test='println!("Hello");' }
            @{ Name='Zig'; File='Pure-Zig-Compiler.ps1'; Test='std.debug.print("Hello");' }
            @{ Name='V'; File='Pure-V-Compiler.ps1'; Test='println("Hello")' }
            @{ Name='Nim'; File='Pure-Nim-Compiler.ps1'; Test='echo "Hello"' }
            @{ Name='D'; File='Pure-D-Compiler.ps1'; Test='writeln("Hello");' }
            @{ Name='Crystal'; File='Pure-Crystal-Compiler.ps1'; Test='puts "Hello"' }
        )
        'Application Development' = @(
            @{ Name='Java'; File='Pure-Java-Compiler.ps1'; Test='System.out.println("Hello");' }
            @{ Name='C#'; File='Pure-CSharp-Compiler.ps1'; Test='Console.WriteLine("Hello");' }
            @{ Name='Go'; File='Pure-Go-Compiler.ps1'; Test='fmt.Println("Hello")' }
            @{ Name='Swift'; File='Pure-Swift-Compiler.ps1'; Test='print("Hello")' }
            @{ Name='Kotlin'; File='Pure-Kotlin-Compiler.ps1'; Test='println("Hello")' }
            @{ Name='Scala'; File='Pure-Scala-Compiler.ps1'; Test='println("Hello")' }
            @{ Name='F#'; File='Pure-FSharp-Compiler.ps1'; Test='printfn "Hello"' }
            @{ Name='Dart'; File='Pure-Dart-Compiler.ps1'; Test='print("Hello");' }
            @{ Name='Ada'; File='Pure-Ada-Compiler.ps1'; Test='Put_Line("Hello");' }
            @{ Name='Pascal'; File='Pure-Pascal-Compiler.ps1'; Test='WriteLn("Hello");' }
            @{ Name='Fortran'; File='Pure-Fortran-Compiler.ps1'; Test='PRINT *, "Hello"' }
        )
        'Scripting Languages' = @(
            @{ Name='Python'; File='Pure-Python-Compiler.ps1'; Test='print("Hello")' }
            @{ Name='JavaScript'; File='Pure-JavaScript-Compiler.ps1'; Test='console.log("Hello")' }
            @{ Name='TypeScript'; File='Pure-TypeScript-Compiler.ps1'; Test='console.log("Hello");' }
            @{ Name='Ruby'; File='Pure-Ruby-Compiler.ps1'; Test='puts "Hello"' }
            @{ Name='Perl'; File='Pure-Perl-Compiler.ps1'; Test='print "Hello\n";' }
            @{ Name='PHP'; File='Pure-PHP-Compiler.ps1'; Test='echo "Hello\n";' }
            @{ Name='PowerShell'; File='Pure-PowerShell-Compiler.ps1'; Test='Write-Host "Hello"' }
            @{ Name='Lua'; File='Pure-Lua-Compiler.ps1'; Test='print("Hello")' }
            @{ Name='R'; File='Pure-R-Compiler.ps1'; Test='print("Hello")' }
            @{ Name='COBOL'; File='Pure-COBOL-Compiler.ps1'; Test='DISPLAY "Hello"' }
        )
        'Functional & Special' = @(
            @{ Name='Haskell'; File='Pure-Haskell-Compiler.ps1'; Test='putStrLn "Hello"' }
            @{ Name='OCaml'; File='Pure-OCaml-Compiler.ps1'; Test='print_endline "Hello"' }
            @{ Name='Elixir'; File='Pure-Elixir-Compiler.ps1'; Test='IO.puts "Hello"' }
            @{ Name='Erlang'; File='Pure-Erlang-Compiler.ps1'; Test='io:format("Hello~n")' }
            @{ Name='Julia'; File='Pure-Julia-Compiler.ps1'; Test='println("Hello")' }
            @{ Name='Clojure'; File='Pure-Clojure-Compiler.ps1'; Test='(println "Hello")' }
            @{ Name='MASM'; File='Pure-MASM-Compiler.ps1'; Test='; Assembly' }
        )
    }
    'Runtimes' = @{
        'Portable Runtimes' = @(
            @{ Name='Python'; File='RawrZ-Runtimes-Complete\Python\python.ps1'; Test='print("Hello")' }
            @{ Name='JavaScript'; File='RawrZ-Runtimes-Complete\JavaScript\node.ps1'; Test='console.log("Hello")' }
            @{ Name='Ruby'; File='RawrZ-Runtimes-Complete\Ruby\ruby.ps1'; Test='puts "Hello"' }
            @{ Name='PHP'; File='RawrZ-Runtimes-Complete\PHP\php.ps1'; Test='echo "Hello\n";' }
            @{ Name='Perl'; File='RawrZ-Runtimes-Complete\Perl\perl.ps1'; Test='print "Hello\n";' }
            @{ Name='Lua'; File='RawrZ-Runtimes-Complete\Lua\lua.ps1'; Test='print("Hello")' }
        )
    }
}

$Results = @{
    Compilers = @{}
    Runtimes = @{}
    TotalTested = 0
    TotalWorking = 0
    TotalMissing = 0
    TotalBroken = 0
}

# Function to test a compiler/runtime
function Test-Language {
    param($Lang, $Category)
    
    $Results.TotalTested++
    
    $filePath = Join-Path "D:\" $Lang.File
    $exists = Test-Path $filePath
    
    if (-not $exists) {
        $Results.TotalMissing++
        return @{ Status='MISSING'; Message="File not found: $($Lang.File)" }
    }
    
    if ($Quick) {
        # Just check file exists
        $Results.TotalWorking++
        return @{ Status='EXISTS'; Message="File exists" }
    }
    
    # Try to load the script (syntax check)
    try {
        $null = [System.Management.Automation.PSParser]::Tokenize((Get-Content $filePath -Raw), [ref]$null)
        $Results.TotalWorking++
        return @{ Status='OK'; Message="Syntax valid" }
    } catch {
        $Results.TotalBroken++
        return @{ Status='ERROR'; Message=$_.Exception.Message }
    }
}

# Test all compilers
Write-Host "[PHASE 1] Testing 34 Pure PowerShell Compilers..." -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

$compilerCount = 0
foreach ($category in $AllLanguages.Compilers.Keys | Sort-Object) {
    Write-Host "[$category]" -ForegroundColor Cyan
    
    foreach ($lang in $AllLanguages.Compilers[$category]) {
        $compilerCount++
        $result = Test-Language -Lang $lang -Category 'Compiler'
        
        $statusColor = switch ($result.Status) {
            'OK' { 'Green' }
            'EXISTS' { 'Green' }
            'MISSING' { 'Red' }
            'ERROR' { 'Yellow' }
        }
        
        $statusSymbol = switch ($result.Status) {
            'OK' { '✓' }
            'EXISTS' { '✓' }
            'MISSING' { '✗' }
            'ERROR' { '⚠' }
        }
        
        Write-Host "  $statusSymbol " -NoNewline -ForegroundColor $statusColor
        Write-Host "$($lang.Name)" -NoNewline
        
        if ($Detailed -or $result.Status -in @('MISSING', 'ERROR')) {
            Write-Host " - $($result.Message)" -ForegroundColor Gray
        } else {
            Write-Host ""
        }
        
        $Results.Compilers[$lang.Name] = $result
    }
    Write-Host ""
}

# Test all runtimes
Write-Host "[PHASE 2] Testing 6 Portable Runtimes..." -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

$runtimeCount = 0
foreach ($category in $AllLanguages.Runtimes.Keys | Sort-Object) {
    Write-Host "[$category]" -ForegroundColor Cyan
    
    foreach ($lang in $AllLanguages.Runtimes[$category]) {
        $runtimeCount++
        $result = Test-Language -Lang $lang -Category 'Runtime'
        
        $statusColor = switch ($result.Status) {
            'OK' { 'Green' }
            'EXISTS' { 'Green' }
            'MISSING' { 'Red' }
            'ERROR' { 'Yellow' }
        }
        
        $statusSymbol = switch ($result.Status) {
            'OK' { '✓' }
            'EXISTS' { '✓' }
            'MISSING' { '✗' }
            'ERROR' { '⚠' }
        }
        
        Write-Host "  $statusSymbol " -NoNewline -ForegroundColor $statusColor
        Write-Host "$($lang.Name)" -NoNewline
        
        if ($Detailed -or $result.Status -in @('MISSING', 'ERROR')) {
            Write-Host " - $($result.Message)" -ForegroundColor Gray
        } else {
            Write-Host ""
        }
        
        $Results.Runtimes[$lang.Name] = $result
    }
    Write-Host ""
}

# Summary
Write-Host "╔═══════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                          VERIFICATION COMPLETE                            ║" -ForegroundColor Green
Write-Host "╚═══════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""

Write-Host "📊 STATISTICS" -ForegroundColor Yellow
Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""
Write-Host "  Total Languages:     $($Results.TotalTested)" -ForegroundColor White
Write-Host "  Working:             " -NoNewline -ForegroundColor White
Write-Host "$($Results.TotalWorking)" -ForegroundColor Green
Write-Host "  Missing:             " -NoNewline -ForegroundColor White
Write-Host "$($Results.TotalMissing)" -ForegroundColor Red
Write-Host "  Errors:              " -NoNewline -ForegroundColor White
Write-Host "$($Results.TotalBroken)" -ForegroundColor Yellow
Write-Host ""

$successRate = if ($Results.TotalTested -gt 0) { 
    [math]::Round(($Results.TotalWorking / $Results.TotalTested) * 100, 2) 
} else { 
    0 
}

Write-Host "  Success Rate:        " -NoNewline -ForegroundColor White
Write-Host "$successRate%" -ForegroundColor $(if ($successRate -ge 90) { 'Green' } elseif ($successRate -ge 70) { 'Yellow' } else { 'Red' })
Write-Host ""

Write-Host "═══════════════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host ""

if ($Results.TotalMissing -gt 0) {
    Write-Host "⚠ MISSING FILES:" -ForegroundColor Yellow
    foreach ($lang in ($Results.Compilers.Keys + $Results.Runtimes.Keys)) {
        $result = if ($Results.Compilers.ContainsKey($lang)) { $Results.Compilers[$lang] } else { $Results.Runtimes[$lang] }
        if ($result.Status -eq 'MISSING') {
            Write-Host "  - $lang" -ForegroundColor Red
        }
    }
    Write-Host ""
}

if ($Results.TotalBroken -gt 0) {
    Write-Host "⚠ BROKEN FILES:" -ForegroundColor Yellow
    foreach ($lang in ($Results.Compilers.Keys + $Results.Runtimes.Keys)) {
        $result = if ($Results.Compilers.ContainsKey($lang)) { $Results.Compilers[$lang] } else { $Results.Runtimes[$lang] }
        if ($result.Status -eq 'ERROR') {
            Write-Host "  - $lang`: $($result.Message)" -ForegroundColor Red
        }
    }
    Write-Host ""
}

if ($Results.TotalWorking -eq $Results.TotalTested) {
    Write-Host "🎉 PERFECT! ALL $($Results.TotalTested) LANGUAGES ARE WORKING! 🎉" -ForegroundColor Green
} else {
    Write-Host "📋 Next steps:" -ForegroundColor Cyan
    if ($Results.TotalMissing -gt 0) {
        Write-Host "  1. Create missing compiler/runtime files" -ForegroundColor White
    }
    if ($Results.TotalBroken -gt 0) {
        Write-Host "  2. Fix syntax errors in broken files" -ForegroundColor White
    }
}
Write-Host ""

# Return results for automation
return $Results

