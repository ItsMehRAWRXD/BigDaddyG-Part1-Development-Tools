# Kimi3.11 Agentic OpenGL Renderer

A minimal agentic OpenGL setup for kimi3.11 that can visually render and inspect scenes with real-time agentic capabilities.

## Features

### Core Rendering
- **Real-time OpenGL window rendering** with high-resolution support (1920x1080)
- **Colored triangle/cube visualization** with dynamic geometry
- **Modular shader system** for agent modifications
- **Interactive camera controls** (WASD movement, mouse look, scroll zoom)

### Agentic Capabilities
- **Real-time visual scene inspection** with debug modes
- **Agent-modifiable shaders** (.vert/.frag files for live editing)
- **Dynamic object manipulation** (position, rotation, scale, color)
- **Auto-rotating objects** with configurable speed
- **Color cycling animation** with time-based effects
- **Position oscillation** for dynamic scene behavior
- **Wireframe and debug modes** for enhanced inspection

### Build System
- **PowerShell automation** for build/run cycles
- **CMake configuration** with cross-platform support
- **Debug/Release builds** with optimized settings
- **Automatic dependency checking** and error reporting

## Project Structure

```
kimi3.11-opengl/
├── src/
│   ├── main.cpp                 # Entry point with agentic behavior
│   └── renderer/
│       └── renderer.cpp         # Core rendering implementation
├── include/
│   └── renderer.h               # Enhanced renderer header
├── shaders/
│   ├── agent_vertex.vert        # Agent-modifiable vertex shader
│   └── agent_fragment.frag      # Agent-modifiable fragment shader
├── assets/                      # Future asset storage
├── CMakeLists.txt               # CMake build configuration
├── build_and_run.ps1            # PowerShell build automation
└── README.md                    # This file
```

## Quick Start

### Prerequisites
- **CMake** (3.16 or higher)
- **C++ Compiler** (Visual Studio 2019+, GCC 7+, or Clang 5+)
- **OpenGL** development libraries
- **GLFW3** library
- **GLEW** library
- **GLM** library (header-only)

### Build and Run

```powershell
# Build in Debug mode and run
.\build_and_run.ps1 -Debug -Run

# Build in Release mode
.\build_and_run.ps1 -Release

# Clean build and rebuild
.\build_and_run.ps1 -Clean -Debug

# Show help
.\build_and_run.ps1 -Help
```

### Manual Build

```bash
mkdir build
cd build
cmake .. -DCMAKE_BUILD_TYPE=Debug
cmake --build . --config Debug
```

## Controls

| Key | Action |
|-----|--------|
| **WASD** | Move camera |
| **Mouse** | Look around |
| **Scroll** | Zoom in/out |
| **SPACE** | Move up |
| **SHIFT** | Move down |
| **TAB** | Toggle wireframe mode |
| **ESC** | Exit application |

## Agentic Features

### Real-time Shader Modification
The agent can modify shaders in real-time through the separate `.vert` and `.frag` files:

- **`agent_vertex.vert`**: Vertex manipulation, position effects, time-based animations
- **`agent_fragment.frag`**: Color effects, lighting, post-processing

### Dynamic Scene Control
- **Object manipulation**: Position, rotation, scale, color changes
- **Camera control**: Programmatic camera movement and positioning
- **Scene building**: Add/remove objects dynamically
- **Debug visualization**: Points, lines, and wireframe overlays

### Agentic Behaviors
- **Auto-rotation**: Objects rotate automatically with configurable speed
- **Color cycling**: Dynamic color changes based on time and position
- **Position oscillation**: Objects move in patterns for visual inspection
- **Real-time effects**: Shader uniforms controlled by agent logic

## Development

### Adding New Objects
```cpp
// Create geometry
auto vertices = createCubeVertices();
auto indices = createCubeIndices();

// Add to scene
renderer.addObject(vertices, indices, "My Object");

// Manipulate
auto& objects = renderer.getObjects();
objects[0].position = glm::vec3(1.0f, 0.0f, 0.0f);
objects[0].color = glm::vec3(1.0f, 0.0f, 0.0f);
```

### Agentic Callbacks
```cpp
renderer.setAgenticCallback([&renderer]() {
    // Agent logic here
    auto& objects = renderer.getObjects();
    for (auto& obj : objects) {
        obj.rotation.y += 0.01f; // Auto-rotate
    }
});
```

### Shader Modifications
Edit the shader files directly:
- **Vertex shader**: Modify `agent_vertex.vert` for geometry effects
- **Fragment shader**: Modify `agent_fragment.frag` for visual effects

The renderer will automatically reload shaders on the next build.

## Architecture

### Core Components
- **`AgenticRenderer`**: Main rendering class with agentic capabilities
- **`AgenticCamera`**: Camera system with programmatic control
- **`SceneObject`**: Individual objects with full transformation support
- **`AgenticSceneBuilder`**: Utility for building test scenes

### Agentic Integration
- **Callback system**: Agent can register behavior functions
- **Real-time control**: Direct access to scene objects and camera
- **Shader system**: Separate files for agent modifications
- **Debug system**: Visual debugging and inspection tools

## Troubleshooting

### Common Issues
1. **CMake not found**: Install CMake and add to PATH
2. **OpenGL libraries missing**: Install development packages
3. **Compiler not found**: Install Visual Studio or MinGW
4. **Build fails**: Check all dependencies are installed

### Debug Mode
Build in Debug mode for additional error checking and logging:
```powershell
.\build_and_run.ps1 -Debug -Run
```

## Future Enhancements

- [ ] **Texture support** for more complex visuals
- [ ] **Lighting system** with multiple light sources
- [ ] **Model loading** for external 3D models
- [ ] **Particle systems** for dynamic effects
- [ ] **Post-processing** pipeline
- [ ] **Network integration** for remote agent control
- [ ] **Save/load scenes** for persistent state
- [ ] **Performance profiling** tools

## License

This project is part of the Kimi3.11 agentic development system.

---

**Created for Kimi3.11 Agentic OpenGL Visual Scene Inspector**
