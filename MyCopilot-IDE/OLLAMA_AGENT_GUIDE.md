# Ollama Agent Controller - Full IDE Control System

## Overview

This system gives your **Ollama (Local) Copilot** complete control over your IDE, similar to how Cursor operates. Your AI agent can now read/write files, execute commands, modify code, and control every aspect of the IDE.

## Architecture

```
Your IDE (localhost:8080)
    |
    +-- Extension API (window.extensionAPI)
    |       |
    |       +-- File Operations
    |       +-- Editor Control
    |       +-- Terminal Access
    |       +-- Search & Replace
    |       +-- Debugging
    |       +-- Project Management
    |
    +-- Ollama Agent Controller
            |
            +-- Ollama (localhost:11434)
            |
            +-- Agent Mode (Agentic/Chat)
            |
            +-- Tool Execution
```

## Installation & Setup

### 1. Prerequisites

- Ollama installed and running on localhost:11434
- Your IDE server running on localhost:8080
- Modern web browser

### 2. Install Ollama

```bash
# Download from https://ollama.ai
# Or via command line:
curl https://ollama.ai/install.sh | sh

# Start Ollama
ollama serve

# Pull a model (choose one or multiple)
ollama pull llama2          # General purpose
ollama pull codellama       # Code-specific
ollama pull mistral         # Fast and capable
ollama pull deepseek-coder  # Code expert
```

### 3. Integrate with Your IDE

Add this script to your IDE's HTML file:

```html
<script src="js/ai/ollamaAgentController.js"></script>
<script>
    // Initialize in your IDE's init function
    if (typeof OllamaAgentController !== 'undefined') {
        window.ollamaAgent = new OllamaAgentController(ide);
        console.log('Ollama Agent Controller initialized');
    }
</script>
```

### 4. Test the System

```bash
# Open the test interface
start http://localhost:8080/test_ollama_agent.html

# Or from command line
start D:\test_ollama_agent.html
```

## Available Tools & Capabilities

### File Operations
- **readFile(path)** - Read any file on the system
- **writeFile(path, content)** - Create or update files
- **listFiles(directory)** - List directory contents
- **deleteFile(path)** - Delete files
- **createFile(path, content)** - Create new files

### Editor Control
- **getEditorContent()** - Get current editor text
- **setEditorContent(content)** - Replace editor content
- **getSelectedText()** - Get selected text
- **replaceSelection(text)** - Replace selection
- **insertAtCursor(text)** - Insert at cursor
- **getCursorPosition()** - Get cursor line/column
- **setCursorPosition(line, ch)** - Move cursor
- **setLanguage(lang)** - Change syntax mode
- **analyzeCode()** - Get code metrics
- **formatCode()** - Format current code

### Terminal Operations
- **executeTerminalCommand(cmd)** - Run any shell command
- **gitCommand(cmd)** - Execute git commands
- **installPackage(name, manager)** - Install packages (npm, pip, etc)

### Search & Modify
- **searchInFiles(pattern, dir)** - Search across files
- **replaceInFiles(pattern, replacement, dir)** - Batch replace

### Project Management
- **createProject(name, template)** - Create new project
- **buildProject()** - Build current project
- **testProject()** - Run tests
- **getProjectStructure(dir)** - Get folder tree
- **getWorkspace()** - Get workspace info

### Debugging
- **debugCode()** - Start debugger
- **addBreakpoint(line)** - Add breakpoint
- **removeBreakpoint(line)** - Remove breakpoint
- **stepOver()** - Debug step over
- **stepInto()** - Debug step into
- **continueExecution()** - Continue debugging

### Notifications
- **showNotification(msg, type)** - Show user notifications (info/success/error)

### Extension System
- **createExtension(name, displayName, code)** - Create new IDE extension
- **downloadExtension(url)** - Install extension from URL
- **modifyIDE(changes)** - Modify IDE functionality

## Usage Modes

### 1. Chat Mode (Basic)
Simple Q&A with the agent:

```javascript
const response = await ollamaAgent.chat("How do I create a Python class?");
console.log(response);
```

### 2. Agentic Mode (Full Control)
Agent can execute actions automatically:

```javascript
// Enable agentic mode
ollamaAgent.setAgenticMode(true);

// Agent will now execute actions based on your request
await ollamaAgent.chat("Create a Python script that prints hello world and run it");

// The agent will:
// 1. Create the file
// 2. Write the code
// 3. Execute it
// 4. Show you the results
```

### 3. Task Execution
Pre-defined complex tasks:

```javascript
await ollamaAgent.executeTask({
    type: 'create-file',
    specs: 'Python Flask API with user authentication'
});

await ollamaAgent.executeTask({
    type: 'refactor-code',
    improvement: 'Extract functions and add error handling'
});

await ollamaAgent.executeTask({
    type: 'write-tests',
    // Agent will analyze current code and write unit tests
});
```

## Example Agent Commands

### Example 1: File Creation and Execution

```javascript
// Agent command:
await ollamaAgent.chat(`
    Create a Python file at D:\\hello.py that prints 
    "Hello from AI Agent" 10 times, then execute it.
