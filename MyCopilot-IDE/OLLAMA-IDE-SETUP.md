# RawrZ IDE Glass - Ollama Edition Setup Guide

## Current Status: WORKING

Your Ollama IDE is now configured and ready to use!

## What Was Fixed

1. **CORS Issue Resolved** - Ollama now runs with `OLLAMA_ORIGINS="*"` to allow browser connections
2. **Better Error Handling** - IDE now shows clear error messages and instructions
3. **Retry Button Added** - You can manually retry the connection if needed
4. **22 Models Detected** - Your Ollama installation has 22 models ready to use

## Installed Models (Recommended for Coding)

- `qwen2.5-coder:latest` (7.6B) - Excellent for code generation
- `codellama:7b` (7B) - Meta's code-focused model
- `deepseek-coder:6.7b` (7B) - DeepSeek's coding specialist
- Plus 19 more general-purpose models

## How to Use

### Starting Ollama with CORS (Required Every Time)

**Option 1: Use the PowerShell Script (Recommended)**
```powershell
pwsh -File D:\Start-Ollama-With-CORS.ps1
```

**Option 2: Manual Command**
```powershell
$env:OLLAMA_ORIGINS="*"; ollama serve
```

**Option 3: Set Permanently (Requires Admin)**
```powershell
# Run PowerShell as Administrator
setx OLLAMA_ORIGINS "*" /M
# Then restart Ollama
ollama serve
```

### Opening the IDE

1. Make sure Ollama is running with CORS enabled (see above)
2. Open: `D:\RawrZ-IDE-Glass-Ollama.html` in your browser
3. Wait for connection status to show "Connected"
4. Select a model from the dropdown
5. Start coding with AI assistance!

## Features

- **Real-Time AI Assistance** - Chat with local AI models as you code
- **Code Generation** - Ask AI to generate code snippets
- **Code Explanation** - Get explanations for existing code
- **Code Optimization** - Request performance improvements
- **Debug Help** - Find and fix bugs with AI assistance
- **Multi-Language Support** - C#, JavaScript, Python, Rust, Go, Java, C++, TypeScript
- **File Management** - Open, edit, and save files
- **Syntax Highlighting** - Clean editor interface
- **Terminal Output** - See compilation and execution results

## Quick Actions

- **Generate** - Create complete examples
- **Explain** - Understand what code does
- **Optimize** - Improve code performance
- **Debug** - Find potential issues

## Keyboard Shortcuts

- `Ctrl+S` - Save current file
- `Ctrl+Enter` - Send AI message (when in chat input)

## Troubleshooting

### "Failed to fetch" or CORS errors
- Make sure Ollama is running with CORS enabled
- Restart Ollama using the script: `D:\Start-Ollama-With-CORS.ps1`
- Click the "Retry Connection" button in the IDE

### No models showing up
- Run: `ollama list` to check installed models
- Install a model: `ollama pull codellama`
- Click "Retry Connection" after installing

### Slow responses
- Use smaller models (3B-7B parameters)
- Try `qwen2.5-coder:7b` or `codellama:7b` for coding
- Close other AI applications using Ollama

### AI not responding
1. Check connection status shows "Connected"
2. Make sure a model is selected in the dropdown
3. Verify Ollama process is running: `Get-Process ollama`
4. Check Ollama logs in the PowerShell window

## Best Models for Different Tasks

### Code Generation
- `qwen2.5-coder:latest` - Best overall for coding
- `deepseek-coder:6.7b` - Great for complex algorithms
- `codellama:7b` - Solid general coding model

### Code Explanation
- `qwen2.5:latest` - Excellent explanations
- `llama3.1:latest` - Clear, detailed responses
- `mistral:latest` - Concise explanations

### Quick Testing
- `llama3.2:3b` - Fast, small model
- `qwen2.5:3b` - Quick responses
- `phi3:latest` - Efficient for simple tasks

## Advanced Tips

1. **Context Matters** - The AI sees your current code, so keep relevant code in the editor
2. **Be Specific** - Clear questions get better answers
3. **Iterate** - Refine responses by asking follow-up questions
4. **Apply Code** - Use the "Apply to Editor" button to insert AI-generated code
5. **Multiple Tabs** - Open multiple files and switch between them

## Installing New Models

```powershell
# Coding models
ollama pull codellama
ollama pull qwen2.5-coder
ollama pull deepseek-coder

# General models
ollama pull llama3.1
ollama pull mistral
ollama pull qwen2.5

# Small/fast models
ollama pull llama3.2:3b
ollama pull qwen2.5:3b
ollama pull phi3
```

## System Requirements

- **Ollama**: Latest version from https://ollama.ai
- **Browser**: Chrome, Edge, Firefox (modern version)
- **RAM**: 8GB minimum, 16GB+ recommended
- **Disk Space**: ~4-5GB per model

## Support

If you encounter issues:
1. Check the terminal output where Ollama is running
2. Verify CORS is enabled (see error messages in IDE terminal)
3. Try a different model
4. Restart Ollama and refresh the browser

## Files Created

- `D:\RawrZ-IDE-Glass-Ollama.html` - Main IDE file
- `D:\Start-Ollama-With-CORS.ps1` - Startup script
- `D:\OLLAMA-IDE-SETUP.md` - This guide

## Next Steps

1. Open the IDE: `D:\RawrZ-IDE-Glass-Ollama.html`
2. Select `qwen2.5-coder:latest` from the dropdown
3. Try asking: "Generate a hello world in C#"
4. Click "Apply to Editor" if you like the result
5. Experiment with other quick actions

Enjoy coding with AI assistance!

