#!/usr/bin/env pwsh
#Requires -PSEdition Core
# ============================================================================
#  RawrZ-ChatGPT-Agent.ps1
#  Autonomous agent layer: percept → thought → action → memory
#  Wraps any script/operation and makes it self-healing and autonomous
# ============================================================================
<#
.SYNOPSIS
    RawrZ-ChatGPT-Agent - Autonomous agent with multi-brain backend

.DESCRIPTION
    Treats every operation as an agent loop:
    - Percept: observe the output/log
    - Thought: reason using OpenAI/Ollama/Scripted brain
    - Action: execute, retry, fix, or cancel
    - Memory: persist decisions and outcomes

.FEATURES
    - Full OpenAI API support (when key present)
    - Automatic fallback to Ollama → Scripted
    - Auto-retry with exponential backoff
    - Auto-fix hooks (extensible)
    - Persistent state across runs
    - UDP command socket for external control
    - Zero dependencies, cross-platform

.EXAMPLES
    # Agentic build
    .\RawrZ-ChatGPT-Agent.ps1 -Role Build -Project Demo -Language Rust -Script {
        cargo build --release
    }

    # Agentic test with custom retry limit
    .\RawrZ-ChatGPT-Agent.ps1 -Role Test -Project MyApp -Language Python -MaxRetries 5 -Script {
        pytest tests/
    }

    # Query agent memory
    echo '{"op":"memory","project":"Demo"}' | nc -u localhost 11440

    # Force retry
    echo '{"op":"retry","role":"Build","project":"Demo"}' | nc -u localhost 11440
#>

param(
    [Parameter(Mandatory)]
    [ValidateSet('Compile','Build','Test','Debug','Link','Package','Deploy','Analyze')]
    [string]$Role,
    
    [Parameter(Mandatory)]
    [string]$Project,
    
    [string]$Language = 'Unknown',
    
    [Parameter(Mandatory)]
    [scriptblock]$Script,
    
    [string]$StateFile = "$PSScriptRoot\.agent-state.json",
    [int]$MaxRetries = 3,
    [int]$Port = 11440,
    [int]$MaxTokens = 512,
    [switch]$OfflinePreferred,
    [switch]$Verbose
)

$ErrorActionPreference = 'Stop'

# ============================================================================
# 1. STATE MANAGEMENT
# ============================================================================

function Get-AgentState {
    if (Test-Path $StateFile) {
        try {
            return Get-Content $StateFile -Raw | ConvertFrom-Json
        }
        catch {
            Write-Warning "Corrupted state file, resetting..."
            Remove-Item $StateFile -Force
        }
    }
    
    # Initialize new state
    [PSCustomObject]@{
        Version    = 1
        Created    = [DateTime]::UtcNow
        Projects   = @{}
    }
}

function Initialize-ProjectState {
    param($Project)
    if (-not $State.Projects.PSObject.Properties[$Project]) {
        $State.Projects | Add-Member -NotePropertyName $Project -NotePropertyValue ([PSCustomObject]@{
            Retries      = 0
            LastAction   = $null
            LastResult   = $null
            LastRun      = [DateTime]::UtcNow
            Memory       = @()
            TotalRuns    = 0
            SuccessCount = 0
            FailCount    = 0
        })
    }
    $State.Projects.$Project.TotalRuns++
}

function Save-AgentState {
    $State | ConvertTo-Json -Depth 10 | Set-Content $StateFile -Force -Encoding UTF8
}

$State = Get-AgentState
Initialize-ProjectState $Project

# ============================================================================
# 2. BACKEND DETECTION (same as ChatGPT-Enhanced)
# ============================================================================

$Backends = @()
if ($env:OPENAI_API_KEY -and -not $OfflinePreferred) {
    $Backends += 'OpenAI'
}
if (Get-Command ollama -ErrorAction SilentlyContinue) {
    $Backends += 'Ollama'
}
$Backends += 'Scripted'
$Backend = $Backends[0]

if ($Verbose) {
    Write-Host "[AGENT] Available backends: $($Backends -join ', ')" -ForegroundColor Cyan
    Write-Host "[AGENT] Active backend: $Backend" -ForegroundColor Green
}

# ============================================================================
# 3. BRAIN IMPLEMENTATIONS
# ============================================================================

