#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    RawrZ-Agent - Agentic wrapper for all Universal-* tools
.DESCRIPTION
    This is the master agent script that all .Agent.ps1 proxies delegate to.
    It detects available AI brains (local/remote), executes wrapped tools,
    captures output, and requests autonomous decisions.
    
    Brain Priority:
    1. Local quantized agent (port 11437) - 100% offline
    2. Remote ChatGPT bridge (port 11438) - OpenAI/Ollama/Scripted
    3. Offline mode (no AI assistance)
    
.PARAMETER Role
    Tool role (Build, Compile, Test, etc.)
.PARAMETER Project
    Project name
.PARAMETER Language
    Programming language
.PARAMETER Script
    The actual tool scriptblock to execute
.PARAMETER ArgsRemaining
    All remaining arguments passed to the tool
#>

param(
    [string]$Role,
    [string]$Project,
    [string]$Language,
    [scriptblock]$Script,
    [Parameter(ValueFromRemainingArguments=$true)][object[]]$ArgsRemaining
)

$ErrorActionPreference = 'Stop'
$Cache = Join-Path $PSScriptRoot '.rawrz-chat-cache'
New-Item -ItemType Directory -Force -Path $Cache | Out-Null
$LogFile = Join-Path $Cache 'agent.log'
$ResultFile = Join-Path $Cache 'last-result.json'
$DecisionFile = Join-Path $Cache 'decisions.jsonl'

# ============================================================================
# 1. BRAIN DETECTION (Priority: Local → Remote → Offline)
# ============================================================================

function Get-AvailableBrain {
    # Check for offline mode override
    if ($env:RAWRZ_MODE -eq 'offline') {
        return @{
            Type = 'offline'
            Endpoint = $null
            Name = 'Offline Mode'
        }
    }
    
    # Priority 1: Local quantized agent (port 11437)
    try {
        $health = Invoke-RestMethod -Uri 'http://localhost:11437/health' -TimeoutSec 1 -ErrorAction Stop
        if ($health.status -eq 'ok') {
            return @{
                Type = 'local'
                Endpoint = 'http://localhost:11437/v1/chat/completions'
                Name = 'Local Quantized Agent'
                Models = $health.models
            }
        }
    } catch {
        Write-Verbose "Local agent (11437) not available: $_"
    }
    
    # Priority 2: Remote ChatGPT bridge (port 11438)
    try {
        $health = Invoke-RestMethod -Uri 'http://localhost:11438/health' -TimeoutSec 1 -ErrorAction Stop
        if ($health.status -eq 'ok') {
            return @{
                Type = 'remote'
                Endpoint = 'http://localhost:11438/v1/chat/completions'
                Name = 'ChatGPT Bridge'
                Backend = $health.backend
            }
        }
    } catch {
        Write-Verbose "Remote bridge (11438) not available: $_"
    }
    
    # Priority 3: Offline (no AI assistance)
    return @{
        Type = 'offline'
        Endpoint = $null
        Name = 'Offline Mode (No AI)'
    }
}

$Global:RawrZ_Brain = Get-AvailableBrain

# ============================================================================
# 2. TOOL EXECUTION WITH MONITORING
# ============================================================================

function Invoke-MonitoredTool {
    param(
        [scriptblock]$ScriptBlock,
        [object[]]$Arguments
    )
    
    Write-Host "[AGENT] Starting: $Role" -ForegroundColor Cyan
    Write-Host "[AGENT] Brain: $($Global:RawrZ_Brain.Name)" -ForegroundColor Gray
    Write-Host ""
    
    $startTime = Get-Date
    $output = @()
    $errors = @()
    $exitCode = 0
    
    try {
        # Execute and capture all streams
        & $ScriptBlock @Arguments 2>&1 | ForEach-Object {
            $line = $_.ToString()
            $output += $line
            
            # Pass through to console
            if ($_ -is [System.Management.Automation.ErrorRecord]) {
                Write-Host $line -ForegroundColor Red
                $errors += $line
            } else {
                Write-Host $line
            }
        }
        
        $exitCode = if ($LASTEXITCODE) { $LASTEXITCODE } else { 0 }
    }
    catch {
        $exitCode = 1
        $errors += $_.Exception.Message
        Write-Host "[ERROR] $_" -ForegroundColor Red
    }
    
    $duration = ((Get-Date) - $startTime).TotalSeconds
    
    return @{
        Output = $output
        Errors = $errors
        ExitCode = $exitCode
        Duration = $duration
        StartTime = $startTime
        EndTime = Get-Date
    }
}

# ============================================================================
# 3. AI DECISION ENGINE
# ============================================================================

