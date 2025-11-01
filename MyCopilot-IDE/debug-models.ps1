# Debug script for AI Model Manager
. ".\AI-Model-Manager.ps1" -Action "list-models"

Write-Host "`n=== DETAILED DEBUGGING ===" -ForegroundColor Red
$models = Get-AvailableModels
Write-Host "Models count: $($models.Count)" -ForegroundColor Yellow

if ($models -and $models.Count -gt 0) {
    Write-Host "First 3 models:" -ForegroundColor Green
    for ($i = 0; $i -lt [Math]::Min(3, $models.Count); $i++) {
        $model = $models[$i]
        Write-Host "Model ${i}:" -ForegroundColor Cyan
        Write-Host "  Type: $($model.GetType().Name)" -ForegroundColor White
        Write-Host "  Keys: $($model.Keys -join ', ')" -ForegroundColor White
        if ($model.ContainsKey("Name")) {
            Write-Host "  Name: $($model.Name)" -ForegroundColor Green
        }
        Write-Host "---" -ForegroundColor DarkGray
    }
} else {
    Write-Host "No models found" -ForegroundColor Red
}
