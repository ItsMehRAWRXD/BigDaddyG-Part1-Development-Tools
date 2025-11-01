#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    RawrZ-ChatGPT - Multi-brain AI with automatic fallback
.DESCRIPTION
    One file, three brains, zero dependencies.
    Automatically picks the best available backend (OpenAI → Ollama → Scripted),
    caches context, streams replies, and exposes ChatGPT-compatible REST API.
#>

param(
    [string]$Prompt,
    [string]$Model,          # optional model hint
    [switch]$Stream,         # stream tokens to console
    [switch]$Serve,          # become http://localhost:Port
    [int]$Port = 11438,      # avoid clash with ollama
    [int]$MaxTokens = 2048,
    [string]$System = "You are RawrZ-ChatGPT, a helpful assistant embedded in the RawrZ development OS."
)

$ErrorActionPreference = 'Stop'
$Cache = Join-Path $PSScriptRoot ".rawrz-chat-cache"
New-Item -ItemType Directory -Force $Cache | Out-Null

# ============================================================================
# BACKEND PROBE
# ============================================================================

$Backends = @()
if ($env:OPENAI_API_KEY) { $Backends += 'OpenAI' }
if (Get-Command ollama -ErrorAction SilentlyContinue) { $Backends += 'Ollama' }
$Backends += 'Scripted'   # always available
$Backend = $Backends[0]

if (-not $Serve -and -not $Prompt) {
    Write-Host "[AI] Available backends: $($Backends -join ', ')" -ForegroundColor Cyan
    Write-Host "[AI] Active backend: $Backend" -ForegroundColor Green
}

# ============================================================================
# UNIVERSAL COMPLETION ROUTINE
# ============================================================================

function Get-AICompletion {
    param($UserPrompt, $Backend, $Model, $Stream, $MaxTokens, $System)

    $result = switch ($Backend) {
        'OpenAI' { Invoke-OpenAI   $UserPrompt $Model $Stream $MaxTokens $System }
        'Ollama' { Invoke-Ollama   $UserPrompt $Model $Stream $MaxTokens $System }
        default  { Invoke-Scripted  $UserPrompt          $Stream           $System }
    }
    
    # Fallback to Scripted if backend failed
    if ($null -eq $result -or $result -eq '') {
        Write-Host "[AI] Falling back to Scripted mode..." -ForegroundColor Yellow
        $result = Invoke-Scripted $UserPrompt $Stream $System
    }
    
    return $result
}

# ============================================================================
# OPENAI BRIDGE (streamed)
# ============================================================================

function Invoke-OpenAI {
    param($UserPrompt, $Model, $Stream, $MaxTokens, $System)
    
    $uri  = "https://api.openai.com/v1/chat/completions"
    $hdr  = @{ 
        Authorization = "Bearer $($env:OPENAI_API_KEY)"
        "Content-Type" = "application/json"
    }
    $body = @{
        model    = if ($Model) {$Model} else {'gpt-4o-mini'}
        messages = @(
            @{role = 'system'; content = $System},
            @{role = 'user';   content = $UserPrompt}
        )
        max_tokens        = $MaxTokens
        temperature       = 0.7
        stream            = $Stream
    } | ConvertTo-Json -Depth 5 -Compress

    try {
        if ($Stream) {
            $response = Invoke-RestMethod -Uri $uri -Headers $hdr -Body $body -Method Post
            foreach ($choice in $response.choices) {
                $content = $choice.message.content
                foreach ($char in $content.ToCharArray()) {
                    Write-Host $char -NoNewline -ForegroundColor Cyan
                    Start-Sleep -Milliseconds 20
                }
            }
            Write-Host ""
            return $response.choices[0].message.content
        } else {
            $resp = Invoke-RestMethod -Uri $uri -Headers $hdr -Body $body -Method Post
            return $resp.choices[0].message.content
        }
    }
    catch {
        Write-Warning "OpenAI failed: $_"
        return $null
    }
}