`);

// Agent will:
// 1. Call writeFile('D:\\hello.py', code)
// 2. Call executeTerminalCommand('python D:\\hello.py')
// 3. Return the results
```

### Example 2: Code Analysis

```javascript
await ollamaAgent.chat(`
    Analyze the current code in the editor and tell me:
    - How many lines?
    - Any potential bugs?
    - Suggestions for improvement?
`);
```

### Example 3: Project Setup

```javascript
await ollamaAgent.chat(`
    Create a new Node.js project with:
    - package.json
    - index.js with Express server
    - README.md
    Then install dependencies
`);
```

### Example 4: Git Operations

```javascript
await ollamaAgent.chat(`
    Initialize git repo, add all files,
    commit with message "Initial commit",
    and create a .gitignore for Node.js
`);
```

### Example 5: Search & Replace

```javascript
await ollamaAgent.chat(`
    Search for all instances of "var" in D:\\myproject
    and replace with "const", then show me what changed.
`);
```

## Advanced Usage

### Custom Tools

You can add custom tools to the agent:

```javascript
window.extensionAPI.myCustomTool = async (param1, param2) => {
    // Your custom logic
    return result;
};

// Now the agent can use it:
await ollamaAgent.chat("Use myCustomTool to do something");
```

### Multi-Step Workflows

```javascript
// Agent can execute multiple actions in sequence
await ollamaAgent.chat(`
    1. Create a Python Flask app
    2. Add user authentication
    3. Create a database schema
    4. Write unit tests
    5. Create Docker configuration
    6. Write deployment documentation
`);
```

### Code Generation with Context

```javascript
// Agent has access to current workspace
await ollamaAgent.chat(`
    Based on my current project structure,
    generate a new API endpoint for user management
    that follows the same patterns as my existing code.
`);
```

## API Reference

### OllamaAgentController Class

```javascript
class OllamaAgentController {
    constructor(ide)
    
    // Chat with the agent
    async chat(message): Promise<string>
    
    // Send message to Ollama
    async sendToOllama(prompt, tools): Promise<any>
    
    // Execute specific task
    async executeTask(task): Promise<string>
    
    // Enable/disable agentic mode
    setAgenticMode(enabled: boolean): void
    
    // Change Ollama model
    setModel(model: string): void
    
    // Get available models
    async getAvailableModels(): Promise<Array>
    
    // Clear conversation history
    clearHistory(): void
    
    // Get conversation history
    getHistory(): Array
}
```

### Extension API (window.extensionAPI)

All available functions:

```javascript
window.extensionAPI = {
    // File operations
    readFile(path),
    writeFile(path, content),
    listFiles(directory),
    createFile(path, content),
    deleteFile(path),
    
    // Editor operations
    getEditorContent(),
    setEditorContent(content),
    getSelectedText(),
    replaceSelection(text),
    insertAtCursor(text),
    getCursorPosition(),
    setCursorPosition(line, ch),
    
    // Terminal operations
    executeTerminalCommand(command),
    
    // Search operations
    searchInFiles(pattern, directory),
    replaceInFiles(pattern, replacement, directory),
    
    // Package management
    installPackage(name, manager),
    
    // Git operations
    gitCommand(command),
    
    // Code analysis
    formatCode(),
    analyzeCode(),
    setLanguage(language),
    
    // Project operations
    createProject(name, template),
    buildProject(),
    testProject(),
    
    // Debugging
    debugCode(),
    addBreakpoint(line),
    removeBreakpoint(line),
    getBreakpoints(),
    stepOver(),
    stepInto(),
    continueExecution(),
    
    // Workspace
    getWorkspace(),
    getProjectStructure(directory),
    
    // Notifications
    showNotification(message, type),
    
    // File operations
    openFile(path),
    saveFile(path),
    
    // Extensions
    createExtension(name, displayName, code),
    downloadExtension(url),
    modifyIDE(changes),
    
    // Utility
    getAllAvailableTools()
}
```

## Testing

### Run Test Suite

```bash
# Open test interface
start D:\test_ollama_agent.html

# Or via browser
http://localhost:8080/test_ollama_agent.html
```

### Manual Testing

```javascript
// In browser console:

// 1. Check connection
await fetch('http://localhost:11434/api/version')

// 2. Test file write
await window.extensionAPI.writeFile('D:\\test.txt', 'Hello Agent!')

// 3. Test file read
await window.extensionAPI.readFile('D:\\test.txt')

// 4. Test terminal
await window.extensionAPI.executeTerminalCommand('dir D:\\')

// 5. Test chat (if agent loaded)
await ollamaAgent.chat("Hello!")
```

## Troubleshooting

### Ollama Not Connecting
```bash
# Check if Ollama is running
curl http://localhost:11434/api/version

# Start Ollama
ollama serve

# Check available models
ollama list
```

### IDE Server Not Running
```bash
# Make sure IDE server is running on port 8080
netstat -an | findstr :8080

# Start your IDE server
cd D:\mycopilot-plus-plus-ide
node server/server.js
```

