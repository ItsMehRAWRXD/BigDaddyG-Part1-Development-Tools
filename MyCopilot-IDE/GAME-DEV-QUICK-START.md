# 🎮 Game Development - Quick Start Guide

## Your First Game in 10 Minutes

### Step 1: Launch the IDE (30 seconds)

```powershell
cd D:\MyCopilot-IDE
.\LAUNCH-LATEST.ps1
```

**Wait for**: IDE window opens, all services start

---

### Step 2: Open Game Dev Panel (5 seconds)

**Method 1**: Press `Ctrl+Shift+G`  
**Method 2**: Menu → Run → Game Development

---

### Step 3: Create Your First Game Project (1 minute)

1. Click **"New Game Project"** button
2. Enter name: `MyFirstGame`
3. Select location: `D:\Games`
4. **IDE automatically creates**:
   ```
   D:\Games\MyFirstGame\
   ├── Source/
   │   └── main.cpp (Hello World game)
   ├── Assets/
   │   ├── Textures/
   │   ├── Models/
   │   └── Audio/
   ├── Shaders/
   ├── Bin/
   └── Build/
   ```

---

### Step 4: Write Game Code (3 minutes)

**Option A: Use AI Assistant** (Recommended!)
1. Press `Ctrl+Alt+B` (AI Pane)
2. Enable **Agentic Coding** toggle
3. Type: `"create a simple 2D game with SDL2"`
4. AI writes the code for you!

**Option B: Manual**
1. Open `Source/main.cpp`
2. Write your game loop:
   ```cpp
   #include <SDL2/SDL.h>
   
   int main(int argc, char* argv[]) {
       SDL_Init(SDL_INIT_VIDEO);
       SDL_Window* window = SDL_CreateWindow("My Game",
           SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED,
           800, 600, SDL_WINDOW_SHOWN);
           
       // Game loop
       bool running = true;
       while (running) {
           SDL_Event e;
           while (SDL_PollEvent(&e)) {
               if (e.type == SDL_QUIT) running = false;
           }
           // Render here
       }
       
       SDL_DestroyWindow(window);
       SDL_Quit();
       return 0;
   }
   ```

---

### Step 5: Add Assets (2 minutes)

1. Click **"Import Assets"**
2. Select your files:
   - **Textures**: PNG/JPG images
   - **Models**: FBX/OBJ files
   - **Audio**: WAV/MP3 sounds
3. IDE copies them to correct folders

---

### Step 6: Configure Build (30 seconds)

In Game Dev Panel:
1. **Build System**: Select `Custom (Omega Compilers)`
2. **Enable**:
   - ✅ Convert Textures
   - ✅ Convert Models
   - ✅ Convert Audio
   - ✅ Compile Shaders (if you have any)
3. **Enable**:
   - ✅ Create Asset Bundle
   - ✅ Compress Assets
   - ✅ Create Installer

---

### Step 7: BUILD! (1 minute)

1. Click **"🎮 Build Complete Game"** button
2. Watch the build log:
   ```
   [ASSET] Converting textures...
   [ASSET] Converting models...
   [BUILD] Building game code...
   [RESOURCE] Creating asset bundle...
   [DIST] Creating installer...
   ✅ BUILD COMPLETE!
   ```

---

### Step 8: Run Your Game! (10 seconds)

**Output Location**: `D:\Games\MyFirstGame\Build\`

**Run it**:
- **Portable**: `MyFirstGame.exe`
- **Installer**: `MyFirstGame-Setup.msi`

---

## 🎯 What You Just Did

✅ Created a complete game project structure  
✅ Used AI to write game code (optional)  
✅ Imported and converted assets  
✅ Compiled game with Omega compilers  
✅ Bundled assets into .pak file  
✅ Compressed everything  
✅ Created Windows installer  

**All in 10 minutes!** 🚀

---

## 🔧 Advanced Usage

### Build Different Game Types

#### 1. CMake Project (e.g., Unreal, Godot)
```
Build System: CMake
IDE automatically runs:
  cmake -B build -S .
  cmake --build build --config Release
```

#### 2. Unreal Engine Game
```
Build System: Unreal
IDE automatically runs:
  UnrealBuildTool.exe YourGame Win64 Development
```

#### 3. Unity Project
```
Build System: Unity
IDE automatically runs:
  Unity.exe -batchmode -projectPath . -executeMethod Build
```

---

### Asset Pipeline Examples

#### Convert Textures Only
```powershell
# In PowerShell (IDE terminal):
Import-Module .\Modules\GameDevPipeline.psm1
Convert-GameTextures `
  -InputPath "D:\MyGame\Assets\Textures" `
  -OutputPath "D:\MyGame\Build\Textures" `
  -Format BC7_UNORM `
  -GenerateMipmaps
```

#### Convert Models Only
```powershell
Convert-GameModels `
  -InputPath "D:\MyGame\Assets\Models" `
  -OutputPath "D:\MyGame\Build\Models" `
  -OutputFormat glTF `
  -Binary `
  -Draco
```

#### Compile Shaders Only
```powershell
Compile-GameShaders `
  -InputPath "D:\MyGame\Shaders" `
  -OutputPath "D:\MyGame\Build\Shaders" `
  -Profile ps_5_0 `
  -Language HLSL
```

---

### Manual Build Commands

