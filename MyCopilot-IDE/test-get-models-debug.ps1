# Test Get-AvailableModels with debug output
Write-Host "Testing Get-AvailableModels with debug..." -ForegroundColor Yellow

# Source the AI-Model-Manager.ps1 script
. .\AI-Model-Manager.ps1 -Action "list-models"

# The script should have executed, but let's also test the function directly
Write-Host "`nTesting function directly..." -ForegroundColor Green

try {
    # Call the function directly
    $models = Get-AvailableModels
    Write-Host "Direct call successful" -ForegroundColor Green
    Write-Host "Models count: $($models.Count)" -ForegroundColor Cyan
    Write-Host "Models type: $($models.GetType().Name)" -ForegroundColor Cyan
    
    if ($models.Count -gt 0) {
        Write-Host "First model: $($models[0].Name)" -ForegroundColor Green
    }
} catch {
    Write-Host "Direct call failed: $($_.Exception.Message)" -ForegroundColor Red
}
