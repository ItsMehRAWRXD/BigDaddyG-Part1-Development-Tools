# MyCopilot++ IDE - Comprehensive Test Plan

## Test Date: Sunday, October 12, 2025

## What Was Fixed:
1. **Single-click file opening** - Files now open with single-click (like VS Code)
2. **Double-click also works** - Still supports double-click
3. **TabManager.openFile()** - Added proper method to handle file opening
4. **Content reading** - Files are read via electronAPI and content loaded
5. **Language detection** - Automatic syntax highlighting based on file extension
6. **Tab management** - Prevents duplicate tabs for same file

---

## Test Instructions

### 1. Launch the IDE
```powershell
cd D:\MyCopilot-IDE
.\RUN-PORTABLE.bat
```

### 2. Open DevTools (F12)
Check the console for startup verification:
```
[StartupFix] SYSTEM CHECK COMPLETE
[StartupFix] Electron API: [SUCCESS]
```

### 3. Test File Browser & Opening

#### Test 3.1: View Drives
- [ ] Look at left sidebar "Explorer"
- [ ] Should see drives (C:\, D:\, etc.)
- [ ] Quick Access section visible

#### Test 3.2: Navigate Folders
- [ ] Click C:\ drive to expand
- [ ] Click any folder to expand
- [ ] Folders should show contents

#### Test 3.3: Single-Click File Opening
- [ ] **Single-click** any `.txt` file
- [ ] File should open in Monaco editor
- [ ] Tab appears at top with file name
- [ ] Content displays in editor

#### Test 3.4: Multiple Files
- [ ] Single-click another file
- [ ] New tab should appear
- [ ] First tab still visible
- [ ] Can switch between tabs by clicking

#### Test 3.5: Same File Detection
- [ ] Click the same file again
- [ ] Should NOT create duplicate tab
- [ ] Should just activate existing tab

#### Test 3.6: Console Verification
Check console (F12) for:
```
[FileExplorer] Opening file: C:\...\filename.txt
[FileExplorer] Opening in tab manager: filename.txt
[TabManager] Opening file: C:\...\filename.txt
[TabManager] File already open, activating tab: tab-X
```

---

### 4. Test File Editing

#### Test 4.1: Edit Content
- [ ] Click in editor area
- [ ] Type some text
- [ ] Text appears in editor
- [ ] Tab shows dirty indicator (dot/asterisk)

#### Test 4.2: Multi-Cursor
- [ ] **Ctrl+Click** to add multiple cursors
- [ ] Type - text appears at all cursors
- [ ] **Esc** to return to single cursor

#### Test 4.3: Syntax Highlighting
Open different file types:
- [ ] `.js` file - JavaScript highlighting
- [ ] `.py` file - Python highlighting
- [ ] `.html` file - HTML highlighting
- [ ] `.ps1` file - PowerShell highlighting
- [ ] `.json` file - JSON highlighting

#### Test 4.4: IntelliSense
- [ ] In a `.js` file, type: `console.`
- [ ] **Ctrl+Space** for suggestions
- [ ] Should see `log`, `error`, `warn`, etc.

---

### 5. Test Monaco Editor Features

#### Test 5.1: Line Numbers
- [ ] Line numbers visible on left
- [ ] Current line highlighted

#### Test 5.2: Minimap
- [ ] Minimap visible on right side
- [ ] Shows code overview
- [ ] Can scroll by dragging minimap

#### Test 5.3: Code Folding
- [ ] Find a function or block
- [ ] Click fold icon (arrow) on left
- [ ] Code should collapse
- [ ] Click again to expand

#### Test 5.4: Find & Replace
- [ ] **Ctrl+F** to open Find
- [ ] Type search term
- [ ] Should highlight matches
- [ ] **Ctrl+H** for Replace

---

### 6. Test Terminal

#### Test 6.1: Open Terminal
- [ ] **Ctrl+`** (backtick) to open terminal
- [ ] Terminal panel appears at bottom
- [ ] PowerShell prompt visible

#### Test 6.2: Execute Commands
- [ ] Type: `dir`
- [ ] Press Enter
- [ ] Output should appear
- [ ] Try: `echo "Hello World"`

#### Test 6.3: Multiple Terminals
- [ ] Click **+** button in terminal
- [ ] New terminal tab appears
- [ ] Can switch between terminals

---

### 7. Test Menu System

#### Test 7.1: File Menu
- [ ] Click **File** menu
- [ ] Dropdown appears
- [ ] Try **New File (Ctrl+N)**
- [ ] New untitled tab appears

#### Test 7.2: Edit Menu
- [ ] Click **Edit** menu
- [ ] Try **Find (Ctrl+F)**
- [ ] Find dialog should open

#### Test 7.3: View Menu
- [ ] Click **View** menu
- [ ] Try **Toggle Terminal (Ctrl+`)**
- [ ] Terminal should show/hide

