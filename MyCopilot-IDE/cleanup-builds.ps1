# Clean Build Process - Removes all old builds before creating new ones
# This ensures no conflicts or leftover files from previous builds

param(
    [switch]$Force,
    [switch]$KeepCache
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  MyCopilot-IDE Build Cleanup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"

# Define directories to clean
$buildDirs = @(
    "dist",
    "dist-fresh",
    "build",
    "out",
    ".webpack",
    "node_modules/.cache"
)

# Define cache directories (optional to keep)
$cacheDirs = @(
    "node_modules/.cache",
    ".cache",
    "Toolchain/Omega/Cache"
)

# Function to remove directory safely
function Remove-DirectorySafe {
    param([string]$Path)
    
    if (Test-Path $Path) {
        Write-Host "Removing: $Path" -ForegroundColor Yellow
        try {
            Remove-Item -Path $Path -Recurse -Force -ErrorAction Stop
            Write-Host "  ✓ Removed successfully" -ForegroundColor Green
            return $true
        } catch {
            Write-Host "  ✗ Failed to remove: $_" -ForegroundColor Red
            
            # Try alternative method
            try {
                Write-Host "  Trying alternative removal method..." -ForegroundColor Yellow
                cmd /c "rmdir /s /q `"$Path`"" 2>$null
                if (-not (Test-Path $Path)) {
                    Write-Host "  ✓ Removed with alternative method" -ForegroundColor Green
                    return $true
                }
            } catch {
                Write-Host "  ✗ Alternative method also failed" -ForegroundColor Red
            }
            
            return $false
        }
    } else {
        Write-Host "Skipping: $Path (not found)" -ForegroundColor Gray
        return $true
    }
}

# Clean build directories
Write-Host "Cleaning build directories..." -ForegroundColor Cyan
$cleanedCount = 0
$failedCount = 0

foreach ($dir in $buildDirs) {
    $fullPath = Join-Path $PSScriptRoot $dir
    
    # Skip cache directories if KeepCache is specified
    if ($KeepCache -and $cacheDirs -contains $dir) {
        Write-Host "Keeping cache: $dir" -ForegroundColor Gray
        continue
    }
    
    if (Remove-DirectorySafe -Path $fullPath) {
        $cleanedCount++
    } else {
        $failedCount++
    }
}

Write-Host ""

# Clean temporary files
Write-Host "Cleaning temporary files..." -ForegroundColor Cyan
$tempPatterns = @(
    "*.log",
    "*.tmp",
    "*.temp",
    "*.bak",
    "*.old",
    "npm-debug.log*",
    "yarn-debug.log*",
    "yarn-error.log*"
)

foreach ($pattern in $tempPatterns) {
    $files = Get-ChildItem -Path $PSScriptRoot -Filter $pattern -File -ErrorAction SilentlyContinue
    if ($files) {
        Write-Host "Removing $($files.Count) file(s) matching: $pattern" -ForegroundColor Yellow
        $files | ForEach-Object {
            try {
                Remove-Item $_.FullName -Force -ErrorAction Stop
                $cleanedCount++
            } catch {
                Write-Host "  Failed to remove: $($_.Name)" -ForegroundColor Red
                $failedCount++
            }
        }
    }
}

Write-Host ""

# Clean Electron cache (optional)
if ($Force) {
    Write-Host "Cleaning Electron cache..." -ForegroundColor Cyan
    $electronCache = Join-Path $env:LOCALAPPDATA "electron\Cache"
    if (Test-Path $electronCache) {
        Remove-DirectorySafe -Path $electronCache
    }
}

# Summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Cleanup Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Cleaned: $cleanedCount items" -ForegroundColor Green
if ($failedCount -gt 0) {
    Write-Host "Failed: $failedCount items" -ForegroundColor Red
}
Write-Host ""

# Verify clean state
$remainingBuilds = @()
foreach ($dir in $buildDirs) {
    $fullPath = Join-Path $PSScriptRoot $dir
    if (Test-Path $fullPath) {
        $remainingBuilds += $dir
    }
}

if ($remainingBuilds.Count -eq 0) {
    Write-Host "✓ All build directories cleaned successfully!" -ForegroundColor Green
    Write-Host "Ready for fresh build." -ForegroundColor Green
} else {
    Write-Host "⚠ Some directories could not be removed:" -ForegroundColor Yellow
    $remainingBuilds | ForEach-Object { Write-Host "  - $_" -ForegroundColor Yellow }
    Write-Host ""
    Write-Host "You may need to:" -ForegroundColor Yellow
    Write-Host "  1. Close any applications using these files" -ForegroundColor Yellow
    Write-Host "  2. Run this script as Administrator" -ForegroundColor Yellow
    Write-Host "  3. Manually delete the directories" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "To start a fresh build, run:" -ForegroundColor Cyan
Write-Host "  npm run build" -ForegroundColor White
Write-Host ""
