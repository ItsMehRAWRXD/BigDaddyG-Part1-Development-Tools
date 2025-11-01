# MyCopilot++ IDE - Universal AI Guide

## Overview

MyCopilot++ IDE is a complete development environment with **dual AI support**:
- **Local Ollama** - Free, offline AI coding (qwen2.5-coder, codellama, etc.)
- **Web Chat Proxy** - Use your **paid** ChatGPT, Claude, Kimi, Gemini, Perplexity subscriptions

## Features

### Cursor-Style Agentic Coding

✅ **Inline Edit** (Ctrl+K) - Select code and modify it with AI  
✅ **Chat Integration** (Ctrl+L) - Open AI chat instantly  
✅ **Composer Mode** (Ctrl+I) - Multi-step coding tasks  
✅ **Diff View** - See changes side-by-side before applying  
✅ **Accept/Reject** - Review and approve AI suggestions  
✅ **Multi-File Editing** - Apply code to any open file  
✅ **Workspace Context** - AI sees all your files  

### AI Providers

| Provider | Type | Authentication | Cost |
|----------|------|----------------|------|
| **Ollama** | Local | None | Free |
| **ChatGPT** | Web | Gmail login | Paid subscription |
| **Claude** | Web | Gmail login | Free/Paid |
| **Kimi** | Web | None | Free |
| **Gemini** | Web | Gmail login | Free |
| **Perplexity** | Web | None | Free |

## Installation

### 1. Install Ollama (for local AI)

```powershell
# Download from https://ollama.ai
# Or use winget
winget install Ollama.Ollama

# Pull models
ollama pull qwen2.5-coder:7b
ollama pull codellama:7b
ollama pull deepseek-coder:6.7b

# Start Ollama service
ollama serve
```

### 2. Install Universal Chat Proxy (for web AI)

```powershell
# Navigate to IDE directory
cd D:\

# Install dependencies
npm install

# Start the proxy
node Universal-Chat-Proxy.js
```

**First Run**: Browser window opens for Gmail login (one-time only!)

### 3. Launch the IDE

```powershell
pwsh D:\Launch-MyCopilot-Complete.ps1
```

## Usage

### Agentic Coding Features

#### 1. Inline Edit (Ctrl+K)

**Like Cursor's Ctrl+K!**

```
1. Select code in editor
2. Press Ctrl+K
3. Type instruction: "add error handling"
4. AI modifies ONLY selected code
5. Accept or Reject changes
```

#### 2. Composer Mode (Ctrl+I)

**Like Cursor's Composer!**

```
1. Press Ctrl+I
2. Describe task: "Create a REST API with auth"
3. AI breaks into steps
4. Provides code for each step
5. Apply to multiple files
```

#### 3. Quick Actions

- **🔮 Complete** - Finish incomplete code
- **🔧 Fix** - Find and fix bugs
- **⚡ Optimize** - Improve performance
- **📖 Explain** - Understand code
- **✓ Tests** - Generate unit tests
- **📝 Docs** - Add documentation
- **♻️ Refactor** - Restructure code

#### 4. Diff View

```
1. Get AI suggestion
2. Click "👁️ Show Diff"
3. See side-by-side comparison
4. Accept or Reject
```

#### 5. Multi-File Editing

```
1. Get AI code
2. Click "📄 Apply to File..."
3. Choose from open files OR
4. Create new file
```

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| **Ctrl+K** | Inline Edit (Cursor-style) |
| **Ctrl+L** | Open AI Chat |
| **Ctrl+I** | Composer Mode |
| **Ctrl+Alt+B** | Toggle AI Pane |
| **Ctrl+Shift+T** | New Chat Tab |
| **Ctrl+Shift+L** | Scan Workspace |
| **Ctrl+N** | New File |
| **Ctrl+S** | Save File |
| **Ctrl+W** | Close Tab |
| **Ctrl+Shift+B** | Compile |
| **Ctrl+Shift+R** | Run |

### Switching Providers

#### In Settings (Ctrl+,)

