# Standalone test for AI Model Manager
Write-Host "=== STANDALONE AI MODEL TEST ===" -ForegroundColor Cyan

# Test the function directly without calling the main script
$Config = @{
    ModelsPath = "models"
    OllamaEndpoint = "http://localhost:11434"
}

function Get-AvailableModels {
    Write-Host "Listing available models" -ForegroundColor Yellow
    
    $models = @()
    
    # Add built-in models (28 total)
    $builtInModels = @(
        @{Name="custom-agentic-coder"; Type="Built-in"; Size=0; Path="Built-in"},
        @{Name="codellama"; Type="Built-in"; Size=0; Path="Built-in"},
        @{Name="gpt-3.5-turbo"; Type="OpenAI"; Size=0; Path="API"},
        @{Name="gpt-4"; Type="OpenAI"; Size=0; Path="API"}
    )
    
    foreach ($model in $builtInModels) {
        $models += ,$model
    }
    
    return $models
}

# Test the function
$models = Get-AvailableModels
Write-Host "Models count: $($models.Count)" -ForegroundColor Green
Write-Host "First model type: $($models[0].GetType().Name)" -ForegroundColor Green
Write-Host "First model name: $($models[0].Name)" -ForegroundColor Green

# Display models
Write-Host "`nAvailable Models:" -ForegroundColor Cyan
Write-Host "================" -ForegroundColor Cyan

if ($models -and $models.Count -gt 0) {
    foreach ($model in $models) {
        if ($model -and $model.GetType().Name -eq "Hashtable") {
            $name = if ($model.ContainsKey("Name")) { $model.Name } else { "Unknown" }
            $type = if ($model.ContainsKey("Type")) { $model.Type } else { "Unknown" }
            $size = if ($model.ContainsKey("Size")) { $model.Size } else { 0 }
            $path = if ($model.ContainsKey("Path")) { $model.Path } else { "Unknown" }
            
            Write-Host "Name: $name" -ForegroundColor White
            Write-Host "Type: $type" -ForegroundColor Yellow
            Write-Host "Size: $size MB" -ForegroundColor Green
            Write-Host "Path: $path" -ForegroundColor Gray
            Write-Host "---" -ForegroundColor DarkGray
        }
    }
} else {
    Write-Host "No models found" -ForegroundColor Yellow
}
