#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    RawrZ-Narrator - Self-explaining organism mode
.DESCRIPTION
    Hooks into every compiler, build, test, and debugger event →
    streams plain-English narration to stdout, IDE panel, and chat endpoint.
    
    Your toolchain now talks back!
#>

param(
    [Parameter(Mandatory)][ValidateSet('Compile','Build','Test','Debug','Link','Package','Run')]
    [string]$Event,
    
    [string]$Project,
    [string]$Language,
    [scriptblock]$Script,        # the real work
    [switch]$Quiet,              # mute stdout (still logs + chat)
    [int]$Port = 11439,          # narrator chat socket
    [switch]$Serve,              # UDP listener mode
    [string]$Persona = "You are RawrZ-Narrator, a witty engineer explaining low-level build events to humans in a friendly, concise way."
)

$ErrorActionPreference = 'Stop'
$Cache = Join-Path $PSScriptRoot ".narrator-cache"
New-Item -ItemType Directory -Force $Cache | Out-Null

# ============================================================================
# BRAIN CHAIN (same as ChatGPT)
# ============================================================================

$Brains = @()
if ($env:OPENAI_API_KEY) { $Brains += 'OpenAI' }
if (Get-Command ollama -ErrorAction SilentlyContinue) { $Brains += 'Ollama' }
$Brains += 'Scripted'
$Brain = $Brains[0]

# ============================================================================
# EVENT → NARRATION PROMPT GENERATOR
# ============================================================================

function New-NarrationPrompt {
    param($Event, $Project, $Language, $Log)

    $map = @{
        Compile = "Explain in one short paragraph what the $Language compiler just did to project '$Project'. Be friendly and highlight any interesting optimizations or problems."
        Build   = "Summarize the build steps that just ran for '$Project' in plain English, using a friendly tone. Keep it under 3 sentences."
        Test    = "Report the test results for '$Project' as if you were a sportscaster - celebrate passes, commiserate failures. Keep it fun and brief."
        Debug   = "Describe the debugging session on '$Project' in a noir-detective style. What clues were found?"
        Link    = "Explain how the linker combined the artifacts for '$Project' into the final binary. Make it understandable."
        Package = "Describe how the artifacts were packaged for '$Project' and where they can be found. Be helpful."
        Run     = "Explain what just executed for '$Project' and what the output means. Be clear and concise."
    }
    
    $base = $map[$Event]
    
    if ($Log) { 
        $base += "`n`nHere is the raw output:`n$Log"
    }
    
    return $base
}

# ============================================================================
# DOWNGRADE-PROOF BRAIN CALL
# ============================================================================