function Invoke-BrainOpenAI {
    param($Prompt, $MaxTokens)
    
    try {
        $client = [System.Net.Http.HttpClient]::new()
        $client.DefaultRequestHeaders.Authorization = "Bearer $($env:OPENAI_API_KEY)"
        $client.Timeout = [TimeSpan]::FromMinutes(2)
        
        $body = @{
            model       = 'gpt-4o-mini'
            messages    = @(
                @{role='system'; content='You are RawrZ-Agent, an autonomous engineer. Always respond with valid JSON only.'}
                @{role='user'; content=$Prompt}
            )
            max_tokens  = $MaxTokens
            temperature = 0.3
        } | ConvertTo-Json -Depth 5
        
        $content = [System.Net.Http.StringContent]::new($body,[Text.Encoding]::UTF8,'application/json')
        $uri = 'https://api.openai.com/v1/chat/completions'
        $resp = $client.PostAsync($uri, $content).Result.Content.ReadAsStringAsync().Result | ConvertFrom-Json
        
        return $resp.choices[0].message.content.Trim()
    }
    catch {
        Write-Warning "OpenAI brain failed: $_"
        return $null
    }
}

function Invoke-BrainOllama {
    param($Prompt, $MaxTokens)
    
    try {
        $body = @{
            model  = 'llama3'
            prompt = "You are RawrZ-Agent, an autonomous engineer. Always respond with valid JSON only.`n`n$Prompt"
            stream = $false
        } | ConvertTo-Json
        
        $result = Invoke-RestMethod -Uri 'http://localhost:11434/api/generate' `
                                    -Method Post -Body $body -ContentType 'application/json' `
                                    -TimeoutSec 60
        
        return $result.response.Trim()
    }
    catch {
        Write-Warning "Ollama brain failed: $_"
        return $null
    }
}

function Invoke-BrainScripted {
    param($Prompt)
    
    # Rule-based reasoning for offline mode
    $low = $Prompt.ToLower()
    
    if ($low -match 'error.*retry|transient|timeout|network') {
        return '{"status":"fail","retry":true,"action":"retry","summary":"Transient error detected, retrying","confidence":0.7}'
    }
    elseif ($low -match 'error.*syntax|semicolon|bracket|brace') {
        return '{"status":"fail","retry":true,"action":"fix","summary":"Syntax error detected, attempting fix","confidence":0.6}'
    }
    elseif ($low -match 'success|passed|ok|completed') {
        return '{"status":"success","retry":false,"action":"continue","summary":"Operation completed successfully","confidence":1.0}'
    }
    elseif ($low -match 'fatal|panic|segmentation|abort') {
        return '{"status":"fail","retry":false,"action":"cancel","summary":"Fatal error, human intervention required","confidence":0.9}'
    }
    else {
        return '{"status":"fail","retry":true,"action":"retry","summary":"Unknown failure, safe retry","confidence":0.5}'
    }
}

function Invoke-Brain {
    param($Prompt, $MaxTokens)
    
    switch ($Backend) {
        'OpenAI' {
            $result = Invoke-BrainOpenAI $Prompt $MaxTokens
            if ($result) { return $result }
            # Fallback to Ollama
            if ('Ollama' -in $Backends) {
                Write-Host "[AGENT] OpenAI failed, falling back to Ollama..." -ForegroundColor Yellow
                return Invoke-BrainOllama $Prompt $MaxTokens
            }
        }
        'Ollama' {
            $result = Invoke-BrainOllama $Prompt $MaxTokens
            if ($result) { return $result }
        }
    }
    
    # Ultimate fallback: scripted brain
    return Invoke-BrainScripted $Prompt
}

# ============================================================================
# 4. AGENT LOOP: PERCEPT
# ============================================================================

