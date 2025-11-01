# RawrZ Agentic AI - IDE Integration Guide

## 🚀 COMPLETE SETUP FOR YOUR NEWEST IDE

Your RawrZ Underground AI Stack is now fully operational and ready to integrate with your custom IDE!

### ✅ CURRENT STATUS
- **Model Server**: ✅ Running on http://localhost:11438
- **Context Engine**: ✅ Running on http://localhost:11439  
- **VSIX Extension**: ✅ Built and ready (151.46 KB)
- **All Scripts**: ✅ Created and tested

---

## 📦 INSTALLATION STEPS

### 1. Install the RawrZ Extension
```powershell
# The VSIX file is ready at:
D:\MyCopilot-IDE\Extensions\rawrz-agentic\rawrz-agentic-1.0.0.vsix
```

**For your custom IDE:**
- Open your IDE
- Go to Extensions/Plugins
- Install from VSIX file
- Select: `rawrz-agentic-1.0.0.vsix`
- Restart your IDE

### 2. Start the AI Servers (if not running)
```powershell
# Method 1: Use the launcher script
powershell -ExecutionPolicy Bypass -File ".\scripts\start-rawrz.ps1"

# Method 2: Start manually
Start-Process -FilePath "node" -ArgumentList "servers/rawrz-model-server.js" -WindowStyle Hidden
Start-Process -FilePath "node" -ArgumentList "servers/context-engine.js" -WindowStyle Hidden
```

### 3. Learn from Your Workspace
- Open your project in the IDE
- Run command: `RawrZ: Learn from Workspace`
- Wait for indexing to complete
- Your 1TB+ codebase will be indexed for context!

---

## 🎯 USING RAW RZ IN YOUR IDE

### Right-Click Context Menu
Select any code and right-click to see:
- **RawrZ: Generate Code** - AI code generation
- **RawrZ: Explain Code** - Detailed code explanations  
- **RawrZ: Refactor Code** - Smart code refactoring

### Command Palette
Press `Ctrl+Shift+P` and type:
- `RawrZ: Generate Code`
- `RawrZ: Explain Code`
- `RawrZ: Refactor Code`
- `RawrZ: Learn from Workspace`
- `RawrZ: Toggle Agentic Mode`

### Agentic Modes
- **🤖 Autonomous**: AI applies edits directly
- **👥 Collaborative**: AI suggests, you approve (default)
- **🔒 Paranoid**: Preview only, no writes

---

## 🔧 CONFIGURATION

### Extension Settings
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

### Connect Your Custom Model
Edit `servers/rawrz-model-server.js`:
```javascript
'your-custom-model': {
    type: 'custom',
    command: 'python', // or your model's command
    args: ['your_model_script.py', '--generate'],
    workingDir: '/path/to/your/model',
    env: {
        PYTHONPATH: '/path/to/your/model',
        MODEL_PATH: '/path/to/your/model/weights'
    },
    timeout: 30000
}
```

---

## 🧪 TESTING YOUR SETUP

### Test Model Server
```powershell
curl http://localhost:11438/health
# Should return: {"status":"healthy","requests":X,"models":[...]}
```

### Test Context Engine
```powershell
curl -X POST "http://localhost:11439/context" -H "Content-Type: application/json" -d '{"query":"test function","language":"javascript"}'
# Should return: {"context":"...","totalResults":X}
```

### Test AI Generation
```powershell
curl -X POST "http://localhost:11438/generate" -H "Content-Type: application/json" -d '{
  "prompt": "Create a function that adds two numbers",
  "model": "your-custom-model",
  "task": "generate",
  "language": "javascript"
}'
```

---

## 🛠️ TROUBLESHOOTING

### Quick Diagnostics
```powershell
.\scripts\troubleshoot-rawrz.ps1
```

### Common Issues
1. **Servers not starting**: Check if ports 11438/11439 are free
2. **Extension not loading**: Restart IDE after VSIX installation
3. **No context**: Run "RawrZ: Learn from Workspace" command
4. **Model errors**: Check your custom model configuration

### Reset Everything
```powershell
# Stop all servers
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force

# Rebuild extension
.\scripts\build-rawrz-extension.ps1 -Package

# Restart servers
powershell -ExecutionPolicy Bypass -File ".\scripts\start-rawrz.ps1"
```

---

## 🎉 RAW POWER FEATURES

### Multi-Model AI
- Your custom model + CodeLlama + DeepSeek-Coder
- Smart model selection based on task
- Fallback to mock model for testing

### Context-Aware Generation
- Learns from your entire codebase
- Retrieves relevant code patterns
- Maintains coding style consistency

### Advanced Caching
- Instant responses for repeated requests
- Smart cache invalidation
- Performance optimization

### Production Ready
- Error handling and recovery
- Health monitoring
- Statistics and analytics
- Graceful shutdown

---

## 🚀 NEXT STEPS

1. **Install the VSIX** in your IDE
2. **Start the servers** (if not running)
3. **Learn your workspace** using the extension command
4. **Start coding** with AI power!

Your RawrZ Underground AI Stack is ready to RAW RZ! 🐾💥

---

## 📞 SUPPORT

- **Troubleshooting**: `.\scripts\troubleshoot-rawrz.ps1`
- **Installation**: `.\scripts\install-rawrz.ps1 -InstallExtension -StartServers`
- **Build**: `.\scripts\build-rawrz-extension.ps1 -Package`

**RAW RZ IS READY TO HUNT!** 🚀