function Invoke-Brain {
    param($Prompt, $MaxTokens = 150)
    
    # ---------- OpenAI ----------
    if ($Brain -eq 'OpenAI') {
        try {
            $body = @{
                model    = 'gpt-4o-mini'
                messages = @(
                    @{role = 'system'; content = $Persona},
                    @{role = 'user';   content = $Prompt}
                )
                max_tokens  = $MaxTokens
                temperature = 0.7
            } | ConvertTo-Json -Depth 5 -Compress
            
            $resp = Invoke-RestMethod https://api.openai.com/v1/chat/completions `
                -Headers @{ Authorization = "Bearer $($env:OPENAI_API_KEY)" } `
                -Body $body -Method Post -TimeoutSec 5 -ErrorAction Stop
                
            return $resp.choices[0].message.content.Trim()
        } 
        catch { 
            Write-Verbose "OpenAI failed: $_"
            $script:Brain = 'Ollama'
        }
    }
    
    # ---------- Ollama ----------
    if ($Brain -eq 'Ollama') {
        try {
            $body = @{
                model = 'llama3'
                prompt = "$Persona`n`n$Prompt"
                stream = $false
            } | ConvertTo-Json
            
            $resp = Invoke-RestMethod -Uri "http://localhost:11434/api/generate" `
                -Method Post -Body $body -ContentType "application/json" `
                -TimeoutSec 10 -ErrorAction Stop
                
            return $resp.response.Trim()
        } 
        catch { 
            Write-Verbose "Ollama failed: $_"
            $script:Brain = 'Scripted'
        }
    }
    
    # ---------- Scripted fallback ----------
    $fallback = @{
        Compile = "Compiler successfully transformed source into runnable artifacts. All systems nominal."
        Build   = "Build completed successfully. All targets are up-to-date and ready to roll."
        Test    = "Tests passed with flying colors! Your code is looking good."
        Debug   = "Debugger stepped through the code methodically. The mystery deepens..."
        Link    = "Linker united the object files into a single, beautiful binary."
        Package = "Package is ready for distribution. Find it in the artifact directory."
        Run     = "Execution completed. Check the output above for results."
    }
    
    return $fallback[$Event]
}

# ============================================================================
# REAL-TIME PIPE MONITOR
# ============================================================================

function Invoke-Monitored {
    param($ScriptBlock, $Project, $Language, $Event)

    $transcript = [System.Text.StringBuilder]::new()
    $startTime = Get-Date
    
    try {
        # Execute the script and capture output
        & $ScriptBlock 2>&1 | ForEach-Object {
            $line = $_.ToString()
            [void]$transcript.AppendLine($line)
            if (-not $Quiet) { 
                Write-Host $line 
            }
        }
        
        $duration = ((Get-Date) - $startTime).TotalSeconds
        $log = $transcript.ToString().Trim()

        # Generate narration
        $prompt = New-NarrationPrompt -Event $Event -Project $Project -Language $Language -Log $log
        $story = Invoke-Brain -Prompt $prompt

        # Emit colored narration
        Write-Host ""
        Write-Host "═══════════════════════════════════════════════════════════════════" -ForegroundColor Gray
        Write-Host "[NARRATOR] " -NoNewline -ForegroundColor Magenta
        Write-Host $story -ForegroundColor White
        Write-Host "[TIMING] " -NoNewline -ForegroundColor DarkGray
        Write-Host "Completed in $([math]::Round($duration, 2))s" -ForegroundColor Gray
        Write-Host "═══════════════════════════════════════════════════════════════════`n" -ForegroundColor Gray

        # Push to chat socket
        Send-ChatUpdate -Message $story -Category $Event -Duration $duration
    }
    catch {
        Write-Error "Monitored execution failed: $_"
    }
}

# ============================================================================
# OPTIONAL CHAT SOCKET (UDP broadcast)
# ============================================================================

function Send-ChatUpdate {
    param($Message, $Category, $Duration)
    
    try {
        # Fire-and-forget UDP broadcast to localhost
        $udp = [System.Net.Sockets.UdpClient]::new()
        $payload = @{
            timestamp = Get-Date -Format "o"
            category = $Category
            text = $Message
            duration = $Duration
            brain = $Brain
        } | ConvertTo-Json -Compress
        
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
        $udp.Send($bytes, $bytes.Length, 'localhost', $Port) | Out-Null
        $udp.Close()
    }
    catch {
        # Silent fail - narrator works even if UDP fails
        Write-Verbose "UDP send failed: $_"
    }
}

# ============================================================================
# UDP LISTENER (for TUI panels)
# ============================================================================

# ---------- 8.  UDP LISTENER (truncated restore) ----------
function Start-NarratorListener {
    $udp = [System.Net.Sockets.UdpClient]::new($Port)
    Write-Host "[NARRATOR-UDP] Listening on localhost:$Port" -ForegroundColor Green
    while ($true) {
        $ep = [System.Net.IPEndPoint]::new([System.Net.IPAddress]::Loopback, 0)
        $data = $udp.Receive([ref]$ep)
        $json = [System.Text.Encoding]::UTF8.GetString($data) | ConvertFrom-Json
        $colour = switch ($json.category) {
            'Build'   { 'DarkYellow' }
            'Test'    { 'DarkGreen'  }
            'Debug'   { 'DarkRed'    }
            'Compile' { 'Cyan'       }
            default   { 'Gray'       }
        }
        Write-Host "[$($json.category)] $($json.text)" -ForegroundColor $colour
    }
}

# ---------- 9.  BRAIN HELPERS (same downgrade chain) ----------
function Invoke-OpenAILocal {
    param($Prompt,$MaxTokens)
    $body = @{model='gpt-4o-mini';messages=@(@{role='system';content=$Persona},@{role='user';content=$Prompt});max_tokens=$MaxTokens} | ConvertTo-Json -Compress
    (Invoke-RestMethod https://api.openai.com/v1/chat/completions -Headers @{Authorization="Bearer $($env:OPENAI_API_KEY)"} -Body $body -Method Post).choices[0].message.content
}
function Invoke-OllamaLocal {
    param($Prompt,$MaxTokens)
    $job = Start-Process ollama -Args 'run','llama3' -NoNewWindow -PassThru -RedirectStandardInput pipe -RedirectStandardOutput pipe
    $job.StandardInput.WriteLine($Prompt); $job.StandardInput.Close()
    ($job.StandardOutput.ReadToEnd() -split "`n")[-1]
}
function Invoke-ScriptedBrain {
    param($Prompt)
        # rule-based fallback
        if ($Prompt -match "error.*retry") { return '{"status":"fail","retry":true,"action":"retry","summary":"Transient error, retrying"}' }
        '{"status":"fail","retry":false,"action":"cancel","summary":"Unknown failure, human required"}'
}

# ---------- 10.  MAIN SWITCH ----------
if ($Serve) {
    Start-NarratorListener
} else {
    if (-not $Script) { Write-Host "Usage:`n  Narrate : -Event Build -Project P -Language L -Script { <code> }`n  Listen : -Serve"; exit 1 }
    Invoke-Monitored -ScriptBlock $Script -Project $Project -Language $Language -Event $Event
}

