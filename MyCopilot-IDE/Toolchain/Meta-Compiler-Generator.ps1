# Meta-Compiler Generator - Auto-generates compilers from registry
param(
    [string]$RegistryPath = ".\Compiler-Registry.json",
    [string]$OutputDir = ".\generated-compilers"
)

$registry = Get-Content $RegistryPath | ConvertFrom-Json

if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir | Out-Null
}

foreach ($lang in $registry.languages.PSObject.Properties) {
    $name = $lang.Name
    $config = $lang.Value
    
    $compilerCode = @"
# Auto-generated compiler for $name
param([string]`$SourceFile, [switch]`$Verbose)

`$config = @{
    Compiler = "$($config.compiler)"
    Args = @($($config.compilerArgs | ForEach-Object { "'$_'" } | Join-String -Separator ', '))
    Extensions = @($($config.extensions | ForEach-Object { "'$_'" } | Join-String -Separator ', '))
}

if (-not (Test-Path `$SourceFile)) {
    Write-Error "File not found: `$SourceFile"
    exit 1
}

`$ext = [System.IO.Path]::GetExtension(`$SourceFile)
if (`$ext -notin `$config.Extensions) {
    Write-Error "Invalid extension for $name. Expected: `$(`$config.Extensions -join ', ')"
    exit 1
}

Write-Host "Compiling $name file: `$SourceFile" -ForegroundColor Cyan

`$compilerArgs = `$config.Args + @(`$SourceFile)
`$result = & `$config.Compiler @compilerArgs 2>&1

if (`$LASTEXITCODE -eq 0) {
    Write-Host "✓ Compilation successful" -ForegroundColor Green
    exit 0
} else {
    Write-Host "✗ Compilation failed" -ForegroundColor Red
    Write-Host `$result
    exit 1
}
"@

    $outputPath = Join-Path $OutputDir "Compile-$name.ps1"
    $compilerCode | Out-File -FilePath $outputPath -Encoding UTF8
    Write-Host "Generated: $outputPath" -ForegroundColor Green
}

Write-Host "`nMeta-compilation complete. Generated $($registry.languages.PSObject.Properties.Count) compilers." -ForegroundColor Cyan
