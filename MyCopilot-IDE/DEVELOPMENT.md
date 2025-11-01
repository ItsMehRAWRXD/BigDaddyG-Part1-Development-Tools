# MyCopilot IDE - Development Guide

## Quick Start

### Prerequisites
- Node.js 18+ 
- PowerShell 7+
- VS Code (recommended)

### Setup
```bash
# Install dependencies
npm install

# Launch IDE
npm run launch
# OR
.\LAUNCH-LATEST.ps1
```

## Development Workflow

### VS Code Integration
This project includes complete VS Code configuration:

- **Launch Configurations** (F5): Debug IDE, server, proxy, or PowerShell scripts
- **Tasks** (Ctrl+Shift+P → Tasks): Install deps, start IDE, build, test
- **Settings**: Optimized for PowerShell and JavaScript development

### Available Scripts
```bash
npm run start      # Launch IDE (development mode)
npm run dev        # Same as start
npm run proxy      # Start AI proxy server
npm run server     # Start backend server
npm run build      # Build distributable
npm run test       # Run all compiler tests
npm run launch     # Launch IDE (production mode)
npm run clean      # Clean build artifacts
```

### Project Structure
```
D:\MyCopilot-IDE\
├── .vscode/           # VS Code configuration
├── AI/                # AI agents and models
├── Bootstrap/         # System bootstrap scripts
├── BuildScripts/      # Build automation
├── CompilerFramework/ # Compiler infrastructure
├── Examples/          # Usage examples
├── extension/         # VS Code extension
├── IDEComponents/     # Core IDE modules
├── Modules/           # PowerShell modules
├── Tests/             # Test suites
├── Toolchain/         # Build toolchain
├── Utilities/         # Helper scripts
├── electron-main.js   # Electron entry point
├── server.js          # Backend server
├── proxy.js           # AI proxy
└── package.json       # Node.js configuration
```

## Debugging

### VS Code Debugging
1. Open project in VS Code
2. Press F5 or go to Run & Debug
3. Select configuration:
   - **Launch MyCopilot IDE**: Debug main Electron app
   - **Launch Server**: Debug backend server
   - **Launch Proxy**: Debug AI proxy
   - **Debug PowerShell Script**: Debug current .ps1 file

### Manual Debugging
```powershell
# Debug mode launch
$env:NODE_ENV = "development"
node electron-main.js

# Enable PowerShell debugging
$DebugPreference = "Continue"
.\your-script.ps1
```

## Testing

### Run All Tests
```bash
npm test
# OR
.\Tests\Test-All-Compilers.ps1
```

### Specific Tests
```powershell
# Test specific compiler
.\Tests\Test-UniversalCompiler.ps1

# Test IDE integration
.\Tests\Test-MyCopilotIDE.ps1

# Test complete system
.\Tests\Test-Complete-System.ps1
```

## Building

### Development Build
```bash
npm run build
```

### Production Build
```powershell
.\BUILD-STANDALONE-ALL.ps1
```

### Portable Build
```powershell
.\Build-Portable-Package.ps1
```

## Contributing

### Code Style
- **PowerShell**: Use approved verbs, PascalCase functions
- **JavaScript**: ES6+, async/await preferred
- **HTML/CSS**: Semantic markup, BEM methodology

### Commit Guidelines
- Use conventional commits: `feat:`, `fix:`, `docs:`, etc.
- Keep commits atomic and focused
- Include tests for new features

### Pull Request Process
1. Fork repository
2. Create feature branch
3. Make changes with tests
4. Update documentation
5. Submit PR with clear description

## Architecture

### Core Components
- **Electron Main**: Desktop app shell
- **Web Frontend**: HTML/CSS/JS interface
- **Node.js Backend**: File system, process management
- **PowerShell Modules**: Compiler framework, build system
- **AI Integration**: Ollama, web proxy for cloud models

### Key Files
- `electron-main.js`: Electron entry point
- `index.html`: Main UI
- `server.js`: Backend API server
- `proxy.js`: AI model proxy
- `Modules/*.psm1`: PowerShell modules
- `IDEComponents/*.ps1`: IDE feature scripts

## Troubleshooting

### Common Issues

#### IDE Won't Start
```powershell
# Check dependencies
npm install

# Check PowerShell execution policy
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Launch with debug info
$env:DEBUG = "*"
npm run start
```

#### Compilers Not Working
```powershell
# Test compiler framework
.\Tests\Test-All-Compilers.ps1

# Rebuild toolchain
.\BuildScripts\BUILD-STANDALONE-ALL.ps1
```

#### AI Features Not Working
```powershell
# Test Ollama connection
.\Tests\Test-Ollama-Connection.ps1

# Start proxy manually
npm run proxy
```

### Debug Logs
- **Electron**: Check DevTools console (Ctrl+Shift+I)
- **PowerShell**: Check `$Error` variable
- **Node.js**: Check terminal output

## Performance

### Optimization Tips
- Use lazy loading for large modules
- Enable build caching
- Use worker threads for heavy operations
- Minimize DOM manipulations

### Monitoring
```javascript
// Performance monitoring
console.time('operation');
// ... your code
console.timeEnd('operation');
```

## Security

### Best Practices
- Validate all user inputs
- Sanitize file paths
- Use secure defaults
- Regular dependency updates

### PowerShell Security
```powershell
# Always validate parameters
param(
    [ValidateNotNullOrEmpty()]
    [string]$Path
)
```

## Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
```powershell
# Build distributable
.\BUILD-STANDALONE-ALL.ps1

# Create installer
.\Build-Portable-Package.ps1
```

## Resources

- [Electron Documentation](https://electronjs.org/docs)
- [PowerShell Documentation](https://docs.microsoft.com/powershell)
- [VS Code Extension API](https://code.visualstudio.com/api)
- [Node.js Documentation](https://nodejs.org/docs)

## Support

- **Issues**: Use GitHub Issues for bugs
- **Discussions**: Use GitHub Discussions for questions
- **Documentation**: Check existing .md files in project
- **AI Assistant**: Use Ctrl+Alt+B in IDE for help