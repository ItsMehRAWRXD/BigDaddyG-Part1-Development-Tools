# MyCopilot++ Electron IDE

## 🎯 Overview

**MyCopilot++ Electron IDE** is a **full-featured IDE** with:

✅ **VSIX Extension Support** - Install GitHub Copilot, Amazon Q, and any VS Code extension  
✅ **VS Code API Compatible** - Extensions work exactly like in VS Code  
✅ **Native Application** - Electron-based, runs on Windows, Mac, Linux  
✅ **Local Ollama AI** - Free, offline coding assistant  
✅ **Universal Chat Proxy** - Use ChatGPT, Claude, Gemini (via Gmail login)  
✅ **Agentic Coding** - Cursor-style inline edit, composer, diff view  
✅ **Extension Marketplace** - Install extensions from .vsix files  

## 🚀 Quick Start

### Installation

```powershell
cd D:\MyCopilot-IDE
pwsh Install-Electron-IDE.ps1
```

### Launch

```powershell
# Option 1: PowerShell
pwsh Start-Electron-IDE.ps1

# Option 2: Batch file
Start-Electron-IDE.bat

# Option 3: npm
npm start
```

## 📦 What's Different from Browser IDE

| Feature | Browser IDE | Electron IDE |
|---------|-------------|--------------|
| **VSIX Extensions** | ❌ No | ✅ **Yes!** |
| **GitHub Copilot** | ❌ No | ✅ **Yes!** |
| **Amazon Q** | ❌ No | ✅ **Yes!** |
| **VS Code Extensions** | ❌ No | ✅ **Yes!** |
| **Native Menus** | ❌ No | ✅ Yes |
| **File System** | Limited | ✅ Full access |
| **Platform** | Browser only | ✅ Windows/Mac/Linux |
| **Performance** | Good | ✅ Better (native) |
| **Distribution** | Open HTML | ✅ Packaged app |

## 🔌 Extension System

### Architecture

```
MyCopilot++ Electron IDE
  ├── Extension Host (extension-host.js)
  │   ├── VS Code API implementation
  │   ├── Extension lifecycle management
  │   └── Command registration
  │
  ├── Extension Manager (extension-manager.js)
  │   ├── VSIX parsing and installation
  │   ├── Extension discovery
  │   └── Version management
  │
  └── Extensions Directory
      ├── GitHub Copilot
      ├── Amazon Q
      ├── ESLint
      ├── Prettier
      └── ... (any VSIX extension)
```

### Extension Locations

**User Extensions**:
```
Windows: C:\Users\<username>\AppData\Roaming\MyCopilot-IDE\extensions\
Mac:     ~/Library/Application Support/MyCopilot-IDE/extensions/
Linux:   ~/.config/MyCopilot-IDE/extensions/
```

**Workspace Extensions** (optional):
```
<workspace>/.vscode/extensions/
```

## 📥 Installing Extensions

### Method 1: Via IDE Menu

1. **Start IDE**: `pwsh Start-Electron-IDE.ps1`
2. **Open Menu**: Extensions → Install VSIX...
3. **Select File**: Choose `.vsix` file
4. **Auto-Activates**: Extension loads automatically

### Method 2: Manual Installation

```powershell
# 1. Download .vsix file
# 2. Copy to extensions directory
Copy-Item copilot.vsix $env:APPDATA\MyCopilot-IDE\extensions\

# 3. Restart IDE
```

### Method 3: Command Line

```powershell
cd D:\MyCopilot-IDE
npm start -- --install-extension path/to/extension.vsix
```

## 🤖 GitHub Copilot Integration

### Getting Copilot VSIX

**Option A: Download from VS Code Marketplace** (requires VS Code installed):
```powershell
code --install-extension GitHub.copilot
# Find VSIX in: %USERPROFILE%\.vscode\extensions\
```

**Option B: Extract from VS Code**:
```powershell
$vsixPath = "$env:USERPROFILE\.vscode\extensions\github.copilot-*"
Copy-Item $vsixPath "$env:APPDATA\MyCopilot-IDE\extensions\" -Recurse
```

**Option C: Manual Download**:
1. Go to: https://marketplace.visualstudio.com/items?itemName=GitHub.copilot
2. Click "Download Extension" (⋯ menu)
3. Save .vsix file

### Installing Copilot

```
1. Start MyCopilot++ IDE
2. Menu: Extensions → Install VSIX...
3. Select: github.copilot-<version>.vsix
4. Wait for installation
5. Login prompt appears
6. Authorize with GitHub
7. Start coding with AI suggestions!
```

### Using Copilot

- **Auto-complete**: Type code, Copilot suggests completions (Tab to accept)
- **Inline Chat**: Press `Ctrl+I`, ask Copilot to modify code
- **Explain**: Right-click code → "Copilot: Explain This"
- **Generate Tests**: Right-click → "Copilot: Generate Tests"

