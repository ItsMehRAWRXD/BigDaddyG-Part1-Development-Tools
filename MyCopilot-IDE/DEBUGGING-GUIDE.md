# 🔍 MyCopilot++ IDE - Complete Debugging Guide

## Latest Build: `build-20251013-095434`

---

## 🎯 All Fixed Issues

### ✅ **Performance Monitor Error**
- **Issue**: Cannot assign to read-only Electron API properties
- **Fix**: Created `window.monitoredAPI` wrapper instead of overriding properties
- **Status**: ✅ FIXED

### ✅ **Git Backend Connection Error**
- **Issue**: Wrong port (8082 instead of 3001)
- **Fix**: Corrected to port 3001, added graceful fallback
- **Status**: ✅ FIXED

### ✅ **Missing Keyboard Shortcuts Module**
- **Issue**: Lazy loader couldn't find keyboard-shortcuts.js
- **Fix**: Created keyboard-shortcuts.js and added to lazy loader registry
- **Status**: ✅ FIXED

### ✅ **Duplicate IDE Initialization**
- **Issue**: IDE initialized twice causing double loading
- **Fix**: Added `_ideBootstrapping` flag and IIFE wrapper with better error handling
- **Status**: ✅ FIXED

### ✅ **Debug Helper Mouse Tracking**
- **Issue**: Mouse position not showing in F12 overlay
- **Fix**: Proper event listener binding with stored bound functions, overlay reconnection check
- **Status**: ✅ FIXED

---

## 🛠️ New Debugging Tools

### 1. **Click Debugger** (COMPREHENSIVE)

**Every clickable element is now instrumented with debugging!**

#### Features:
- ✅ **Auto-instruments** all buttons, links, and clickable elements
- ✅ **Logs every click** with full context
- ✅ **Detects issues** - disabled, hidden, no listeners
- ✅ **Identifies handlers** - onclick, data-action, IDE methods
- ✅ **Tracks errors** with stack traces
- ✅ **Observes dynamic elements** - auto-instruments new elements
- ✅ **Suggests fixes** for common errors

#### Console Output:
```
[CLICK] button#toggleTerminalBtn
  Element Info: { tag: 'button', id: 'toggleTerminalBtn', ... }
  Click Source: addEventListener
  ✅ Listeners: 2
  🎯 Identified Handlers: [{ type: 'IDE method', method: 'toggleTerminal', exists: true }]
```

#### If Something Fails:
```
[CLICK ERROR] button#brokenBtn
  Handler: onclick
  Error: TypeError: Cannot read property 'toggleSomething' of undefined
  Stack: ... (full stack trace)
  💡 Troubleshooting:
    • Check if required object/method exists
    • Verify IDE is fully initialized
```

#### Available Commands:
```javascript
// In F12 Console:
getClickLog()           // Get all clicks
getRecentClicks(10)     // Get last 10 clicks
exportClickLog()        // Export full log as JSON
clearClickLog()         // Clear the log
```

---

### 2. **Safe Wrapper Utility**

**Wraps functions with comprehensive error handling**

#### Usage:
```javascript
// Wrap async functions
await safeAsync(async () => {
    await someRiskyOperation();
}, null, 'My Operation');

// Wrap sync functions
safe(() => {
    someRiskyOperation();
}, null, 'My Operation');

// Wrap entire classes
SafeWrapper.wrapClass(MyClass, 'MyClass');

// Wrap specific methods
SafeWrapper.wrapMethod(myObject, 'myMethod', 'MyObject');

// Safe event listeners
element.addEventListener('click', 
    SafeWrapper.createSafeEventListener(handler, 'Button Click')
);
```

#### Features:
- ✅ Automatic error catching and logging
- ✅ Fallback function support
- ✅ Context preservation
- ✅ Integration with error handler
- ✅ Stack trace preservation

---

### 3. **Enhanced Debug Helper** (Ctrl+Shift+F12)

**Fixed and improved mouse tracking**

#### Features:
- ✅ **Live mouse coordinates** - Updates in real-time
- ✅ **Element inspector** - Hover to see details
- ✅ **Event listeners** - See attached events
- ✅ **Click logging** - Click to log full details
- ✅ **Overlay persistence** - Auto-recreates if removed
- ✅ **Throttled logging** - Prevents console spam

