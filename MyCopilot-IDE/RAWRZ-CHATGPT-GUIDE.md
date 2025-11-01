# RawrZ-ChatGPT Integration Guide

## Overview

RawrZ-ChatGPT is a multi-backend AI chat interface integrated with your 36-language compiler ecosystem. It automatically detects and uses the best available AI backend.

## Architecture

```
┌─────────────────────────────────────────────────┐
│           RawrZ-ChatGPT.ps1                     │
│  (Multi-backend AI interface)                   │
└─────────────┬───────────────────────────────────┘
              │
    ┌─────────┴──────────┬──────────────┐
    ▼                    ▼              ▼
┌─────────┐      ┌──────────────┐  ┌──────────┐
│ OpenAI  │      │   Ollama     │  │ Scripted │
│   API   │      │  (local LLM) │  │ Fallback │
└─────────┘      └──────────────┘  └──────────┘
                                    (always available)
```

## Backend Priority

1. **OpenAI** - Used if `OPENAI_API_KEY` environment variable is set
2. **Ollama** - Used if Ollama is running on `localhost:11434`
3. **Scripted** - Always available, works completely offline

## Installation

No installation required! Just ensure you have PowerShell Core:

```powershell
# Verify PowerShell version
$PSVersionTable.PSVersion  # Should be 7.0+
```

## Basic Usage

### CLI Mode

```powershell
# Simple query
.\RawrZ-ChatGPT.ps1 -Prompt "explain async/await"

# Code generation
.\RawrZ-ChatGPT.ps1 -Prompt "write fibonacci in rust"

# Streaming output (simulated in offline mode)
.\RawrZ-ChatGPT.ps1 -Prompt "hello" -Stream

# Custom model
.\RawrZ-ChatGPT.ps1 -Prompt "question" -Model "gpt-4"
```

### Server Mode

Start as a ChatGPT-compatible REST API:

```powershell
.\RawrZ-ChatGPT.ps1 -Serve -Port 11438
```

Then use via HTTP:

```bash
# Health check
curl http://localhost:11438/health

# Chat completion
curl -X POST http://localhost:11438/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "rawrz-chatgpt",
    "messages": [
      {"role": "user", "content": "hello"}
    ]
  }'
```

## Backend Configuration

### OpenAI

```powershell
# Set API key
$env:OPENAI_API_KEY = "sk-your-key-here"

# Now use OpenAI backend automatically
.\RawrZ-ChatGPT.ps1 -Prompt "complex question"

# Specify model
.\RawrZ-ChatGPT.ps1 -Prompt "question" -Model "gpt-4"
```

### Ollama

```bash
# Install Ollama (if not already installed)
# Download from: https://ollama.ai

# Start Ollama service
ollama serve

# Pull a model
ollama pull llama3.2

# RawrZ-ChatGPT will auto-detect and use it
pwsh -File RawrZ-ChatGPT.ps1 -Prompt "question"
```

### Scripted (Offline)

No configuration needed - always works offline:

```powershell
# Works without any internet or external services
.\RawrZ-ChatGPT.ps1 -Prompt "fibonacci"
.\RawrZ-ChatGPT.ps1 -Prompt "rust code"
.\RawrZ-ChatGPT.ps1 -Prompt "joke"
```

## Integration with RawrZ Ecosystem

### With Real-Execution-Engine

Generate code with AI, then execute it:

```powershell
# 1. Generate code
$code = .\RawrZ-ChatGPT.ps1 -Prompt "python fibonacci function, code only"

# 2. Save to file
$code | Set-Content test.py

# 3. Execute with Real-Execution-Engine
.\Real-Execution-Engine.ps1 -SourceFile test.py -Language python
```

### With Meta-Compiler-Generator

AI-assisted compiler generation:

```powershell
# Ask AI for language specification
.\RawrZ-ChatGPT.ps1 -Prompt "what are the key features of Delphi?"

# Generate compiler
.\Meta-Compiler-Generator.ps1 -Language delphi
```

### With Universal Tools

```powershell
# AI-assisted debugging
$error = "TypeError: undefined is not a function"
.\RawrZ-ChatGPT.ps1 -Prompt "explain this error: $error"

# AI-assisted optimization
.\RawrZ-ChatGPT.ps1 -Prompt "how can I optimize this code: $(Get-Content myfile.js)"
```

## Scripted Backend Capabilities

When running offline (scripted backend), RawrZ-ChatGPT supports:

### Code Snippets

- **Fibonacci**: `.\RawrZ-ChatGPT.ps1 -Prompt "fibonacci"`
- **Factorial**: `.\RawrZ-ChatGPT.ps1 -Prompt "factorial"`  
- **Prime Check**: `.\RawrZ-ChatGPT.ps1 -Prompt "prime"`

### Language Templates

