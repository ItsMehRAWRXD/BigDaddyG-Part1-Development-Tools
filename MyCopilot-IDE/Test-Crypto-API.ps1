# Test script for BigDaddyG Cryptocurrency API
param(
    [string]$BaseUrl = "http://localhost:8080"
)

Write-Host "🧪 Testing BigDaddyG Cryptocurrency API" -ForegroundColor Magenta
Write-Host "=====================================" -ForegroundColor Magenta
Write-Host ""

# Test 1: Health Check
Write-Host "1️⃣ Testing Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$BaseUrl/api/health" -Method Get
    Write-Host "✅ API is healthy!" -ForegroundColor Green
    Write-Host "   Server: $($health.server)" -ForegroundColor Cyan
    Write-Host "   Version: $($health.version)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Health check failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Make sure the API server is running with: .\BigDaddyG-Crypto-API.ps1 -Start" -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Test 2: Get Current Prices
Write-Host "2️⃣ Testing Current Prices..." -ForegroundColor Yellow
try {
    $prices = Invoke-RestMethod -Uri "$BaseUrl/api/prices" -Method Get
    Write-Host "✅ Current cryptocurrency prices:" -ForegroundColor Green
    foreach($crypto in $prices.prices.PSObject.Properties) {
        Write-Host "   $($crypto.Name): $($crypto.Value) USD" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Failed to get prices: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 3: Get Investment Advice for $50
Write-Host "3️⃣ Testing Investment Advice for $50..." -ForegroundColor Yellow
try {
    $adviceBody = @{
        amount = 50
        target_return = 100
        risk_tolerance = "medium"
    } | ConvertTo-Json

    $advice = Invoke-RestMethod -Uri "$BaseUrl/api/invest" -Method Post -Body $adviceBody -ContentType "application/json"
    
    Write-Host "✅ Investment Advice Generated!" -ForegroundColor Green
    Write-Host "   Investment Amount: $($advice.investment_amount)" -ForegroundColor Cyan
    Write-Host "   Target Return: $($advice.target_return)" -ForegroundColor Cyan
    Write-Host "   Risk Tolerance: $($advice.risk_tolerance)" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📈 Top Recommendations:" -ForegroundColor Yellow
    
    foreach($rec in $advice.advice.top_recommendations) {
        $direction = if($rec.potential_return_percent -gt 0) { "📈" } else { "📉" }
        Write-Host "   $direction $($rec.symbol): $($rec.current_price) USD" -ForegroundColor White
        Write-Host "      Predicted: $([Math]::Round($rec.predicted_price, 6)) USD" -ForegroundColor Gray
        Write-Host "      Potential Return: $([Math]::Round($rec.potential_return_percent, 2))%" -ForegroundColor Gray
        Write-Host "      Risk Score: $($rec.risk_score)/10" -ForegroundColor Gray
        Write-Host "      Recommended Amount: $([Math]::Round($rec.recommended_amount, 2))" -ForegroundColor Gray
        Write-Host ""
    }
    
    Write-Host "⚠️ Disclaimer: $($advice.advice.disclaimer)" -ForegroundColor Red
} catch {
    Write-Host "❌ Failed to get investment advice: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 4: Get DOGE Predictions
Write-Host "4️⃣ Testing DOGE Price Predictions..." -ForegroundColor Yellow
try {
    $predictions = Invoke-RestMethod -Uri "$BaseUrl/api/predict/DOGE" -Method Get
    Write-Host "✅ DOGE Predictions Generated!" -ForegroundColor Green
    Write-Host "   Current Price: $($predictions.symbol)" -ForegroundColor Cyan
    
    foreach($minute in $predictions.predictions.PSObject.Properties) {
        $pred = $minute.Value
        $direction = switch($pred.direction) {
            "HIGHER" { "📈" }
            "LOWER" { "📉" }
            "SAME" { "➡️" }
        }
        Write-Host "   $($minute.Name): $direction $([Math]::Round($pred.price, 6)) USD ($([Math]::Round($pred.change_percent, 2))%)" -ForegroundColor White
    }
} catch {
    Write-Host "❌ Failed to get predictions: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 5: Get Robinhood Portfolio
Write-Host "5️⃣ Testing Robinhood Portfolio Analysis..." -ForegroundColor Yellow
try {
    $portfolio = Invoke-RestMethod -Uri "$BaseUrl/api/robinhood/portfolio" -Method Get
    Write-Host "✅ Robinhood Portfolio Retrieved!" -ForegroundColor Green
    Write-Host "   Total Value: $($portfolio.portfolio.total_value) USD" -ForegroundColor Cyan
    Write-Host "   Day Change: $($portfolio.portfolio.day_change) USD ($($portfolio.portfolio.day_change_percent)%)" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📊 Positions:" -ForegroundColor Yellow
    
    foreach($position in $portfolio.portfolio.positions) {
        $change = if($position.day_change -gt 0) { "+" } else { "" }
        Write-Host "   $($position.symbol): $($position.quantity) @ $($position.current_price) = $($position.market_value) USD" -ForegroundColor White
        Write-Host "      Day Change: $change$($position.day_change) USD" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Failed to get portfolio: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "🎉 API Testing Complete!" -ForegroundColor Green
Write-Host "=======================" -ForegroundColor Green
Write-Host ""
Write-Host "💡 Example Usage for Investment Advice:" -ForegroundColor Cyan
Write-Host '   curl -X POST http://localhost:8080/api/invest -H "Content-Type: application/json" -d "{\"amount\": 50, \"target_return\": 100, \"risk_tolerance\": \"medium\"}"' -ForegroundColor Gray
Write-Host ""
Write-Host "💡 Example Usage for Quick Advice:" -ForegroundColor Cyan
Write-Host "   curl http://localhost:8080/api/advice/50" -ForegroundColor Gray