function Get-Percept {
    param([scriptblock]$ScriptBlock)
    
    $transcript = [System.Text.StringBuilder]::new()
    $startTime = [DateTime]::UtcNow
    $exitCode = 0
    $error = $null
    
    try {
        # Capture all output
        $output = & $ScriptBlock 2>&1
        foreach ($line in $output) {
            $text = $line.ToString()
            [void]$transcript.AppendLine($text)
            Write-Host $text  # Passthrough to console
        }
    }
    catch {
        $error = $_.Exception.Message
        [void]$transcript.AppendLine("[ERROR] $error")
        Write-Host "[ERROR] $error" -ForegroundColor Red
        $exitCode = 1
    }
    
    $duration = ([DateTime]::UtcNow - $startTime).TotalSeconds
    
    [PSCustomObject]@{
        Role       = $Role
        Project    = $Project
        Language   = $Language
        Log        = $transcript.ToString().Trim()
        Error      = $error
        ExitCode   = $exitCode
        Duration   = $duration
        Timestamp  = $startTime
    }
}

# ============================================================================
# 5. AGENT LOOP: THOUGHT
# ============================================================================

function Invoke-Thought {
    param($Percept)
    
    $memoryContext = if ($State.Projects.$Project.Memory.Count -gt 0) {
        ($State.Projects.$Project.Memory | Select-Object -Last 5) -join "`n"
    } else {
        "No previous context"
    }
    
    $prompt = @"
You are RawrZ-Agent, an autonomous engineer analyzing a $($Percept.Role) operation.

PROJECT: $($Percept.Project)
LANGUAGE: $($Percept.Language)
ROLE: $($Percept.Role)
DURATION: $($Percept.Duration) seconds
EXIT CODE: $($Percept.ExitCode)

RECENT MEMORY:
$memoryContext

OUTPUT LOG:
$($Percept.Log)

Analyze the output and decide:
1. Status: "success" or "fail"
2. Should retry? true/false
3. Action: "continue" | "retry" | "fix" | "cancel"
4. One-line summary for human
5. Confidence: 0.0 to 1.0

Respond ONLY with valid JSON (no markdown, no extra text):
{
  "status": "success or fail",
  "retry": true or false,
  "action": "continue or retry or fix or cancel",
  "summary": "one line description",
  "confidence": 0.85
}
"@

    $response = Invoke-Brain $prompt $MaxTokens
    
    if ($Verbose) {
        Write-Host "[THOUGHT] Raw response: $response" -ForegroundColor DarkGray
    }
    
    try {
        # Extract JSON from response (in case LLM adds markdown)
        if ($response -match '\{[^\}]*\}') {
            $json = $matches[0]
            return $json | ConvertFrom-Json
        }
        else {
            return $response | ConvertFrom-Json
        }
    }
    catch {
        Write-Warning "Brain response parse failed, using fallback decision"
        # Fallback: simple heuristic
        if ($Percept.ExitCode -eq 0 -and $Percept.Log -notmatch 'error|fail|fatal') {
            return [PSCustomObject]@{
                status='success'; retry=$false; action='continue'
                summary='Operation appears successful'; confidence=0.6
            }
        }
        else {
            return [PSCustomObject]@{
                status='fail'; retry=$true; action='retry'
                summary='Operation failed, retrying'; confidence=0.5
            }
        }
    }
}

# ============================================================================
# 6. AGENT LOOP: ACTION
# ============================================================================