- **Rust**: `.\RawrZ-ChatGPT.ps1 -Prompt "rust"`
- **Python**: `.\RawrZ-ChatGPT.ps1 -Prompt "python"`
- **C++**: `.\RawrZ-ChatGPT.ps1 -Prompt "c++"`
- **Go**: `.\RawrZ-ChatGPT.ps1 -Prompt "go"`

### Entertainment

- **Jokes**: `.\RawrZ-ChatGPT.ps1 -Prompt "joke"`
- **Help**: `.\RawrZ-ChatGPT.ps1 -Prompt "help"`

## REST API Specification

### Endpoints

#### POST /v1/chat/completions

ChatGPT-compatible completion endpoint.

**Request:**

```json
{
  "model": "rawrz-chatgpt",
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ],
  "max_tokens": 2048,
  "temperature": 0.7,
  "stream": false
}
```

**Response:**

```json
{
  "id": "chatcmpl-abc123",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "rawrz-chatgpt",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Hello! How can I help you?"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 20,
    "total_tokens": 30
  }
}
```

#### GET /health

Health check endpoint.

**Response:**

```json
{
  "status": "ok",
  "backend": "Scripted",
  "available_backends": ["Scripted"],
  "timestamp": "2025-10-11T12:00:00Z"
}
```

## Advanced Usage

### Custom System Prompt

```powershell
.\RawrZ-ChatGPT.ps1 -Prompt "hello" -System "You are a Rust expert."
```

### Token Limits

```powershell
.\RawrZ-ChatGPT.ps1 -Prompt "long question" -MaxTokens 4096
```

### Programmatic Use

```powershell
# Use in scripts
$answer = .\RawrZ-ChatGPT.ps1 -Prompt "what is 2+2?"
if ($answer -match "4") {
    Write-Host "Correct!"
}
```

## Performance

### Offline (Scripted)
- **Latency**: < 10ms
- **No internet required**
- **Always available**

### Ollama (Local)
- **Latency**: 100-500ms (depending on model size)
- **Privacy**: All data stays local
- **Works offline**

### OpenAI (Cloud)
- **Latency**: 500-2000ms (network dependent)
- **Best quality responses**
- **Requires internet**

## Troubleshooting

### Server won't start

```powershell
# Check if port is in use
Get-NetTCPConnection -LocalPort 11438

# Use different port
.\RawrZ-ChatGPT.ps1 -Serve -Port 11439
```

### OpenAI not working

```powershell
# Verify API key is set
$env:OPENAI_API_KEY

# Test with curl
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $env:OPENAI_API_KEY"
```

### Ollama not detected

```powershell
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Start Ollama if needed
ollama serve
```

## Examples

### Example 1: Code Review Assistant

```powershell
# Start server
.\RawrZ-ChatGPT.ps1 -Serve -Port 11438

# In another terminal - send code for review
$code = Get-Content myfile.rs -Raw
$body = @{
    messages = @(
        @{ role = "user"; content = "Review this Rust code: $code" }
    )
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:11438/v1/chat/completions `
    -Method Post -Body $body -ContentType "application/json"
```

### Example 2: Interactive Learning

```powershell
# Learn about compilers
.\RawrZ-ChatGPT.ps1 -Prompt "explain how lexers work"
.\RawrZ-ChatGPT.ps1 -Prompt "show me a simple parser example"
.\RawrZ-ChatGPT.ps1 -Prompt "what is an AST?"
```

### Example 3: Build Automation

```powershell
# AI-assisted build script generation
$spec = "I need a build script for a Rust project with tests"
$script = .\RawrZ-ChatGPT.ps1 -Prompt $spec

# Save and use
$script | Set-Content build.ps1
.\build.ps1
```

## Extending the Scripted Backend

Edit `Invoke-Scripted` function in `RawrZ-ChatGPT.ps1`:

```powershell
function Invoke-Scripted {
    param([string]$UserPrompt, [bool]$StreamOutput, [string]$SystemPrompt)
    
    $low = $UserPrompt.ToLower()
    
    $reply = switch -Regex ($low) {
        # Add your custom patterns here
        'mypattern' {
            'My custom response'
        }
        # ... existing patterns ...
    }
    
    return $reply
}
```

## Future Enhancements

Planned features:

1. **Conversation Memory** - SQLite-backed session storage
2. **GGUF Integration** - Load quantized models directly
3. **Multi-turn Context** - Maintain conversation history
4. **Tool Calling** - Execute RawrZ compilers from AI commands
5. **Voice Interface** - Speech-to-text integration

## See Also

- `Demo-RawrZ-ChatGPT.ps1` - Full demonstration script
- `Real-Execution-Engine.ps1` - Code execution engine
- `Meta-Compiler-Generator.ps1` - Compiler generation tool
- `Compiler-Registry.json` - Language configuration

## License

Part of the RawrZ ecosystem - zero dependencies, production-ready.

---

**Created**: 2025-10-11  
**Version**: 1.0  
**Author**: RawrZ Development Team

