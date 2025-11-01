# =====================================================
# BIGDADDYG CRYPTOCURRENCY API SERVER
# =====================================================
# RESTful API for cryptocurrency predictions, investment advice,
# and Robinhood integration with neural network backend
# =====================================================

param(
    [int]$Port = 8080,
    [string]$Host = "localhost",
    [switch]$Start
)

# Import the neural network class
. "$PSScriptRoot\BigDaddyG-Crypto-Training-Neural-Network.ps1"

class CryptoAPI {
    [string]$Host
    [int]$Port
    [CryptoTrainingNeuralNetwork]$NeuralNetwork
    [hashtable]$Routes
    [System.Net.HttpListener]$Listener
    [bool]$IsRunning
    
    CryptoAPI([string]$host, [int]$port) {
        $this.Host = $host
        $this.Port = $port
        $this.NeuralNetwork = [CryptoTrainingNeuralNetwork]::new()
        $this.Routes = @{}
        $this.IsRunning = $false
        $this.SetupRoutes()
    }
    
    [void]SetupRoutes() {
        $this.Routes = @{
            "GET /api/health" = "HealthCheck"
            "GET /api/prices" = "GetCurrentPrices"
            "GET /api/prices/{symbol}" = "GetPrice"
            "GET /api/predict/{symbol}" = "PredictPrice"
            "GET /api/history/{symbol}" = "GetHistory"
            "POST /api/invest" = "GetInvestmentAdvice"
            "GET /api/robinhood/portfolio" = "GetRobinhoodPortfolio"
            "POST /api/robinhood/analyze" = "AnalyzeRobinhoodData"
            "GET /api/neural/stats" = "GetNeuralNetworkStats"
            "POST /api/neural/train" = "TrainNeuralNetwork"
            "GET /api/advice/{amount}" = "GetInvestmentAdvice"
        }
    }
    
