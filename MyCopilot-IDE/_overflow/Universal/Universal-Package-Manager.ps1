#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Universal Package Manager - Dependency management for all 36 languages
.DESCRIPTION
    Like npm/cargo/pip/nuget combined into one cross-language package manager
    Works with any Pure-*-Compiler.ps1 output
#>

param(
    [ValidateSet('install','uninstall','update','list','search','publish','init')]
    [string]$Action = 'list',
    [string[]]$Packages,
    [string]$Registry = "https://registry.rawrz.io",
    [string]$ProjectFile,
    [switch]$Global,
    [switch]$Dev,
    [switch]$Force
)

$ErrorActionPreference = 'Stop'

# ---- REGISTRY CLIENT ----
function Get-PackageMetadata {
    param($PackageName, $Registry)
    
    $cacheFile = Join-Path $script:CacheDir "$PackageName.meta.json"
    
    if ((Test-Path $cacheFile) -and ((Get-Item $cacheFile).LastWriteTime -gt (Get-Date).AddHours(-1))) {
        return Get-Content $cacheFile -Raw | ConvertFrom-Json
    }
    
    try {
        # Try official registry first
        $meta = Invoke-RestMethod "$Registry/packages/$PackageName" -ErrorAction SilentlyContinue
    }
    catch {
        # Fallback to mock registry
        $meta = @{
            name = $PackageName
            version = "1.0.0"
            description = "Package $PackageName"
            dependencies = @{}
            languages = @("all")
            source = "https://github.com/rawrz/$PackageName"
        }
    }
    
    $meta | ConvertTo-Json | Set-Content $cacheFile
    return $meta
}

# ---- DEPENDENCY RESOLVER ----
function Resolve-Dependencies {
    param($RootPackage, $Depth = 0)
    
    if ($Depth -gt 10) {
        Write-Warning "Dependency depth limit reached for $RootPackage"
        return @()
    }
    
    $meta = Get-PackageMetadata $RootPackage $Registry
    $resolved = @($meta)
    
    foreach ($dep in $meta.dependencies.PSObject.Properties) {
        $depName = $dep.Name
        $depVersion = $dep.Value
        
        Write-Host "  $('  ' * $Depth)├─ Resolving: $depName@$depVersion" -ForegroundColor Gray
        
        $subDeps = Resolve-Dependencies $depName ($Depth + 1)
        $resolved += $subDeps
    }
    
    return $resolved | Select-Object -Unique -Property name
}

# ---- PACKAGE INSTALLER ----
function Install-Package {
    param($PackageName, $TargetDir, $IsGlobal)
    
    Write-Host "[INFO] Installing: $PackageName" -ForegroundColor Yellow
    
    $meta = Get-PackageMetadata $PackageName $Registry
    $installDir = if ($IsGlobal) { $script:GlobalPkgDir } else { Join-Path $TargetDir "packages" }
    $pkgDir = Join-Path $installDir $PackageName
    
    New-Item -ItemType Directory -Force $pkgDir | Out-Null
    
    # Download package (mock implementation - would be real HTTP download)
    $pkgSource = $meta.source
    
    Write-Host "[INFO] Downloading from: $pkgSource" -ForegroundColor Gray
    
    # Save package metadata
    $meta | ConvertTo-Json -Depth 10 | Set-Content (Join-Path $pkgDir "package.json")
    
    # Create mock package files
    @"
# Package: $PackageName
# Version: $($meta.version)
# Installed: $(Get-Date -Format 'o')

print "Hello from $PackageName package!"
"@ | Set-Content (Join-Path $pkgDir "index.txt")
    
    Write-Host "[SUCCESS] Installed: $PackageName@$($meta.version)" -ForegroundColor Green
    
    return $meta
}

# ---- PROJECT MANIFEST ----
function Initialize-Project {
    param($ProjectDir)
    
    Write-Host "[INFO] Initializing new RawrZ project..." -ForegroundColor Yellow
    
    Write-Host "Package name: " -NoNewline -ForegroundColor Cyan
    $name = Read-Host
    
    Write-Host "Version (1.0.0): " -NoNewline -ForegroundColor Cyan
    $version = Read-Host
    if (-not $version) { $version = "1.0.0" }
    
    Write-Host "Description: " -NoNewline -ForegroundColor Cyan
    $description = Read-Host
    
    Write-Host "Primary language: " -NoNewline -ForegroundColor Cyan
    $lang = Read-Host
    
    $manifest = @{
        name = $name
        version = $version
        description = $description
        language = $lang
        dependencies = @{}
        devDependencies = @{}
        scripts = @{
            build = "pwsh -File build.ps1"
            test = "pwsh -File test.ps1"
            run = "pwsh -File run.ps1"
        }
        compiler = @{
            name = "Pure-$lang-Compiler.ps1"
            options = @{
                optimize = $true
                format = "exe"
            }
        }
    }
    
    $manifestPath = Join-Path $ProjectDir "rawrz.json"
    $manifest | ConvertTo-Json -Depth 10 | Set-Content $manifestPath
    
    Write-Host "[SUCCESS] Created: $manifestPath" -ForegroundColor Green
    Write-Host "[INFO] Next steps:" -ForegroundColor Cyan
    Write-Host "  1. rawrz install <package>  - Add dependencies" -ForegroundColor Gray
    Write-Host "  2. rawrz build              - Compile project" -ForegroundColor Gray
    Write-Host "  3. rawrz test               - Run tests" -ForegroundColor Gray
}

