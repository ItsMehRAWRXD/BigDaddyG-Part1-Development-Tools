# Fix PowerShell File Associations
# This script fixes the issue where .ps1 files ask what program to open them with

Write-Host "Fixing PowerShell file associations..." -ForegroundColor Green

try {
    # Set .ps1 files to open with PowerShell
    $ps1Key = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\FileExts\.ps1"
    
    if (!(Test-Path $ps1Key)) {
        New-Item -Path $ps1Key -Force | Out-Null
    }
    
    # Remove any existing user choice that might be causing the issue
    $userChoiceKey = "$ps1Key\UserChoice"
    if (Test-Path $userChoiceKey) {
        Remove-Item -Path $userChoiceKey -Force
        Write-Host "Removed problematic user choice for .ps1 files" -ForegroundColor Yellow
    }
    
    # Set the default program for .ps1 files
    $progIdKey = "$ps1Key\OpenWithProgids"
    if (!(Test-Path $progIdKey)) {
        New-Item -Path $progIdKey -Force | Out-Null
    }
    
    # Associate with PowerShell
    Set-ItemProperty -Path $progIdKey -Name "Microsoft.PowerShellScript.1" -Value "" -Force
    
    Write-Host "✅ PowerShell file associations fixed!" -ForegroundColor Green
    Write-Host "Now .ps1 files should open with PowerShell instead of asking what program to use." -ForegroundColor Cyan
    
} catch {
    Write-Host "❌ Error fixing associations: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nTo apply changes, you may need to restart Windows Explorer or reboot." -ForegroundColor Yellow
