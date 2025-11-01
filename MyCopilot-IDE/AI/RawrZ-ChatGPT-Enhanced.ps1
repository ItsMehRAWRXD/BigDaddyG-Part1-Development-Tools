#!/usr/bin/env pwsh
#Requires -PSEdition Core
# ============================================================================
#  RawrZ-ChatGPT-Enhanced.ps1  (Developer Mode)
#  One file, multi-backend, streaming, persistent-memory AI bridge.
#  Cross-platform / Zero dependencies / Offline-ready
# ============================================================================
<#
.SYNOPSIS
    RawrZ-ChatGPT-Enhanced - Multi-brain AI with automatic fallback

.DESCRIPTION
    One file, three brains, zero dependencies.
    Automatically picks the best available backend (OpenAI → Ollama → Scripted),
    caches context, streams replies in two modes, and exposes ChatGPT-compatible REST API.

.FEATURES
    - Full OpenAI API support (temperature, penalties, usage tracking, tool calls)
    - Dual streaming modes (true real-time / smooth cinematic)
    - Persistent conversation memory
    - Hot-swappable brain modules
    - Automatic Ollama model pulling
    - Editable system personality
    - ChatGPT-compatible REST server
    - Cross-platform (Windows/macOS/Linux)

.EXAMPLES
    # Interactive prompt with smooth streaming
    .\RawrZ-ChatGPT-Enhanced.ps1 -Prompt "hello world" -Stream -StreamMode smooth

    # True real-time token streaming
    .\RawrZ-ChatGPT-Enhanced.ps1 -Prompt "Write fibonacci in rust" -Stream -StreamMode true

    # Start REST API server
    .\RawrZ-ChatGPT-Enhanced.ps1 -Serve -Port 11438

    # Force offline mode
    .\RawrZ-ChatGPT-Enhanced.ps1 -OfflinePreferred -Prompt "tell me a joke"
#>

param(
    [string]$Prompt,
    [string]$Model,                     # optional model hint (interactive if missing)
    [switch]$Stream,                    # enable token streaming
    [ValidateSet('true','smooth')]
    [string]$StreamMode = 'smooth',     # streaming style toggle
    [switch]$Serve,                     # start REST server
    [switch]$OfflinePreferred,          # force offline mode
    [int]$Port = 11438,
    [int]$MaxTokens = 2048,
    [string]$System = "You are RawrZ-ChatGPT, a helpful assistant embedded in the RawrZ development OS."
)

$ErrorActionPreference = 'Stop'

# ============================================================================
# 1. GLOBALS & CACHE INITIALISATION
# ============================================================================
$Cache = Join-Path $PSScriptRoot '.rawrz-chat-cache'
New-Item -ItemType Directory -Force -Path $Cache | Out-Null

$SessionFile = Join-Path $Cache 'session.json'
$ConfigFile  = Join-Path $Cache 'config.json'
$BrainPath   = Join-Path $Cache 'brains'
$SystemFile  = Join-Path $Cache 'system.txt'
New-Item -ItemType Directory -Force -Path $BrainPath | Out-Null

if (-not (Test-Path $SessionFile)) {
    @() | ConvertTo-Json | Out-File $SessionFile -Encoding UTF8
}

# ============================================================================
# 2. CONFIGURATION MANAGEMENT
# ============================================================================
if (-not (Test-Path $ConfigFile)) {
    if (-not $Model) {
        Write-Host "[Setup] Choose default OpenAI model (gpt-4o, gpt-4o-mini, gpt-4-turbo): " -NoNewline -ForegroundColor Cyan
        $Model = Read-Host
        if (-not $Model) { $Model = 'gpt-4o-mini' }
    }
    @{ default_model = $Model } | ConvertTo-Json | Out-File $ConfigFile -Encoding UTF8
}
else {
    $cfg = Get-Content $ConfigFile | ConvertFrom-Json
    if (-not $Model) { $Model = $cfg.default_model }
}

