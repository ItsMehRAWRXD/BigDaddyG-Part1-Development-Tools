# Clean up unnecessary .ps1 files that might be causing confusion
# This keeps only the essential files and removes duplicates/old versions

Write-Host "Cleaning up unnecessary .ps1 files..." -ForegroundColor Green

# Files to keep (essential ones)
$keepFiles = @(
    "build-portable.ps1",
    "cleanup-builds.ps1", 
    "fix-powershell-associations.ps1",
    "cleanup-unnecessary-ps1.ps1",
    "Launch-MyCopilot.ps1",
    "Test-MyCopilotIDE.ps1",
    "Install-MyCopilotIDE.ps1"
)

# Get all .ps1 files
$allPs1Files = Get-ChildItem -Path "." -Filter "*.ps1" | Where-Object { $_.Name -notin $keepFiles }

$removedCount = 0
$totalSize = 0

foreach ($file in $allPs1Files) {
    try {
        $fileSize = $file.Length
        Remove-Item -Path $file.FullName -Force
        $removedCount++
        $totalSize += $fileSize
        Write-Host "Removed: $($file.Name)" -ForegroundColor Yellow
    } catch {
        Write-Host "Could not remove: $($file.Name) - $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n✅ Cleanup complete!" -ForegroundColor Green
Write-Host "Removed $removedCount files" -ForegroundColor Cyan
Write-Host "Freed up $([math]::Round($totalSize/1MB, 2)) MB of space" -ForegroundColor Cyan
Write-Host "`nKept essential files:" -ForegroundColor Green
foreach ($keepFile in $keepFiles) {
    if (Test-Path $keepFile) {
        Write-Host "  ✅ $keepFile" -ForegroundColor Green
    }
}
