# MyCopilot++ IDE - Complete Usage Guide

## 🚀 Launch the IDE

```powershell
.\LAUNCH-LATEST.bat
# or
.\LAUNCH-LATEST.ps1
```

---

## 🔍 DEBUG MODE (MUST KNOW!)

### **Activate Debug Helper: `Ctrl+Shift+F12`**

When menu items, buttons, or hotkeys don't work:

1. **Press `Ctrl+Shift+F12`** to enable debug mode
2. **Move your mouse** over any element to see:
   - Element tag, ID, and classes
   - Event listeners attached
   - Parent chain
   - Computed styles
3. **Click any element** to log full details to F12 console
4. **Element will flash** pink → green to confirm

### Debug Overlay Shows:
```
🔍 DEBUG MODE
Mouse: (x, y)
Element: <button>
Classes: .menu-item.active
ID: #toggleTerminalBtn
Events: click(2), mouseover(1)

Ctrl+Shift+F12: Toggle | Click: Log Full Details
```

### Console Output Includes:
- ✅ Element selector for fixing issues
- ✅ All attributes and data attributes
- ✅ Event listeners (inline and attached)
- ✅ Computed styles
- ✅ Parent chain (up to 5 levels)
- ✅ Direct element reference

---

## ⚙️ Multi-Instance Management

### **Default Behavior (Single Instance Mode)**
- When launching IDE, **ALL existing IDE instances are killed automatically**
- Only ONE IDE runs at a time
- All spawned processes (Ollama, Terminal Backend, etc.) are tracked and killed on exit

### **Enable Multiple Instances**
1. Go to **Settings** (Ctrl+,)
2. Toggle **"Allow Multiple Instances"** to ON
3. Restart IDE

**When enabled:**
- Multiple IDE windows can run simultaneously
- Each IDE has its own Ollama/backend processes
- No auto-killing of existing instances

---

## 🎛️ Toolbar Buttons

### **Right Side Menu Bar Buttons:**

| Button | Hotkey | Function |
|--------|--------|----------|
| **Toggle Primary Side Bar** | `Ctrl+B` | Show/hide file explorer |
| **Toggle Panel (Terminal)** | `Ctrl+J` | Show/hide terminal panel |
| **Toggle AI Pane** | `Ctrl+Alt+B` | Show/hide AI assistant |
| **Toggle Browser** | `Ctrl+Alt+W` | Show/hide built-in browser |
| **Open Settings** | `Ctrl+,` | Open IDE settings |

### **If Toolbar Buttons Don't Work:**
1. Press **`Ctrl+Shift+F12`** to enable debug mode
2. Click the non-working button
3. Check F12 console for error details
4. Look for suggested selector in console

---

## 📋 Menu Bar (File, Edit, Selection, View, Go, Run, Terminal, Help)

All menu items should work via:
- ✅ Click on menu bar item
- ✅ Keyboard shortcuts (shown next to each item)

### **Common Menu Issues:**
- **Menu doesn't open:** Check if `setupMenus()` was called (F12 console)
- **Menu item doesn't respond:** Use debug mode to check event listeners
- **Menu closes immediately:** Check for conflicting event handlers

---

## 🖥️ Terminal Panel

### **Show Terminal:**
- Click **Toggle Panel** button (≡ icon)
- Press `Ctrl+J`
- Menu: **View → Terminal**

### **If Terminal Doesn't Show:**
1. Open F12 console
2. Type: `document.getElementById('terminalPanel').classList.toggle('show')`
3. If it appears, the button click handler is broken
4. Use debug mode (`Ctrl+Shift+F12`) to inspect the button