    [void]Start() {
        $this.Listener = [System.Net.HttpListener]::new()
        $this.Listener.Prefixes.Add("http://$($this.Host):$($this.Port)/")
        
        try {
            $this.Listener.Start()
            $this.IsRunning = $true
            
            Write-Host "🚀 BigDaddyG Cryptocurrency API Server Started!" -ForegroundColor Green
            Write-Host "🌐 Server running at: http://$($this.Host):$($this.Port)" -ForegroundColor Cyan
            Write-Host "📋 Available endpoints:" -ForegroundColor Yellow
            Write-Host "  GET  /api/health              - Health check" -ForegroundColor White
            Write-Host "  GET  /api/prices              - All current prices" -ForegroundColor White
            Write-Host "  GET  /api/prices/{symbol}     - Specific crypto price" -ForegroundColor White
            Write-Host "  GET  /api/predict/{symbol}    - 5-minute prediction" -ForegroundColor White
            Write-Host "  GET  /api/history/{symbol}    - Historical data" -ForegroundColor White
            Write-Host "  POST /api/invest              - Investment advice" -ForegroundColor White
            Write-Host "  GET  /api/robinhood/portfolio - Robinhood portfolio" -ForegroundColor White
            Write-Host "  POST /api/robinhood/analyze   - Analyze Robinhood data" -ForegroundColor White
            Write-Host "  GET  /api/neural/stats        - Neural network stats" -ForegroundColor White
            Write-Host "  POST /api/neural/train        - Train neural network" -ForegroundColor White
            Write-Host "  GET  /api/advice/{amount}     - Quick investment advice" -ForegroundColor White
            Write-Host ""
            Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Red
            Write-Host ""
            
            while($this.IsRunning) {
                try {
                    $context = $this.Listener.GetContext()
                    $this.HandleRequest($context)
                }
                catch {
                    if($this.IsRunning) {
                        Write-Host "❌ Error handling request: $($_.Exception.Message)" -ForegroundColor Red
                    }
                }
            }
        }
        catch {
            Write-Host "❌ Failed to start server: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    [void]Stop() {
        $this.IsRunning = $false
        if($this.Listener) {
            $this.Listener.Stop()
        }
        Write-Host "🛑 API Server stopped" -ForegroundColor Yellow
    }
    
    [void]HandleRequest([System.Net.HttpListenerContext]$context) {
        $request = $context.Request
        $response = $context.Response
        
        $method = $request.HttpMethod
        $path = $request.Url.AbsolutePath
        $route = "$method $path"
        
        Write-Host "📡 $route" -ForegroundColor Cyan
        
        try {
            # Parse route parameters
            $routeKey = $this.FindMatchingRoute($route)
            if($routeKey) {
                $handler = $this.Routes[$routeKey]
                $result = $this.$handler($request, $response)
            } else {
                $this.SendResponse($response, 404, @{error = "Route not found"})
            }
        }
        catch {
            Write-Host "❌ Error processing request: $($_.Exception.Message)" -ForegroundColor Red
            $this.SendResponse($response, 500, @{error = "Internal server error"})
        }
    }
    
    [string]FindMatchingRoute([string]$route) {
        foreach($routeKey in $this.Routes.Keys) {
            if($routeKey -match '\{.*\}') {
                $pattern = $routeKey -replace '\{[^}]+\}', '[^/]+'
                if($route -match "^$pattern$") {
                    return $routeKey
                }
            } elseif($routeKey -eq $route) {
                return $routeKey
            }
        }
        return $null
    }
    
    [void]SendResponse([System.Net.HttpListenerResponse]$response, [int]$statusCode, [hashtable]$data) {
        $response.StatusCode = $statusCode
        $response.ContentType = "application/json"
        
        $json = $data | ConvertTo-Json -Depth 10
        $buffer = [System.Text.Encoding]::UTF8.GetBytes($json)
        
        $response.ContentLength64 = $buffer.Length
        $response.OutputStream.Write($buffer, 0, $buffer.Length)
        $response.OutputStream.Close()
    }
    
    # API Endpoint Handlers
    [void]HealthCheck([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        $this.SendResponse($response, 200, @{
            status = "healthy"
            timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
            server = "BigDaddyG Crypto API"
            version = "1.0.0"
        })
    }
    
    [void]GetCurrentPrices([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        $prices = $this.NeuralNetwork.GetLiveCryptoPrices()
        $this.SendResponse($response, 200, @{
            prices = $prices
            timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        })
    }
    
    [void]GetPrice([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        $symbol = $this.ExtractRouteParameter($request.Url.AbsolutePath, "prices")
        $prices = $this.NeuralNetwork.GetLiveCryptoPrices()
        
        if($prices.ContainsKey($symbol)) {
            $this.SendResponse($response, 200, @{
                symbol = $symbol
                price = $prices[$symbol]
                timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
            })
        } else {
            $this.SendResponse($response, 404, @{error = "Cryptocurrency not found"})
        }
    }
    
    [void]PredictPrice([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        $symbol = $this.ExtractRouteParameter($request.Url.AbsolutePath, "predict")
        $predictions = $this.NeuralNetwork.PredictNext5Minutes($symbol)
        
        if($predictions.Count -gt 0) {
            $this.SendResponse($response, 200, @{
                symbol = $symbol
                predictions = $predictions
                timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
            })
        } else {
            $this.SendResponse($response, 404, @{error = "Failed to generate predictions"})
        }
    }
    
    [void]GetHistory([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        $symbol = $this.ExtractRouteParameter($request.Url.AbsolutePath, "history")
        $period = $request.QueryString["period"]
        if(-not $period) { $period = "24h" }
        
        $historical = $this.NeuralNetwork.FetchHistoricalPrices($symbol, $period)
        
        $this.SendResponse($response, 200, @{
            symbol = $symbol
            period = $period
            historical = $historical
            timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        })
    }
    
    [void]GetInvestmentAdvice([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        $body = $this.ReadRequestBody($request)
        $data = $body | ConvertFrom-Json
        
        $amount = if($data.amount) { [double]$data.amount } else { 50.0 }
        $targetReturn = if($data.target_return) { [double]$data.target_return } else { 100.0 }
        $riskTolerance = if($data.risk_tolerance) { $data.risk_tolerance } else { "medium" }
        
        # Think about investment strategy
        Write-Host "🧠 Thinking about investment strategy for $amount..." -ForegroundColor Yellow
        Start-Sleep -Milliseconds 3800
        Write-Host "✅ Investment analysis complete" -ForegroundColor Green
        
        $advice = $this.GenerateInvestmentAdvice($amount, $targetReturn, $riskTolerance)
        
        $this.SendResponse($response, 200, @{
            investment_amount = $amount
            target_return = $targetReturn
            risk_tolerance = $riskTolerance
            advice = $advice
            timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        })
    }
    
    [void]GetRobinhoodPortfolio([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        # Simulate Robinhood portfolio data
        $portfolio = @{
            total_value = 1250.75
            day_change = 45.30
            day_change_percent = 3.75
            positions = @(
                @{
                    symbol = "DOGE"
                    quantity = 10000
                    current_price = 0.188
                    market_value = 1880.00
                    day_change = 25.50
                },
                @{
                    symbol = "BTC"
                    quantity = 0.025
                    current_price = 106950.00
                    market_value = 2673.75
                    day_change = 19.80
                }
            )
        }
        
        $this.SendResponse($response, 200, @{
            portfolio = $portfolio
            timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        })
    }
    
    [void]AnalyzeRobinhoodData([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        $body = $this.ReadRequestBody($request)
        $portfolioData = $body | ConvertFrom-Json
        
        # Think about portfolio analysis
        Write-Host "🧠 Analyzing Robinhood portfolio..." -ForegroundColor Yellow
        Start-Sleep -Milliseconds 3800
        Write-Host "✅ Portfolio analysis complete" -ForegroundColor Green
        
        $analysis = $this.AnalyzePortfolio($portfolioData)
        
        $this.SendResponse($response, 200, @{
            analysis = $analysis
            timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        })
    }
    
    [void]GetNeuralNetworkStats([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        $stats = $this.NeuralNetwork.GetTrainingStats()
        
        $this.SendResponse($response, 200, @{
            neural_network_stats = $stats
            timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        })
    }
    
    [void]TrainNeuralNetwork([System.Net.HttpListenerRequest]$request, [System.Net.HttpListenerResponse]$response) {
        $body = $this.ReadRequestBody($request)
        $data = $body | ConvertFrom-Json
        $epochs = if($data.epochs) { [int]$data.epochs } else { 3 }
        
        Write-Host "🎓 Starting neural network training via API..." -ForegroundColor Yellow
        $this.NeuralNetwork.TrainOnCryptoData($epochs)
        
        $this.SendResponse($response, 200, @{
            message = "Training completed"
            epochs = $epochs
            timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        })
    }
    
    # Helper Methods
    [string]ExtractRouteParameter([string]$path, [string]$routeName) {
        $parts = $path.Split('/')
        $routeIndex = -1
        for($i = 0; $i -lt $parts.Length; $i++) {
            if($parts[$i] -eq $routeName) {
                $routeIndex = $i
                break
            }
        }
        
        if($routeIndex -ge 0 -and $routeIndex + 1 -lt $parts.Length) {
            return $parts[$routeIndex + 1].ToUpper()
        }
        return ""
    }
    
    [string]ReadRequestBody([System.Net.HttpListenerRequest]$request) {
        $reader = [System.IO.StreamReader]::new($request.InputStream)
        $body = $reader.ReadToEnd()
        $reader.Close()
        return $body
    }
    
    [hashtable]GenerateInvestmentAdvice([double]$amount, [double]$targetReturn, [string]$riskTolerance) {
        $prices = $this.NeuralNetwork.GetLiveCryptoPrices()
        $recommendations = @()
        
        # Calculate potential returns for each crypto
        foreach($crypto in $prices.Keys) {
            $currentPrice = $prices[$crypto]
            $predictions = $this.NeuralNetwork.PredictNext5Minutes($crypto)
            
            if($predictions.Count -gt 0) {
                $avgPrediction = ($predictions.Values | ForEach-Object { $_.price } | Measure-Object -Average).Average
                $potentialReturn = (($avgPrediction - $currentPrice) / $currentPrice) * 100
                
                $riskScore = switch($crypto) {
                    "BTC" { 3 }
                    "ETH" { 4 }
                    "DOGE" { 8 }
                    "ADA" { 6 }
                    "SOL" { 7 }
                    default { 5 }
                }
                
                $recommendations += @{
                    symbol = $crypto
                    current_price = $currentPrice
                    predicted_price = $avgPrediction
                    potential_return_percent = $potentialReturn
                    risk_score = $riskScore
                    recommended_amount = $amount * (1 / $recommendations.Count)
                }
            }
        }
        
        # Sort by potential return
        $recommendations = $recommendations | Sort-Object potential_return_percent -Descending
        
        return @{
            total_investment = $amount
            target_return = $targetReturn
            risk_tolerance = $riskTolerance
            top_recommendations = $recommendations | Select-Object -First 3
            all_recommendations = $recommendations
            disclaimer = "This is not financial advice. Cryptocurrency investments are highly risky."
        }
    }
    
    [hashtable]AnalyzePortfolio([object]$portfolioData) {
        $analysis = @{
            total_value = $portfolioData.total_value
            diversification_score = 0
            risk_assessment = "medium"
            recommendations = @()
        }
        
        # Analyze diversification
        $cryptoCount = $portfolioData.positions.Count
        $analysis.diversification_score = [Math]::Min(10, $cryptoCount * 2)
        
        # Risk assessment
        $highRiskPositions = $portfolioData.positions | Where-Object { $_.symbol -in @("DOGE", "SHIB", "PEPE") }
        if($highRiskPositions.Count -gt $portfolioData.positions.Count * 0.5) {
            $analysis.risk_assessment = "high"
        } elseif($highRiskPositions.Count -eq 0) {
            $analysis.risk_assessment = "low"
        }
        
        # Generate recommendations
        $analysis.recommendations = @(
            "Consider diversifying across different asset classes",
            "Monitor high-volatility positions closely",
            "Set stop-loss orders for risk management"
        )
        
        return $analysis
    }
}

# Main execution
if($Start) {
    Write-Host "🚀 Starting BigDaddyG Cryptocurrency API Server..." -ForegroundColor Magenta
    Write-Host "=================================================" -ForegroundColor Magenta
    Write-Host ""
    
    $api = [CryptoAPI]::new($Host, $Port)
    
    # Handle Ctrl+C gracefully
    $null = Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action {
        Write-Host "`n🛑 Shutting down API server..." -ForegroundColor Yellow
        $api.Stop()
    }
    
    $api.Start()
} else {
    Write-Host "📋 BigDaddyG Cryptocurrency API Server" -ForegroundColor Magenta
    Write-Host "=====================================" -ForegroundColor Magenta
    Write-Host ""
    Write-Host "Usage: .\BigDaddyG-Crypto-API.ps1 -Start [-Port 8080] [-Host localhost]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Example API calls:" -ForegroundColor Cyan
    Write-Host "  curl http://localhost:8080/api/health" -ForegroundColor Gray
    Write-Host "  curl http://localhost:8080/api/prices" -ForegroundColor Gray
    Write-Host "  curl http://localhost:8080/api/predict/DOGE" -ForegroundColor Gray
    Write-Host "  curl http://localhost:8080/api/advice/50" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Investment advice example:" -ForegroundColor Green
    Write-Host '  curl -X POST http://localhost:8080/api/invest -H "Content-Type: application/json" -d "{\"amount\": 50, \"target_return\": 100, \"risk_tolerance\": \"medium\"}"' -ForegroundColor Gray
}
