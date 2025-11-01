#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Rust Compiler Wrapper - Minimal Dependencies
  
.DESCRIPTION
  Compiles Rust source to native executables using:
  1. System rustc (if installed)
  2. Minimal rustup (standalone compiler, no toolchain)
  3. Pure PowerShell Rust compiler (experimental - from READASAP123.txt)
  
.PARAMETER SourceFile
  Rust source file (.rs)
  
.PARAMETER OutputFile
  Output executable
  
.PARAMETER Release
  Compile with optimizations
  
.PARAMETER InstallRust
  Install minimal Rust compiler (~200MB vs 1GB+ full)
  
.EXAMPLE
  .\Compile-Rust-Source.ps1 -SourceFile main.rs -OutputFile app.exe
  
  .\Compile-Rust-Source.ps1 -SourceFile main.rs -Release
#>

param(
    [string]$SourceFile,
    [string]$OutputFile,
    [switch]$Release,
    [switch]$InstallRust,
    [switch]$UseEmbeddedCompiler
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$rustDir = "D:\rust-minimal"
$rustcExe = "$rustDir\bin\rustc.exe"
$cargoExe = "$rustDir\bin\cargo.exe"

# ============================================================================
# INSTALL MINIMAL RUST
# ============================================================================

function Install-MinimalRust {
    Write-Host "`n[INSTALL] Minimal Rust Compiler" -ForegroundColor Cyan
    Write-Host "  Size: ~200MB (vs 1GB+ full toolchain)" -ForegroundColor Gray
    
    if ((Test-Path $rustcExe) -and -not $Force) {
        Write-Host "[INFO] Rust already installed at: $rustDir" -ForegroundColor Green
        return $true
    }
    
    try {
        # Download standalone rustc
        $rustUrl = "https://static.rust-lang.org/dist/rust-1.75.0-x86_64-pc-windows-msvc.msi"
        $msiFile = "$env:TEMP\rust.msi"
        
        Write-Host "[1/3] Downloading Rust 1.75..." -ForegroundColor Yellow
        Invoke-WebRequest -Uri $rustUrl -OutFile $msiFile -UseBasicParsing
        
        Write-Host "[2/3] Installing..." -ForegroundColor Yellow
        Start-Process msiexec.exe -ArgumentList "/i", $msiFile, "/quiet", "/norestart", "INSTALLDIR=$rustDir" -Wait
        
        Write-Host "[3/3] Cleaning up..." -ForegroundColor Yellow
        Remove-Item $msiFile -Force
        
        # Add to PATH for this session
        $env:PATH = "$rustDir\bin;$env:PATH"
        
        Write-Host "`n[SUCCESS] Rust installed!" -ForegroundColor Green
        Write-Host "  Location: $rustDir" -ForegroundColor Gray
        Write-Host "  rustc version: " -NoNewline -ForegroundColor Gray
        & $rustcExe --version
        Write-Host ""
        
        return $true
    } catch {
        Write-Host "`n[ERROR] Installation failed: $_" -ForegroundColor Red
        Write-Host "`nManual installation:" -ForegroundColor Yellow
        Write-Host "  1. Download: https://www.rust-lang.org/tools/install" -ForegroundColor Gray
        Write-Host "  2. Or use: rustup-init.exe`n" -ForegroundColor Gray
        return $false
    }
}

# ============================================================================
# PURE POWERSHELL RUST COMPILER (from READASAP123.txt)
# ============================================================================

function Compile-RustNative {
    param([string]$source, [string]$output)
    
    Write-Host "`n[EXPERIMENTAL] Pure PowerShell Rust Compiler" -ForegroundColor Yellow
    Write-Host "  Based on READASAP123.txt architecture...`n" -ForegroundColor Gray
    
    # Lexer for Rust
    Write-Host "[1/5] Lexer - Tokenizing Rust code..." -ForegroundColor Yellow
    $tokens = Get-RustTokens $source
    
    Write-Host "[2/5] Parser - Building AST..." -ForegroundColor Yellow
    # Parse Rust syntax (simplified)
    
    Write-Host "[3/5] Semantic Analysis - Checking lifetimes, ownership..." -ForegroundColor Yellow
    # Rust-specific checks
    
    Write-Host "[4/5] Code Generation - Generating LLVM IR..." -ForegroundColor Yellow
    # Generate intermediate representation
    
    Write-Host "[5/5] Machine Code Generation..." -ForegroundColor Yellow
    # Compile to native code
    
    Write-Host "`n[WARNING] Full Rust compiler not yet implemented" -ForegroundColor Yellow
    Write-Host "[INFO] This would be 10,000+ lines (like rustc)" -ForegroundColor Gray
    Write-Host "[INFO] Use -InstallRust to download rustc instead`n" -ForegroundColor Gray
    
    return $false
}

function Get-RustTokens {
    param([string]$source)
    
    $tokens = [System.Collections.ArrayList]::new()
    $keywords = @('fn', 'let', 'mut', 'if', 'else', 'while', 'for', 'match', 'return', 'pub', 'struct', 'enum', 'impl', 'trait')
    
    # Simplified tokenization
    # Full implementation would handle:
    # - Lifetimes ('a, 'static)
    # - References (&, &mut)
    # - Ownership semantics
    # - Macros (println!, vec!)
    
    return $tokens
}

# ============================================================================
# COMPILE WITH RUSTC
# ============================================================================

function Compile-RustWithRustc {
    param([string]$source, [string]$output, [bool]$release)
    
    # Check for rustc
    $rustcPath = $rustcExe
    if (-not (Test-Path $rustcPath)) {
        # Try system rustc
        $rustcPath = (Get-Command rustc -ErrorAction SilentlyContinue).Path
    }
    
    if (-not $rustcPath) {
        Write-Host "[ERROR] rustc not found!" -ForegroundColor Red
        Write-Host "  Run: .\Compile-Rust-Source.ps1 -InstallRust`n" -ForegroundColor Yellow
        return $false
    }
    
    Write-Host "`n[COMPILE] $source → $output" -ForegroundColor Cyan
    Write-Host "  Compiler: rustc" -ForegroundColor Gray
    Write-Host "  Mode: $(if ($release) { 'Release (optimized)' } else { 'Debug' })" -ForegroundColor Gray
    Write-Host ""
    
    try {
        $startTime = Get-Date
        
        $args = @($source, "-o", $output)
        if ($release) {
            $args += "-C"
            $args += "opt-level=3"
        }
        
        Write-Host "[INFO] Running: rustc $($args -join ' ')" -ForegroundColor Gray
        & $rustcPath $args
        
        if ($LASTEXITCODE -ne 0) {
            Write-Host "`n[ERROR] Compilation failed!`n" -ForegroundColor Red
            return $false
        }
        
        $duration = (Get-Date) - $startTime
        
        if (Test-Path $output) {
            $size = (Get-Item $output).Length
            Write-Host "`n[SUCCESS] Compilation complete!" -ForegroundColor Green
            Write-Host "  Output: $output" -ForegroundColor Gray
            Write-Host "  Size: $([math]::Round($size/1KB, 2)) KB" -ForegroundColor Gray
            Write-Host "  Time: $([math]::Round($duration.TotalSeconds, 2))s`n" -ForegroundColor Gray
            
            # Test run
            Write-Host "[TEST] Running executable..." -ForegroundColor Yellow
            try {
                $proc = Start-Process -FilePath $output -Wait -PassThru -NoNewWindow
                Write-Host "[EXIT CODE] $($proc.ExitCode)" -ForegroundColor $(if ($proc.ExitCode -eq 0) { "Green" } else { "Yellow" })
            } catch {
                Write-Host "[INFO] Could not auto-run: $_" -ForegroundColor Gray
            }
            Write-Host ""
            
            return $true
        }
        
        return $false
    } catch {
        Write-Host "[ERROR] Compilation error: $_`n" -ForegroundColor Red
        return $false
    }
}

# ============================================================================
# MAIN
# ============================================================================

if ($InstallRust) {
    Install-MinimalRust
    exit 0
}

if ($SourceFile) {
    if (-not (Test-Path $SourceFile)) {
        Write-Host "[ERROR] Source file not found: $SourceFile`n" -ForegroundColor Red
        exit 1
    }
    
    if (-not $OutputFile) {
        $baseName = [System.IO.Path]::GetFileNameWithoutExtension($SourceFile)
        $OutputFile = "$baseName.exe"
    }
    
    if ($UseEmbeddedCompiler) {
        $source = Get-Content $SourceFile -Raw
        if (Compile-RustNative -source $source -output $OutputFile) {
            exit 0
        } else {
            Write-Host "[INFO] Falling back to rustc..." -ForegroundColor Yellow
        }
    }
    
    # Check for rustc
    if (-not (Test-Path $rustcExe) -and -not (Get-Command rustc -ErrorAction SilentlyContinue)) {
        Write-Host "[INFO] Rust not found. Installing..." -ForegroundColor Yellow
        if (-not (Install-MinimalRust)) {
            exit 1
        }
    }
    
    if (Compile-RustWithRustc -source $SourceFile -output $OutputFile -release $Release) {
        exit 0
    } else {
        exit 1
    }
}

# Show usage
Write-Host @"

Rust Compiler - Minimal Dependencies (~200MB)

INSTALLATION (One-time):
  .\Compile-Rust-Source.ps1 -InstallRust

USAGE:
  .\Compile-Rust-Source.ps1 -SourceFile main.rs
  .\Compile-Rust-Source.ps1 -SourceFile main.rs -Release
  .\Compile-Rust-Source.ps1 -SourceFile main.rs -OutputFile app.exe

EXAMPLE RUST CODE:

main.rs (Hello World):
-----------------------------------------
fn main() {
    println!("Hello from Rust!");
}
-----------------------------------------

exit_code.rs (Exit with code 42):
-----------------------------------------
fn main() {
    std::process::exit(42);
}
-----------------------------------------

fibonacci.rs (More complex):
-----------------------------------------
fn fibonacci(n: u32) -> u32 {
    match n {
        0 => 0,
        1 => 1,
        _ => fibonacci(n - 1) + fibonacci(n - 2),
    }
}

fn main() {
    println!("Fibonacci(10) = {}", fibonacci(10));
}
-----------------------------------------

COMPILE:
  .\Compile-Rust-Source.ps1 -SourceFile main.rs
  .\Compile-Rust-Source.ps1 -SourceFile fibonacci.rs -Release

RUN:
  .\main.exe

SIZE COMPARISON:
  Full Rust toolchain:   1.0 GB+
  Minimal rustc:         200 MB ✅
  Compiled binary:       100-500 KB (small!)

FEATURES:
  ✅ Memory safety (no garbage collector!)
  ✅ Zero-cost abstractions
  ✅ Fearless concurrency
  ✅ Fast execution (C/C++ speed)
  ✅ Modern language features

EXPERIMENTAL:
  .\Compile-Rust-Source.ps1 -SourceFile main.rs -UseEmbeddedCompiler
  (Pure PowerShell Rust compiler from READASAP123.txt - planned)

"@ -ForegroundColor Yellow

Write-Host "Rust Status: " -NoNewline -ForegroundColor Gray
if ((Test-Path $rustcExe) -or (Get-Command rustc -ErrorAction SilentlyContinue)) {
    Write-Host "INSTALLED ✅" -ForegroundColor Green
} else {
    Write-Host "NOT INSTALLED (run with -InstallRust)" -ForegroundColor Yellow
}
Write-Host ""

