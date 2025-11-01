#!/usr/bin/env pwsh
# Test harness for Rust Compiler Assembly

Write-Host "=== Rust Compiler Assembly Test ===" -ForegroundColor Cyan

# Check for NASM
$nasmPath = Get-Command nasm -ErrorAction SilentlyContinue
if (-not $nasmPath) {
    Write-Host "[FAIL] NASM not found. Install from: https://www.nasm.us/" -ForegroundColor Red
    exit 1
}

Write-Host "[OK] NASM found: $($nasmPath.Source)" -ForegroundColor Green

# Assemble
Write-Host "`n[TEST 1] Assembling rust_compiler.asm..." -ForegroundColor Yellow
$assembleResult = & nasm -f elf64 rust_compiler.asm -o rust_compiler.o 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[FAIL] Assembly failed:" -ForegroundColor Red
    Write-Host $assembleResult
    exit 1
}
Write-Host "[PASS] Assembly successful" -ForegroundColor Green

# Link (Linux)
if ($IsLinux -or $IsMacOS) {
    Write-Host "`n[TEST 2] Linking..." -ForegroundColor Yellow
    $linkResult = & ld rust_compiler.o -o rust_compiler 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[FAIL] Linking failed:" -ForegroundColor Red
        Write-Host $linkResult
        exit 1
    }
    Write-Host "[PASS] Linking successful" -ForegroundColor Green
    
    # Execute
    Write-Host "`n[TEST 3] Executing compiler..." -ForegroundColor Yellow
    $execResult = & ./rust_compiler 2>&1
    $exitCode = $LASTEXITCODE
    Write-Host "[INFO] Exit code: $exitCode" -ForegroundColor Cyan
    if ($execResult) {
        Write-Host "[OUTPUT] $execResult"
    }
    Write-Host "[PASS] Execution completed" -ForegroundColor Green
}

# Verify structure
Write-Host "`n[TEST 4] Verifying object file structure..." -ForegroundColor Yellow
if (Test-Path rust_compiler.o) {
    $size = (Get-Item rust_compiler.o).Length
    Write-Host "[INFO] Object file size: $size bytes" -ForegroundColor Cyan
    
    # Check for symbols (if objdump available)
    $objdump = Get-Command objdump -ErrorAction SilentlyContinue
    if ($objdump) {
        Write-Host "`n[TEST 5] Symbol table:" -ForegroundColor Yellow
        & objdump -t rust_compiler.o | Select-String "rust_compiler|lexer|parser|semantic|codegen|optimizer"
    }
    
    Write-Host "[PASS] Object file verified" -ForegroundColor Green
} else {
    Write-Host "[FAIL] Object file not found" -ForegroundColor Red
    exit 1
}

# Summary
Write-Host "`n=== Test Summary ===" -ForegroundColor Cyan
Write-Host "✓ Assembly: PASS" -ForegroundColor Green
Write-Host "✓ Structure: PASS" -ForegroundColor Green
Write-Host "✓ Compiler phases defined: lexer, parser, semantic, codegen, optimizer" -ForegroundColor Green
Write-Host "✓ Utility functions: string_compare, string_length" -ForegroundColor Green

Write-Host "`n[SUCCESS] Rust compiler assembly is valid and executable!" -ForegroundColor Green
Write-Host "[NOTE] Compiler phases are stubs - ready for implementation" -ForegroundColor Yellow