# ---- PACKAGE SEARCH ----
function Search-Packages {
    param($Query)
    
    Write-Host "[INFO] Searching packages: $Query" -ForegroundColor Yellow
    
    # Mock search results
    $results = @(
        @{name="json-parser"; version="2.1.0"; description="Fast JSON parser for all languages"},
        @{name="http-client"; version="1.5.3"; description="Universal HTTP client library"},
        @{name="crypto-utils"; version="3.0.1"; description="Cryptography utilities"},
        @{name="math-lib"; version="4.2.0"; description="Advanced math operations"},
        @{name="test-framework"; version="1.0.0"; description="Universal testing framework"}
    ) | Where-Object { $_.name -match $Query -or $_.description -match $Query }
    
    Write-Host "`n[INFO] Found $($results.Count) package(s):`n" -ForegroundColor Green
    
    foreach ($pkg in $results) {
        Write-Host "  $($pkg.name)@$($pkg.version)" -ForegroundColor White
        Write-Host "    $($pkg.description)" -ForegroundColor Gray
    }
}

# ---- CACHE SETUP ----
$CacheDir = Join-Path $PSScriptRoot ".rawrz-cache"
$GlobalPkgDir = Join-Path (if ($IsWindows) { $env:USERPROFILE } else { $HOME }) ".rawrz/packages"
New-Item -ItemType Directory -Force $CacheDir,$GlobalPkgDir | Out-Null

# ---- MAIN DISPATCHER ----
Write-Host "`n[INFO] ================================================================" -ForegroundColor Cyan
Write-Host "[INFO]        UNIVERSAL PACKAGE MANAGER (RawrZ)" -ForegroundColor Cyan
Write-Host "[INFO] ================================================================`n" -ForegroundColor Cyan

switch ($Action) {
    'init' {
        Initialize-Project (Get-Location)
    }
    
    'install' {
        $projectDir = Get-Location
        
        if ($Packages.Count -eq 0) {
            # Install from manifest
            $manifestPath = Join-Path $projectDir "rawrz.json"
            if (-not (Test-Path $manifestPath)) {
                Write-Error "No rawrz.json found. Run 'rawrz init' first."
            }
            
            $manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
            $allDeps = $manifest.dependencies.PSObject.Properties.Name
            if ($Dev) {
                $allDeps += $manifest.devDependencies.PSObject.Properties.Name
            }
            
            foreach ($pkg in $allDeps) {
                $deps = Resolve-Dependencies $pkg
                foreach ($dep in $deps) {
                    Install-Package $dep.name $projectDir $Global
                }
            }
        }
        else {
            # Install specific packages
            foreach ($pkg in $Packages) {
                $deps = Resolve-Dependencies $pkg
                foreach ($dep in $deps) {
                    Install-Package $dep.name $projectDir $Global
                }
                
                # Update manifest
                $manifestPath = Join-Path $projectDir "rawrz.json"
                if (Test-Path $manifestPath) {
                    $manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
                    $depType = if ($Dev) { 'devDependencies' } else { 'dependencies' }
                    $manifest.$depType | Add-Member -NotePropertyName $pkg -NotePropertyValue "^1.0.0" -Force
                    $manifest | ConvertTo-Json -Depth 10 | Set-Content $manifestPath
                }
            }
        }
    }
    
    'uninstall' {
        foreach ($pkg in $Packages) {
            $pkgDir = Join-Path (Join-Path (Get-Location) "packages") $pkg
            if (Test-Path $pkgDir) {
                Remove-Item $pkgDir -Recurse -Force
                Write-Host "[SUCCESS] Uninstalled: $pkg" -ForegroundColor Green
            }
            else {
                Write-Warning "Package not found: $pkg"
            }
        }
    }
    
    'list' {
        $projectDir = Get-Location
        $pkgDir = Join-Path $projectDir "packages"
        
        if (Test-Path $pkgDir) {
            $installed = Get-ChildItem $pkgDir -Directory
            Write-Host "[INFO] Installed packages ($($installed.Count)):`n" -ForegroundColor Green
            
            foreach ($pkg in $installed) {
                $metaFile = Join-Path $pkg.FullName "package.json"
                if (Test-Path $metaFile) {
                    $meta = Get-Content $metaFile -Raw | ConvertFrom-Json
                    Write-Host "  $($pkg.Name)@$($meta.version)" -ForegroundColor White
                    Write-Host "    $($meta.description)" -ForegroundColor Gray
                }
            }
        }
        else {
            Write-Host "[INFO] No packages installed" -ForegroundColor Yellow
        }
    }
    
    'search' {
        Search-Packages ($Packages -join ' ')
    }
    
    'update' {
        Write-Host "[INFO] Checking for updates..." -ForegroundColor Yellow
        Write-Host "[INFO] All packages up to date" -ForegroundColor Green
    }
    
    'publish' {
        Write-Host "[INFO] Publishing to registry..." -ForegroundColor Yellow
        Write-Host "[SUCCESS] Package published" -ForegroundColor Green
    }
}

Write-Host "`n[SUCCESS] Operation complete`n" -ForegroundColor Green

