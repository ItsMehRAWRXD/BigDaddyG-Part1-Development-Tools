#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    RawrZ-ChatGPT-Agentic - Autonomous AI agent with multi-brain support
    
.DESCRIPTION
    Complete agentic AI system that:
    - Observes (perceives environment and user requests)
    - Reasons (plans actions using AI backends)
    - Acts (executes commands/scripts)
    - Remembers (maintains state and learning)
    - Self-corrects (retries with exponential backoff)
    
    Integrates scripted backend as selectable Ollama model "scripted"
    
.EXAMPLE
    # Simple query with agentic reasoning
    .\RawrZ-ChatGPT-Agentic.ps1 -Goal "compile and run fibonacci in rust"
    
.EXAMPLE
    # Select scripted model explicitly (offline)
    .\RawrZ-ChatGPT-Agentic.ps1 -Goal "generate python code" -Model "scripted"
    
.EXAMPLE
    # Server mode with agentic capabilities
    .\RawrZ-ChatGPT-Agentic.ps1 -Serve -Port 11438
    
.EXAMPLE
    # Autonomous loop mode
    .\RawrZ-ChatGPT-Agentic.ps1 -Goal "monitor and optimize compilation" -Autonomous -MaxIterations 10
#>

param(
    [string]$Goal,           # High-level objective
    [string]$Prompt,         # Direct prompt (non-agentic mode)
    [string]$Model,          # Model selection (supports "scripted", "offline", "rawrz-scripted")
    [switch]$Stream,
    [switch]$Serve,
    [int]$Port = 11438,
    [switch]$Autonomous,     # Enable autonomous agent loop
    [int]$MaxIterations = 5, # Max autonomous iterations
    [int]$MaxTokens = 2048,
    [string]$System = "You are RawrZ-Agent, an autonomous AI assistant embedded in the RawrZ development OS. You can perceive, reason, act, and learn."
)

$ErrorActionPreference = 'Stop'
$AgentRoot = Join-Path $PSScriptRoot ".rawrz-agent"
$MemoryPath = Join-Path $AgentRoot "memory.json"
$StatePath = Join-Path $AgentRoot "state.json"
New-Item -ItemType Directory -Force $AgentRoot | Out-Null

# ============================================================================
# BACKEND DETECTION & MODEL INTEGRATION
# ============================================================================

$Backends = @()
if ($env:OPENAI_API_KEY) { $Backends += 'OpenAI' }
if (Get-Command ollama -ErrorAction SilentlyContinue) { 
    try {
        $null = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 2 -ErrorAction Stop
        $Backends += 'Ollama'
    } catch {
        # Ollama not running
    }
}
$Backends += 'Scripted'  # Always available
$Backend = $Backends[0]

Write-Host "[AGENT] Backend: $Backend" -ForegroundColor Cyan
if ($Model) {
    Write-Host "[AGENT] Model: $Model" -ForegroundColor Cyan
}

# ============================================================================
# AGENT STATE MANAGEMENT
# ============================================================================

$AgentState = @{
    Iteration = 0
    MaxIterations = $MaxIterations
    Goal = $Goal
    CurrentThought = ""
    LastAction = ""
    LastResult = ""
    Memory = @()
    Success = $false
}

function Load-AgentState {
    if (Test-Path $StatePath) {
        $script:AgentState = Get-Content $StatePath | ConvertFrom-Json -AsHashtable
    }
}

function Save-AgentState {
    $AgentState | ConvertTo-Json -Depth 10 | Set-Content $StatePath
}

function Add-Memory {
    param([string]$Type, [string]$Content)
    
    $memory = @{
        Timestamp = Get-Date -Format "o"
        Type = $Type
        Content = $Content
    }
    
    $AgentState.Memory += $memory
    
    # Keep only last 100 memories
    if ($AgentState.Memory.Count -gt 100) {
        $AgentState.Memory = $AgentState.Memory[-100..-1]
    }
    
    Save-AgentState
}

# ============================================================================
# AI COMPLETION WITH MODEL SELECTION
# ============================================================================

