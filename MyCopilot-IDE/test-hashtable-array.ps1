# Test hashtable array handling
Write-Host "Testing hashtable array handling..." -ForegroundColor Yellow

# Test 1: Simple hashtable array
$models = @()
$models += ,@{Name="test1"; Type="test"}
$models += ,@{Name="test2"; Type="test"}

Write-Host "Test 1 - Simple hashtable array:" -ForegroundColor Green
Write-Host "Count: $($models.Count)"
Write-Host "First model type: $($models[0].GetType().Name)"
Write-Host "First model keys: $($models[0].Keys -join ', ')"

# Test 2: Using the same pattern as Get-AvailableModels
$models2 = @()
$builtInModels = @(
    @{Name="model1"; Type="Built-in"},
    @{Name="model2"; Type="Built-in"}
)

foreach ($model in $builtInModels) {
    $models2 += ,$model
}

Write-Host "`nTest 2 - Built-in models pattern:" -ForegroundColor Green
Write-Host "Count: $($models2.Count)"
Write-Host "First model type: $($models2[0].GetType().Name)"
Write-Host "First model keys: $($models2[0].Keys -join ', ')"

# Test 3: Direct assignment
$models3 = @(
    @{Name="model1"; Type="Built-in"},
    @{Name="model2"; Type="Built-in"}
)

Write-Host "`nTest 3 - Direct assignment:" -ForegroundColor Green
Write-Host "Count: $($models3.Count)"
Write-Host "First model type: $($models3[0].GetType().Name)"
Write-Host "First model keys: $($models3[0].Keys -join ', ')"
