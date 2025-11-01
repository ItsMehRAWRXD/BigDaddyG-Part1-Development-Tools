#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Master Build Script - Create All Standalone Versions
.DESCRIPTION
    Builds Glassquill IDE in all standalone formats:
    1. Portable Package (USB stick ready)
    2. Electron App (Professional installer)
    3. Standalone Launcher (Single .exe)
.EXAMPLE
    .\BUILD-STANDALONE-ALL.ps1 -BuildAll
    .\BUILD-STANDALONE-ALL.ps1 -Portable
    .\BUILD-STANDALONE-ALL.ps1 -Electron
#>

param(
    [switch]$Portable = $false,
    [switch]$Electron = $false,
    [switch]$Launcher = $false,
    [switch]$BuildAll = $false,
    [switch]$CreateZips = $true
)

$ErrorActionPreference = "Stop"

Write-Host "`n╔════════════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                                                                ║" -ForegroundColor Magenta
Write-Host "║        GLASSQUILL IDE - STANDALONE PRODUCT BUILDER          ║" -ForegroundColor Magenta
Write-Host "║                                                                ║" -ForegroundColor Magenta
Write-Host "╚════════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Magenta

if (!$Portable -and !$Electron -and !$Launcher -and !$BuildAll) {
    Write-Host "[INFO] No build type specified. Use -BuildAll to build everything.`n" -ForegroundColor Yellow
    Write-Host "Available options:" -ForegroundColor Cyan
    Write-Host "  -Portable     Build portable package (USB ready)" -ForegroundColor White
    Write-Host "  -Electron     Build Electron app (professional)" -ForegroundColor White
    Write-Host "  -Launcher     Build C# launcher executable" -ForegroundColor White
    Write-Host "  -BuildAll     Build all versions" -ForegroundColor White
    Write-Host ""
    exit 0
}

$startTime = Get-Date
$buildResults = @{}

# Build Portable Package
if ($Portable -or $BuildAll) {
    Write-Host "`n═══════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " [1] Building Portable Package" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════`n" -ForegroundColor Cyan
    
    try {
        if (Test-Path "D:\Build-Portable-Package.ps1") {
            & "D:\Build-Portable-Package.ps1" -CreateZip:$CreateZips
            $buildResults["Portable"] = "✅ SUCCESS"
        } else {
            Write-Host "[ERROR] Build-Portable-Package.ps1 not found!" -ForegroundColor Red
            $buildResults["Portable"] = "❌ FAILED - Script missing"
        }
    } catch {
        Write-Host "[ERROR] Portable build failed: $($_.Exception.Message)" -ForegroundColor Red
        $buildResults["Portable"] = "❌ FAILED - $($_.Exception.Message)"
    }
}

# Build Electron App
if ($Electron -or $BuildAll) {
    Write-Host "`n═══════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " [2] Building Electron App" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════`n" -ForegroundColor Cyan
    
    try {
        if (Test-Path "D:\Setup-Electron-App.ps1") {
            & "D:\Setup-Electron-App.ps1"
            
            # Check if user wants to build now
            Write-Host "`n[?] Build Electron app now? (This will take a few minutes)" -ForegroundColor Yellow
            Write-Host "    Type 'y' to build, or any other key to skip..." -ForegroundColor Gray
            $response = Read-Host
            
            if ($response -eq 'y') {
                Push-Location "D:\GlassquillIDE-Electron"
                
                Write-Host "`n  Installing dependencies..." -ForegroundColor Cyan
                npm install
                
                Write-Host "`n  Building Windows application..." -ForegroundColor Cyan
                npm run build-win
                
                Pop-Location
                $buildResults["Electron"] = "✅ SUCCESS"
            } else {
                $buildResults["Electron"] = "⏭️  SKIPPED - Manual build required"
            }
        } else {
            Write-Host "[ERROR] Setup-Electron-App.ps1 not found!" -ForegroundColor Red
            $buildResults["Electron"] = "❌ FAILED - Script missing"
        }
    } catch {
        Write-Host "[ERROR] Electron build failed: $($_.Exception.Message)" -ForegroundColor Red
        $buildResults["Electron"] = "❌ FAILED - $($_.Exception.Message)"
    }
}

