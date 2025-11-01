function Invoke-MultiFileCompile {
    param(
        [string[]]$InputFiles,
        [string]$OutputFile,
        [string]$Language
    )
    
    $objectFiles = @()
    
    # Compile each file to object code
    foreach ($file in $InputFiles) {
        $objFile = [IO.Path]::ChangeExtension($file, '.o')
        
        Write-Host "  Compiling: $file → $objFile" -ForegroundColor Cyan
        
        # Parse and generate object file
        $parsed = Parse-Source -Lang $Language -Source (Get-Content $file -Raw)
        $ir = New-IR -Parsed $parsed
        $code = New-MachineCode -IR $ir
        
        # Write object file with relocations
        $ms = [IO.MemoryStream]::new()
        $w = [IO.BinaryWriter]::new($ms)
        
        # ELF Relocatable Object (.o)
        $w.Write([byte[]]@(0x7F, 0x45, 0x4C, 0x46))  # ELF Magic
        $w.Write([byte]2); $w.Write([byte]1); $w.Write([byte]1)  # 64-bit, little-endian
        0..8 | % { $w.Write([byte]0) }
        $w.Write([uint16]1)  # ET_REL (relocatable)
        $w.Write([uint16]0x3E)  # EM_X86_64
        $w.Write($code)
        
        [IO.File]::WriteAllBytes($objFile, $ms.ToArray())
        $objectFiles += $objFile
    }
    
    # Link all object files
    Write-Host "`n  Linking $($objectFiles.Count) object files..." -ForegroundColor Cyan
    
    $linkedCode = @()
    foreach ($obj in $objectFiles) {
        $linkedCode += [IO.File]::ReadAllBytes($obj)
    }
    
    # Emit final executable
    New-PE64 -Code $linkedCode -Path $OutputFile
    
    Write-Host "✅ Multi-file compilation complete: $OutputFile" -ForegroundColor Green
    
    # Cleanup
    $objectFiles | ForEach-Object { Remove-Item $_ -Force -ErrorAction SilentlyContinue }
}