## 🟠 Amazon Q Integration

### Getting Amazon Q VSIX

**Option A: AWS Toolkit**:
```
1. Download AWS Toolkit VSIX
2. Includes Amazon Q
```

**Option B: Download directly**:
```
1. Go to: https://marketplace.visualstudio.com/items?itemName=AmazonWebServices.aws-toolkit-vscode
2. Download VSIX
```

### Installing Amazon Q

```
1. Start IDE
2. Menu: Extensions → Install VSIX...
3. Select: amazon-q-<version>.vsix
4. Configure AWS credentials
5. Ready to use!
```

### Using Amazon Q

- **Code Suggestions**: Similar to Copilot, with AWS best practices
- **Security Scans**: Auto-detects security issues
- **Code Reviews**: AI-powered code review
- **Chat**: Ask questions about AWS services

## 🔧 VS Code API Compatibility

### Supported APIs

✅ **Commands API** - Register and execute commands  
✅ **Window API** - Messages, quick pick, input box  
✅ **Workspace API** - File operations, configuration  
✅ **Languages API** - Completion, hover, definitions  
✅ **Text Editor API** - Edit documents, selections  
✅ **Diagnostics API** - Errors, warnings, hints  
✅ **Status Bar API** - Custom status bar items  
✅ **Output Channel API** - Extension logging  

### Example Extension Code

```javascript
// Extension activation
function activate(context) {
    // Register command
    let disposable = vscode.commands.registerCommand('myextension.helloWorld', () => {
        vscode.window.showInformationMessage('Hello from My Extension!');
    });

    context.subscriptions.push(disposable);

    // Register completion provider
    const provider = vscode.languages.registerCompletionItemProvider('javascript', {
        provideCompletionItems(document, position) {
            const completions = [
                new vscode.CompletionItem('console.log', vscode.CompletionItemKind.Snippet)
            ];
            return completions;
        }
    });

    context.subscriptions.push(provider);
}

function deactivate() {
    // Cleanup
}

module.exports = { activate, deactivate };
```

## 🛠️ Extension Development

### Creating Your Own Extension

1. **Create Extension Structure**:
```
my-extension/
  ├── package.json
  ├── extension.js
  └── README.md
```

2. **package.json**:
```json
{
  "name": "my-extension",
  "version": "1.0.0",
  "publisher": "myname",
  "engines": {
    "vscode": "^1.85.0"
  },
  "activationEvents": ["onCommand:myextension.helloWorld"],
  "main": "./extension.js",
  "contributes": {
    "commands": [{
      "command": "myextension.helloWorld",
      "title": "Hello World"
    }]
  }
}
```

3. **extension.js**:
```javascript
const vscode = require('vscode');

function activate(context) {
    console.log('My extension activated!');
    
    let disposable = vscode.commands.registerCommand('myextension.helloWorld', () => {
        vscode.window.showInformationMessage('Hello World!');
    });

    context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = { activate, deactivate };
```

4. **Package as VSIX**:
```powershell
npm install -g @vscode/vsce
vsce package
```

5. **Install in IDE**:
```
Extensions → Install VSIX... → Select my-extension-1.0.0.vsix
```

## 📚 Available Extensions

### Recommended Extensions

| Extension | Purpose | VSIX Source |
|-----------|---------|-------------|
| **GitHub Copilot** | AI code completion | VS Code Marketplace |
| **Amazon Q** | AWS AI assistant | AWS Toolkit |
| **ESLint** | JavaScript linting | VS Code Marketplace |
| **Prettier** | Code formatting | VS Code Marketplace |
| **GitLens** | Git supercharged | VS Code Marketplace |
| **Python** | Python support | VS Code Marketplace |
| **Rust Analyzer** | Rust support | VS Code Marketplace |
| **Go** | Go language support | VS Code Marketplace |

### Finding Extensions

1. **VS Code Marketplace**: https://marketplace.visualstudio.com/vscode
2. **Download VSIX**: Click "⋯" → "Download Extension"
3. **Install in MyCopilot++**: Extensions → Install VSIX...

## 🎮 Keyboard Shortcuts

