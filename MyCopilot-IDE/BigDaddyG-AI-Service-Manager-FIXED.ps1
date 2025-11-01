# BigDaddyG AI Service Manager - FIXED VERSION
# Resolves hashtable access and property errors

param([string]$Action = "status")

# Configuration with proper hashtable structure
$Services = @{
    "Amazon Q (AWS Bedrock)" = @{available = $false; endpoint = "https://bedrock-runtime.us-east-1.amazonaws.com"}
    "Anthropic Claude" = @{available = $false; endpoint = "https://api.anthropic.com"} 
    "OpenAI ChatGPT" = @{available = $false; endpoint = "https://api.openai.com/v1/chat/completions"}
    "Google Gemini" = @{available = $false; endpoint = "https://generativelanguage.googleapis.com"}
    "Kimi AI" = @{available = $false; endpoint = "https://api.moonshot.cn"}
    "BigDaddyG Local" = @{available = $false; endpoint = "http://localhost:3003/chat/chatgpt"}
}

function Get-ServiceStatus {
    Write-Host "`nAvailable AI Services:" -ForegroundColor Cyan
    foreach ($serviceKey in $Services.Keys) {
        $service = $Services[$serviceKey]
        $status = if ($service['available']) { '✅' } else { '❌' }
        Write-Host "  $status $serviceKey" -ForegroundColor $(if ($service['available']) { 'Green' } else { 'Red' })
        Write-Host "    Endpoint: $($service['endpoint'])" -ForegroundColor Gray
    }
}

# Main execution
switch ($Action.ToLower()) {
    "status" {
        Write-Host "🤖 BigDaddyG AI Service Manager v1.0.0" -ForegroundColor Cyan
        Write-Host "🔗 Multi-AI Extension Dissection & Enhancement" -ForegroundColor Yellow
        
        # Check if BigDaddyG is available
        try {
            $response = Invoke-RestMethod -Uri "http://localhost:3003/status" -TimeoutSec 2 -ErrorAction Stop
            Write-Host "✅ BigDaddyG is ONLINE" -ForegroundColor Green
            $Services["BigDaddyG Local"]['available'] = $true
        } catch {
            Write-Host "⚠️ BigDaddyG not available - using fallback mode" -ForegroundColor Yellow
        }
        
        Write-Host "`n📊 BigDaddyG AI Service Status:" -ForegroundColor White
        Write-Host "BigDaddyG: $(if ($Services['BigDaddyG Local']['available']) {'ONLINE'} else {'OFFLINE'})" -ForegroundColor $(if ($Services['BigDaddyG Local']['available']) {'Green'} else {'Red'})
        Write-Host "Endpoint: $($Services['BigDaddyG Local']['endpoint'])" -ForegroundColor Gray
        
        Get-ServiceStatus
    }
    
    default {
        Write-Host "Usage: .\BigDaddyG-AI-Service-Manager-FIXED.ps1 -Action status" -ForegroundColor Yellow
    }
}

Write-Host "`n🤖 BigDaddyG AI Service Manager completed successfully" -ForegroundColor Green