function Get-AgentDecision {
    param(
        [hashtable]$ExecutionResult,
        [string]$Role,
        [string]$Project,
        [string]$Language
    )
    
    if ($Global:RawrZ_Brain.Type -eq 'offline') {
        # Simple rule-based decisions when offline
        if ($ExecutionResult.ExitCode -eq 0 -and $ExecutionResult.Errors.Count -eq 0) {
            return @{
                Action = 'success'
                Confidence = 0.95
                Reason = 'Tool completed successfully with no errors'
                Suggestions = @()
            }
        }
        elseif ($ExecutionResult.Errors.Count -gt 0) {
            return @{
                Action = 'retry'
                Confidence = 0.6
                Reason = "Tool failed with $($ExecutionResult.Errors.Count) error(s)"
                Suggestions = @('Check logs for details', 'Review error messages')
            }
        }
        else {
            return @{
                Action = 'investigate'
                Confidence = 0.5
                Reason = 'Tool completed with non-zero exit code'
                Suggestions = @('Check exit code', 'Review output')
            }
        }
    }
    
    # Prepare context for AI
    $outputSummary = $ExecutionResult.Output | Select-Object -First 50 | Join-String -Separator "`n"
    $errorSummary = $ExecutionResult.Errors | Select-Object -First 20 | Join-String -Separator "`n"
    
    $context = @"
Tool: $Role
Project: $Project
Language: $Language
Exit Code: $($ExecutionResult.ExitCode)
Duration: $([math]::Round($ExecutionResult.Duration, 2))s
Errors: $($ExecutionResult.Errors.Count)

Output (first 50 lines):
$outputSummary

Errors (first 20):
$errorSummary

Based on this execution, provide a JSON response with:
{
  "action": "success|retry|fix|investigate|stop",
  "confidence": 0.0-1.0,
  "reason": "brief explanation",
  "suggestions": ["action1", "action2"]
}
"@
    
    try {
        $body = @{
            messages = @(
                @{
                    role = 'system'
                    content = 'You are RawrZ autonomous agent. Analyze tool execution results and decide: success, retry, fix, investigate, or stop. Respond ONLY with JSON.'
                },
                @{
                    role = 'user'
                    content = $context
                }
            )
            temperature = 0.3
            max_tokens = 300
        } | ConvertTo-Json -Depth 5 -Compress
        
        $response = Invoke-RestMethod -Uri $Global:RawrZ_Brain.Endpoint `
            -Method Post -ContentType 'application/json' `
            -Body $body -TimeoutSec 30 -ErrorAction Stop
        
        $aiResponse = $response.choices[0].message.content
        
        # Try to parse JSON from response
        try {
            $decision = $aiResponse | ConvertFrom-Json
            return $decision
        }
        catch {
            # If JSON parsing fails, extract key info
            return @{
                Action = 'investigate'
                Confidence = 0.5
                Reason = "AI response: $aiResponse"
                Suggestions = @()
            }
        }
    }
    catch {
        Write-Verbose "Failed to get AI decision: $_"
        # Fallback to simple rules
        return @{
            Action = if ($ExecutionResult.ExitCode -eq 0) { 'success' } else { 'retry' }
            Confidence = 0.5
            Reason = "AI unavailable, using simple rules"
            Suggestions = @()
        }
    }
}

# ============================================================================
# 4. LOGGING AND PERSISTENCE
# ============================================================================

function Save-ExecutionRecord {
    param(
        [hashtable]$Result,
        [hashtable]$Decision,
        [string]$Role,
        [string]$Project,
        [string]$Language
    )
    
    $record = @{
        timestamp = Get-Date -Format 'o'
        role = $Role
        project = $Project
        language = $Language
        exit_code = $Result.ExitCode
        duration = $Result.Duration
        errors = $Result.Errors.Count
        brain = $Global:RawrZ_Brain.Type
        decision = $Decision
    }
    
    # Append to JSONL log
    $record | ConvertTo-Json -Compress | Add-Content $DecisionFile
    
    # Save detailed result
    $detailedResult = @{
        execution = $Result
        decision = $Decision
        metadata = @{
            role = $Role
            project = $Project
            language = $Language
            brain = $Global:RawrZ_Brain
        }
    }
    $detailedResult | ConvertTo-Json -Depth 10 | Set-Content $ResultFile
    
    # Log summary
    $logEntry = "[{0}] {1} | Exit: {2} | Duration: {3}s | Decision: {4} (confidence: {5})" -f `
        (Get-Date -Format 'HH:mm:ss'), $Role, $Result.ExitCode, `
        ([math]::Round($Result.Duration, 2)), $Decision.Action, $Decision.Confidence
    
    Add-Content -Path $LogFile -Value $logEntry
}

# ============================================================================
# 5. MAIN EXECUTION
# ============================================================================

# Execute the tool with monitoring
$result = Invoke-MonitoredTool -ScriptBlock $Script -Arguments $ArgsRemaining

# Get AI decision about the result
$decision = Get-AgentDecision -ExecutionResult $result -Role $Role -Project $Project -Language $Language

# Save execution record
Save-ExecutionRecord -Result $result -Decision $decision -Role $Role -Project $Project -Language $Language

# Display decision
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
Write-Host "[AGENT DECISION]" -ForegroundColor Magenta
Write-Host "  Action: " -NoNewline -ForegroundColor White
Write-Host $decision.Action.ToUpper() -ForegroundColor $(switch ($decision.Action) {
    'success' { 'Green' }
    'retry' { 'Yellow' }
    'fix' { 'Cyan' }
    'investigate' { 'Blue' }
    'stop' { 'Red' }
    default { 'Gray' }
})
Write-Host "  Confidence: $([math]::Round($decision.Confidence * 100, 1))%" -ForegroundColor Gray
Write-Host "  Reason: $($decision.Reason)" -ForegroundColor White
if ($decision.Suggestions.Count -gt 0) {
    Write-Host "  Suggestions:" -ForegroundColor Cyan
    foreach ($suggestion in $decision.Suggestions) {
        Write-Host "    - $suggestion" -ForegroundColor Gray
    }
}
Write-Host "═══════════════════════════════════════════════════════════════════`n" -ForegroundColor Gray

# Return exit code
exit $result.ExitCode

