function Invoke-CrossCompile {
    param(
        [string]$SourceFile,
        [string]$TargetTriple  # e.g., "aarch64-linux-gnu", "x86_64-pc-windows-msvc"
    )
    
    Write-Host "  Cross-compiling for: $TargetTriple" -ForegroundColor Cyan
    
    # Parse target triple
    $parts = $TargetTriple -split '-'
    $arch = $parts[0]
    $vendor = $parts[1]
    $os = $parts[2]
    
    # Select code generator
    $codegen = switch ($arch) {
        'x86_64' { 'X64CodeGen' }
        'aarch64' { 'ARM64CodeGen' }
        'armv7' { 'ARM32CodeGen' }
        'riscv64' { 'RISCV64CodeGen' }
        'wasm32' { 'WASMCodeGen' }
    }
    
    # Select binary format
    $format = switch ($os) {
        'windows' { 'PE' }
        'linux' { 'ELF' }
        'darwin' { 'MachO' }
        'android' { 'ELF' }
        'ios' { 'MachO' }
    }
    
    # Compile with target-specific codegen
    $parsed = Parse-Source -Lang 'C' -Source (Get-Content $SourceFile -Raw)
    $ir = New-IR -Parsed $parsed
    $code = & $codegen $ir
    
    # Emit target binary
    $output = "$([IO.Path]::GetFileNameWithoutExtension($SourceFile))-$arch"
    & "New-$format" -Code $code -Path $output
    
    Write-Host "✅ Cross-compilation complete: $output" -ForegroundColor Green
}
