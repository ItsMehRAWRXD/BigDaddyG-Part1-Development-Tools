# Direct test of model listing
Write-Host "Testing model listing directly..." -ForegroundColor Yellow

# Create a simple models array like Get-AvailableModels should return
$models = @()

# Add built-in models (28 total)
$builtInModels = @(
    @{Name="custom-agentic-coder"; Type="Built-in"; Size=0; Path="Built-in"},
    @{Name="codellama"; Type="Built-in"; Size=0; Path="Built-in"},
    @{Name="gpt-3.5-turbo"; Type="OpenAI"; Size=0; Path="API"},
    @{Name="gpt-4"; Type="OpenAI"; Size=0; Path="API"},
    @{Name="gpt-4-turbo"; Type="OpenAI"; Size=0; Path="API"},
    @{Name="claude-3-sonnet"; Type="Anthropic"; Size=0; Path="API"},
    @{Name="claude-3-opus"; Type="Anthropic"; Size=0; Path="API"},
    @{Name="claude-3-haiku"; Type="Anthropic"; Size=0; Path="API"},
    @{Name="gemini-pro"; Type="Google"; Size=0; Path="API"},
    @{Name="gemini-pro-vision"; Type="Google"; Size=0; Path="API"},
    @{Name="llama-2-7b"; Type="Meta"; Size=0; Path="HuggingFace"},
    @{Name="llama-2-13b"; Type="Meta"; Size=0; Path="HuggingFace"},
    @{Name="llama-2-70b"; Type="Meta"; Size=0; Path="HuggingFace"},
    @{Name="llama-3-8b"; Type="Meta"; Size=0; Path="HuggingFace"},
    @{Name="llama-3-70b"; Type="Meta"; Size=0; Path="HuggingFace"},
    @{Name="mistral-7b"; Type="Mistral"; Size=0; Path="HuggingFace"},
    @{Name="mixtral-8x7b"; Type="Mistral"; Size=0; Path="HuggingFace"},
    @{Name="mixtral-8x22b"; Type="Mistral"; Size=0; Path="HuggingFace"},
    @{Name="codellama-7b"; Type="Meta"; Size=0; Path="HuggingFace"},
    @{Name="codellama-13b"; Type="Meta"; Size=0; Path="HuggingFace"},
    @{Name="codellama-34b"; Type="Meta"; Size=0; Path="HuggingFace"},
    @{Name="wizardcoder-7b"; Type="WizardLM"; Size=0; Path="HuggingFace"},
    @{Name="wizardcoder-13b"; Type="WizardLM"; Size=0; Path="HuggingFace"},
    @{Name="wizardcoder-34b"; Type="WizardLM"; Size=0; Path="HuggingFace"},
    @{Name="starcoder-7b"; Type="BigCode"; Size=0; Path="HuggingFace"},
    @{Name="starcoder-15b"; Type="BigCode"; Size=0; Path="HuggingFace"},
    @{Name="deepseek-coder-6.7b"; Type="DeepSeek"; Size=0; Path="HuggingFace"},
    @{Name="deepseek-coder-33b"; Type="DeepSeek"; Size=0; Path="HuggingFace"}
)

foreach ($model in $builtInModels) {
    $models += ,$model
}

Write-Host "Models created successfully" -ForegroundColor Green
Write-Host "Models count: $($models.Count)" -ForegroundColor Cyan
Write-Host "Models type: $($models.GetType().Name)" -ForegroundColor Cyan

if ($models.Count -gt 0) {
    Write-Host "First model type: $($models[0].GetType().Name)" -ForegroundColor Cyan
    if ($models[0] -is [hashtable]) {
        Write-Host "First model keys: $($models[0].Keys -join ', ')" -ForegroundColor Cyan
        Write-Host "First model name: $($models[0].Name)" -ForegroundColor Cyan
    }
    
    # Test the display logic from AI-Model-Manager.ps1
    Write-Host "`nTesting display logic:" -ForegroundColor Yellow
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
}
