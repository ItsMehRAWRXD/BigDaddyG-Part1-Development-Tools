# MyCopilot++ IDE - Electron App

Production-ready IDE with embedded AI system, packaged as a native desktop application.

## Features

- **Multiple Editors**: Monaco, Quill, and CodeMirror
- **Embedded AI**: Self-contained AI system with custom model support
- **File Management**: Open, save, and manage files
- **Terminal Integration**: Built-in terminal for commands
- **Cross-Platform**: Windows, macOS, and Linux support

## Quick Start

### Development Mode
```bash
# Install dependencies
npm install

# Start the IDE
npm start
```

### Build Executable
```bash
# Build for Windows
npm run build-win

# Build for macOS
npm run build-mac

# Build for Linux
npm run build-linux

# Build for all platforms
npm run build
```

## File Structure

```
electron-app/
├── main.js              # Main Electron process
├── preload.js           # Secure IPC bridge
├── package.json         # App configuration
├── assets/              # Icons and resources
├── build.bat           # Windows build script
├── quick-start.bat     # Development startup
└── README.md           # This file
```

## AI Model Support

The IDE supports custom AI models in the following formats:
- GGUF (.gguf)
- Binary (.bin)
- SafeTensors (.safetensors)
- PyTorch (.pt, .pth)
- ONNX (.onnx)

Place your custom models in the `models/` directory and they will be automatically detected.

## Menu Shortcuts

- **Ctrl+N**: New File
- **Ctrl+O**: Open File
- **Ctrl+S**: Save File
- **Ctrl+Q**: Quit Application

## Development

The app uses:
- **Electron**: Desktop app framework
- **Monaco Editor**: VS Code editor
- **Embedded AI**: Custom AI system
- **Modern Web APIs**: For file operations

## Building

The build process creates:
- **Windows**: NSIS installer (.exe)
- **macOS**: DMG package
- **Linux**: AppImage

Built executables are placed in the `dist/` folder.
