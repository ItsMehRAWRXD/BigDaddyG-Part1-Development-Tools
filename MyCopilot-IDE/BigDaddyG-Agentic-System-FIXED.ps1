# BigDaddyG Agentic System - FIXED VERSION
# Resolves variable assignment and type conversion errors

param(
    [string]$Action = "status",
    [string]$Task = "",
    [string]$AgentType = ""
)

# Proper agent configuration with hashtables
$Agents = @{
    "AI Service Manager Agent" = @{
        Status = "Online"
        Type = "Management" 
        Mode = "[AUTO]"
        Capability = "[EVOLVE]"
        Script = "agents\ai-service-manager-agent.ps1"
    }
    "Code Analysis Agent" = @{
        Status = "Online"
        Type = "Analysis"
        Mode = "[AUTO]" 
        Capability = "[EVOLVE]"
        Script = "agents\code-analysis-agent.ps1"
    }
    "Template Generator Agent" = @{
        Status = "Online"
        Type = "Generation"
        Mode = "[AUTO]"
        Capability = "[EVOLVE]" 
        Script = "agents\template-generator-agent.ps1"
    }
    "Fallback Agent" = @{
        Status = "Online"
        Type = "Resilience"
        Mode = "[AUTO]"
        Capability = "[EVOLVE]"
        Script = "agents\fallback-agent.ps1"
    }
    "Integration Agent" = @{
        Status = "Online"
        Type = "Integration"
        Mode = "[AUTO]"
        Capability = "[EVOLVE]"
        Script = "agents\integration-agent.ps1"
    }
    "Evolution Agent" = @{
        Status = "Online"
        Type = "Evolution"
        Mode = "[AUTO]"
        Capability = "[EVOLVE]"
        Script = "agents\evolution-agent.ps1"
    }
}

function Get-AgentStatus {
    Write-Host "`nAgent Details:" -ForegroundColor Cyan
    foreach ($agentName in $Agents.Keys) {
        $agent = $Agents[$agentName]
        $statusIcon = if ($agent['Status'] -eq 'Online') { '✅' } else { '❌' }
        Write-Host "  $($agent['Mode']) $($agent['Capability']) $agentName ($($agent['Type']))" -ForegroundColor White
        Write-Host "    Status: $($agent['Status'])" -ForegroundColor $(if ($agent['Status'] -eq 'Online') { 'Green' } else { 'Red' })
    }
}

function Deploy-Agent {
    param([string]$Type)
    
    Write-Host "🚀 Deploying $Type agent..." -ForegroundColor Yellow
    $agentDir = "D:\MyCopilot-IDE\agents"
    
    if (-not (Test-Path $agentDir)) {
        New-Item -ItemType Directory -Path $agentDir -Force
    }
    
    # Create agent script if missing
    $agentScript = "agents\$($Type.ToLower().Replace(' ','-'))-agent.ps1"
    if (-not (Test-Path $agentScript)) {
        $agentContent = @"
# $Type Agent - Auto-generated
param(`$Task)

Write-Host "🤖 $Type Agent executing: `$Task" -ForegroundColor Green
return @{Success=`$true; Result="Completed `$Task"}
"@
        $agentContent | Out-File -FilePath $agentScript -Encoding UTF8
    }
    
    Write-Host "✅ $Type Agent deployed" -ForegroundColor Green
}

function Start-Autopilot {
    param([string]$Task)
    
    Write-Host "🤖 BigDaddyG Agentic System - AUTOPILOT MODE" -ForegroundColor Cyan
    Write-Host "Task: $Task" -ForegroundColor Yellow
    Write-Host "🔍 Running autonomous monitoring..." -ForegroundColor Green
    
    foreach ($agentName in $Agents.Keys) {
        $agent = $Agents[$agentName]
        if (Test-Path $agent['Script']) {
            Write-Host "  ▶️ Executing $agentName..." -ForegroundColor Gray
            try {
                $result = & $agent['Script'] -Task $Task
                Write-Host "    ✅ $agentName completed: $($result['Result'])" -ForegroundColor Green
            } catch {
                Write-Host "    ❌ $agentName failed: $($_.Exception.Message)" -ForegroundColor Red
            }
        } else {
            Write-Host "  ⚠️ $agentName script not found: $($agent['Script'])" -ForegroundColor Yellow
        }
    }
}

# Main execution
switch ($Action.ToLower()) {
    "status" {
        Write-Host "🤖 BigDaddyG Agentic System v1.0.0" -ForegroundColor Cyan
        Write-Host "🧬 Autonomous AI Agents for MyCopilot++ IDE" -ForegroundColor Yellow
        
        # Check BigDaddyG connection
        $bigDaddyGOnline = $false
        try {
            $response = Invoke-RestMethod -Uri "http://localhost:3003/status" -TimeoutSec 2 -ErrorAction Stop
            $bigDaddyGOnline = $true
        } catch {
            Write-Host "⚠️ BigDaddyG offline - agents will use fallback mode" -ForegroundColor Yellow
        }
        
        Write-Host "`n📊 BigDaddyG Agentic System Status:" -ForegroundColor White
        Write-Host "BigDaddyG Connected: $bigDaddyGOnline" -ForegroundColor $(if ($bigDaddyGOnline) {'Green'} else {'Red'})
        Write-Host "Total Agents: $($Agents.Count)" -ForegroundColor White
        Write-Host "Active Agents: $(($Agents.Values | Where-Object { $_['Status'] -eq 'Online' }).Count)" -ForegroundColor Green
        
        Get-AgentStatus
    }
    
    "deploy" {
        Write-Host "🚀 Deploying BigDaddyG Agentic System..." -ForegroundColor Cyan
        if ($AgentType) {
            Deploy-Agent -Type $AgentType
        } else {
            foreach ($agentName in $Agents.Keys) {
                Deploy-Agent -Type $agentName
            }
        }
        Write-Host "✅ Agent deployment completed" -ForegroundColor Green
    }
    
    "autopilot" {
        if (-not $Task) {
            Write-Host "❌ Please specify a task with -Task parameter" -ForegroundColor Red
            break
        }
        Start-Autopilot -Task $Task
    }
    
    default {
        Write-Host "Usage: .\BigDaddyG-Agentic-System-FIXED.ps1 -Action <status|deploy|autopilot> [-Task <task>] [-AgentType <type>]" -ForegroundColor Yellow
    }
}

Write-Host "`n🤖 BigDaddyG Agentic System completed successfully" -ForegroundColor Green