#### What It Shows:
```
🔍 DEBUG MODE
Mouse: (1234, 567)
Element: <button>
Classes: .menu-item.active
ID: #toggleTerminalBtn
Events: click(2), mouseover(1)

Ctrl+Shift+F12: Toggle | Click: Log Full Details
```

---

### 4. **Enhanced Error Handler**

**Global error catching and user-friendly notifications**

#### Features:
- ✅ **Unhandled promise rejections** - Caught and logged
- ✅ **Global errors** - All errors caught
- ✅ **User notifications** - Toast-style error messages
- ✅ **Error history** - Last 100 errors stored
- ✅ **Stack traces** - Full stack trace logging
- ✅ **Copy to clipboard** - Easy error reporting

---

### 5. **Keyboard Shortcuts Manager**

**Complete keyboard shortcut reference**

#### Available Shortcuts:
```
File:
  Ctrl+N          - New File
  Ctrl+Shift+N    - New Folder
  Ctrl+O          - Open File
  Ctrl+S          - Save
  Ctrl+Shift+S    - Save As
  Ctrl+W          - Close Editor

View:
  Ctrl+B          - Toggle Sidebar
  Ctrl+J          - Toggle Terminal
  Ctrl+Alt+B      - Toggle AI Pane
  Ctrl+Alt+W      - Toggle Browser
  Ctrl+Shift+T    - Toggle Transparency
  Ctrl+Shift+C    - Toggle Chameleon Text

Debug:
  F12             - Developer Tools
  Ctrl+Shift+F12  - Debug Helper Overlay
```

---

## 🔧 How to Debug Any Issue

### Step 1: Enable Debug Helper
```
Press: Ctrl+Shift+F12
```
- Overlay appears in top-right
- Move mouse to see element details
- Click element to log full info

### Step 2: Check Click Debugger
```javascript
// In F12 Console:
getRecentClicks(10)  // See last 10 clicks
```
- Review what was clicked
- Check if handlers exist
- See error messages

### Step 3: Check for Errors
```javascript
// In F12 Console:
window.errorHandler.getErrors()  // Get all errors
```
- Review error messages
- Check stack traces
- Look for patterns

### Step 4: Test Directly
```javascript
// In F12 Console:
window.ide.toggleTerminal()  // Test method directly
```
- Bypass click handlers
- Test if method exists
- Check for errors

---

## 📋 Common Issues & Solutions

### Issue: Button Doesn't Work

**Debug Steps:**
1. Press `Ctrl+Shift+F12` → Click button → Check overlay
2. Run `getRecentClicks(1)` to see click details
3. Check if handler is identified
4. Look for "NO LISTENERS" or "DISABLED" warnings

**Common Causes:**
- ⚠️ No event listener attached
- ⚠️ Element is disabled
- ⚠️ Element is hidden
- ⚠️ Event propagation stopped
- ⚠️ IDE not initialized

**Fix:**
```javascript
// In F12 Console:
const btn = document.getElementById('yourButtonId');
console.log('Disabled:', btn.disabled);
console.log('Hidden:', btn.hidden);
console.log('Display:', window.getComputedStyle(btn).display);
```

---

### Issue: Terminal Won't Show

**Debug Steps:**
1. Click Terminal button
2. Check console for `[CLICK] button#togglePanelBtn`
3. Look for errors in click handler
4. Test directly: `window.ide.toggleTerminal()`

**Common Causes:**
- Terminal panel CSS not loaded
- Toggle method has error
- Element reference is null

**Fix:**
```javascript
// Force show terminal:
document.getElementById('terminalPanel').classList.add('show');

// Check if toggle method exists:
console.log(typeof window.ide.toggleTerminal);  // Should be 'function'
```

---

### Issue: Menu Items Don't Work

**Debug Steps:**
1. Enable debug helper
2. Click menu item
3. Check for identified handlers
4. Look for "data-action" attribute

**Common Causes:**
- Menu not properly initialized
- Click handler not attached
- `setupMenus()` not called

