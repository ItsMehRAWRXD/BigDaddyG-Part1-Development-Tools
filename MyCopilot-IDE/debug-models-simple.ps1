# Simple debug test for Get-AvailableModels
Write-Host "Testing Get-AvailableModels function..." -ForegroundColor Yellow

# Source the functions from AI-Model-Manager.ps1
$scriptContent = Get-Content ".\AI-Model-Manager.ps1" -Raw

# Extract just the Get-AvailableModels function
$functionStart = $scriptContent.IndexOf("function Get-AvailableModels")
$functionEnd = $scriptContent.IndexOf("function Test-ModelInference", $functionStart)
if ($functionEnd -eq -1) {
    $functionEnd = $scriptContent.IndexOf("function", $functionStart + 1)
}
if ($functionEnd -eq -1) {
    $functionEnd = $scriptContent.Length
}

$functionCode = $scriptContent.Substring($functionStart, $functionEnd - $functionStart)

# Execute the function definition
Invoke-Expression $functionCode

# Test the function
try {
    Write-Host "Calling Get-AvailableModels..." -ForegroundColor Green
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
        
        # Show first 3 models
        Write-Host "`nFirst 3 models:" -ForegroundColor Yellow
        for ($i = 0; $i -lt [Math]::Min(3, $models.Count); $i++) {
            $model = $models[$i]
            Write-Host "Model ${i}: $($model.GetType().Name)" -ForegroundColor White
            if ($model -is [hashtable]) {
                Write-Host "  Name: $($model.Name)" -ForegroundColor Green
                Write-Host "  Type: $($model.Type)" -ForegroundColor Green
            } else {
                Write-Host "  Value: $model" -ForegroundColor Red
            }
        }
    }
} catch {
    Write-Host "Error calling Get-AvailableModels: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Stack trace: $($_.ScriptStackTrace)" -ForegroundColor Red
}