### **Terminal Features:**
- Execute commands via Terminal Backend (http://localhost:3000)
- Real-time output display
- Split terminal support
- Multiple terminal instances

---

## 🤖 AI Assistant

### **Show AI Pane:**
- Click **AI Pane** button (brain icon)
- Press `Ctrl+Alt+B`
- Press `Ctrl+L` to focus AI input

### **Features:**
- ✅ **Dynamic Ollama Model Loading** - All installed models auto-detected
- ✅ **Auto-Pull Models** - Select any model, IDE auto-downloads if missing
- ✅ **Web AI Login** - ChatGPT, Kimi, Gemini, Claude, Perplexity
- ✅ **Emoji Support** - Ctrl+E in AI input

### **Add New Model:**
1. Click **"+"** button next to model selector
2. Enter model name (e.g., `llama3.1:latest`, `codellama:13b`)
3. IDE will pull the model automatically

### **Refresh Models:**
- Click **refresh** button (circular arrow icon)
- Reloads model list from Ollama

---

## 🌐 Built-in Browser

### **Show Browser:**
- Click **Browser** button (globe icon)
- Press `Ctrl+Alt+W`

### **Use Cases:**
- Login to web AI services (ChatGPT, Kimi, etc.)
- View documentation
- Test web apps
- Access localhost services

### **Features:**
- Back, Forward, Refresh navigation
- URL bar with Go button
- Embedded webview (Electron)
- YouTube and embed-protected sites work

---

## 🎨 Editor Customization

### **Toggle Transparency:**
- Press `Ctrl+Shift+T`
- Toggles between 100% opacity and 70% opacity with blur

### **Toggle Chameleon Text:**
- Press `Ctrl+Shift+C`
- Rainbow animated text with gradient effect

### **Switch Editor:**
- Press `Ctrl+K E` or click status bar editor name
- Choose between:
  - **OpenGL Quill** (current, with syntax highlighting)
  - **Textarea** (fallback)

---

## 📁 File System

### **Open Files:**
- File → Open File (`Ctrl+O`)
- Click files in explorer
- Drag & drop (if enabled)

### **Create Files/Folders:**
- File → New File (`Ctrl+N`)
- File → New Folder (`Ctrl+Shift+N`)
- Right-click in explorer (context menu)

### **File Tree:**
- Click **folder icon** to expand/collapse
- Click **file icon** to open in editor
- Supports full drive access (C:\, D:\, etc.)

---

## ⌨️ Essential Keyboard Shortcuts

### **File Operations:**
- `Ctrl+N` - New File
- `Ctrl+Shift+N` - New Folder
- `Ctrl+O` - Open File
- `Ctrl+S` - Save
- `Ctrl+Shift+S` - Save As
- `Ctrl+W` - Close Editor

### **View/Panels:**
- `Ctrl+B` - Toggle Sidebar
- `Ctrl+J` - Toggle Terminal
- `Ctrl+Alt+B` - Toggle AI Pane
- `Ctrl+Alt+W` - Toggle Browser
- `Ctrl+Shift+E` - Explorer
- `Ctrl+Shift+F` - Search Panel
- `Ctrl+Shift+G` - Git Panel
- `Ctrl+Shift+D` - Debug Panel

### **Editor:**
- `Ctrl+Shift+T` - Toggle Transparency
- `Ctrl+Shift+C` - Toggle Chameleon Text
- `Ctrl+K E` - Switch Editor

### **Debug:**
- `F12` - Open DevTools
- `Ctrl+Shift+F12` - **Toggle Debug Helper**

---

## 🐛 Troubleshooting

### **1. Button Doesn't Work**
```javascript
// In F12 Console:
document.getElementById('buttonId').click() // Test direct click
window.ide.toggleTerminal() // Test function directly
```

### **2. Terminal Won't Show**
```javascript
// In F12 Console:
const terminal = document.getElementById('terminalPanel');
console.log('Terminal exists:', !!terminal);
console.log('Has show class:', terminal.classList.contains('show'));
terminal.classList.add('show'); // Force show
```

### **3. Menu Items Don't Work**
```javascript
// In F12 Console:
window.ide.setupMenus() // Re-initialize menus
```

### **4. Hotkeys Don't Work**
```javascript
// In F12 Console:
window.ide.setupKeyboardShortcuts() // Re-initialize shortcuts
```

### **5. AI Assistant Fails**
```javascript
// Check Ollama status:
fetch('http://localhost:11434/api/tags')
  .then(r => r.json())
  .then(d => console.log('Models:', d.models))
```

### **6. Nothing Works**
1. Press `F12` to open DevTools
2. Check **Console** tab for errors
3. Press `Ctrl+Shift+F12` to enable debug mode
4. Click on non-working elements
5. Check console output for clues

---

## 🔄 Process Management

### **On IDE Launch:**
- Kills all existing IDE instances (if multi-instance disabled)
- Starts Ollama (if available)
- Starts Terminal Backend (http://localhost:3000)
- Starts Chat Proxy (http://localhost:8080)
- Starts Git/Search/Debugger backends

### **On IDE Exit:**
- Gracefully stops all spawned processes (SIGTERM → wait → SIGKILL)
- 3-second timeout per process
- Clean shutdown logged to console

### **View Running Processes:**
```powershell
Get-Process -Name "MyCopilot-IDE"
Get-Process -Name "ollama"
netstat -ano | findstr "3000 8080 11434" # Check ports
```

---

## 📊 Build System

### **Build Fresh IDE:**
```powershell
.\BUILD-CLEAN-ALWAYS.ps1
```

**What it does:**
1. **NUCLEAR CLEANUP** - Kills ALL IDE processes
2. **Force-deletes** old build directories
3. **Builds** to fresh timestamped directory
4. **Creates** symlink to `build-latest`
5. **Generates** launcher scripts

### **Smart Launcher:**
```powershell
.\LAUNCH.ps1
```
- Auto-builds if needed
- Checks for source file changes
- Launches latest build

---

## 💡 Tips & Tricks

### **Finding Broken Features:**
1. Enable debug mode: `Ctrl+Shift+F12`
2. Hover over elements to see event listeners
3. Click to log full details
4. Use suggested selectors in console

### **Testing Fixes:**
```javascript
// In F12 Console - Test before modifying code:
const btn = document.querySelector('.your-selector');
btn.addEventListener('click', () => {
  window.ide.yourFunction();
});
```

### **Emergency Reset:**
```javascript
// In F12 Console:
localStorage.clear(); // Clear settings
location.reload(); // Reload IDE
```

### **Check IDE Initialization:**
```javascript
// In F12 Console:
console.log('IDE Ready:', window.ideReady);
console.log('IDE Instance:', window.ide);
console.log('Tab Manager:', window.ide?.tabManager);
console.log('Editor Manager:', window.ide?.editorManager);
```

---

## 🎯 Quick Reference

| Issue | Solution |
|-------|----------|
| Button doesn't work | `Ctrl+Shift+F12` → Click button → Check console |
| Terminal won't show | `Ctrl+J` or force: `document.getElementById('terminalPanel').classList.add('show')` |
| Menu broken | `window.ide.setupMenus()` in console |
| Hotkey broken | `window.ide.setupKeyboardShortcuts()` in console |
| Multiple IDEs conflict | Settings → Enable "Allow Multiple Instances" |
| AI model missing | Click "+" → Enter model name → Auto-pulls |
| Processes won't stop | Build system auto-kills on launch |
| Need to debug element | `Ctrl+Shift+F12` → Hover/Click element |

---

## 📞 Support

1. **Press `Ctrl+Shift+F12`** - Debug mode shows everything
2. **Check F12 Console** - Errors and logs
3. **Use direct function calls** - `window.ide.functionName()` in console
4. **Force element visibility** - `element.classList.add('show')` in console

**All features are real and working - if something doesn't work, use debug mode to find out why!** 🚀