# Build C# Launcher
if ($Launcher -or $BuildAll) {
    Write-Host "`n═══════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host " [3] Building C# Standalone Launcher" -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════`n" -ForegroundColor Cyan
    
    try {
        if (Test-Path "D:\GlassquillLauncher.cs") {
            Write-Host "  Locating C# compiler..." -ForegroundColor Cyan
            
            # Find csc.exe
            $cscPath = $null
            $searchPaths = @(
                "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe",
                "C:\Program Files\Microsoft Visual Studio\2022\Community\MSBuild\Current\Bin\Roslyn\csc.exe",
                "C:\Program Files (x86)\Microsoft Visual Studio\2019\Community\MSBuild\Current\Bin\Roslyn\csc.exe"
            )
            
            foreach ($path in $searchPaths) {
                if (Test-Path $path) {
                    $cscPath = $path
                    break
                }
            }
            
            if ($cscPath) {
                Write-Host "  Found: $cscPath" -ForegroundColor Green
                Write-Host "  Compiling launcher..." -ForegroundColor Cyan
                
                & $cscPath /target:winexe /out:"D:\GlassquillIDE.exe" "D:\GlassquillLauncher.cs" /nologo
                
                if (Test-Path "D:\GlassquillIDE.exe") {
                    $exeSize = (Get-Item "D:\GlassquillIDE.exe").Length / 1KB
                    Write-Host "  ✅ Launcher compiled successfully!" -ForegroundColor Green
                    Write-Host "  📦 Size: $([math]::Round($exeSize, 2)) KB" -ForegroundColor Cyan
                    $buildResults["Launcher"] = "✅ SUCCESS"
                } else {
                    $buildResults["Launcher"] = "❌ FAILED - Compilation error"
                }
            } else {
                Write-Host "  ⚠️  C# compiler (csc.exe) not found!" -ForegroundColor Yellow
                Write-Host "  Install Visual Studio or .NET SDK" -ForegroundColor Gray
                $buildResults["Launcher"] = "⏭️  SKIPPED - C# compiler not found"
            }
        } else {
            Write-Host "[ERROR] GlassquillLauncher.cs not found!" -ForegroundColor Red
            $buildResults["Launcher"] = "❌ FAILED - Source missing"
        }
    } catch {
        Write-Host "[ERROR] Launcher build failed: $($_.Exception.Message)" -ForegroundColor Red
        $buildResults["Launcher"] = "❌ FAILED - $($_.Exception.Message)"
    }
}

# Final Summary
$buildTime = (Get-Date) - $startTime

Write-Host "`n`n╔════════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                                ║" -ForegroundColor Green
Write-Host "║              BUILD COMPLETE!                                   ║" -ForegroundColor Green
Write-Host "║                                                                ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "[BUILD SUMMARY]`n" -ForegroundColor Cyan
foreach ($build in $buildResults.GetEnumerator()) {
    $color = if ($build.Value.StartsWith("✅")) { "Green" } 
             elseif ($build.Value.StartsWith("⏭️")) { "Yellow" } 
             else { "Red" }
    Write-Host "  $($build.Key): $($build.Value)" -ForegroundColor $color
}

Write-Host "`n[BUILD TIME]" -ForegroundColor Cyan
Write-Host "  Total: $([math]::Round($buildTime.TotalSeconds, 2)) seconds" -ForegroundColor White

Write-Host "`n[OUTPUT LOCATIONS]`n" -ForegroundColor Cyan

if ($buildResults.ContainsKey("Portable")) {
    Write-Host "  Portable Package:" -ForegroundColor Yellow
    Write-Host "    📁 D:\GlassquillIDE-Portable\" -ForegroundColor White
    if (Test-Path "D:\GlassquillIDE-Portable*.zip") {
        $zipFile = Get-Item "D:\GlassquillIDE-Portable*.zip" | Select-Object -First 1
        Write-Host "    📦 $($zipFile.Name)" -ForegroundColor White
    }
}

if ($buildResults.ContainsKey("Electron")) {
    Write-Host "  Electron App:" -ForegroundColor Yellow
    Write-Host "    📁 D:\GlassquillIDE-Electron\dist\" -ForegroundColor White
    if (Test-Path "D:\GlassquillIDE-Electron\dist\*.exe") {
        Get-Item "D:\GlassquillIDE-Electron\dist\*.exe" | ForEach-Object {
            Write-Host "    📦 $($_.Name)" -ForegroundColor White
        }
    }
}