### IDE Shortcuts
- `Ctrl+N` - New File
- `Ctrl+O` - Open File
- `Ctrl+S` - Save File
- `Ctrl+Shift+P` - Command Palette
- `Ctrl+B` - Toggle Explorer
- `` Ctrl+` `` - Toggle Terminal
- `F12` - Developer Tools

### AI Shortcuts (Built-in)
- `Ctrl+K` - Inline Edit
- `Ctrl+L` - AI Chat
- `Ctrl+I` - Composer Mode
- `Ctrl+Alt+B` - Toggle AI Pane

### Extension Shortcuts (if installed)
- `Tab` - Accept Copilot suggestion
- `Ctrl+]` - Next Copilot suggestion
- `Ctrl+[` - Previous Copilot suggestion

## 🔄 Extension Management

### List Installed Extensions
```
Menu: Extensions → Installed Extensions
```

### Enable/Disable Extension
```
Menu: Extensions → Installed Extensions → Right-click → Disable
```

### Uninstall Extension
```
Menu: Extensions → Installed Extensions → Right-click → Uninstall
```

### Reload Extensions
```
Menu: Extensions → Reload Extensions
```

### Clear Cache
```
Menu: Extensions → Clear Extension Cache
```

## 🏗️ Building the IDE

### Development Mode

```powershell
npm run dev
```
- Opens IDE with DevTools
- Hot reload enabled

### Build for Distribution

**Windows**:
```powershell
npm run build:win
```
Output: `dist/MyCopilot++ IDE Setup.exe`

**Mac**:
```bash
npm run build:mac
```
Output: `dist/MyCopilot++ IDE.dmg`

**Linux**:
```bash
npm run build:linux
```
Output: `dist/MyCopilot++ IDE.AppImage`

### Portable Build

```powershell
npm run pack
```
Creates unpacked directory (no installer needed)

## 🐛 Troubleshooting

### Extension Not Loading

**Problem**: Extension installed but not working

**Solutions**:
1. Check extension compatibility: `Ctrl+Shift+I` → Console
2. Reload extensions: Menu → Extensions → Reload
3. Check logs: `%APPDATA%\MyCopilot-IDE\logs\`
4. Re-install extension

### GitHub Copilot Not Suggesting

**Problem**: Copilot installed but no suggestions

**Solutions**:
1. Verify login: Menu → Extensions → Copilot Status
2. Check subscription: https://github.com/settings/copilot
3. Restart IDE
4. Re-authorize GitHub account

### Amazon Q Not Working

**Problem**: Amazon Q extension installed but not responding

**Solutions**:
1. Configure AWS credentials
2. Check AWS region settings
3. Verify network connectivity
4. Check extension logs

### Extension Installation Fails

**Problem**: "Failed to install VSIX"

**Solutions**:
```powershell
# Check file integrity
Get-FileHash extension.vsix

# Verify extension directory permissions
Test-Path $env:APPDATA\MyCopilot-IDE\extensions\ -IsValid

# Clear extension cache
Remove-Item $env:APPDATA\MyCopilot-IDE\extensions\* -Recurse -Force

# Restart IDE
```

## 📊 Performance

### Resource Usage

| Component | RAM | CPU | Disk |
|-----------|-----|-----|------|
| **Base IDE** | ~200MB | Low | ~500MB |
| **With Copilot** | +50MB | Low-Med | +100MB |
| **With Ollama** | +2-8GB | Med-High | +5GB |
| **With Extensions (10)** | +100MB | Low | +500MB |

### Optimization Tips

1. **Disable unused extensions**
2. **Use lightweight themes**
3. **Close unused AI providers**
4. **Limit open files**
5. **Use workspace folders** (not whole drive)

## 🔐 Security

### Extension Security

- ✅ **Sandboxed**: Extensions run in isolated context
- ✅ **Permissions**: Extensions declare required permissions
- ✅ **Code Review**: Review extension code before installing
- ⚠️ **Trust**: Only install extensions from trusted sources

### Data Privacy

| Feature | Data Location | Privacy |
|---------|---------------|---------|
| **Local Files** | Your machine | 100% Private |
| **Ollama AI** | Your machine | 100% Private |
| **GitHub Copilot** | GitHub servers | See GitHub ToS |
| **Amazon Q** | AWS servers | See AWS ToS |
| **Chat Proxy** | Provider servers | See provider ToS |

## 🤝 Contributing

### Adding Extension Support

To add support for a specific extension:

1. Implement missing VS Code APIs in `extension-host.js`
2. Test with target extension
3. Submit PR with changes

### Reporting Issues

Found a bug or compatibility issue?

1. Check existing issues
2. Create new issue with:
   - Extension name/version
   - Error message
   - Steps to reproduce
   - IDE version

## 📖 Documentation

- **VS Code Extension API**: https://code.visualstudio.com/api
- **GitHub Copilot Docs**: https://docs.github.com/copilot
- **Amazon Q Docs**: https://aws.amazon.com/q/
- **Electron Docs**: https://www.electronjs.org/docs

## 🎉 Summary

You now have a **full Electron IDE** with:

✅ **VSIX Extension Support** - Install any VS Code extension  
✅ **GitHub Copilot** - Official AI pair programmer  
✅ **Amazon Q** - AWS AI coding assistant  
✅ **Local Ollama** - Free, offline AI  
✅ **Chat Proxy** - Use your ChatGPT/Claude subscriptions  
✅ **Agentic Coding** - Cursor-style features  
✅ **Native App** - Windows, Mac, Linux  

**Start coding with the power of extensions!** 🚀

---

*Version 1.0 - Built with Electron, Node.js, and love for developers*

