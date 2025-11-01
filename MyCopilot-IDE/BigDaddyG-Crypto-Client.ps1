# =====================================================
# BIGDADDYG CRYPTOCURRENCY API CLIENT
# =====================================================
# Client script to interact with the BigDaddyG Crypto API
# =====================================================

param(
    [string]$BaseUrl = "http://localhost:8080",
    [string]$Command = "help"
)

class CryptoAPIClient {
    [string]$BaseUrl
    
    CryptoAPIClient([string]$baseUrl) {
        $this.BaseUrl = $baseUrl
    }
    
    [hashtable]MakeRequest([string]$endpoint, [string]$method = "GET", [hashtable]$data = $null) {
        try {
            $url = "$($this.BaseUrl)$endpoint"
            
            if($method -eq "GET") {
                $response = Invoke-RestMethod -Uri $url -Method Get
            } else {
                $json = if($data) { $data | ConvertTo-Json } else { "{}" }
                $response = Invoke-RestMethod -Uri $url -Method $method -Body $json -ContentType "application/json"
            }
            
            return $response
        }
        catch {
            Write-Host "❌ API Error: $($_.Exception.Message)" -ForegroundColor Red
            return $null
        }
    }
    
    [void]ShowHelp() {
        Write-Host "🔮 BigDaddyG Cryptocurrency API Client" -ForegroundColor Magenta
        Write-Host "=====================================" -ForegroundColor Magenta
        Write-Host ""
        Write-Host "Available commands:" -ForegroundColor Yellow
        Write-Host "  health     - Check API health" -ForegroundColor White
        Write-Host "  prices     - Get all current prices" -ForegroundColor White
        Write-Host "  price BTC  - Get specific crypto price" -ForegroundColor White
        Write-Host "  predict DOGE - Get 5-minute prediction" -ForegroundColor White
        Write-Host "  history BTC 7d - Get historical data" -ForegroundColor White
        Write-Host "  invest 50  - Get investment advice for $50" -ForegroundColor White
        Write-Host "  robinhood  - Get Robinhood portfolio" -ForegroundColor White
        Write-Host "  train      - Train neural network" -ForegroundColor White
        Write-Host "  stats      - Get neural network stats" -ForegroundColor White
        Write-Host ""
        Write-Host "Usage examples:" -ForegroundColor Cyan
        Write-Host "  .\BigDaddyG-Crypto-Client.ps1 -Command 'invest 50'" -ForegroundColor Gray
        Write-Host "  .\BigDaddyG-Crypto-Client.ps1 -Command 'predict DOGE'" -ForegroundColor Gray
        Write-Host "  .\BigDaddyG-Crypto-Client.ps1 -Command 'history BTC 7d'" -ForegroundColor Gray
    }
    
    [void]GetHealth() {
        Write-Host "🏥 Checking API health..." -ForegroundColor Yellow
        $response = $this.MakeRequest("/api/health")
        
        if($response) {
            Write-Host "✅ API Status: $($response.status)" -ForegroundColor Green
            Write-Host "🕐 Timestamp: $($response.timestamp)" -ForegroundColor Cyan
            Write-Host "🖥️ Server: $($response.server)" -ForegroundColor Cyan
            Write-Host "📦 Version: $($response.version)" -ForegroundColor Cyan
        }
    }
    
    [void]GetPrices() {
        Write-Host "💰 Fetching current cryptocurrency prices..." -ForegroundColor Yellow
        $response = $this.MakeRequest("/api/prices")
        
        if($response -and $response.prices) {
            Write-Host ""
            Write-Host "📊 Current Cryptocurrency Prices:" -ForegroundColor Green
            Write-Host "=================================" -ForegroundColor Green
            
            foreach($crypto in $response.prices.PSObject.Properties) {
                $price = [Math]::Round($crypto.Value, 6)
                Write-Host "  $($crypto.Name): $price USD" -ForegroundColor Cyan
            }
            
            Write-Host ""
            Write-Host "🕐 Last Updated: $($response.timestamp)" -ForegroundColor Gray
        }
    }
    
    [void]GetPrice([string]$symbol) {
        Write-Host "💰 Fetching price for $symbol..." -ForegroundColor Yellow
        $response = $this.MakeRequest("/api/prices/$symbol")
        
        if($response) {
            Write-Host ""
            Write-Host "📊 $($response.symbol) Price:" -ForegroundColor Green
            Write-Host "=========================" -ForegroundColor Green
            Write-Host "Price: $([Math]::Round($response.price, 6)) USD" -ForegroundColor Cyan
            Write-Host "Time: $($response.timestamp)" -ForegroundColor Gray
        }
    }
    
