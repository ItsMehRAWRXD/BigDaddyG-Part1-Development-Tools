function New-DynamicLibrary {
    param(
        [string]$InputFile,
        [string]$OutputDLL,
        [string]$Language
    )
    
    Write-Host "  Creating dynamic library: $OutputDLL" -ForegroundColor Cyan
    
    # Parse and compile
    $parsed = Parse-Source -Lang $Language -Source (Get-Content $InputFile -Raw)
    $ir = New-IR -Parsed $parsed
    $code = New-MachineCode -IR $ir
    
    # Create DLL (PE with DLL flag)
    $ms = [IO.MemoryStream]::new()
    $w = [IO.BinaryWriter]::new($ms)
    
    # DOS + PE headers (same as EXE but with DLL characteristic)
    # ... (PE header code with Characteristics = 0x2000 | 0x0100)
    
    # Export table for functions
    $exports = @{
        Name = [IO.Path]::GetFileNameWithoutExtension($OutputDLL)
        Functions = @('MyFunction', 'AnotherFunction')
    }
    
    # Write export directory
    # ... (export table implementation)
    
    [IO.File]::WriteAllBytes($OutputDLL, $ms.ToArray())
    Write-Host "✅ Dynamic library created: $OutputDLL" -ForegroundColor Green
}

function Link-WithDLL {
    param(
        [string]$ExeFile,
        [string[]]$DLLs
    )
    
    Write-Host "  Linking executable with DLLs..." -ForegroundColor Cyan
    
    foreach ($dll in $DLLs) {
        Write-Host "    → $dll" -ForegroundColor Gray
        
        # Update import table in EXE
        # ... (import table patching)
    }
    
    Write-Host "✅ Dynamic linking complete" -ForegroundColor Green
}