# ============================================================================
# 3. SYSTEM PERSONALITY
# ============================================================================
if (Test-Path $SystemFile) {
    $System = Get-Content $SystemFile -Raw
    Write-Host "[Config] Loaded system personality from system.txt" -ForegroundColor Gray
}

# ============================================================================
# 4. SESSION MEMORY HELPERS
# ============================================================================
function Get-History {
    if (Test-Path $SessionFile) {
        return Get-Content $SessionFile | ConvertFrom-Json
    }
    else {
        return @()
    }
}

function Save-Message {
    param($role, $content)
    $hist = Get-History
    $hist += @{ role=$role; content=$content }
    $hist | ConvertTo-Json -Depth 5 | Out-File $SessionFile -Encoding UTF8
}

# ============================================================================
# 5. BRAIN LOADER (offline scripted modules)
# ============================================================================
if (Test-Path $BrainPath) {
    Get-ChildItem $BrainPath -Filter *.ps1 | ForEach-Object {
        try {
            . $_.FullName
            Write-Host "[Brain] Loaded module $($_.BaseName)" -ForegroundColor DarkGreen
        }
        catch {
            Write-Warning "Failed to load brain module $($_.Name): $_"
        }
    }
}

# ============================================================================
# 6. BACKEND DETECTION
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

if (-not $Serve -and -not $Prompt) {
    Write-Host "[Init] Available backends: $($Backends -join ', ')" -ForegroundColor Cyan
    Write-Host "[Init] Active backend: $Backend" -ForegroundColor Green
}

