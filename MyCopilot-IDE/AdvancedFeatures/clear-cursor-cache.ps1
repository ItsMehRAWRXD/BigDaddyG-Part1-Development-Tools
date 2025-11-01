# Clear Cursor Cache and Reset
Write-Host "🔄 Clearing Cursor cache and history..." -ForegroundColor Yellow

# Stop Cursor
Write-Host "Stopping Cursor processes..." -ForegroundColor Cyan
Get-Process | Where-Object {$_.ProcessName -like "*Cursor*"} | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Clear cache directories
$cachePaths = @(
    "$env:APPDATA\.cursor\Cache",
    "$env:APPDATA\.cursor\GPUCache",
    "$env:APPDATA\.cursor\Code Cache",
    "$env:APPDATA\.cursor\CachedData",
    "$env:LOCALAPPDATA\.cursor\Cache",
    "$env:TEMP\cursor-*"
)

foreach ($path in $cachePaths) {
    if (Test-Path $path) {
        Write-Host "Clearing: $path" -ForegroundColor Gray
        Remove-Item -Path $path -Recurse -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "✅ Cache cleared! Restart Cursor now." -ForegroundColor Green
Write-Host "💡 Tip: Start a NEW chat conversation when you reopen Cursor" -ForegroundColor Yellow