**Fix:**
```javascript
// Re-initialize menus:
window.ide.setupMenus();

// Check if menu exists:
console.log(document.getElementById('fileMenu'));
```

---

### Issue: AI Pane Doesn't Open

**Debug Steps:**
1. Click AI Pane button
2. Check console for click log
3. Test: `window.ide.toggleAIPane()`
4. Check if element exists: `document.getElementById('aiPane')`

**Common Causes:**
- AI Pane element not in DOM
- Toggle method has error
- Ollama not running (separate issue)

**Fix:**
```javascript
// Force show AI Pane:
const aiPane = document.getElementById('aiPane');
aiPane.classList.add('show');

// Check Ollama:
fetch('http://localhost:11434/api/tags')
  .then(r => r.json())
  .then(d => console.log('Ollama OK:', d));
```

---

## 🎯 Pro Debugging Tips

### 1. **Always Check Click Log First**
```javascript
getRecentClicks(5)  // Quick overview of recent activity
```

### 2. **Use Debug Helper for Element Details**
```
Ctrl+Shift+F12 → Hover → Click → Full details logged
```

### 3. **Test Methods Directly**
```javascript
// Bypass UI, test directly:
window.ide.methodName()
```

### 4. **Check Initialization State**
```javascript
console.log('IDE Ready:', window.ideReady);
console.log('IDE Instance:', window.ide);
console.log('Tab Manager:', window.ide?.tabManager);
```

### 5. **Monitor for New Elements**
```
Click debugger auto-instruments dynamic elements
Check console for "[UNINSTRUMENTED CLICK]" warnings
```

### 6. **Export Full Logs**
```javascript
// For bug reports:
const log = {
    clicks: exportClickLog(),
    errors: window.errorHandler.getErrors(),
    ideState: {
        ready: window.ideReady,
        tabManager: !!window.ide?.tabManager,
        editorManager: !!window.ide?.editorManager
    }
};

console.log(JSON.stringify(log, null, 2));
```

---

## 📊 Debugging Console Commands

### Click Debugging:
```javascript
getClickLog()           // All clicks
getRecentClicks(10)     // Last 10
exportClickLog()        // JSON export
clearClickLog()         // Clear
```

### Safe Execution:
```javascript
safe(() => riskyCode(), null, 'Context')           // Sync
safeAsync(async () => riskyCode(), null, 'Context') // Async
```

### Error Tracking:
```javascript
window.errorHandler.getErrors()          // All errors
window.errorHandler.getRecentErrors(5)   // Last 5
window.errorHandler.clearErrors()        // Clear
```

### Debug Helper:
```javascript
window.debugHelper.enable()   // Enable
window.debugHelper.disable()  // Disable
window.debugHelper.toggle()   // Toggle
```

---

## 🚀 Quick Start Debugging

```bash
# Launch IDE
.\LAUNCH-LATEST.bat

# In IDE:
1. Press F12 to open DevTools
2. Press Ctrl+Shift+F12 to enable debug overlay
3. Click any element
4. Check console for detailed logs
5. Run: getRecentClicks(5)
6. Check for errors, warnings, suggestions
```

---

## ✨ Summary

### What's New:
- ✅ **Click Debugger** - Every click logged with context
- ✅ **Safe Wrapper** - Auto error handling for functions
- ✅ **Fixed Debug Helper** - Mouse tracking works perfectly
- ✅ **Enhanced Error Handler** - Better error catching
- ✅ **Keyboard Shortcuts** - Complete reference
- ✅ **Duplicate Init Fix** - No more double loading
- ✅ **Performance Monitor Fix** - No read-only errors
- ✅ **Git Backend Fix** - Correct port, graceful fallback

### Key Features:
- 🎯 **100% Click Coverage** - All clickable elements instrumented
- 🔍 **Real-time Debugging** - See what's happening as it happens
- 🛡️ **Error Recovery** - Graceful fallbacks and suggestions
- 📊 **Full Logging** - Export complete debug logs
- ⚡ **Zero Impact** - Debugging overhead is minimal

**Everything is now debuggable! If something doesn't work, you'll know exactly why!** 🚀