---

### 8. Test Toolbar Buttons

#### Test 8.1: Toggle Sidebar
- [ ] Click sidebar toggle button (top-right)
- [ ] File explorer should hide/show

#### Test 8.2: Toggle Panel
- [ ] Click panel toggle button
- [ ] Terminal/problems panel should hide/show

#### Test 8.3: Toggle AI Pane
- [ ] Click AI pane button (brain icon)
- [ ] AI chat panel appears on right

#### Test 8.4: Settings
- [ ] Click gear icon (⚙️)
- [ ] Settings dialog should open
- [ ] Can adjust font size, etc.

---

### 9. Test File Saving

#### Test 9.1: Save File
- [ ] Edit a file
- [ ] **Ctrl+S** to save
- [ ] Check console for save operation
- [ ] File should be saved to disk

#### Test 9.2: Save As
- [ ] Open untitled file
- [ ] Type some content
- [ ] **Ctrl+Shift+S** for Save As
- [ ] Choose location and name
- [ ] File saved with new name

---

### 10. Test Backend Services

#### Test 10.1: Git Backend (Port 3001)
Open browser panel or check console:
- [ ] Git backend should be ONLINE
- [ ] No connection errors

#### Test 10.2: Search Backend (Port 3002)
- [ ] Search backend should be ONLINE
- [ ] **Ctrl+Shift+F** for search across files

#### Test 10.3: Debugger Backend (Port 3003)
- [ ] Debugger backend should be ONLINE
- [ ] Debug panel accessible

---

### 11. Test Context Menus

#### Test 11.1: File Context Menu
- [ ] Right-click a file in explorer
- [ ] Context menu appears with:
  - Open
  - Open in New Tab
  - Copy Path
  - Rename
  - Delete

#### Test 11.2: Tab Context Menu
- [ ] Right-click a tab
- [ ] Context menu appears with:
  - Close
  - Close Others
  - Close All
  - Split Right

---

### 12. Test Browser Panel (Optional)

#### Test 12.1: Toggle Browser
- [ ] Click browser icon (🌐)
- [ ] Browser panel appears
- [ ] Can navigate to URLs

#### Test 12.2: AI Login
- [ ] Navigate to ChatGPT, Claude, etc.
- [ ] Login forms should work
- [ ] Can interact with AI services

---

### 13. Test Graceful Shutdown

#### Test 13.1: Close IDE
- [ ] Close the IDE window (X button)
- [ ] Wait 5 seconds
- [ ] Check Task Manager
- [ ] No lingering processes:
  - `MyCopilot-IDE.exe`
  - `node.exe` (backends)
  - `ollama.exe`

#### Test 13.2: Console Shutdown Log
Before closing, check console (F12):
```
[Main] [SHUTDOWN] Initiating graceful shutdown of all services...
[Main] [SHUTDOWN] Git Backend - gracefully stopped
[Main] [SHUTDOWN] All services stopped gracefully
```

---

## Expected Results Summary

### ✅ What Should Work:
1. File browser shows drives and folders
2. **Single-click opens files** (NEW FIX!)
3. Files open in Monaco editor with syntax highlighting
4. Multiple tabs work
5. Can edit files and save
6. Multi-cursor editing works
7. Terminal opens and executes commands
8. All menus open and work
9. Toolbar buttons responsive
10. Backend services online (3001-3003)
11. Graceful shutdown (no zombie processes)

### ❌ What NOT to Expect:
- Some backends may show OFFLINE if ports in use
- GPU warnings are harmless
- First load may be slower

---

## Troubleshooting

### Problem: Files not opening
**Solution:**
1. Open DevTools (F12)
2. Check for errors
3. Look for: `[FileExplorer] Opening file:`
4. If missing, electronAPI may not be loaded

### Problem: Blank editor
**Solution:**
1. Check console for Monaco errors
2. Try clicking a different file
3. Try **Ctrl+N** for new file

### Problem: Terminal not working
**Solution:**
1. Check if terminal panel visible
2. Try **Ctrl+`** to toggle
3. Look for terminal errors in console

### Problem: Backend services offline
**Solution:**
1. Check if ports 3001-3003 are in use
2. Close other apps using those ports
3. Restart IDE

---

## Report Results

After testing, report:
1. ✅ What works perfectly
2. ⚠️ What works with issues
3. ❌ What doesn't work
4. 📋 Console errors (if any)

This helps identify any remaining issues!

