# MyCopilot++ Native C++ IDE

A native C++ integrated development environment with AI-powered coding assistance, built using Dear ImGui and modern C++17.

## Features

### Core IDE Features
- **Native C++ UI**: Built with Dear ImGui for fast, responsive interface
- **Multi-language Support**: C++, Python, JavaScript, Rust, and more
- **Advanced Code Editor**: Syntax highlighting, code completion, and IntelliSense
- **File Explorer**: Integrated project file management
- **Terminal Integration**: Built-in terminal with command execution
- **Project Management**: Complete project lifecycle management

### AI Integration
- **AI-Powered Code Generation**: Generate code from natural language prompts
- **Intelligent Code Completion**: Context-aware code suggestions
- **Code Explanation**: AI-powered code documentation and explanation
- **Debugging Assistance**: AI help with error detection and fixing
- **Code Refactoring**: Automated code improvement suggestions
- **Custom Model Support**: Use your own trained AI models

### Build System
- **Custom PowerShell Compiler**: Zero-dependency C++ compilation
- **Multiple Build Configurations**: Debug, Release, and custom configurations
- **Integrated Build Tools**: Seamless compilation and execution
- **Cross-platform Support**: Windows, Linux, and macOS compatibility

## Architecture

### Core Components

```
MyCopilot++ Native IDE
├── IDEApplication (Main application controller)
├── CodeEditor (Advanced text editor with syntax highlighting)
├── FileExplorer (Project file management)
├── Terminal (Command execution and output)
├── AIPanel (AI integration and chat interface)
└── ProjectManager (Project lifecycle management)
```

### Technology Stack
- **UI Framework**: Dear ImGui
- **Graphics**: OpenGL 3.3+
- **Window Management**: GLFW
- **Language**: C++17
- **Build System**: CMake + Custom PowerShell Compiler
- **AI Integration**: Custom models + Ollama support

## Building

### Prerequisites
- C++17 compatible compiler (GCC, Clang, or MSVC)
- CMake 3.16 or later
- OpenGL 3.3+ support
- GLFW3 library
- GLEW library

### Quick Build
```powershell
# Build with custom PowerShell compiler
.\build_native_ide.ps1 -BuildType Release -Run

# Build with CMake
.\build_native_ide.ps1 -BuildType Release -Run
```

### Manual Build
```bash
# Create build directory
mkdir build && cd build

# Configure with CMake
cmake .. -DCMAKE_BUILD_TYPE=Release

# Build
cmake --build . --config Release

# Run
./bin/MyCopilotNativeIDE
```

## Usage

### Starting the IDE
```powershell
# Run the IDE
.\build_native_ide.ps1 -Run

# Or run directly
.\build\MyCopilotNativeIDE.exe
```

### Creating a New Project
1. File → New Project
2. Select project template
3. Choose project location
4. Configure build settings

### AI Features
1. Open AI Panel (View → AI Panel)
2. Select AI model
3. Enter prompts for code generation
4. Use quick actions for common tasks

### Building Projects
1. Configure build settings (Build → Configuration)
2. Build project (F7 or Build → Build Project)
3. Run project (F5 or Build → Run Project)

## Configuration

### AI Models
The IDE supports multiple AI model types:
- **Custom Models**: Your own trained models
- **Ollama Models**: Local Ollama installations
- **Built-in Models**: Pre-configured models

### Build Configurations
- **Debug**: Full debugging information
- **Release**: Optimized for performance
- **RelWithDebInfo**: Release with debug info
- **MinSizeRel**: Minimum size optimization

### Themes and Appearance
- Dark theme (default)
- Light theme
- Custom color schemes
- Font size adjustment
- UI scaling

## Development

### Project Structure
```
native-cpp-ide/
├── src/                 # Source files
│   ├── main.cpp        # Application entry point
│   ├── ide_application.cpp
│   ├── code_editor.cpp
│   ├── file_explorer.cpp
│   ├── terminal.cpp
│   ├── ai_panel.cpp
│   └── project_manager.cpp
├── include/            # Header files
│   ├── ide_application.h
│   ├── code_editor.h
│   ├── file_explorer.h
│   ├── terminal.h
│   ├── ai_panel.h
│   └── project_manager.h
├── resources/          # Resources and assets
├── CMakeLists.txt     # CMake configuration
├── build_native_ide.ps1 # Build script
└── README.md          # This file
```

### Adding New Features
1. Create header file in `include/`
2. Implement in `src/`
3. Add to CMakeLists.txt
4. Update build script if needed

### Contributing
1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## Troubleshooting

### Common Issues

**Build Fails with "OpenGL not found"**
- Install OpenGL development libraries
- Ensure graphics drivers are up to date

**AI Models Not Loading**
- Check model file paths
- Verify model format compatibility
- Check AI system logs

**Performance Issues**
- Reduce font size
- Disable syntax highlighting for large files
- Close unused panels

### Getting Help
- Check the logs in the IDE
- Review build output for errors
- Check system requirements
- Contact support

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Dear ImGui for the excellent UI framework
- GLFW for window management
- OpenGL community for graphics support
- All contributors and testers

---

**MyCopilot++ Native IDE** - Bringing AI-powered development to native C++