# ============================================================================
# 7. OPENAI HANDLER (enhanced with full API features)
# ============================================================================
function Invoke-OpenAI {
    param(
        $UserPrompt,
        $Model,
        $Stream,
        $StreamMode,
        $MaxTokens,
        $System
    )

    $uri  = 'https://api.openai.com/v1/chat/completions'
    $client = [System.Net.Http.HttpClient]::new()
    $client.DefaultRequestHeaders.Authorization = "Bearer $($env:OPENAI_API_KEY)"
    $client.Timeout = [TimeSpan]::FromMinutes(5)
    
    $body = @{
        model             = $Model
        messages          = (Get-History) + @(@{role='system';content=$System}, @{role='user';content=$UserPrompt})
        stream            = $Stream
        max_tokens        = $MaxTokens
        temperature       = 0.8
        top_p             = 1
        presence_penalty  = 0.3
        frequency_penalty = 0.2
        user              = $env:USERNAME
        # Hooks for future expansion:
        # logprobs        = $false
        # response_format = @{type='text'}
        # seed            = $null
        # tools           = @()
    } | ConvertTo-Json -Depth 6
    
    $content = [System.Net.Http.StringContent]::new($body,[Text.Encoding]::UTF8,'application/json')

    if ($Stream) {
        # Real-time token streaming
        $req = [System.Net.Http.HttpRequestMessage]::new('POST', $uri)
        $req.Content = $content
        $resp = $client.SendAsync($req, [System.Net.Http.HttpCompletionOption]::ResponseHeadersRead).Result
        $reader = [IO.StreamReader]::new($resp.Content.ReadAsStream())
        $buffer = ""
        $fullReply = ""
        
        while (-not $reader.EndOfStream) {
            $line = $reader.ReadLine()
            if ($line -match '"content":"([^"]+)"') {
                $tok = $matches[1]
                $fullReply += $tok
                if ($StreamMode -eq 'true') {
                    Write-Host $tok -NoNewline -ForegroundColor Cyan
                }
                else {
                    $buffer += $tok
                    if ($buffer.Length -gt 30) {
                        Write-Host $buffer -NoNewline -ForegroundColor Cyan
                        $buffer = ""
                        Start-Sleep -Milliseconds 20
                    }
                }
            }
            elseif ($line -match '"finish_reason":"stop"') {
                break
            }
        }
        
        if ($buffer.Length -gt 0) {
            Write-Host $buffer -NoNewline -ForegroundColor Cyan
        }
        Write-Host ""
        
        Save-Message 'user' $UserPrompt
        Save-Message 'assistant' $fullReply
        return $fullReply
    }
    else {
        try {
            $resp = $client.PostAsync($uri, $content).Result.Content.ReadAsStringAsync().Result | ConvertFrom-Json
            $reply = $resp.choices[0].message.content
            
            # Handle tool calls if present
            if ($resp.choices[0].finish_reason -eq 'tool_calls') {
                $tool = $resp.choices[0].message.tool_calls
                $reply += "`n[INFO] Tool call suggested: $($tool.name)"
            }
            
            # Display token usage stats
            if ($resp.usage) {
                Write-Host ("[Usage] prompt={0}  completion={1}  total={2}" -f `
                    $resp.usage.prompt_tokens, $resp.usage.completion_tokens, $resp.usage.total_tokens) -ForegroundColor DarkGray
            }
            
            Save-Message 'user' $UserPrompt
            Save-Message 'assistant' $reply
            return $reply
        }
        catch {
            Write-Warning "OpenAI request failed: $_"
            return $null
        }
    }
}

# ============================================================================
# 8. OLLAMA HANDLER (auto-pull + fallback streaming)
# ============================================================================
function Invoke-Ollama {
    param($UserPrompt, $Model, $Stream, $StreamMode, $MaxTokens, $System)

    $modelName = if ($Model) { $Model } else { 'llama3' }
    $prompt = "$System`n`nUser: $UserPrompt`n`nAssistant:"

    try {
        # Verify model exists, auto-pull if missing
        $resp = & ollama list 2>$null
        if (-not ($resp -match $modelName)) {
            Write-Host "[Ollama] Pulling model $modelName..." -ForegroundColor Yellow
            & ollama pull $modelName
        }

        $body = @{
            model  = $modelName
            prompt = $prompt
            stream = $false
        } | ConvertTo-Json
        
        $result = Invoke-RestMethod -Uri 'http://localhost:11434/api/generate' `
                                    -Method Post -Body $body -ContentType 'application/json'

        $reply = $result.response
        
        if ($Stream) {
            if ($StreamMode -eq 'true') {
                foreach ($c in $reply.ToCharArray()) {
                    Write-Host $c -NoNewline -ForegroundColor Cyan
                }
            }
            else {
                $chunk = 0
                foreach ($c in $reply.ToCharArray()) {
                    Write-Host $c -NoNewline -ForegroundColor Cyan
                    $chunk++
                    if ($chunk -ge 40) {
                        Start-Sleep -Milliseconds 80
                        $chunk = 0
                    }
                }
            }
            Write-Host ""
        }

        Save-Message 'user' $UserPrompt
        Save-Message 'assistant' $reply
        return $reply
    }
    catch {
        Write-Warning "Ollama failed: $_"
        return $null
    }
}

# ============================================================================
# 9. SCRIPTED FALLBACK (always available)
# ============================================================================
function Invoke-Scripted {
    param($UserPrompt, $Stream, $StreamMode, $System)

    $low = $UserPrompt.ToLower()
    $reply = switch -Regex ($low) {
        'hello|hi|hey'        { 'Hello from RawrZ offline brain! I may be small, but I am always here.' }
        'joke|funny|pun'      { 'Why do shells never get tired? They keep scripting naps!' }
        'fibonacci'           { 'fn fib(n:u32)->u32{if n<2{n}else{fib(n-1)+fib(n-2)}}' }
        'factorial'           { 'fn fact(n:u64)->u64{(1..=n).product()}' }
        'prime'               { 'fn is_prime(n:u64)->bool{(2..=(n as f64).sqrt() as u64).all(|i|n%i!=0)}' }
        'rust'                { 'fn main(){println!("Hello from RawrZ!");}' }
        'python'              { 'print("Hello from RawrZ!")' }
        'cpp|c\+\+'           { '#include <iostream>\nint main(){std::cout<<"Hello RawrZ!\\n";}' }
        'go'                  { 'package main\nimport "fmt"\nfunc main(){fmt.Println("Hello RawrZ!")}' }
        'javascript|js'       { 'console.log("Hello from RawrZ!");' }
        'what.*you|who.*you'  { 'I am RawrZ-ChatGPT, the AI brain embedded in your development OS. I run offline and never stop thinking.' }
        'compile|compiler'    { 'Your RawrZ OS has 36 compilers ready. Which language do you want to compile?' }
        'build|make'          { 'I can help you build projects using Universal-Build-System.ps1. Just point me at your source!' }
        'test'                { 'Run tests with Universal-Test-Framework.ps1. I will cheer for the passes!' }
        'debug'               { 'The Integrated-Debugger.ps1 can step through your code at the AST level. Want to try it?' }
        default               { "I am RawrZ-Scripted brain - a tiny offline AI. Try asking me about: fibonacci, rust, python, jokes, or the compiler system!" }
    }

    if ($Stream) {
        foreach ($c in $reply.ToCharArray()) {
            Write-Host $c -NoNewline -ForegroundColor Yellow
            if ($StreamMode -eq 'smooth') {
                Start-Sleep -Milliseconds 25
            }
        }
        Write-Host ""
    }
    
    Save-Message 'user' $UserPrompt
    Save-Message 'assistant' $reply
    return $reply
}

# ============================================================================
# 10. UNIVERSAL COMPLETION ROUTER
# ============================================================================
function Get-AICompletion {
    param($UserPrompt, $Backend, $Model, $Stream, $StreamMode, $MaxTokens, $System)

    switch ($Backend) {
        'OpenAI' {
            return Invoke-OpenAI $UserPrompt $Model $Stream $StreamMode $MaxTokens $System
        }
        'Ollama' {
            return Invoke-Ollama $UserPrompt $Model $Stream $StreamMode $MaxTokens $System
        }
        default {
            return Invoke-Scripted $UserPrompt $Stream $StreamMode $System
        }
    }
}

# ============================================================================
# 11. CHAT SERVER (OpenAI-compatible REST)
# ============================================================================
function Start-ChatServer {
    param($Backend, $Model, $StreamMode, $MaxTokens, $System)

    $listener = [System.Net.HttpListener]::new()
    $listener.Prefixes.Add("http://localhost:$Port/")
    $listener.Start()

    Write-Host @"

╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║              RAWRZ-CHATGPT SERVER ONLINE                         ║
║                                                                  ║
║  Backend: $($Backend.PadRight(55)) ║
║  Endpoint: http://localhost:$Port                                ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan
    
    Write-Host "[INFO] ChatGPT-compatible API listening..." -ForegroundColor Green
    Write-Host "[INFO] Test with: curl -X POST http://localhost:$Port/v1/chat/completions \\" -ForegroundColor Gray
    Write-Host "       -H 'Content-Type: application/json' \\" -ForegroundColor Gray
    Write-Host "       -d '{`"messages`":[{`"role`":`"user`",`"content`":`"hello`"}]}'" -ForegroundColor Gray
    Write-Host ""

    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response

        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] $($req.HttpMethod) $($req.RawUrl)" -ForegroundColor Cyan

        try {
            if ($req.HttpMethod -eq 'POST' -and $req.RawUrl -match '/v1/chat/completions') {
                $reader = [System.IO.StreamReader]::new($req.InputStream)
                $body   = $reader.ReadToEnd() | ConvertFrom-Json
                $prompt = $body.messages[-1].content
                $stream = $body.stream -eq $true

                $res.ContentType = 'application/json; charset=utf-8'
                
                $reply = Get-AICompletion $prompt $Backend $Model $false $StreamMode $MaxTokens $System
                
                if (-not $reply) {
                    $reply = "I'm having trouble thinking right now. Please try again."
                }
                
                $json = @{
                    id      = "chatcmpl-rawrz-$(Get-Random)"
                    object  = "chat.completion"
                    created = [int](Get-Date -UFormat %s)
                    model   = $Backend.ToLower()
                    choices = @(@{
                        index   = 0
                        message = @{
                            role    = "assistant"
                            content = $reply
                        }
                        finish_reason = "stop"
                    })
                    usage = @{
                        prompt_tokens     = [math]::Ceiling($prompt.Length / 4)
                        completion_tokens = [math]::Ceiling($reply.Length / 4)
                        total_tokens      = [math]::Ceiling(($prompt.Length + $reply.Length) / 4)
                    }
                } | ConvertTo-Json -Depth 10
                
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($json)
                $res.OutputStream.Write($buf, 0, $buf.Length)
                
                Write-Host "  → Responded with $($reply.Length) chars" -ForegroundColor Green
            }
            elseif ($req.HttpMethod -eq 'GET' -and $req.RawUrl -eq '/health') {
                $health = @{
                    status  = "ok"
                    backend = $Backend
                    model   = $Model
                } | ConvertTo-Json
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($health)
                $res.ContentType = 'application/json'
                $res.OutputStream.Write($buf, 0, $buf.Length)
            }
            else {
                $res.StatusCode = 404
            }
        }
        catch {
            Write-Warning "Error processing request: $_"
            $error = @{
                error = @{
                    message = $_.Exception.Message
                    type    = "internal_error"
                }
            } | ConvertTo-Json
            [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($error)
            $res.StatusCode = 500
            $res.OutputStream.Write($buf, 0, $buf.Length)
        }
        
        $res.Close()
    }
}