### CORS Issues
If you get CORS errors, add to your server:

```javascript
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});
```

### Agent Not Executing Actions
Make sure agentic mode is enabled:

```javascript
ollamaAgent.setAgenticMode(true);
```

## Security Considerations

### File System Access
The agent has full file system access. In production:

1. Restrict to specific directories
2. Add user confirmation for destructive operations
3. Log all agent actions
4. Implement rate limiting

### Terminal Access
Terminal commands run with user privileges. Consider:

1. Whitelist safe commands
2. Require confirmation for dangerous operations
3. Sandbox execution environment
4. Audit all executed commands

### Recommended Security Configuration

```javascript
// Add to ollamaAgentController.js
const SAFE_DIRECTORIES = ['D:\\projects', 'D:\\workspace'];
const DANGEROUS_COMMANDS = ['rm', 'del', 'format', 'shutdown'];

// Validate before execution
function validatePath(path) {
    return SAFE_DIRECTORIES.some(dir => path.startsWith(dir));
}

function validateCommand(command) {
    return !DANGEROUS_COMMANDS.some(cmd => command.includes(cmd));
}
```

## Performance Tips

### 1. Choose the Right Model

- **llama2** (7B): Fast, general purpose
- **codellama** (7B/13B): Best for coding tasks
- **mistral** (7B): Balanced speed/quality
- **deepseek-coder** (6.7B): Code specialist

### 2. Optimize Prompts

```javascript
// ✅ Good: Specific and clear
"Create a Python function named calculate_average that takes a list of numbers"

// ❌ Bad: Vague
"Make something with Python"
```

### 3. Use Tool Descriptions

The agent knows what each tool does. Be explicit:

```javascript
"Use the writeFile tool to create test.py with hello world code"
```

## Integration with Your Existing Copilot

### Method 1: Direct Integration

Add to your copilot UI:

```html
<div class="sidebar-section">
    <div class="sidebar-header">Ollama Agent</div>
    <button onclick="ide.ollamaAgent.setAgenticMode(true)">Enable Agent Mode</button>
    <textarea id="agent-prompt"></textarea>
    <button onclick="sendToAgent()">Send to Agent</button>
</div>

<script>
async function sendToAgent() {
    const prompt = document.getElementById('agent-prompt').value;
    const response = await ide.ollamaAgent.chat(prompt);
    alert(response);
}
</script>
```

### Method 2: Keyboard Shortcut

```javascript
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.altKey && e.key === 'a') {
        const prompt = prompt('Ask the agent:');
        if (prompt) {
            ide.ollamaAgent.chat(prompt).then(response => {
                console.log(response);
                ide.notifications.info(response);
            });
        }
    }
});
```

### Method 3: Context Menu

```javascript
// Add to editor context menu
{
    text: 'Ask Agent About This',
    action: async () => {
        const selected = ide.editor.getSelection();
        const response = await ide.ollamaAgent.chat(
            `Explain this code: ${selected}`
        );
        ide.showDialog('Agent Response', response);
    }
}
```

## Examples & Use Cases

### Use Case 1: Automated Refactoring

```javascript
await ollamaAgent.chat(`
    Refactor the current code to:
    1. Extract repeated logic into functions
    2. Add error handling
    3. Improve variable names
    4. Add JSDoc comments
    Then show me the diff
`);
```

### Use Case 2: Project Scaffolding

```javascript
await ollamaAgent.chat(`
    Create a full-stack project:
    - React frontend (src/App.js, src/components/)
    - Node.js Express backend (server.js, routes/)
    - Database schema (schema.sql)
    - Docker setup (Dockerfile, docker-compose.yml)
    - README with setup instructions
`);
```

### Use Case 3: Bug Hunting

```javascript
await ollamaAgent.chat(`
    Search through all Python files in D:\\project
    and find potential bugs:
    - Undefined variables
    - Missing error handling
    - SQL injection vulnerabilities
    - Memory leaks
    Create a bug report file
`);
```

### Use Case 4: Documentation Generation

```javascript
await ollamaAgent.chat(`
    For each file in the current project:
    1. Analyze the code
    2. Generate API documentation
    3. Create usage examples
    4. Save as docs/[filename].md
`);
```

### Use Case 5: Test Generation

```javascript
await ollamaAgent.chat(`
    Look at the current file and:
    1. Generate unit tests (Jest/Mocha)
    2. Generate integration tests
    3. Add edge case tests
    4. Create a test file with all tests
    5. Run the tests and show results
`);
```

## Conclusion

Your Ollama copilot now has **complete control** over your IDE, just like Cursor! It can:

- Read and write any file
- Execute terminal commands
- Control the editor
- Debug code
- Manage projects
- And much more!

**Next Steps:**

1. Open your IDE: `http://localhost:8080/`
2. Open test interface: `file:///D:/test_ollama_agent.html`
3. Enable agentic mode
4. Start giving commands!

**Try this first command:**

```
Create a Python file at D:\hello_agent.py that prints 
"Hello from Ollama Agent!" and execute it.
```

Enjoy your fully autonomous AI coding assistant!