if ($buildResults.ContainsKey("Launcher")) {
    Write-Host "  C# Launcher:" -ForegroundColor Yellow
    if (Test-Path "D:\GlassquillIDE.exe") {
        Write-Host "    📦 GlassquillIDE.exe" -ForegroundColor White
    }
}

Write-Host "`n[NEXT STEPS]" -ForegroundColor Cyan
Write-Host "  Test your builds and distribute as needed!" -ForegroundColor White
Write-Host "  For support: https://github.com/your-repo/issues" -ForegroundColor Gray
            Write-Host "    📦 $($_.Name)" -ForegroundColor White
        }
    }
}

if ($buildResults.ContainsKey("Launcher")) {
    Write-Host "  Standalone Launcher:" -ForegroundColor Yellow
    if (Test-Path "D:\GlassquillIDE.exe") {
        Write-Host "    📦 GlassquillIDE.exe" -ForegroundColor White
    }
}

Write-Host "`n[NEXT STEPS]`n" -ForegroundColor Cyan

if ($buildResults.ContainsKey("Portable")) {
    Write-Host "  Portable Package:" -ForegroundColor Yellow
    Write-Host "    1. Test: D:\GlassquillIDE-Portable\START.bat" -ForegroundColor White
    Write-Host "    2. Distribute: Share the ZIP file" -ForegroundColor White
    Write-Host "    3. Users extract and run START.bat" -ForegroundColor White
}

if ($buildResults.ContainsKey("Electron")) {
    Write-Host "  Electron App:" -ForegroundColor Yellow
    Write-Host "    1. Test: Install the .exe from dist\" -ForegroundColor White
    Write-Host "    2. Distribute: Share the installer" -ForegroundColor White
    Write-Host "    3. Optional: Code sign for trusted software" -ForegroundColor White
}

if ($buildResults.ContainsKey("Launcher")) {
    Write-Host "  Standalone Launcher:" -ForegroundColor Yellow
    Write-Host "    1. Copy GlassquillIDE.exe to portable folder" -ForegroundColor White
    Write-Host "    2. Distribute with all dependencies" -ForegroundColor White
    Write-Host "    3. Users run GlassquillIDE.exe" -ForegroundColor White
}

Write-Host "`n[DISTRIBUTION CHECKLIST]`n" -ForegroundColor Cyan
Write-Host "  ☐ Test on fresh Windows install" -ForegroundColor Gray
Write-Host "  ☐ Test with antivirus enabled" -ForegroundColor Gray
Write-Host "  ☐ Verify all 36 compilers work" -ForegroundColor Gray
Write-Host "  ☐ Check debugger functionality" -ForegroundColor Gray
Write-Host "  ☐ Test extension marketplace" -ForegroundColor Gray
Write-Host "  ☐ Optional: Code sign executables" -ForegroundColor Gray
Write-Host "  ☐ Create documentation" -ForegroundColor Gray
Write-Host "  ☐ Upload to distribution platform" -ForegroundColor Gray

Write-Host "`n[SUPPORT DOCUMENTATION]`n" -ForegroundColor Cyan
Write-Host "  📄 STANDALONE-PRODUCT-GUIDE.md  - Complete guide" -ForegroundColor White
Write-Host "  📄 IDE-INTEGRATION-SUMMARY.md   - Feature overview" -ForegroundColor White
Write-Host "  📄 COMPILER-USAGE-GUIDE.md      - How to use compilers" -ForegroundColor White

Write-Host "`n╔════════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                                ║" -ForegroundColor Green
Write-Host "║    YOUR STANDALONE PRODUCT IS READY FOR DISTRIBUTION!         ║" -ForegroundColor Green
Write-Host "║                                                                ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Green

# Open output folders if successful
$successCount = ($buildResults.Values | Where-Object { $_ -like "✅*" }).Count
if ($successCount -gt 0) {
    Write-Host "[?] Open output folders? (y/n): " -ForegroundColor Yellow -NoNewline
    $openFolders = Read-Host
    
    if ($openFolders -eq 'y') {
        if (Test-Path "D:\GlassquillIDE-Portable") {
            Start-Process "explorer.exe" -ArgumentList "D:\GlassquillIDE-Portable"
        }
        if (Test-Path "D:\GlassquillIDE-Electron\dist") {
            Start-Process "explorer.exe" -ArgumentList "D:\GlassquillIDE-Electron\dist"
        }
    }
}

Write-Host ""