# ============================================================================
# 12. MAIN CONTROL FLOW
# ============================================================================

if ($Serve) {
    Start-ChatServer -Backend $Backend -Model $Model -StreamMode $StreamMode -MaxTokens $MaxTokens -System $System
    exit 0
}

if (-not $Prompt) {
@"

Usage:
  .\RawrZ-ChatGPT-Enhanced.ps1 -Prompt "hello world"
  .\RawrZ-ChatGPT-Enhanced.ps1 -Prompt "Write fibonacci in rust" -Stream -StreamMode true
  .\RawrZ-ChatGPT-Enhanced.ps1 -Serve -Port 11438
  .\RawrZ-ChatGPT-Enhanced.ps1 -OfflinePreferred -Prompt "tell me a joke"

Flags:
  -StreamMode true      → token-by-token output (true real-time)
  -StreamMode smooth    → cinematic buffered stream (default)
  -OfflinePreferred     → force Ollama/Scripted only
  -Model <name>         → specify model (interactive first-run if missing)
  -MaxTokens <n>        → max response length (default 2048)
  -Serve                → start ChatGPT-compatible REST API server

Features:
  - Full OpenAI API support (temperature, penalties, usage tracking)
  - Persistent conversation memory (.rawrz-chat-cache/session.json)
  - Hot-swappable brain modules (.rawrz-chat-cache/brains/*.ps1)
  - Editable system personality (.rawrz-chat-cache/system.txt)
  - Automatic Ollama model pulling
  - Cross-platform (Windows/macOS/Linux)

"@ | Write-Host -ForegroundColor Gray
    exit 0
}

Write-Host "[AI] Backend: $Backend" -ForegroundColor Cyan
Write-Host "[AI] Model:   $Model"   -ForegroundColor Cyan
Write-Host "[AI] Prompt:  $Prompt"  -ForegroundColor Gray
Write-Host ""

$reply = Get-AICompletion $Prompt $Backend $Model $Stream $StreamMode $MaxTokens $System

if ($reply -and -not $Stream) {
    Write-Host $reply -ForegroundColor White
}

Write-Host ""
Write-Host "[Session saved to $SessionFile]" -ForegroundColor DarkGray
Write-Host "[Done]" -ForegroundColor Green
exit 0

# ============================================================================
# END OF FILE - RawrZ-ChatGPT-Enhanced.ps1 (Developer Mode)
# ============================================================================

}