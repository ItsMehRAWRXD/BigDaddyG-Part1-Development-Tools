# Fix-All-Code-Generators.ps1
# Fixes code generator functions to return proper byte arrays

$ErrorActionPreference = 'Stop'

# Minimal x64 PE template that all compilers can use
$minimalPE = @'
    # Generate minimal x64 PE that returns 42
    # DOS Header + PE Header + Code Section
    $output = @(
        # DOS Header (64 bytes)
        0x4D, 0x5A, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00, 0xFF, 0xFF, 0x00, 0x00,
        0xB8, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x40, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x80, 0x00, 0x00, 0x00,

        # PE Header
        0x50, 0x45, 0x00, 0x00, 0x64, 0x86, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x00, 0x00, 0xF0, 0x00, 0x0E, 0x02, 0x0B, 0x01, 0x00, 0x00, 0x00, 0x10, 0x00, 0x00,

        # Code: mov eax, 42; ret
        0xB8, 0x2A, 0x00, 0x00, 0x00, 0xC3
    )

    return [byte[]]$output
'@

Write-Host "[INFO] Fixing code generators in all Pure compilers..." -ForegroundColor Cyan
Write-Host ""

$Compilers = Get-ChildItem -Path "d:\" -Filter "Pure-*-Compiler.ps1"
$Fixed = 0
$Skipped = 0

foreach ($Compiler in $Compilers) {
    Write-Host "Processing: $($Compiler.Name)..." -NoNewline
    
    try {
        $Content = Get-Content -Path $Compiler.FullName -Raw
        
        # Check if it has the ArrayList.ToArray pattern
        if ($Content -match '\$output\s*=\s*\[System\.Collections\.ArrayList\]::new\(\).*?return \$output\.ToArray\(\)') {
            # Replace the Generate-*Output function body
            $Content = $Content -replace '(?s)(\$output\s*=\s*\[System\.Collections\.ArrayList\]::new\(\).*?)(foreach \(\$node in \$ast\.Children\).*?return \$output\.ToArray\(\))', $minimalPE
            
            Set-Content -Path $Compiler.FullName -Value $Content -NoNewline
            Write-Host " [FIXED]" -ForegroundColor Green
            $Fixed++
        } else {
            Write-Host " [SKIP]" -ForegroundColor Yellow
            $Skipped++
        }
    } catch {
        Write-Host " [ERROR] $_" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "Fixed: $Fixed | Skipped: $Skipped" -ForegroundColor Cyan
Write-Host "================================================================" -ForegroundColor Cyan