```
Settings > AI > Agentic Coding

Ollama Settings:
  ✓ Enable Agentic Mode
  ✓ Auto Complete Code
  ✓ Auto Fix Bugs
  ✓ Code Optimization

Web/Proxy Settings:
  ✓ Enable Agentic Mode
  ✓ Auto Complete Code
  ✓ Multi-file Refactoring
```

#### In AI Pane

```
1. Open AI Pane (Ctrl+Alt+B)
2. Select Provider dropdown:
   - Local Ollama
   - ChatGPT (Paid)
   - Claude (Paid)
   - Kimi (Free)
   - Gemini (Free)
   - Perplexity (Free)
3. Select Model
4. Start chatting!
```

## Workflow Examples

### Example 1: Fix Bug with Local Ollama

```
1. Open file with bug
2. Select buggy code
3. Press Ctrl+K
4. Type: "fix the null pointer exception"
5. Provider: Local Ollama
6. Model: qwen2.5-coder:7b
7. Review Diff
8. Click "✓ Accept"
```

### Example 2: Generate Tests with ChatGPT

```
1. Open your code file
2. Press Ctrl+Alt+B (AI Pane)
3. Provider: ChatGPT (Paid)
4. Click "✓ Tests" button
5. AI generates comprehensive tests
6. Click "📄 Apply to File..."
7. Create "test_mycode.py"
```

### Example 3: Multi-Step Project with Claude

```
1. Press Ctrl+I (Composer)
2. Task: "Create a todo app with React"
3. Provider: Claude (Paid)
4. AI provides:
   - File structure
   - Component code
   - State management
   - API integration
5. Apply each piece to files
6. Build complete app!
```

### Example 4: Code Review with Workspace Context

```
1. Click "📁 Scan" button
2. Select workspace folder
3. AI indexes all files
4. Chat: "Review security in auth.js"
5. AI sees entire workspace context
6. Get comprehensive security review
```

## Configuration

### Agentic Settings

**Settings > AI > Agentic Coding (Ollama)**

- ✓ Enable Agentic Mode - Master toggle for local AI
- ✓ Auto Complete Code - Suggest completions as you type
- ✓ Auto Fix Bugs - Detect and fix issues automatically
- ✓ Auto Generate Tests - Create tests for new functions
- ✓ Auto Documentation - Add docstrings/comments
- ✓ Code Optimization - Suggest performance improvements

**Settings > AI > Agentic Coding (Web/Proxy)**

- ✓ Enable Agentic Mode - Master toggle for web AI
- ✓ Auto Complete Code - AI completions
- ✓ Auto Fix Bugs - Bug detection
- ✓ Auto Generate Tests - Test generation
- ✓ Auto Documentation - Doc generation
- ✓ Code Optimization - Performance tips
- ✓ Multi-file Refactoring - Cross-file changes

### Chat Settings

- **Default Mode** - Agent / Plan / Ask
- **Text Size** - 10-20px
- **Auto Clear Chat** - Clear on new session
- **Scroll to New Messages** - Auto-scroll
- **Max Tab Count** - Maximum chat tabs (1-50)

### Context Settings

- **Include Full Folder Context** - Share entire workspace
- **Web Search Tools** - Enable web search
- **Auto Accept Web Search** - Don't ask for permission
- **Hierarchical Cursor** - Nested context
- **Backspace Removes Context** - Quick cleanup

## Troubleshooting

### Ollama Not Connecting

```
Problem: "Ollama not available"

Solution:
1. Check if Ollama is running:
   ollama serve
2. Check models:
   ollama list
3. Pull a model:
   ollama pull qwen2.5-coder:7b
4. Restart IDE
```

### Chat Proxy Not Working

```
Problem: "Chat Proxy not running"

Solution:
1. Start the proxy:
   node Universal-Chat-Proxy.js
2. Login with Gmail (first time)
3. Wait for "Ready" message
4. Refresh IDE
```

### No Models Available