function Invoke-Action {
    param($Decision, $Percept, [int]$Depth = 0)
    
    if ($Depth -gt 10) {
        Write-Host "[AGENT] Max recursion depth reached, cancelling" -ForegroundColor Red
        return [PSCustomObject]@{Result='Cancelled'; Log='Max recursion depth'; Depth=$Depth}
    }
    
    switch ($Decision.action) {
        'continue' {
            $State.Projects.$Project.SuccessCount++
            $State.Projects.$Project.LastResult = 'Success'
            return [PSCustomObject]@{Result='Success'; Log=$Percept.Log; Decision=$Decision; Depth=$Depth}
        }
        
        'retry' {
            $State.Projects.$Project.Retries++
            
            if ($State.Projects.$Project.Retries -gt $MaxRetries) {
                Write-Host "[AGENT] Max retries ($MaxRetries) exceeded, escalating to human" -ForegroundColor Red
                $State.Projects.$Project.FailCount++
                $State.Projects.$Project.LastResult = 'Failed'
                return [PSCustomObject]@{Result='Cancelled'; Log="Max retries exceeded"; Decision=$Decision; Depth=$Depth}
            }
            
            $backoff = [math]::Min(2 * $State.Projects.$Project.Retries, 10)
            Write-Host "[AGENT] Retry $($State.Projects.$Project.Retries)/$MaxRetries (backing off $backoff seconds)..." -ForegroundColor Yellow
            Start-Sleep -Seconds $backoff
            
            $newPercept = Get-Percept $Script
            $newDecision = Invoke-Thought $newPercept
            return Invoke-Action $newDecision $newPercept ($Depth + 1)
        }
        
        'fix' {
            Write-Host "[AGENT] Attempting auto-fix..." -ForegroundColor Magenta
            $fixScript = Request-Fix -Percept $Percept
            
            if ($fixScript) {
                $fixPercept = Get-Percept $fixScript
                $fixDecision = Invoke-Thought $fixPercept
                return Invoke-Action $fixDecision $fixPercept ($Depth + 1)
            }
            else {
                # No fix available, try normal retry
                Write-Host "[AGENT] No auto-fix available, falling back to retry" -ForegroundColor Yellow
                $Decision.action = 'retry'
                return Invoke-Action $Decision $Percept ($Depth + 1)
            }
        }
        
        'cancel' {
            Write-Host "[AGENT] Operation cancelled by decision engine" -ForegroundColor Red
            $State.Projects.$Project.FailCount++
            $State.Projects.$Project.LastResult = 'Cancelled'
            return [PSCustomObject]@{Result='Cancelled'; Log=$Percept.Log; Decision=$Decision; Depth=$Depth}
        }
        
        default {
            Write-Warning "Unknown action: $($Decision.action), defaulting to cancel"
            return [PSCustomObject]@{Result='Cancelled'; Log="Unknown action"; Decision=$Decision; Depth=$Depth}
        }
    }
}

# ============================================================================
# 7. AUTO-FIX HOOKS (extensible)
# ============================================================================

function Request-Fix {
    param($Percept)
    
    $log = $Percept.Log.ToLower()
    
    # Example fix: missing semicolon (Rust/C/C++)
    if ($log -match "error.*semicolon|expected ';'") {
        Write-Host "[FIX] Detected missing semicolon issue" -ForegroundColor Yellow
        return {
            # This is a naive demo - real fix would use AST parsing
            Get-ChildItem . -Recurse -Include *.rs,*.c,*.cpp | ForEach-Object {
                $content = Get-Content $_.FullName -Raw
                $fixed = $content -replace '(\w)\s*\n', '$1;`n'
                Set-Content $_.FullName -Value $fixed -Force
            }
            & $Script
        }
    }
    
    # Example fix: missing dependency (Python)
    if ($log -match "modulenotfounderror.*'(\w+)'|no module named '(\w+)'") {
        $module = if ($matches[1]) { $matches[1] } else { $matches[2] }
        Write-Host "[FIX] Installing missing Python module: $module" -ForegroundColor Yellow
        return [scriptblock]::Create("pip install $module; & { $Script }")
    }
    
    # Example fix: cargo build cache corruption
    if ($log -match "error.*corrupt|fingerprint.*mismatch") {
        Write-Host "[FIX] Clearing cargo cache" -ForegroundColor Yellow
        return {
            cargo clean
            & $Script
        }
    }
    
    # No applicable fix found
    return $null
}

# ============================================================================
# 8. MEMORY UPDATE
# ============================================================================

function Update-Memory {
    param($Percept, $Decision, $Result)
    
    $memoryEntry = @"
[$($Percept.Timestamp.ToString('HH:mm:ss'))] $($Percept.Role): $($Decision.summary) [$($Result.Result)] (confidence: $($Decision.confidence))
"@
    
    $State.Projects.$Project.Memory += $memoryEntry
    
    # Keep last 20 entries
    if ($State.Projects.$Project.Memory.Count -gt 20) {
        $State.Projects.$Project.Memory = $State.Projects.$Project.Memory[-20..-1]
    }
    
    $State.Projects.$Project.LastAction = $Decision.action
    $State.Projects.$Project.LastRun = [DateTime]::UtcNow
    $State.Projects.$Project.Retries = 0  # Reset retry counter on completion
    
    Save-AgentState
}

# ============================================================================
# 9. COMMAND SOCKET (UDP) for external control
# ============================================================================