    [void]GetPrediction([string]$symbol) {
        Write-Host "🔮 Getting 5-minute prediction for $symbol..." -ForegroundColor Yellow
        $response = $this.MakeRequest("/api/predict/$symbol")
        
        if($response -and $response.predictions) {
            Write-Host ""
            Write-Host "🔮 5-MINUTE PREDICTIONS FOR $($response.symbol)" -ForegroundColor Green
            Write-Host "=============================================" -ForegroundColor Green
            
            foreach($minute in $response.predictions.PSObject.Properties) {
                $pred = $minute.Value
                $direction_emoji = switch($pred.direction) {
                    "HIGHER" { "📈" }
                    "LOWER" { "📉" }
                    "SAME" { "➡️" }
                }
                
                Write-Host "$($minute.Name): $direction_emoji $([Math]::Round($pred.price, 6)) USD ($([Math]::Round($pred.change_percent, 2))%) - Confidence: $([Math]::Round($pred.confidence * 100, 1))%" -ForegroundColor Cyan
            }
            
            Write-Host ""
            Write-Host "🕐 Prediction Time: $($response.timestamp)" -ForegroundColor Gray
        }
    }
    
    [void]GetHistory([string]$symbol, [string]$period = "24h") {
        Write-Host "📈 Fetching historical data for $symbol ($period)..." -ForegroundColor Yellow
        $response = $this.MakeRequest("/api/history/$symbol?period=$period")
        
        if($response -and $response.historical) {
            $hist = $response.historical
            Write-Host ""
            Write-Host "📊 HISTORICAL DATA FOR $($response.symbol) ($($response.period))" -ForegroundColor Green
            Write-Host "===============================================" -ForegroundColor Green
            Write-Host "Data Source: $($hist.source)" -ForegroundColor White
            Write-Host "Data Points: $($hist.prices.Count)" -ForegroundColor White
            Write-Host "Trend: $($hist.trend)" -ForegroundColor White
            Write-Host "Volatility: $([Math]::Round($hist.volatility * 100, 2))%" -ForegroundColor White
            
            if($hist.prices.Count -gt 0) {
                Write-Host ""
                Write-Host "Recent Prices:" -ForegroundColor Yellow
                $recent_prices = $hist.prices | Sort-Object timestamp -Descending | Select-Object -First 5
                foreach($price_point in $recent_prices) {
                    $time = $price_point.timestamp.ToString("yyyy-MM-dd HH:mm")
                    $price = [Math]::Round($price_point.price, 6)
                    Write-Host "  $time`: $price USD" -ForegroundColor Cyan
                }
            }
        }
    }
    
    [void]GetInvestmentAdvice([double]$amount) {
        Write-Host "💡 Getting investment advice for $amount..." -ForegroundColor Yellow
        
        $data = @{
            amount = $amount
            target_return = $amount * 2  # Double the investment
            risk_tolerance = "medium"
        }
        
        $response = $this.MakeRequest("/api/invest", "POST", $data)
        
        if($response -and $response.advice) {
            $advice = $response.advice
            Write-Host ""
            Write-Host "💡 INVESTMENT ADVICE FOR $($advice.total_investment)" -ForegroundColor Green
            Write-Host "=============================================" -ForegroundColor Green
            Write-Host "Target Return: $($advice.target_return)" -ForegroundColor White
            Write-Host "Risk Tolerance: $($advice.risk_tolerance)" -ForegroundColor White
            Write-Host ""
            
            Write-Host "🏆 TOP RECOMMENDATIONS:" -ForegroundColor Yellow
            foreach($rec in $advice.top_recommendations) {
                $return_emoji = if($rec.potential_return_percent -gt 0) { "📈" } else { "📉" }
                Write-Host "  $($rec.symbol): $return_emoji $([Math]::Round($rec.potential_return_percent, 2))% potential return" -ForegroundColor Cyan
                Write-Host "    Current: $([Math]::Round($rec.current_price, 6)) USD" -ForegroundColor Gray
                Write-Host "    Predicted: $([Math]::Round($rec.predicted_price, 6)) USD" -ForegroundColor Gray
                Write-Host "    Risk Score: $($rec.risk_score)/10" -ForegroundColor Gray
                Write-Host "    Recommended Amount: $([Math]::Round($rec.recommended_amount, 2))" -ForegroundColor Gray
                Write-Host ""
            }
            
            Write-Host "⚠️ Disclaimer: $($advice.disclaimer)" -ForegroundColor Red
        }
    }
    
