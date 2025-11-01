# RawrZ Agentic AI Extension

A powerful, local-first AI coding assistant that integrates with your custom IDE. RawrZ learns from your codebase and provides intelligent code generation, explanation, and refactoring capabilities.

## 🚀 Features

- **Local AI Model Integration**: Works with your custom AI model
- **Context-Aware Generation**: Learns from your 1TB+ codebase
- **Multiple AI Modes**: Autonomous, Collaborative, and Paranoid modes
- **VSIX Extension Support**: Integrates seamlessly with your custom IDE
- **Offline Operation**: No cloud dependencies, complete privacy
- **Multi-Model Coordination**: Use multiple AI models for different tasks

## 📁 Project Structure

```
MyCopilot-IDE/
├── extensions/
│   └── rawrz-agentic/           # VSIX Extension
│       ├── package.json         # Extension manifest
│       ├── tsconfig.json        # TypeScript config
│       └── src/
│           ├── extension.ts     # Main extension logic
│           ├── contextRetriever.ts  # Context learning
│           └── agentOrchestrator.ts # AI orchestration
├── servers/
│   ├── rawrz-model-server.js    # Your custom model server
│   └── context-engine.js        # Context learning engine
└── scripts/
    ├── start-rawrz.ps1          # Start AI stack
    └── build-rawrz-extension.ps1 # Build extension
```

## 🛠️ Installation & Setup

### 1. Build the Extension

```powershell
# Build the extension
.\scripts\build-rawrz-extension.ps1

# Build and package as VSIX
.\scripts\build-rawrz-extension.ps1 -Package
```

### 2. Start the AI Stack

```powershell
# Start all RawrZ services
.\scripts\start-rawrz.ps1

# Start with verbose logging
.\scripts\start-rawrz.ps1 -Verbose

# Force restart (stops existing processes)
.\scripts\start-rawrz.ps1 -Force
```

### 3. Install Extension in Your IDE

1. Install the generated `.vsix` file in your custom IDE
2. The extension will appear in your IDE's extension manager
3. Enable the RawrZ Agentic AI extension

## 🎯 Usage

### Learning from Your Codebase

1. Open a workspace in your IDE
2. Run command: `RawrZ: Learn from Workspace`
3. Wait for the learning process to complete
4. Your model now knows your codebase!

### AI Code Generation

1. Select code in your editor
2. Right-click → `RawrZ: Generate Code`
3. Choose your preferred action:
   - **Apply**: Directly apply the generated code
   - **Preview**: View the code before applying
   - **Cancel**: Discard the generation

### Code Explanation

1. Select code you want explained
2. Right-click → `RawrZ: Explain Code`
3. View the detailed explanation in a new tab

### Code Refactoring

1. Select code to refactor
2. Right-click → `RawrZ: Refactor Code`
3. Review and apply the refactored version

### Agentic Modes

Toggle between different AI behaviors:

- **🤖 Autonomous**: AI applies edits directly without confirmation
- **👥 Collaborative**: AI suggests, you approve (recommended)
- **🔒 Paranoid**: Preview only, no writes to files

## ⚙️ Configuration

### Extension Settings

Access via your IDE's settings:

```json
{
  "rawrz.model.endpoint": "http://localhost:11438/generate",
  "rawrz.context.enabled": true,
  "rawrz.context.endpoint": "http://localhost:11439/context",
  "rawrz.agentic.mode": "collaborative",
  "rawrz.models.primary": "your-custom-model",
  "rawrz.models.secondary": "codellama"
}
```

### Model Server Configuration

Edit `servers/rawrz-model-server.js` to configure your custom model:

```javascript
this.models = {
    'your-custom-model': {
        command: 'python',
        args: ['-m', 'your_model_module', '--generate'],
        workingDir: './models/your-custom-model',
        type: 'custom'
    },
    // Add more models as needed
};
```

## 🔧 API Endpoints

### Model Server (Port 11438)

- `POST /generate` - Generate code
- `GET /status` - Server status
- `GET /models` - List available models

### Context Engine (Port 11439)

- `POST /context` - Get relevant context
- `POST /learn` - Learn from code files
- `GET /stats` - Learning statistics
- `GET /status` - Engine status

## 🧠 How It Works

### Context Learning

1. **File Scanning**: Recursively scans your workspace for code files
2. **Smart Chunking**: Breaks code into logical chunks (functions, classes, etc.)
3. **Embedding Generation**: Creates vector embeddings for each chunk
4. **Vector Storage**: Stores embeddings in a local vector database
5. **Similarity Search**: Retrieves relevant code chunks for each request

### AI Generation

1. **Context Retrieval**: Finds relevant code from your codebase
2. **Prompt Building**: Constructs rich prompts with context
3. **Model Orchestration**: Coordinates between multiple AI models
4. **Response Processing**: Extracts and formats generated code
5. **User Confirmation**: Applies changes with your approval

## 🔒 Privacy & Security

- **100% Local**: No data leaves your machine
- **No Telemetry**: Zero tracking or analytics
- **Encrypted Storage**: Context cache is encrypted
- **Audit Logging**: All AI actions are logged locally
- **User Control**: You approve every code change

## 🚨 Troubleshooting

### Extension Not Working

1. Check if servers are running: `.\scripts\start-rawrz.ps1`
2. Verify ports 11438 and 11439 are available
3. Check IDE extension is enabled
4. Review server logs for errors

### Model Server Issues

1. Verify your custom model is properly configured
2. Check model working directory exists
3. Ensure model command is available in PATH
4. Test model manually: `python -m your_model_module --generate`

### Context Learning Fails

1. Check workspace has code files
2. Verify file permissions
3. Check available disk space
4. Review context engine logs

### Performance Issues

1. Reduce context chunk size in `context-engine.js`
2. Limit max results in context retrieval
3. Use smaller batch sizes for learning
4. Consider using a proper vector database (LanceDB, Qdrant)

## 🔮 Advanced Features

### Custom Model Integration

To integrate your own model:

1. Update `rawrz-model-server.js` with your model configuration
2. Ensure your model accepts JSON prompts and returns JSON responses
3. Test the model endpoint manually
4. Update extension settings to use your model

### Vector Database Upgrade

Replace the simple in-memory storage with a proper vector database:

1. Install LanceDB or Qdrant
2. Update `context-engine.js` to use the database
3. Implement proper embedding generation
4. Add database persistence

### Multi-Model Coordination

Configure multiple models for different tasks:

- **Primary Model**: Your custom model for code generation
- **Secondary Model**: CodeLlama for code review
- **Tertiary Model**: Mistral for explanations

## 📊 Monitoring

### Server Status

Check server health:

```bash
# Model server status
curl http://localhost:11438/status

# Context engine status  
curl http://localhost:11439/status
```

### Learning Statistics

View learning progress:

```bash
curl http://localhost:11439/stats
```

## 🤝 Contributing

This is your custom AI system! Feel free to:

- Modify the extension for your specific needs
- Add new AI models and capabilities
- Improve the context learning algorithms
- Add new agentic behaviors
- Customize the UI and user experience

## 📝 License

This is your private AI development system. Use it as you see fit for your projects.

---

**RawrZ Agentic AI** - Your local-first AI coding companion! 🚀