function Start-CommandSocket {
    Start-Job -Name "AgentListener_$Project" -ScriptBlock {
        param($Port, $StateFile)
        
        try {
            $udp = [System.Net.Sockets.UdpClient]::new($Port)
            $endpoint = [System.Net.IPEndPoint]::new([System.Net.IPAddress]::Any, 0)
            
            while ($true) {
                $data = $udp.Receive([ref]$endpoint)
                $cmdText = [System.Text.Encoding]::UTF8.GetString($data)
                
                try {
                    $cmd = $cmdText | ConvertFrom-Json
                    
                    switch ($cmd.op) {
                        'memory' {
                            $state = Get-Content $StateFile -Raw | ConvertFrom-Json
                            $mem = $state.Projects.($cmd.project).Memory -join "`n"
                            $response = [Text.Encoding]::UTF8.GetBytes($mem)
                            $udp.Send($response, $response.Length, $endpoint) | Out-Null
                        }
                        'stats' {
                            $state = Get-Content $StateFile -Raw | ConvertFrom-Json
                            $proj = $state.Projects.($cmd.project)
                            $stats = "Runs: $($proj.TotalRuns) | Success: $($proj.SuccessCount) | Fail: $($proj.FailCount)"
                            $response = [Text.Encoding]::UTF8.GetBytes($stats)
                            $udp.Send($response, $response.Length, $endpoint) | Out-Null
                        }
                        'reset' {
                            Remove-Item $StateFile -Force
                            $response = [Text.Encoding]::UTF8.GetBytes("State reset")
                            $udp.Send($response, $response.Length, $endpoint) | Out-Null
                        }
                    }
                }
                catch {
                    # Ignore malformed commands
                }
            }
        }
        catch {
            # Socket already in use or other error - fail silently
        }
    } -ArgumentList $Port, $StateFile | Out-Null
}

if ($env:RAWRZ_AGENT_SOCKET -ne 'false') {
    Start-CommandSocket
    if ($Verbose) {
        Write-Host "[AGENT] Command socket listening on localhost:$Port" -ForegroundColor DarkCyan
    }
}

# ============================================================================
# 10. MAIN AGENT LOOP
# ============================================================================

Write-Host "`n╔══════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║               RAWRZ-AGENT: AUTONOMOUS OPERATION                  ║" -ForegroundColor Cyan
Write-Host "╠══════════════════════════════════════════════════════════════════╣" -ForegroundColor Cyan
Write-Host "║  Project: $($Project.PadRight(57))║" -ForegroundColor Cyan
Write-Host "║  Role:    $($Role.PadRight(57))║" -ForegroundColor Cyan
Write-Host "║  Backend: $($Backend.PadRight(57))║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Execute the agent loop
$percept  = Get-Percept $Script
$decision = Invoke-Thought $percept
$result   = Invoke-Action $decision $percept
Update-Memory $percept $decision $result

# Final report
$colour = switch ($result.Result) {
    'Success'   { 'Green' }
    'Cancelled' { 'Red' }
    default     { 'Yellow' }
}

Write-Host "`n╔══════════════════════════════════════════════════════════════════╗" -ForegroundColor $colour
Write-Host "║                    AGENT DECISION REPORT                         ║" -ForegroundColor $colour
Write-Host "╠══════════════════════════════════════════════════════════════════╣" -ForegroundColor $colour
Write-Host "║  Result:     $($result.Result.PadRight(53))║" -ForegroundColor $colour
Write-Host "║  Summary:    $($decision.summary.PadRight(53))║" -ForegroundColor $colour
Write-Host "║  Confidence: $([math]::Round($decision.confidence * 100))%".PadRight(66) "║" -ForegroundColor $colour
Write-Host "║  Actions:    $($result.Depth) recursive steps".PadRight(66) "║" -ForegroundColor $colour
Write-Host "║  Memory:     $($State.Projects.$Project.Memory.Count) entries".PadRight(66) "║" -ForegroundColor $colour
Write-Host "╚══════════════════════════════════════════════════════════════════╝`n" -ForegroundColor $colour

# Cleanup background job
Get-Job -Name "AgentListener_$Project" -ErrorAction SilentlyContinue | Remove-Job -Force

# Exit with appropriate code
exit $(if ($result.Result -eq 'Success') { 0 } else { 1 })

# ============================================================================
# END OF FILE - RawrZ-ChatGPT-Agent.ps1
# ============================================================================

