#!/usr/bin/env pwsh
#Requires -PSEdition Core
# ============================================================================
#  RawrZ-ChatGPT-Agent.ps1 (Integrated Super-Agent Edition)
#  Autonomous agent layer: percept → thought → action → memory
#  Auto-detects quantized super-agent (port 11437) → OpenAI → Ollama → Scripted
# ============================================================================
<#
.SYNOPSIS
    RawrZ-ChatGPT-Agent - Autonomous agent with multi-brain backend

.DESCRIPTION
    Treats every operation as an agent loop:
    - Percept: observe the output/log
    - Thought: reason using best available brain
    - Action: execute, retry, fix, or cancel
    - Memory: persist decisions and outcomes

.BRAIN SELECTION (automatic cascade)
    1. Local quantized super-agent (port 11437) - 100% offline, fast
    2. OpenAI GPT-4o-mini (if API key present)
    3. Ollama Llama3 (if running locally)
    4. Scripted rules (always available, deterministic)

.OFFLINE MODE
    Set $env:RAWRZ_MODE = "offline" to force local/scripted only

.EXAMPLES
    # Agentic build (auto-detects best brain)
    .\RawrZ-ChatGPT-Agent.ps1 -Role Build -Project Demo -Language Rust -Script {
        cargo build --release
    }

    # Force offline mode
    $env:RAWRZ_MODE = "offline"
    .\RawrZ-ChatGPT-Agent.ps1 -Role Build -Project Demo -Language Rust -Script {
        cargo build --release
    }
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
    
    [string]$CacheRoot = "$PSScriptRoot\.rawrz-chat-cache",
    [string]$StateFile,
    [int]$MaxRetries = 3,
    [int]$Port = 11440,
    [int]$MaxTokens = 512,
    [switch]$OfflinePreferred,
    [switch]$Verbose
)

$ErrorActionPreference = 'Stop'

# ============================================================================
# 0. UNIFIED STATE MANAGEMENT (single cache root)
# ============================================================================

# Ensure cache directory exists
New-Item -ItemType Directory -Force -Path $CacheRoot | Out-Null

# State file defaults to cache root if not specified
if (-not $StateFile) {
    $StateFile = Join-Path $CacheRoot 'agent-state.json'
}

# ============================================================================
# 1. BRAIN DETECTION & SELECTION
# ============================================================================

$Global:RawrZ_Brain = $null
$Global:RawrZ_Endpoint = $null

function Test-BrainAvailability {
    $availableBrains = @()
    
    # Check offline mode environment variable
    $offlineMode = $env:RAWRZ_MODE -eq 'offline' -or $OfflinePreferred
    
    if (-not $offlineMode) {
        # 1. Check for local quantized super-agent (port 11437)
        try {
            $health = Invoke-RestMethod -Uri 'http://localhost:11437/health' -TimeoutSec 1 -ErrorAction Stop
            if ($health.status -eq 'ok') {
                $availableBrains += @{
                    Name     = 'SuperAgent'
                    Priority = 1
                    Endpoint = 'http://localhost:11437/v1/chat/completions'
                    Type     = 'Local'
                }
                if ($Verbose) {
                    Write-Host "[Brain] Detected local quantized super-agent (port 11437)" -ForegroundColor Green
                }
            }
        }
        catch {
            if ($Verbose) {
                Write-Host "[Brain] Local super-agent not available (port 11437)" -ForegroundColor DarkGray
            }
        }
        
        # 2. Check for OpenAI API key
        if ($env:OPENAI_API_KEY) {
            $availableBrains += @{
                Name     = 'OpenAI'
                Priority = 2
                Endpoint = 'https://api.openai.com/v1/chat/completions'
                Type     = 'Cloud'
            }
            if ($Verbose) {
                Write-Host "[Brain] OpenAI API key detected" -ForegroundColor Green
            }
        }
        
        # 3. Check for Ollama
        if (Get-Command ollama -ErrorAction SilentlyContinue) {
            try {
                $null = & ollama list 2>&1
                $availableBrains += @{
                    Name     = 'Ollama'
                    Priority = 3
                    Endpoint = 'http://localhost:11434/api/generate'
                    Type     = 'Local'
                }
                if ($Verbose) {
                    Write-Host "[Brain] Ollama detected" -ForegroundColor Green
                }
            }
            catch {
                if ($Verbose) {
                    Write-Host "[Brain] Ollama not running" -ForegroundColor DarkGray
                }
            }
        }
    }
    
    # 4. Scripted brain (always available)
    $availableBrains += @{
        Name     = 'Scripted'
        Priority = 999
        Endpoint = 'local://scripted'
        Type     = 'Local'
    }
    
    # Select best available brain (lowest priority number)
    $selectedBrain = $availableBrains | Sort-Object Priority | Select-Object -First 1
    
    $Global:RawrZ_Brain = $selectedBrain.Name
    $Global:RawrZ_Endpoint = $selectedBrain.Endpoint
    
    return $selectedBrain
}

