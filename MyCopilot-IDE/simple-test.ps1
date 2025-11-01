# Simple test for AI Model Manager
Write-Host "Testing AI Model Manager..." -ForegroundColor Cyan

# Test the function directly
$models = @()
$models += @{Name="test1"; Type="Test"; Size=0; Path="Test"}
$models += @{Name="test2"; Type="Test"; Size=0; Path="Test"}

Write-Host "Models count: $($models.Count)" -ForegroundColor Green
Write-Host "First model type: $($models[0].GetType().Name)" -ForegroundColor Green
Write-Host "First model name: $($models[0].Name)" -ForegroundColor Green

# Test the actual function
. ".\AI-Model-Manager.ps1" -Action "list-models"
