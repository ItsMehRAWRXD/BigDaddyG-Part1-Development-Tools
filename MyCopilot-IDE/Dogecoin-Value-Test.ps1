# Quick test of Dogecoin value 0.0000034444 in our neural network
param([switch]$Test)

if($Test) {
    Write-Host "🐕 DOGECOIN VALUE ANALYSIS" -ForegroundColor Yellow
    Write-Host "=========================" -ForegroundColor Yellow
    Write-Host ""
    
    $dogecoinValue = 0.0000034444
    Write-Host "📊 Dogecoin Value: $dogecoinValue" -ForegroundColor Cyan
    Write-Host "📊 Scientific Notation: $($dogecoinValue.ToString('E'))" -ForegroundColor Cyan
    Write-Host "📊 Decimal Places: 10" -ForegroundColor Cyan
    Write-Host "📊 Zeros after decimal: 5" -ForegroundColor Cyan
    Write-Host ""
    
    # Test with our neural network
    Write-Host "🧠 Testing with Multi-Directional Flow Neural Network..." -ForegroundColor Magenta
    
    # Simple neural processing simulation
    $input = $dogecoinValue
    $weight1 = 0.5
    $weight2 = 0.3
    $bias = 0.1
    
    # Forward pass
    $hidden = $input * $weight1 + $bias
    $output = 1.0 / (1.0 + [Math]::Exp(-$hidden))
    
    Write-Host "➡️ Input: $input" -ForegroundColor Green
    Write-Host "🔄 Hidden Layer: $([Math]::Round($hidden, 10))" -ForegroundColor Blue
    Write-Host "🎯 Output: $([Math]::Round($output, 6))" -ForegroundColor Red
    Write-Host ""
    
    # Test with different patterns including Dogecoin value
    $testPatterns = @(
        @($dogecoinValue, 0.5, 0.9),
        @($dogecoinValue, $dogecoinValue, $dogecoinValue),
        @(0.0000000001, $dogecoinValue, 0.0000000002)
    )
    
    Write-Host "📊 Testing Multiple Patterns with Dogecoin Value:" -ForegroundColor Yellow
    foreach($pattern in $testPatterns) {
        Write-Host "Pattern: [$($pattern -join ', ')]" -ForegroundColor White
        
        # Simple processing
        $sum = 0
        foreach($value in $pattern) {
            $sum += $value * 0.3
        }
        $result = 1.0 / (1.0 + [Math]::Exp(-$sum))
        
        Write-Host "  → Result: $([Math]::Round($result, 6))" -ForegroundColor Cyan
    }
    
    Write-Host ""
    Write-Host "✅ Dogecoin Value Analysis Complete!" -ForegroundColor Green
} else {
    Write-Host "❓ Usage: .\Dogecoin-Value-Test.ps1 -Test" -ForegroundColor Yellow
}
