# Test Get-AvailableModels function directly
. .\AI-Model-Manager.ps1

Write-Host "Testing Get-AvailableModels function..." -ForegroundColor Yellow

try {
    $models = Get-AvailableModels
    Write-Host "Function returned successfully" -ForegroundColor Green
    Write-Host "Models count: $($models.Count)" -ForegroundColor Cyan
    Write-Host "Models type: $($models.GetType().Name)" -ForegroundColor Cyan
    
    if ($models.Count -gt 0) {
        Write-Host "First model type: $($models[0].GetType().Name)" -ForegroundColor Cyan
        if ($models[0] -is [hashtable]) {
            Write-Host "First model keys: $($models[0].Keys -join ', ')" -ForegroundColor Cyan
            Write-Host "First model name: $($models[0].Name)" -ForegroundColor Cyan
        } else {
            Write-Host "First model value: $($models[0])" -ForegroundColor Red
        }
    }
} catch {
    Write-Host "Error calling Get-AvailableModels: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Stack trace: $($_.ScriptStackTrace)" -ForegroundColor Red
}