$selectedBrain = Test-BrainAvailability

if ($Verbose -or -not $Script) {
    Write-Host "[Brain] Selected: $($selectedBrain.Name) ($($selectedBrain.Type))" -ForegroundColor Cyan
    Write-Host "[Brain] Endpoint: $($selectedBrain.Endpoint)" -ForegroundColor Gray
}

# ============================================================================
# 2. STATE MANAGEMENT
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
# 3. BRAIN IMPLEMENTATIONS
# ============================================================================

function Invoke-BrainSuperAgent {
    param($Prompt, $MaxTokens)
    
    try {
        $body = @{
            model    = 'super-agent'
            messages = @(
                @{role='system'; content='You are RawrZ-Agent, an autonomous engineer. Always respond with valid JSON only.'}
                @{role='user'; content=$Prompt}
            )
            max_tokens = $MaxTokens
        } | ConvertTo-Json -Depth 5
        
        $response = Invoke-RestMethod -Uri $Global:RawrZ_Endpoint `
                                      -Method Post `
                                      -Body $body `
                                      -ContentType 'application/json' `
                                      -TimeoutSec 30
        
        return $response.choices[0].message.content.Trim()
    }
    catch {
        Write-Warning "Super-agent brain failed: $_"
        return $null
    }
}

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
    
    # Try primary brain
    $result = switch ($Global:RawrZ_Brain) {
        'SuperAgent' { Invoke-BrainSuperAgent $Prompt $MaxTokens }
        'OpenAI'     { Invoke-BrainOpenAI $Prompt $MaxTokens }
        'Ollama'     { Invoke-BrainOllama $Prompt $MaxTokens }
        'Scripted'   { Invoke-BrainScripted $Prompt }
        default      { Invoke-BrainScripted $Prompt }
    }
    
    # If primary failed, cascade through fallbacks
    if (-not $result) {
        if ($Verbose) {
            Write-Host "[Brain] Primary brain ($Global:RawrZ_Brain) failed, trying fallback..." -ForegroundColor Yellow
        }
        
        # Try next available brain
        if ($Global:RawrZ_Brain -eq 'SuperAgent' -and $env:OPENAI_API_KEY) {
            $result = Invoke-BrainOpenAI $Prompt $MaxTokens
        }
        elseif ($Global:RawrZ_Brain -in @('SuperAgent','OpenAI') -and (Get-Command ollama -ErrorAction SilentlyContinue)) {
            $result = Invoke-BrainOllama $Prompt $MaxTokens
        }
        
        # Ultimate fallback: scripted
        if (-not $result) {
            if ($Verbose) {
                Write-Host "[Brain] All advanced brains failed, using scripted fallback" -ForegroundColor Yellow
            }
            $result = Invoke-BrainScripted $Prompt
        }
    }
    
    return $result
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
[$($Percept.Timestamp.ToString('HH:mm:ss'))] $($Percept.Role): $($Decision.summary) [$($Result.Result)] (confidence: $($Decision.confidence), brain: $Global:RawrZ_Brain)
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
Write-Host "║  Brain:   $($Global:RawrZ_Brain.PadRight(57))║" -ForegroundColor Cyan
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
Write-Host "║  Brain:      $($Global:RawrZ_Brain.PadRight(53))║" -ForegroundColor $colour
Write-Host "║  Actions:    $($result.Depth) recursive steps".PadRight(66) "║" -ForegroundColor $colour
Write-Host "║  Memory:     $($State.Projects.$Project.Memory.Count) entries".PadRight(66) "║" -ForegroundColor $colour
Write-Host "╚══════════════════════════════════════════════════════════════════╝`n" -ForegroundColor $colour

# Cleanup background job
Get-Job -Name "AgentListener_$Project" -ErrorAction SilentlyContinue | Remove-Job -Force

# Exit with appropriate code
exit $(if ($result.Result -eq 'Success') { 0 } else { 1 })

# ============================================================================
# END OF FILE - RawrZ-ChatGPT-Agent-Integrated.ps1
# ============================================================================