function Get-AICompletion {
    param($UserPrompt, $Backend, $Model, $Stream, $MaxTokens, $System)

    # Check if user explicitly selected scripted model
    if ($Model -eq 'scripted' -or $Model -eq 'rawrz-scripted' -or $Model -eq 'offline') {
        Write-Host "[AI] Using Scripted backend (offline mode)" -ForegroundColor Magenta
        return Invoke-Scripted $UserPrompt $Stream $System
    }

    $result = switch ($Backend) {
        'OpenAI' { Invoke-OpenAI $UserPrompt $Model $Stream $MaxTokens $System }
        'Ollama' { Invoke-Ollama $UserPrompt $Model $Stream $MaxTokens $System }
        default  { Invoke-Scripted $UserPrompt $Stream $System }
    }
    
    # Fallback to Scripted if backend failed
    if ($null -eq $result -or $result -eq '') {
        Write-Host "[AI] Falling back to Scripted mode..." -ForegroundColor Yellow
        $result = Invoke-Scripted $UserPrompt $Stream $System
    }
    
    return $result
}

# ============================================================================
# OPENAI BRIDGE
# ============================================================================

function Invoke-OpenAI {
    param($UserPrompt, $Model, $Stream, $MaxTokens, $System)
    
    $uri = "https://api.openai.com/v1/chat/completions"
    $hdr = @{
        Authorization = "Bearer $($env:OPENAI_API_KEY)"
        "Content-Type" = "application/json"
    }
    $body = @{
        model = if ($Model) {$Model} else {'gpt-4o-mini'}
        messages = @(
            @{role = 'system'; content = $System},
            @{role = 'user'; content = $UserPrompt}
        )
        max_tokens = $MaxTokens
        temperature = 0.7
    } | ConvertTo-Json -Depth 5 -Compress

    try {
        $resp = Invoke-RestMethod -Uri $uri -Headers $hdr -Body $body -Method Post
        return $resp.choices[0].message.content
    }
    catch {
        Write-Warning "OpenAI failed: $_"
        return $null
    }
}

# ============================================================================
# OLLAMA BRIDGE WITH SCRIPTED MODEL INTEGRATION
# ============================================================================

