# Test Local Models Only
Write-Host "=== Testing Local Models Only ===" -ForegroundColor Cyan

# Test the Get-AvailableModels function directly
$content = Get-Content ".\AI-Model-Manager.ps1" -Raw

# Extract the function
$functionStart = $content.IndexOf("function Get-AvailableModels")
$functionEnd = $content.IndexOf("function Test-ModelInference", $functionStart)
if ($functionEnd -eq -1) {
    $functionEnd = $content.Length
}

$functionCode = $content.Substring($functionStart, $functionEnd - $functionStart)

# Execute the function
Invoke-Expression $functionCode

# Test the function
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
        }
        
        # Display all models
        Write-Host "`nAll Models:" -ForegroundColor Yellow
        for ($i = 0; $i -lt $models.Count; $i++) {
            $model = $models[$i]
            if ($model -is [hashtable]) {
                Write-Host "  $($i + 1). $($model.Name) - $($model.Type) - $($model.Size) MB" -ForegroundColor White
            } else {
                Write-Host "  $($i + 1). $model" -ForegroundColor Red
            }
        }
    } else {
        Write-Host "No models found" -ForegroundColor Red
    }
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}
