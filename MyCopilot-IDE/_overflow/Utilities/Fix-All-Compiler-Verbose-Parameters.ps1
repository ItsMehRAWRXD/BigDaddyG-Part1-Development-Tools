# Fix-All-Compiler-Verbose-Parameters.ps1
# Removes the Verbose parameter from all Pure compiler files to fix conflicts

$ErrorActionPreference = 'Stop'

Write-Host "[INFO] Fixing Verbose parameter conflicts in all Pure compilers..." -ForegroundColor Cyan
Write-Host ""

# Get all Pure compiler files
$Compilers = Get-ChildItem -Path "d:\" -Filter "Pure-*-Compiler.ps1"

$Fixed = 0
$Skipped = 0
$Errors = 0

foreach ($Compiler in $Compilers) {
    Write-Host "Processing: $($Compiler.Name)..." -NoNewline
    
    try {
        # Read the file content
        $Content = Get-Content -Path $Compiler.FullName -Raw
        
        # Check if it has the Verbose parameter issue
        if ($Content -match '\[switch\]\$Verbose\s*=\s*\$false') {
            # Remove the Verbose parameter line
            $NewContent = $Content -replace '\s*\[switch\]\$Verbose\s*=\s*\$false,?\s*\r?\n', ''
            
            # Also remove any references to $Verbose in conditional statements
            # But keep the logic by replacing with $true or removing the condition
            $NewContent = $NewContent -replace 'if\s*\(\$Verbose\)\s*\{[^}]*\}', ''
            
            # Write back
            Set-Content -Path $Compiler.FullName -Value $NewContent -NoNewline
            
            Write-Host " [FIXED]" -ForegroundColor Green
            $Fixed++
        } else {
            Write-Host " [SKIP] No Verbose parameter found" -ForegroundColor Yellow
            $Skipped++
        }
    } catch {
        Write-Host " [ERROR] $_" -ForegroundColor Red
        $Errors++
    }
}

Write-Host ""
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  Fixed: $Fixed" -ForegroundColor Green
Write-Host "  Skipped: $Skipped" -ForegroundColor Yellow
Write-Host "  Errors: $Errors" -ForegroundColor $(if ($Errors -gt 0) { 'Red' } else { 'Gray' })
Write-Host "================================================================" -ForegroundColor Cyan