    [void]GetRobinhoodPortfolio() {
        Write-Host "📊 Fetching Robinhood portfolio..." -ForegroundColor Yellow
        $response = $this.MakeRequest("/api/robinhood/portfolio")
        
        if($response -and $response.portfolio) {
            $portfolio = $response.portfolio
            Write-Host ""
            Write-Host "📊 ROBINHOOD PORTFOLIO" -ForegroundColor Green
            Write-Host "=====================" -ForegroundColor Green
            Write-Host "Total Value: $($portfolio.total_value) USD" -ForegroundColor Cyan
            Write-Host "Day Change: $($portfolio.day_change) USD ($($portfolio.day_change_percent)%)" -ForegroundColor Cyan
            Write-Host ""
            
            Write-Host "Positions:" -ForegroundColor Yellow
            foreach($position in $portfolio.positions) {
                Write-Host "  $($position.symbol): $($position.quantity) @ $($position.current_price) = $($position.market_value) USD" -ForegroundColor White
                Write-Host "    Day Change: $($position.day_change) USD" -ForegroundColor Gray
            }
        }
    }
    
    [void]TrainNeuralNetwork() {
        Write-Host "🎓 Training neural network..." -ForegroundColor Yellow
        $response = $this.MakeRequest("/api/neural/train", "POST", @{epochs = 3})
        
        if($response) {
            Write-Host "✅ Training completed successfully!" -ForegroundColor Green
            Write-Host "Epochs: $($response.epochs)" -ForegroundColor Cyan
            Write-Host "Time: $($response.timestamp)" -ForegroundColor Gray
        }
    }
    
    [void]GetNeuralNetworkStats() {
        Write-Host "📊 Fetching neural network statistics..." -ForegroundColor Yellow
        $response = $this.MakeRequest("/api/neural/stats")
        
        if($response -and $response.neural_network_stats) {
            $stats = $response.neural_network_stats
            Write-Host ""
            Write-Host "📊 NEURAL NETWORK STATISTICS" -ForegroundColor Green
            Write-Host "============================" -ForegroundColor Green
            Write-Host "Training Epochs: $($stats.training_epochs)" -ForegroundColor Cyan
            Write-Host "Final Accuracy: $([Math]::Round($stats.last_accuracy * 100, 2))%" -ForegroundColor Cyan
            Write-Host "Price History Entries: $($stats.price_history_count)" -ForegroundColor Cyan
            Write-Host "Learning Rate: $($stats.learning_rate)" -ForegroundColor Cyan
        }
    }
}

# Main execution
$client = [CryptoAPIClient]::new($BaseUrl)

$commandParts = $Command.Split(' ')

switch($commandParts[0].ToLower()) {
    "help" {
        $client.ShowHelp()
    }
    "health" {
        $client.GetHealth()
    }
    "prices" {
        $client.GetPrices()
    }
    "price" {
        if($commandParts.Count -gt 1) {
            $client.GetPrice($commandParts[1])
        } else {
            Write-Host "❌ Please specify a cryptocurrency symbol (e.g., 'price BTC')" -ForegroundColor Red
        }
    }
    "predict" {
        if($commandParts.Count -gt 1) {
            $client.GetPrediction($commandParts[1])
        } else {
            Write-Host "❌ Please specify a cryptocurrency symbol (e.g., 'predict DOGE')" -ForegroundColor Red
        }
    }
    "history" {
        if($commandParts.Count -gt 1) {
            $period = if($commandParts.Count -gt 2) { $commandParts[2] } else { "24h" }
            $client.GetHistory($commandParts[1], $period)
        } else {
            Write-Host "❌ Please specify a cryptocurrency symbol (e.g., 'history BTC 7d')" -ForegroundColor Red
        }
    }
    "invest" {
        if($commandParts.Count -gt 1) {
            $amount = [double]$commandParts[1]
            $client.GetInvestmentAdvice($amount)
        } else {
            Write-Host "❌ Please specify an investment amount (e.g., 'invest 50')" -ForegroundColor Red
        }
    }
    "robinhood" {
        $client.GetRobinhoodPortfolio()
    }
    "train" {
        $client.TrainNeuralNetwork()
    }
    "stats" {
        $client.GetNeuralNetworkStats()
    }
    default {
        Write-Host "❌ Unknown command: $($commandParts[0])" -ForegroundColor Red
        $client.ShowHelp()
    }
}