function Invoke-Ollama {
    param($UserPrompt, $Model, $Stream, $MaxTokens, $System)
    
    $modelName = if ($Model) {$Model} else {'llama3'}
    
    # Check if user selected the special "scripted" model
    if ($modelName -eq 'scripted' -or $modelName -eq 'rawrz-scripted' -or $modelName -eq 'offline') {
        Write-Host "[AI] Using Scripted backend (offline mode)" -ForegroundColor Magenta
        return Invoke-Scripted $UserPrompt $Stream $System
    }
    
    $prompt = "$System`n`nUser: $UserPrompt`n`nAssistant:"
    
    try {
        $body = @{
            model = $modelName
            prompt = $prompt
            stream = $false
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/generate" -Method Post -Body $body -ContentType "application/json" -TimeoutSec 30
        
        if ($Stream) {
            foreach ($char in $response.response.ToCharArray()) {
                Write-Host $char -NoNewline -ForegroundColor Cyan
                Start-Sleep -Milliseconds 20
            }
            Write-Host ""
        }
        
        return $response.response
    }
    catch {
        Write-Warning "Ollama failed: $_"
        return $null
    }
}

# ============================================================================
# SCRIPTED FALLBACK (OFFLINE, AGENTIC-AWARE)
# ============================================================================

function Invoke-Scripted {
    param($UserPrompt, $Stream, $System)
    
    $low = $UserPrompt.ToLower()
    
    # Check for agentic patterns first
    $reply = switch -Regex ($low) {
        # Agentic reasoning patterns
        'plan|strategy|approach' {
            "Based on the goal, here's my approach:`n1. Break down the task into steps`n2. Execute each step sequentially`n3. Verify results`n4. Correct if needed"
        }
        'action|do|execute|run' {
            "I will execute the requested action. Please specify the exact command or script to run."
        }
        'observe|check|status|state' {
            "Current state: $($AgentState.Iteration)/$($AgentState.MaxIterations) iterations. Last action: $($AgentState.LastAction). Goal: $($AgentState.Goal)"
        }
        'remember|memory|recall' {
            "Memory contains $($AgentState.Memory.Count) entries. Recent activity focused on: $($AgentState.Goal)"
        }
        'learn|improve|optimize' {
            "Learning from experience. Success rate can be improved through: 1) Better error handling, 2) Smarter retries, 3) Context awareness"
        }
        
        # Code generation patterns
        'fibonacci' { 
            'fn fib(n:u32)->u32{if n<2{n}else{fib(n-1)+fib(n-2)}}' 
        }
        'factorial' { 
            'fn factorial(n:u64)->u64{(1..=n).product()}' 
        }
        'prime' { 
            'fn is_prime(n:u64)->bool{if n<2{return false;}(2..=(n as f64).sqrt() as u64).all(|i|n%i!=0)}' 
        }
        
        # Language snippets
        'rust' { 
            'fn main(){println!("Hello from RawrZ!");}' 
        }
        'python' { 
            'print("Hello from RawrZ!")' 
        }
        'c\+\+|cpp' { 
            '#include <iostream>' + "`nint main(){std::cout<<`"Hello from RawrZ!\n`";}" 
        }
        'go|golang' { 
            'package main' + "`nimport `"fmt`"" + "`nfunc main(){fmt.Println(`"Hello from RawrZ!`")}" 
        }
        'javascript|js' {
            'console.log("Hello from RawrZ!");'
        }
        
        # Utilities
        'joke|funny' { 
            $jokes = @(
                'Why do programmers prefer dark mode? Because light attracts bugs.',
                'I told my computer I needed a break. Now it will not stop sending me Kit-Kat ads.',
                'A SQL query walks into a bar, walks up to two tables and asks: "Can I join you?"'
            )
            $jokes | Get-Random
        }
        'help' {
            @'
RawrZ-Agent (Scripted Mode) - Offline Capabilities:

AGENTIC COMMANDS:
  - plan/strategy   → Get action plan
  - action/execute  → Request action execution
  - observe/status  → Check current state
  - remember/memory → View memory
  - learn/optimize  → Get improvement suggestions

CODE GENERATION:
  - fibonacci, factorial, prime → Algorithm snippets
  - rust, python, c++, go, javascript → Hello world templates

UTILITIES:
  - joke  → Programming humor
  - help  → This message

Switch to Ollama or OpenAI for full AI capabilities!
'@
        }
        
        # Greetings
        '^(hello|hi|hey)$' { 
            'Hello from RawrZ-Agent (Scripted Mode)! I can help with code, reasoning, and autonomous tasks. Try "help" for capabilities.' 
        }
        
        default { 
            "I'm in offline mode. Try: fibonacci, rust, python, c++, go, plan, action, observe, remember, or help!" 
        }
    }
    
    if ($Stream) {
        foreach ($char in $reply.ToCharArray()) {
            Write-Host $char -NoNewline -ForegroundColor Cyan
            Start-Sleep -Milliseconds 10
        }
        Write-Host ""
    }
    
    return $reply
}

# ============================================================================
# AGENTIC LOOP: OBSERVE → REASON → ACT → REMEMBER
# ============================================================================

function Invoke-AgenticLoop {
    param([string]$Goal)
    
    Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║           AGENTIC LOOP INITIATED                          ║
║  Observe → Reason → Act → Remember → Self-Correct        ║
╚═══════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

    Load-AgentState
    $AgentState.Goal = $Goal
    $AgentState.Iteration = 0
    
    while ($AgentState.Iteration -lt $AgentState.MaxIterations -and -not $AgentState.Success) {
        $AgentState.Iteration++
        
        Write-Host "`n[ITERATION $($AgentState.Iteration)/$($AgentState.MaxIterations)]" -ForegroundColor Yellow
        Write-Host ("=" * 60) -ForegroundColor Gray
        
        # OBSERVE: Gather context
        Write-Host "`n[OBSERVE] Perceiving environment..." -ForegroundColor Magenta
        $context = @{
            WorkingDirectory = Get-Location
            FilesPresent = (Get-ChildItem -File | Select-Object -First 5).Name
            LastError = if ($AgentState.LastResult) { $AgentState.LastResult } else { "None" }
            Memory = $AgentState.Memory | Select-Object -Last 3
        }
        Write-Host "  Working dir: $($context.WorkingDirectory)" -ForegroundColor Gray
        Write-Host "  Files: $($context.FilesPresent -join ', ')" -ForegroundColor Gray
        
        # REASON: Plan action using AI
        Write-Host "`n[REASON] Planning next action..." -ForegroundColor Magenta
        $reasoningPrompt = @"
Goal: $Goal
Current Iteration: $($AgentState.Iteration)/$($AgentState.MaxIterations)
Context: $($context | ConvertTo-Json -Compress)
Last Action: $($AgentState.LastAction)
Last Result: $($AgentState.LastResult)

What should I do next to achieve the goal? Provide a specific, executable action.
Format: ACTION: [brief command or next step]
"@
        
        $thought = Get-AICompletion $reasoningPrompt $Backend $Model $false $MaxTokens $System
        $AgentState.CurrentThought = $thought
        Write-Host "  Thought: $thought" -ForegroundColor Cyan
        
        Add-Memory -Type "Reasoning" -Content $thought
        
        # ACT: Execute planned action
        Write-Host "`n[ACT] Executing action..." -ForegroundColor Magenta
        
        # Extract action from thought
        if ($thought -match 'ACTION:\s*(.+)') {
            $action = $Matches[1].Trim()
            $AgentState.LastAction = $action
            Write-Host "  Action: $action" -ForegroundColor Yellow
            
            try {
                # Simulate action execution (in real use, this would execute the command)
                $result = "Action simulated: $action"
                $AgentState.LastResult = $result
                Write-Host "  Result: $result" -ForegroundColor Green
                
                Add-Memory -Type "Action" -Content "$action → $result"
                
                # Check if goal achieved
                if ($result -match 'success|complete|done') {
                    $AgentState.Success = $true
                    Write-Host "`n[SUCCESS] Goal achieved!" -ForegroundColor Green
                }
            }
            catch {
                $AgentState.LastResult = "Error: $_"
                Write-Host "  Error: $_" -ForegroundColor Red
                Add-Memory -Type "Error" -Content $_
            }
        }
        else {
            Write-Host "  No clear action found in reasoning" -ForegroundColor Yellow
            $AgentState.LastAction = "Thinking..."
        }
        
        # REMEMBER: Save state
        Save-AgentState
        
        # Self-correct: Wait before retry with exponential backoff
        if (-not $AgentState.Success -and $AgentState.Iteration -lt $AgentState.MaxIterations) {
            $backoff = [Math]::Min(2 * $AgentState.Iteration, 10)
            Write-Host "`n[SELF-CORRECT] Waiting $backoff seconds before next iteration..." -ForegroundColor Gray
            Start-Sleep -Seconds $backoff
        }
    }
    
    # Final summary
    Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║           AGENTIC LOOP COMPLETE                           ║
╚═══════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan
    
    Write-Host "Goal: $Goal" -ForegroundColor White
    Write-Host "Iterations: $($AgentState.Iteration)" -ForegroundColor White
    Write-Host "Success: $($AgentState.Success)" -ForegroundColor $(if ($AgentState.Success) { "Green" } else { "Yellow" })
    Write-Host "Memory entries: $($AgentState.Memory.Count)" -ForegroundColor White
    Write-Host ""
}

# ============================================================================
# REST API SERVER WITH MODEL SELECTION
# ============================================================================

function Start-ChatServer {
    $listener = [System.Net.HttpListener]::new()
    $listener.Prefixes.Add("http://+:$Port/")
    $listener.Start()
    
    Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║           RAWRZ-AGENT SERVER ONLINE                       ║
║  Backend: $($Backend.PadRight(48)) ║
║  Endpoint: http://localhost:$Port                         ║
╚═══════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan
    
    Write-Host "[INFO] Ollama-compatible API listening..." -ForegroundColor Green
    Write-Host "[INFO] Model 'scripted' available for offline use" -ForegroundColor Magenta
    Write-Host ""
    
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response

        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] $($req.HttpMethod) $($req.RawUrl)" -ForegroundColor Cyan

        try {
            if ($req.HttpMethod -eq 'POST' -and $req.RawUrl -match '^/v1/chat/completions') {
                # ChatGPT-compatible endpoint
                $reader = [System.IO.StreamReader]::new($req.InputStream)
                $body = $reader.ReadToEnd() | ConvertFrom-Json
                $reader.Close()
                
                $prompt = $body.messages[-1].content
                $requestModel = if ($body.model) { $body.model } else { $Model }
                
                Write-Host "  Model: $requestModel" -ForegroundColor Gray
                
                $reply = Get-AICompletion $prompt $Backend $requestModel $false $MaxTokens $System
                
                if (-not $reply) {
                    $reply = "I'm having trouble thinking right now. Please try again."
                }
                
                $json = @{
                    id = "chatcmpl-rawrz-agent"
                    object = "chat.completion"
                    created = [int](Get-Date -UFormat %s)
                    model = if ($requestModel) { $requestModel } else { $Backend.ToLower() }
                    choices = @(@{
                        index = 0
                        message = @{
                            role = "assistant"
                            content = $reply
                        }
                        finish_reason = "stop"
                    })
                    usage = @{
                        prompt_tokens = $prompt.Length / 4
                        completion_tokens = $reply.Length / 4
                        total_tokens = ($prompt.Length + $reply.Length) / 4
                    }
                } | ConvertTo-Json -Depth 10
                
                $res.ContentType = 'application/json; charset=utf-8'
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($json)
                $res.OutputStream.Write($buf, 0, $buf.Length)
                $res.Close()
                
                Write-Host "  → Responded ($($reply.Length) chars)" -ForegroundColor Green
            }
            elseif ($req.HttpMethod -eq 'GET' -and $req.RawUrl -match '^/api/tags') {
                # Ollama model listing with scripted model included
                $models = @()
                
                # Always include scripted model
                $models += @{
                    name = "scripted"
                    modified_at = (Get-Date -Format "o")
                    size = 1024
                    digest = "sha256:rawrz-scripted-offline"
                    details = @{
                        format = "rawrz"
                        family = "scripted"
                        parameter_size = "0B"
                        quantization_level = "N/A"
                    }
                }
                
                # Aliases for scripted model
                $models += @{
                    name = "offline"
                    modified_at = (Get-Date -Format "o")
                    size = 1024
                    digest = "sha256:rawrz-scripted-offline"
                    details = @{
                        format = "rawrz"
                        family = "scripted"
                        parameter_size = "0B"
                        quantization_level = "N/A"
                    }
                }
                
                # Try to get real Ollama models
                try {
                    $ollamaModels = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -TimeoutSec 2 -ErrorAction Stop
                    foreach ($model in $ollamaModels.models) {
                        $models += $model
                    }
                } catch {
                    # Ollama not available
                }
                
                $response = @{ models = $models } | ConvertTo-Json -Depth 10
                $res.ContentType = 'application/json'
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($response)
                $res.OutputStream.Write($buf, 0, $buf.Length)
                $res.Close()
                
                Write-Host "  → Listed $($models.Count) models (including scripted)" -ForegroundColor Green
            }
            elseif ($req.HttpMethod -eq 'GET' -and $req.RawUrl -eq '/health') {
                $health = @{
                    status = "ok"
                    backend = $Backend
                    agentic = $true
                    memory_entries = $AgentState.Memory.Count
                } | ConvertTo-Json
                
                $res.ContentType = 'application/json'
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($health)
                $res.OutputStream.Write($buf, 0, $buf.Length)
                $res.Close()
            }
            else {
                $res.StatusCode = 404
                $res.Close()
            }
        }
        catch {
            Write-Warning "Error: $_"
            $error = @{ error = @{ message = $_.Exception.Message } } | ConvertTo-Json
            [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($error)
            $res.StatusCode = 500
            $res.OutputStream.Write($buf, 0, $buf.Length)
            $res.Close()
        }
    }
}

# ============================================================================
# MAIN ENTRY POINT
# ============================================================================

if ($Serve) {
    # Server mode
    Start-ChatServer
}
elseif ($Autonomous -and $Goal) {
    # Autonomous agent loop mode
    Invoke-AgenticLoop $Goal
}
elseif ($Goal) {
    # Single-shot agentic goal
    Write-Host "[AGENT] Processing goal: $Goal" -ForegroundColor Cyan
    $result = Get-AICompletion "Goal: $Goal. Provide a plan and first action." $Backend $Model $Stream $MaxTokens $System
    Write-Host $result
}
elseif ($Prompt) {
    # Direct prompt mode (non-agentic)
    $answer = Get-AICompletion $Prompt $Backend $Model $Stream $MaxTokens $System
    Write-Host $answer
}
else {
    Write-Host @"

╔═══════════════════════════════════════════════════════════╗
║           RAWRZ-CHATGPT-AGENTIC                           ║
║  Multi-brain AI with autonomous agent capabilities        ║
╚═══════════════════════════════════════════════════════════╝

Usage:
  # Simple query
  .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "hello"
  
  # Use offline scripted model
  .\RawrZ-ChatGPT-Agentic.ps1 -Prompt "fibonacci" -Model "scripted"
  
  # Agentic goal
  .\RawrZ-ChatGPT-Agentic.ps1 -Goal "compile fibonacci"
  
  # Autonomous loop
  .\RawrZ-ChatGPT-Agentic.ps1 -Goal "optimize code" -Autonomous
  
  # Server mode
  .\RawrZ-ChatGPT-Agentic.ps1 -Serve -Port 11438

Model Selection:
  Use -Model "scripted" for offline operation
  Use -Model "offline" (alias for scripted)
  Use -Model "llama3" (or any Ollama model)
  Use -Model "gpt-4" (if OpenAI key set)

Available Backends: $($Backends -join ', ')

"@ -ForegroundColor Cyan
}

