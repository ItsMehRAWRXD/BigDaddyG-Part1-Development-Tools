# Test script to debug AI Model Manager
. ".\AI-Model-Manager.ps1" -Action "list-models"

Write-Host "`n=== DEBUGGING MODELS ===" -ForegroundColor Red
$models = Get-AvailableModels
Write-Host "Models count: $($models.Count)" -ForegroundColor Yellow
Write-Host "Models type: $($models.GetType().Name)" -ForegroundColor Yellow

if ($models -and $models.Count -gt 0) {
    Write-Host "First model: $($models[0])" -ForegroundColor Green
    Write-Host "First model type: $($models[0].GetType().Name)" -ForegroundColor Green
} else {
    Write-Host "No models found or models array is empty" -ForegroundColor Red
}
