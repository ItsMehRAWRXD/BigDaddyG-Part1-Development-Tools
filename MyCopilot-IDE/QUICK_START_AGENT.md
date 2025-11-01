# OLLAMA AGENT - QUICK START

## What You Just Got

Your Ollama copilot now has **FULL CONTROL** of your IDE - just like Cursor! 🚀

## Setup (2 minutes)

1. **Start Ollama**
   ```bash
   ollama serve
   ollama pull llama2
   ```

2. **Start IDE Server**
   ```bash
   cd D:\mycopilot-plus-plus-ide
   node server\server.js
   ```

3. **Launch Test**
   ```bash
   D:\START_OLLAMA_AGENT_TEST.bat
   ```

## What Your Agent Can Do

### File Operations
- Create files
- Read files
- Edit files  
- Delete files
- List directories

### Code Operations
- Write code
- Refactor code
- Fix bugs
- Add features
- Generate tests
- Add documentation

### Terminal Operations
- Run any command
- Install packages
- Git operations
- Build projects
- Run tests

### IDE Control
- Control editor
- Set language modes
- Add breakpoints
- Format code
- Search & replace

## Try These Commands

### Command 1: Simple File Creation
```
Create a Python file at D:\hello.py that prints "Hello World" 10 times, then run it
```

### Command 2: Project Setup
```
Create a Node.js Express project in D:\myapp with:
- package.json
- index.js (Express server on port 3000)
- README.md
Then install dependencies
```

### Command 3: Code Analysis
```
Read the current editor content, analyze it, and tell me:
- What does it do?
- Any bugs?
- How to improve it?
```

### Command 4: Refactoring
```
Refactor the current code to be more maintainable:
- Extract repeated code
- Add error handling
- Improve naming
- Add comments
Then update the file
```

### Command 5: Git Operations
```
Initialize a git repo, add all files, and commit with message "Initial commit"
```

## Enable Agentic Mode

**IMPORTANT:** Check the "Agentic Mode" box to let the agent execute actions automatically!

Without Agentic Mode: Agent just talks
With Agentic Mode: Agent actually DOES things

## Test Interface

Open: `D:\test_ollama_agent.html`

Sections:
1. **Connection Status** - Check Ollama
2. **Agent Chat** - Talk to agent
3. **File Operations** - Test file tools
4. **Editor Operations** - Test editor control
5. **Terminal Operations** - Test commands
6. **Search & Replace** - Test search
7. **Available Tools** - See all tools
8. **Complex Tasks** - Pre-built tasks
9. **Full Demos** - Complete workflows

## IDE Integration

Add this to your IDE:

```javascript
// In your IDE's init function
window.ollamaAgent = new OllamaAgentController(ide);
```

Now use it:

```javascript
// Chat with agent
await ide.ollamaAgent.chat("Create a hello world script");

// Enable agent actions
ide.ollamaAgent.setAgenticMode(true);

// Execute complex task
await ide.ollamaAgent.executeTask({
    type: 'create-file',
    specs: 'Python Flask API'
});
```

## Keyboard Shortcut

Add to your IDE for quick access:

```javascript
// Ctrl+Alt+A to ask agent
document.addEventListener('keydown', async (e) => {
    if (e.ctrlKey && e.altKey && e.key === 'a') {
        const prompt = window.prompt('Ask the agent:');
        if (prompt) {
            const response = await ide.ollamaAgent.chat(prompt);
            alert(response);
        }
    }
});
```

## Extension API

Your agent can use these tools:

```javascript
// File tools
window.extensionAPI.readFile(path)
window.extensionAPI.writeFile(path, content)
window.extensionAPI.listFiles(directory)
window.extensionAPI.deleteFile(path)

// Editor tools  
window.extensionAPI.getEditorContent()
window.extensionAPI.setEditorContent(content)
window.extensionAPI.getSelectedText()
window.extensionAPI.replaceSelection(text)

// Terminal tools
window.extensionAPI.executeTerminalCommand(cmd)
window.extensionAPI.gitCommand(cmd)
window.extensionAPI.installPackage(name, manager)

// Search tools
window.extensionAPI.searchInFiles(pattern, dir)
window.extensionAPI.replaceInFiles(pattern, replacement, dir)

// Project tools
window.extensionAPI.createProject(name, template)
window.extensionAPI.buildProject()
window.extensionAPI.testProject()

// Debug tools
window.extensionAPI.debugCode()
window.extensionAPI.addBreakpoint(line)
window.extensionAPI.stepOver()

// IDE tools
window.extensionAPI.createExtension(name, displayName, code)
window.extensionAPI.modifyIDE(changes)
```

## Best Models for Coding

```bash
# Fast and good
ollama pull llama2

# Best for code
ollama pull codellama

# Code specialist
ollama pull deepseek-coder

# Balanced
ollama pull mistral
```

## Common Issues

### Ollama not connecting?
```bash
ollama serve
```

### IDE server not running?
```bash
cd D:\mycopilot-plus-plus-ide
node server\server.js
```

### Agent not doing anything?
- Check "Agentic Mode" box
- Make sure Ollama is running
- Check browser console for errors

## Files Created

1. `D:\mycopilot-plus-plus-ide\js\ai\ollamaAgentController.js` - Main agent controller
2. `D:\test_ollama_agent.html` - Test interface
3. `D:\OLLAMA_AGENT_GUIDE.md` - Full documentation
4. `D:\QUICK_START_AGENT.md` - This file
5. `D:\START_OLLAMA_AGENT_TEST.bat` - Launch script

## Next Steps

1. Run `D:\START_OLLAMA_AGENT_TEST.bat`
2. Open test interface
3. Enable Agentic Mode
4. Try the demo commands
5. Integrate into your IDE
6. Build amazing things!

## Support

See full documentation: `D:\OLLAMA_AGENT_GUIDE.md`

---

**You now have a fully autonomous AI coding assistant!** 🎉

Just like Cursor, but running 100% locally with Ollama!