#### Complete Pipeline (PowerShell)
```powershell
Import-Module .\Modules\GameDevPipeline.psm1

Build-CompleteGame `
  -ProjectPath "D:\MyAwesomeGame" `
  -OutputPath "D:\MyAwesomeGame\Build" `
  -Config @{
      BuildSystem = 'Custom'
      PublishToSteam = $false
  }
```

#### Just Build Code
```powershell
Invoke-CustomGameBuild -ProjectPath "D:\MyGame"
```

#### Just Create Installer
```powershell
New-GameInstaller `
  -GamePath "D:\MyGame\Build" `
  -OutputFile "D:\MyGame\Setup.msi" `
  -GameName "My Awesome Game" `
  -Publisher "Indie Studio" `
  -Version "1.0.0"
```

---

## 🎨 Example Projects

### 1. Simple Pong Game (5 minutes)

**AI Prompt**: `"create a pong game in C++ with SDL2, include player paddles and ball physics"`

**Assets Needed**: None (just code!)

**Build**:
1. Game Dev Panel → Custom Build
2. Build Complete Game
3. Done!

---

### 2. 2D Platformer (30 minutes)

**Code**: Player movement, physics, collision
**Assets**:
- Player sprite (PNG)
- Background (PNG)
- Jump sound (WAV)

**Build**:
1. Import assets
2. Enable texture + audio conversion
3. Build Complete Game
4. 2D platformer ready!

---

### 3. 3D FPS Demo (2 hours)

**Code**: Camera, movement, shooting
**Assets**:
- 3D weapon models (FBX)
- Textures (PNG)
- Sound effects (WAV)
- Shaders (HLSL)

**Build**:
1. Import all assets
2. Enable all conversions
3. Compress assets
4. Build Complete Game
5. Professional FPS demo!

---

## 🚀 Publishing Your Game

### Steam Release

1. **Get Steam App ID** (from Steamworks)
2. **Set Environment Variables**:
   ```powershell
   $env:STEAM_USERNAME = "yourname"
   $env:STEAM_PASSWORD = "yourpassword"
   ```
3. **In Game Dev Panel**:
   - ✅ Publish to Steam
   - Enter App ID: `123456`
   - Enter Depot ID: `123457`
4. **Build Complete Game**
5. **Auto-uploaded to Steam!**

### Itch.io / Epic / GOG

1. Build Complete Game
2. Get installer: `Build\YourGame-Setup.msi`
3. Upload to platform
4. Done!

---

## 💡 Pro Tips

### Performance Tips
1. **Parallel Asset Conversion**: Automatically enabled, processes multiple files at once
2. **Incremental Builds**: Only rebuilds changed files
3. **Compress Wisely**: GZip for small files, LZ4 for large
4. **Test Build**: Use "Test Build" for quick validation

### Quality Tips
1. **Texture Quality**: BC7 for best quality, BC1 for smaller size
2. **Model Optimization**: Enable Draco compression for smaller files
3. **Audio Quality**: OGG quality 6 = good balance
4. **Shader Optimization**: Use appropriate profile (ps_5_0 for modern)

### Workflow Tips
1. **AI-First**: Use AI to generate boilerplate code
2. **Import Early**: Import assets as you go
3. **Test Often**: Quick test builds prevent issues
4. **Clean Regularly**: "Clean Build" removes old artifacts

---

## 🔧 Troubleshooting

### Build Fails?

**Check**:
1. Game Dev Panel → Build Output (detailed error logs)
2. All required tools installed (texconv, ffmpeg, etc.)
3. Source code compiles (try Compiler Panel first)

**Solutions**:
- Missing tools → Install from URLs in errors
- Code errors → Use AI to fix
- Asset errors → Check file formats

### Assets Not Converting?

**Check**:
1. Tools installed (texconv.exe, FBX2glTF.exe, ffmpeg.exe)
2. Files in correct folders
3. File formats supported

**Fallback**:
- IDE creates placeholders if tools missing
- Guides you to download required tools

### Game Won't Run?

**Check**:
1. All dependencies included
2. DLLs in same folder as .exe
3. Assets properly bundled

**Fix**:
- Use "Package Only" to rebuild bundle
- Check build logs for missing files

---

## 📊 Build Stats Reference

| Game Size | Assets | Build Time |
|-----------|--------|------------|
| Indie (1GB) | 1K files | ~5 min |
| AA (10GB) | 5K files | ~30 min |
| AAA (100GB) | 20K+ files | ~2-3 hours |

**Hardware Used**: i7, 16GB RAM, SSD

---

## 🎊 Next Steps

### Learn More:
- 📚 Read `GAME-DEV-COMPLETE.md` for full documentation
- 🔧 Explore PowerShell modules in `Modules\GameDevPipeline.psm1`
- 🎨 Study example projects in community

### Create Amazing Games:
1. Start small (Pong, Snake)
2. Add complexity (Platformer, Puzzle)
3. Go big (FPS, RPG, Strategy)
4. **Ship it!** (Steam, Itch, Epic)

---

## 🏆 You're Ready!

**You now have**:
- ✅ Complete game development IDE
- ✅ 50+ offline compilers
- ✅ Full asset pipeline
- ✅ Build automation
- ✅ Distribution tools
- ✅ AI assistance

**Go build something amazing!** 🎮

---

**Need Help?**
- AI Assistant (Ctrl+Alt+B): Ask anything!
- Build Logs: Detailed error messages
- Documentation: This guide + GAME-DEV-COMPLETE.md

**Happy Game Development!** 🚀