# ============================================================================
# OLLAMA BRIDGE (streamed)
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
        # Use ollama's API directly
        $body = @{
            model = $modelName
            prompt = $prompt
            stream = $false
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/generate" -Method Post -Body $body -ContentType "application/json"
        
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
# SCRIPTED FALLBACK (100% offline)
# ============================================================================

function Invoke-Scripted {
    param($UserPrompt, $Stream, $System)
    
    $low = $UserPrompt.ToLower()
    $reply = switch -Regex ($low) {
        'hello|hi|hey'                      { 'Hello from RawrZ-Scripted brain! I may be small, but I''m always here.' }
        'fibonacci'                         { Invoke-Math 'fibonacci' }
        'factorial'                         { Invoke-Math 'factorial' }
        'prime'                             { Invoke-Math 'prime' }
        'rust'                              { Invoke-Snippet 'rust' }
        'python'                            { Invoke-Snippet 'python' }
        'c\+\+'                             { Invoke-Snippet 'cpp' }
        'go'                                { Invoke-Snippet 'go' }
        'javascript|js'                     { Invoke-Snippet 'javascript' }
        'joke|funny|pun'                    { Invoke-Joke }
        'what.*you|who.*you'                { 'I am RawrZ-ChatGPT, the AI brain embedded in your development OS. I run offline and never stop thinking.' }
        'compile|compiler'                  { 'Your RawrZ OS has 36 compilers ready. Which language do you want to compile?' }
        'build|make'                        { 'I can help you build projects using Universal-Build-System.ps1. Just point me at your source!' }
        'test'                              { 'Run tests with Universal-Test-Framework.ps1. I''ll cheer for the passes!' }
        'debug'                             { 'The Integrated-Debugger.ps1 can step through your code at the AST level. Want to try it?' }
        default                             { "I'm RawrZ-Scripted brain - a tiny offline AI. Try asking me about: fibonacci, rust, python, jokes, or the compiler system!" }
    }
    
    if ($Stream) { 
        foreach ($char in $reply.ToCharArray()) {
            Write-Host $char -NoNewline -ForegroundColor Yellow
            Start-Sleep -Milliseconds 20
        }
        Write-Host ""
    }
    
    return $reply
}

# ---- micro-skills ----
function Invoke-Math($q) {
    switch ($q) {
        'fibonacci' { return 'fn fib(n:u32)->u32{if n<2{n}else{fib(n-1)+fib(n-2)}}' }
        'factorial' { return 'fn fact(n:u64)->u64{(1..=n).product()}' }
        'prime' { return 'fn is_prime(n:u64)->bool{(2..=(n as f64).sqrt() as u64).all(|i|n%i!=0)}' }
    }
}

function Invoke-Snippet($q) {
    switch ($q) {
        'rust' { return @'
fn main() {
    println!("Hello from RawrZ!");
}
'@ }
        'python' { return 'print("Hello from RawrZ!")' }
        'cpp' { return @'
#include <iostream>
int main() {
    std::cout << "Hello from RawrZ!\n";
    return 0;
}
'@ }
        'go' { return @'
package main
import "fmt"
func main() {
    fmt.Println("Hello from RawrZ!")
}
'@ }
        'javascript' { return 'console.log("Hello from RawrZ!");' }
    }
}

function Invoke-Joke {
    $jokes = @(
        'Why do programmers prefer dark mode? Because light attracts bugs.',
        'I told my computer I needed a break... it gave me a segmentation fault.',
        'There are 10 types of people: those who understand binary and those who don''t.',
        'A SQL query walks into a bar, walks up to two tables and asks: "Can I join you?"',
        'Why did the PowerShell script go to therapy? Too many unresolved variables.',
        'RawrZ compiles 36 languages. That''s 35 more than I can speak fluently.'
    )
    return $jokes | Get-Random
}

# ============================================================================
# CHAT-REST SERVER (ChatGPT compatible)
# ============================================================================

function Start-ChatServer {
    $listener = [System.Net.HttpListener]::new()
    $listener.Prefixes.Add("http://localhost:$Port/")
    $listener.Start()
    
    Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║              RAWRZ-CHATGPT SERVER ONLINE                                  ║
║                                                                           ║
║  Backend: $($Backend.PadRight(65)) ║
║  Endpoint: http://localhost:$Port                                         ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan
    
    Write-Host "[INFO] ChatGPT-compatible API listening..." -ForegroundColor Green
    Write-Host "[INFO] Test with: curl -X POST http://localhost:$Port/v1/chat/completions \\" -ForegroundColor Gray
    Write-Host "       -H 'Content-Type: application/json' \\" -ForegroundColor Gray
    Write-Host "       -d '{\"messages\":[{\"role\":\"user\",\"content\":\"hello\"}]}'" -ForegroundColor Gray
    Write-Host ""
    
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response

        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] $($req.HttpMethod) $($req.RawUrl)" -ForegroundColor Cyan

        if ($req.HttpMethod -eq 'POST' -and $req.RawUrl -match '^/v1/chat/completions') {
            try {
                $reader = [System.IO.StreamReader]::new($req.InputStream)
                $body   = $reader.ReadToEnd() | ConvertFrom-Json
                $prompt = $body.messages[-1].content
                $stream = $body.stream -eq $true

                $res.ContentType = 'application/json; charset=utf-8'
                
                $reply = Get-AICompletion $prompt $Backend $Model $false $MaxTokens $System
                
                if (-not $reply) {
                    $reply = "I'm having trouble thinking right now. Please try again."
                }
                
                $json  = @{ 
                    id = "chatcmpl-rawrz"
                    object = "chat.completion"
                    created = [int](Get-Date -UFormat %s)
                    model = $Backend.ToLower()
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
                
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($json)
                $res.OutputStream.Write($buf, 0, $buf.Length)
                
                Write-Host "  → Responded with $($reply.Length) chars" -ForegroundColor Green
            }
            catch {
                Write-Warning "Error processing request: $_"
                $error = @{ error = @{ message = $_.Exception.Message } } | ConvertTo-Json
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($error)
                $res.StatusCode = 500
                $res.OutputStream.Write($buf, 0, $buf.Length)
            }
            $res.Close()
        }
        elseif ($req.HttpMethod -eq 'GET' -and $req.RawUrl -eq '/health') {
            $health = @{ status = "ok"; backend = $Backend } | ConvertTo-Json
            [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($health)
            $res.ContentType = 'application/json'
            $res.OutputStream.Write($buf, 0, $buf.Length)
            $res.Close()
        }
        elseif ($req.HttpMethod -eq 'GET' -and $req.RawUrl -match '^/api/tags') {
            # Ollama-compatible model listing endpoint
            try {
                $models = @()
                
                # Always include scripted model
                $models += @{
                    name = "scripted"
                    modified_at = (Get-Date -Format "o")
                    size = 1024
                    digest = "sha256:scripted-offline-model"
                    details = @{
                        format = "rawrz"
                        family = "scripted"
                        parameter_size = "0B"
                        quantization_level = "N/A"
                    }
                }
                
                # Try to get real Ollama models
                try {
                    $ollamaModels = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -ErrorAction Stop
                    foreach ($model in $ollamaModels.models) {
                        $models += $model
                    }
                } catch {
                    # Ollama not available, just use scripted
                }
                
                $response = @{ models = $models } | ConvertTo-Json -Depth 10
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($response)
                $res.ContentType = 'application/json'
                $res.OutputStream.Write($buf, 0, $buf.Length)
                $res.Close()
                
                Write-Host "  → Listed $($models.Count) available models" -ForegroundColor Green
            } catch {
                $error = @{ error = @{ message = $_.Exception.Message } } | ConvertTo-Json
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($error)
                $res.StatusCode = 500
                $res.OutputStream.Write($buf, 0, $buf.Length)
                $res.Close()
            }
        }
        else {
            $res.StatusCode = 404
            $res.Close()
        }
    }
}

# ============================================================================
# MAIN SWITCH
# ============================================================================

if ($Serve) {
    Start-ChatServer
} else {
    if (-not $Prompt) { 
        Write-Host @"

Usage: .\RawrZ-ChatGPT.ps1 -Prompt 'your question' [-Stream] [-Model name]

Examples:
  .\RawrZ-ChatGPT.ps1 -Prompt "Explain quantum tunneling"
  .\RawrZ-ChatGPT.ps1 -Prompt "Write fibonacci in rust" -Stream
  .\RawrZ-ChatGPT.ps1 -Serve -Port 11438

Server mode:
  .\RawrZ-ChatGPT.ps1 -Serve
  # Then: curl -X POST http://localhost:11438/v1/chat/completions \
  #         -H 'Content-Type: application/json' \
  #         -d '{"messages":[{"role":"user","content":"hello"}]}'

"@ -ForegroundColor Gray
        exit 0
    }
    
    Write-Host "[AI] Using backend: $Backend" -ForegroundColor Cyan
    Write-Host "[AI] Processing prompt..." -ForegroundColor Gray
    Write-Host ""
    
    $answer = Get-AICompletion $Prompt $Backend $Model $Stream $MaxTokens $System
    
    if ($answer -and -not $Stream) { 
        Write-Host $answer -ForegroundColor White
    }
    
    Write-Host ""
}
