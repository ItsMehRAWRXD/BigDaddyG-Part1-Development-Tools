function Install-Package {
    param(
        [string]$PackageName,
        [string]$Version = 'latest'
    )
    
    Write-Host "  Installing package: $PackageName@$Version" -ForegroundColor Cyan
    
    $registry = "https://packages.omega-compiler.org"
    $packageUrl = "$registry/$PackageName/$Version/download"
    
    # Download package
    $pkgFile = "$env:TEMP\$PackageName-$Version.zip"
    Invoke-WebRequest -Uri $packageUrl -OutFile $pkgFile
    
    # Extract to local packages directory
    $pkgDir = ".\packages\$PackageName"
    Expand-Archive $pkgFile -DestinationPath $pkgDir -Force
    
    # Register package
    $manifest = Get-Content "$pkgDir\package.json" | ConvertFrom-Json
    
    Write-Host "✅ Package installed: $($manifest.name)@$($manifest.version)" -ForegroundColor Green
}

function Use-Package {
    param([string]$PackageName)
    
    $pkgDir = ".\packages\$PackageName"
    
    # Add package headers to include path
    $env:INCLUDE += ";$pkgDir\include"
    
    # Add package libraries to link path
    $env:LIB += ";$pkgDir\lib"
    
    Write-Host "  Using package: $PackageName" -ForegroundColor Cyan
}
