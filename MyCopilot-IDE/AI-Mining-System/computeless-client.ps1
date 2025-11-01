# Computeless Client - Test the Computeless Server
# Like AWS Lambda client but for fileless models

param(
    [Parameter(Mandatory=$false)]
    [string]$ServerUrl = "http://localhost:8080",
    
    [Parameter(Mandatory=$false)]
    [int]$AgentCount = 5
)

$ErrorActionPreference = "Stop"

Write-Host "=== COMPUTELESS CLIENT ===" -ForegroundColor Green
Write-Host "Testing Computeless Server for Fileless Models" -ForegroundColor Cyan
Write-Host "Server: $ServerUrl" -ForegroundColor Yellow
Write-Host "=" * 40 -ForegroundColor Green

function Invoke-ComputelessFunction {
    param(
        [string]$FunctionName,
        [hashtable]$Parameters = @{}
    )
    
    $requestBody = @{
        FunctionName = $FunctionName
        Parameters = $Parameters
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$ServerUrl/invoke" -Method POST -Body $requestBody -ContentType "application/json"
        return $response
    } catch {
        Write-Host "[CLIENT] Error invoking $FunctionName : $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

function Get-ServerStatus {
    try {
        $response = Invoke-RestMethod -Uri "$ServerUrl/status" -Method GET
        return $response
    } catch {
        Write-Host "[CLIENT] Error getting status: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

function Scale-Agents {
    param([int]$Count)
    
    $requestBody = @{
        Count = $Count
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$ServerUrl/scale" -Method POST -Body $requestBody -ContentType "application/json"
        return $response
    } catch {
        Write-Host "[CLIENT] Error scaling agents: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

# Test the computeless server
Write-Host "[CLIENT] Testing computeless server..." -ForegroundColor Cyan

# Test 1: Get server status
Write-Host "[CLIENT] Getting server status..." -ForegroundColor Yellow
$status = Get-ServerStatus
if ($status) {
    Write-Host "[CLIENT] Server Status:" -ForegroundColor Green
    Write-Host "  Active Agents: $($status.ActiveAgents)" -ForegroundColor White
    Write-Host "  Total Requests: $($status.TotalRequests)" -ForegroundColor White
    Write-Host "  I/A Mining Rate: $($status.IAMiningRate)" -ForegroundColor White
    Write-Host "  Serverless Mode: $($status.ServerlessMode)" -ForegroundColor White
    Write-Host "  Fileless Mode: $($status.FilelessMode)" -ForegroundColor White
    Write-Host "  Computeless Mode: $($status.ComputelessMode)" -ForegroundColor White
}

# Test 2: Create language mining agents
Write-Host "[CLIENT] Creating language mining agents..." -ForegroundColor Yellow
for ($i = 1; $i -le $AgentCount; $i++) {
    $result = Invoke-ComputelessFunction -FunctionName "CreateLanguageMiningAgent"
    if ($result) {
        Write-Host "[CLIENT] Created agent: $($result.AgentId)" -ForegroundColor Green
    }
    Start-Sleep 1
}

# Test 3: Create linguistic intelligence agents
Write-Host "[CLIENT] Creating linguistic intelligence agents..." -ForegroundColor Yellow
for ($i = 1; $i -le 3; $i++) {
    $result = Invoke-ComputelessFunction -FunctionName "CreateLinguisticIntelligenceAgent"
    if ($result) {
        Write-Host "[CLIENT] Created agent: $($result.AgentId)" -ForegroundColor Green
    }
    Start-Sleep 1
}

# Test 4: Create AI-to-AI agents
Write-Host "[CLIENT] Creating AI-to-AI agents..." -ForegroundColor Yellow
for ($i = 1; $i -le 2; $i++) {
    $result = Invoke-ComputelessFunction -FunctionName "CreateAIToAIAgent"
    if ($result) {
        Write-Host "[CLIENT] Created agent: $($result.AgentId)" -ForegroundColor Green
    }
    Start-Sleep 1
}

# Test 5: Scale agents
Write-Host "[CLIENT] Scaling agents to 20..." -ForegroundColor Yellow
$scaleResult = Scale-Agents -Count 20
if ($scaleResult) {
    Write-Host "[CLIENT] Scaled to: $($scaleResult.ScaledTo) agents" -ForegroundColor Green
}

# Test 6: Get final status
Write-Host "[CLIENT] Getting final status..." -ForegroundColor Yellow
$finalStatus = Get-ServerStatus
if ($finalStatus) {
    Write-Host "[CLIENT] Final Status:" -ForegroundColor Green
    Write-Host "  Active Agents: $($finalStatus.ActiveAgents)" -ForegroundColor White
    Write-Host "  Total Requests: $($finalStatus.TotalRequests)" -ForegroundColor White
    Write-Host "  I/A Mining Rate: $($finalStatus.IAMiningRate)" -ForegroundColor White
}

Write-Host "[CLIENT] Computeless server test complete!" -ForegroundColor Green
Write-Host "[CLIENT] Your fileless models are now running on computeless infrastructure!" -ForegroundColor Cyan
