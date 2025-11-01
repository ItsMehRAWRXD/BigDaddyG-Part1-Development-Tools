# Build script for pure assembly generate.asm
# This compiles the assembly code to a Windows executable

param(
    [switch]$Debug,
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"

Write-Host "[INFO] Building pure assembly RawrZ Custom Model..." -ForegroundColor Green

# Check for NASM
$nasmPath = Get-Command nasm -ErrorAction SilentlyContinue
if (-not $nasmPath) {
    Write-Host "[ERROR] NASM (Netwide Assembler) not found in PATH" -ForegroundColor Red
    Write-Host "[INFO] Please install NASM from: https://www.nasm.us/" -ForegroundColor Yellow
    exit 1
}

# Check for GoLink (or use ld)
$linkerPath = Get-Command golink -ErrorAction SilentlyContinue
if (-not $linkerPath) {
    $linkerPath = Get-Command ld -ErrorAction SilentlyContinue
    if (-not $linkerPath) {
        Write-Host "[ERROR] No suitable linker found (GoLink or ld)" -ForegroundColor Red
        Write-Host "[INFO] Please install GoLink from: https://www.godevtool.com/" -ForegroundColor Yellow
        exit 1
    }
}

try {
    # Assemble the code
    Write-Host "[INFO] Assembling generate.asm..." -ForegroundColor Cyan
    if ($Debug) {
        nasm -f win64 -g -F cv8 generate.asm -o generate.obj
    } else {
        nasm -f win64 generate.asm -o generate.obj
    }
    
    if ($LASTEXITCODE -ne 0) {
        throw "Assembly failed with exit code $LASTEXITCODE"
    }
    
    # Link the object file
    Write-Host "[INFO] Linking generate.exe..." -ForegroundColor Cyan
    if ($linkerPath.Name -eq "golink") {
        golink /console /entry _start generate.obj kernel32.dll
    } else {
        ld -o generate.exe generate.obj -lkernel32
    }
    
    if ($LASTEXITCODE -ne 0) {
        throw "Linking failed with exit code $LASTEXITCODE"
    }
    
    Write-Host "[SUCCESS] Pure assembly generate.exe built successfully!" -ForegroundColor Green
    Write-Host "[INFO] File size: $((Get-Item generate.exe).Length) bytes" -ForegroundColor Yellow
    
    # Test the executable
    Write-Host "[INFO] Testing the assembly executable..." -ForegroundColor Cyan
    $testInput = '{"prompt": "test", "language": "cpp", "task": "generate"}'
    $result = echo $testInput | .\generate.exe
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[SUCCESS] Assembly executable test passed!" -ForegroundColor Green
        Write-Host "[OUTPUT] $result" -ForegroundColor White
    } else {
        Write-Host "[WARNING] Assembly executable test failed, but file was built" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "[ERROR] Build failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "[INFO] Pure assembly RawrZ Custom Model build complete!" -ForegroundColor Green
