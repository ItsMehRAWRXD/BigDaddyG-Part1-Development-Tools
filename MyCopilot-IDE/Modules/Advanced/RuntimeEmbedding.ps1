function Embed-Runtime {
    param(
        [string]$BinaryFile,
        [string]$Runtime  # 'python', 'v8', 'micropython', 'lua'
    )
    
    Write-Host "  Embedding $Runtime runtime..." -ForegroundColor Cyan
    
    $runtimes = @{
        'python' = 'python310.dll'
        'v8' = 'v8.dll'
        'micropython' = 'libmicropython.a'
        'lua' = 'lua54.dll'
    }
    
    $runtimeLib = $runtimes[$Runtime]
    
    # Read existing binary
    $binary = [IO.File]::ReadAllBytes($BinaryFile)
    
    # Read runtime library
    $runtimeBytes = [IO.File]::ReadAllBytes(".\runtimes\$runtimeLib")
    
    # Append runtime to binary
    $combined = $binary + $runtimeBytes
    
    # Update PE header to include new section
    # ... (section header update)
    
    [IO.File]::WriteAllBytes($BinaryFile, $combined)
    
    Write-Host "✅ Runtime embedded: $runtimeLib" -ForegroundColor Green
}