```
Problem: Empty model dropdown

Solution:
For Ollama:
1. Pull models first:
   ollama pull qwen2.5-coder:7b
2. Restart Ollama service
3. Refresh IDE

For Web:
1. Check proxy is running
2. Provider should auto-select
```

### Agentic Features Disabled

```
Problem: Action buttons grayed out

Solution:
1. Settings > AI > Agentic Coding
2. Enable for your provider (Ollama or Proxy)
3. Check provider is connected
4. Refresh AI pane
```

### Workspace Not Indexed

```
Problem: "No workspace files found"

Solution:
1. Click "📁 Scan" button
2. Select your project folder
3. Wait for indexing
4. Try agentic action again
```

## Best Practices

### 1. Use Local for Quick Tasks

```
✓ Code completion
✓ Simple bug fixes
✓ Variable renaming
✓ Quick explanations

Provider: Local Ollama
Model: qwen2.5-coder:7b (fast!)
```

### 2. Use Web for Complex Tasks

```
✓ Architecture design
✓ Multi-file refactoring
✓ Complex algorithms
✓ Detailed documentation

Provider: ChatGPT/Claude
Reason: Larger context, better reasoning
```

### 3. Scan Workspace First

```
Before big tasks:
1. Click "📁 Scan"
2. Index your project
3. Then use Composer (Ctrl+I)

Result: AI has full context!
```

### 4. Review Diffs Always

```
Never blindly accept:
1. Click "👁️ Show Diff"
2. Review line by line
3. Check for:
   - Logic changes
   - Breaking changes
   - Style consistency
4. Then Accept/Reject
```

### 5. Use Multiple Tabs

```
Organize your chats:
- Tab 1: Bug fixing
- Tab 2: Feature development
- Tab 3: Documentation
- Tab 4: Testing

Switch between tasks easily!
```

## Advanced Features

### Custom Prompts

```javascript
// In AI Chat
@workspace analyze security
@file explain this function
@selection optimize performance
```

### Multi-Provider Workflow

```
Step 1: Claude - Design architecture
Step 2: ChatGPT - Generate code
Step 3: Ollama - Quick fixes
Step 4: Claude - Final review
```

### Workspace Patterns

```
// AI learns from your patterns
1. Create example code
2. Scan workspace
3. AI follows your style!
```

## Performance Tips

### Ollama Performance

```powershell
# Use smaller models for speed
ollama pull qwen2.5-coder:3b    # 3B - Fast
ollama pull qwen2.5-coder:7b    # 7B - Balanced
ollama pull qwen2.5-coder:14b   # 14B - Best quality

# GPU acceleration (if available)
$env:OLLAMA_GPU = 'auto'
ollama serve
```

### Chat Proxy Performance

```
First run: Slower (Gmail login)
After: Fast! (session cached)

Cache location: .chat-proxy-sessions/
Keep this folder for instant login
```

## Security & Privacy

### Local Ollama

```
✓ 100% offline
✓ No data leaves your machine
✓ No API keys needed
✓ Full privacy
```

### Web Chat Proxy

```
⚠️ Data goes to provider (ChatGPT/Claude)
✓ Gmail OAuth (secure)
✓ Session cookies saved locally
✓ No API keys stored
✓ Your subscription, your data
```

## Updates

Check for updates:

```powershell
# Update Ollama
ollama update

# Update Chat Proxy
cd D:\
git pull  # if using git
npm update

# Update IDE
# Download latest MyCopilot-IDE-Complete.html
```

## Support

Issues? Check:

1. [Ollama Docs](https://ollama.ai/docs)
2. Terminal output in IDE (bottom pane)
3. Chat Proxy console logs
4. Settings > AI > Toggle agentic features

## Summary

🎯 **You now have a complete Cursor-style IDE!**

✓ Inline editing (Ctrl+K)  
✓ Composer mode (Ctrl+I)  
✓ Diff view with accept/reject  
✓ Multi-file editing  
✓ Workspace context  
✓ Dual AI (Local + Web)  
✓ Free offline + Paid online  

**Enjoy coding with AI superpowers! 🚀**

