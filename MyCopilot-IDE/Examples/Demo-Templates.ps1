# Demonstration of PE Templates

. .\PE-Templates.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PE Template Demonstrations" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# =====================================================================
# Demo 1: Quick Hello World
# =====================================================================

Write-Host "[1] Creating Hello World executable..." -ForegroundColor Yellow
New-HelloWorldPE -Path "demo_hello.exe" -x64 -Message "Hello from PE Templates!`r`n"
Show-PEInfo -Path "demo_hello.exe"

Write-Host "[INFO] Running demo_hello.exe..." -ForegroundColor Cyan
& .\demo_hello.exe
Write-Host ""

# =====================================================================
# Demo 2: Message Box
# =====================================================================

Write-Host "[2] Creating MessageBox executable..." -ForegroundColor Yellow
New-MessageBoxPE -Path "demo_msgbox.exe" `
                 -Text "This PE was created using pure PowerShell!" `
                 -Caption "PE Generator Demo" `
                 -Type 0x40

Show-PEInfo -Path "demo_msgbox.exe"

Write-Host "[INFO] Launching demo_msgbox.exe..." -ForegroundColor Cyan
Start-Process -FilePath ".\demo_msgbox.exe" -Wait
Write-Host ""

# =====================================================================
# Demo 3: Simple DLL
# =====================================================================

Write-Host "[3] Creating simple DLL..." -ForegroundColor Yellow
New-SimpleDLL -Path "demo_lib.dll" `
              -x64 `
              -Exports @('Function1', 'Function2', 'Function3')

Show-PEInfo -Path "demo_lib.dll"
Write-Host ""

# =====================================================================
# Demo 4: Custom shellcode
# =====================================================================

Write-Host "[4] Creating custom shellcode PE..." -ForegroundColor Yellow

. .\New-PE.ps1

# Generate custom console message
$customCode = Get-ConsoleWriteShellcode -Text "Custom shellcode execution!`r`n"

New-PE -Path "demo_custom.exe" `
       -x64 `
       -Exe `
       -CodeBytes $customCode `
       -Imports @(@{DLL='kernel32.dll'; Functions=@('GetStdHandle','WriteFile','ExitProcess')}) `
       -Subsystem Console `
       -EntryPoint 0 `
       -GenerateRelocations

Show-PEInfo -Path "demo_custom.exe"

Write-Host "[INFO] Running demo_custom.exe..." -ForegroundColor Cyan
& .\demo_custom.exe
Write-Host ""

# =====================================================================
# Demo 5: Validation tests
# =====================================================================

Write-Host "[5] Validating generated PEs..." -ForegroundColor Yellow

$demoFiles = @('demo_hello.exe', 'demo_msgbox.exe', 'demo_lib.dll', 'demo_custom.exe')

foreach ($file in $demoFiles) {
    Write-Host "Testing $file... " -NoNewline
    if (Test-PEValidity -Path $file) {
        Write-Host ""
    }
}

Write-Host ""

# =====================================================================
# Summary
# =====================================================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Demo Complete" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Generated files:" -ForegroundColor White

Get-ChildItem -Filter "demo_*.*" | ForEach-Object {
    $sizeKB = [math]::Round($_.Length / 1KB, 2)
    Write-Host "  - $($_.Name) (${sizeKB} KB)" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "[SUCCESS] All demonstrations completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Run Test-PEGenerator.ps1 for comprehensive testing" -ForegroundColor White
Write-Host "  2. Review README-PE-Generator.md for detailed documentation" -ForegroundColor White
Write-Host "  3. Examine Example-*.ps1 files for more scenarios" -ForegroundColor White
Write-Host "  4. Use PE-Templates.ps1 for quick PE generation" -ForegroundColor White
Write-Host ""

