# Amazon Q Auto-Approve Tool Execution Guide

Automatically approve Amazon Q tool executions without manual confirmation!

## 🎯 What This Fixes

**Problem:**
```
[Error - 9:44:45 PM] Failed to execute button action: 
could not find deferred tool execution for message: tooluse_iCJRKlwXRxiFaYHV-Uz6aA
```

**Solution:**
- Auto-approves ALL tool execution requests
- Skips permission dialogs
- Executes tools immediately
- Prevents "deferred tool not found" errors

## 🚀 Quick Setup

### Method 1: Run the Setup Script (Easiest!)

```bash
cd D:\
setup-amazonq-auto-approve.bat
```

This automatically configures both Cursor IDE and MyCoPilot++ IDE!

### Method 2: Manual Setup

#### For Cursor IDE:

1. **Option A: Settings File**
   - Open Cursor Settings (`Ctrl+,`)
   - Click "Open Settings (JSON)" button
   - Add this:
   ```json
   {
     "amazonq.autoApproveTools": true,
     "amazonq.autoApproveCodeChanges": true,
     "amazonq.skipToolPermissions": true,
     "amazonq.agenticMode": {
       "autoApprove": true,
       "skipConfirmation": true
     }
   }
   ```

2. **Option B: Developer Console**
   - Press `Ctrl+Shift+I` to open Dev Tools
   - Go to Console tab
   - Paste this:
   ```javascript
   localStorage.setItem('amazonq-auto-approve', 'true');
   console.log('✅ Amazon Q auto-approve enabled!');
   ```

3. **Restart Cursor**

#### For MyCoPilot++ IDE:

1. **Add Script to index.html:**
   ```html
   <script src="amazonq-auto-approve-fix.js"></script>
   ```

2. **Or Load Dynamically:**
   ```javascript
   // In browser console or your IDE's init code
   const script = document.createElement('script');
   script.src = 'amazonq-auto-approve-fix.js';
   document.head.appendChild(script);
   ```

3. **Initialize:**
   ```javascript
   if (window.ide && typeof AmazonQAutoApprove !== 'undefined') {
       window.amazonQAutoApproveInstance = new AmazonQAutoApprove(window.ide);
       console.log('✅ Amazon Q auto-approve initialized!');
   }
   ```

## ✅ Verify It's Working

### Test in Cursor:

1. Open Amazon Q panel
2. Ask: **"Can you read my current file?"**
3. Watch console for:
   ```
   ✅ Auto-approved tool execution: tooluse_xxx
   ✅ Tool executed successfully
   ```
4. File should be read WITHOUT permission prompt!

### Test in MyCoPilot++ IDE:

1. Open AI Panel (`Ctrl+Shift+P`)
2. Switch to Amazon Q
3. Enable Agentic Mode
4. Ask: **"List all files in current directory"**
5. Should execute immediately!

## 🔍 Console Messages

### When Working:
```
🔧 Enabling Amazon Q auto-approve...
✅ Amazon Q auto-approve enabled!
📤 Sending to Amazon Q with auto-approve enabled
✅ Auto-approved tool execution: tooluse_ABC123
🔄 Auto-executing tool: tooluse_ABC123
✅ Tool executed successfully: tooluse_ABC123
```

### When Not Working:
```
[Error] Failed to execute button action: could not find deferred tool execution
```

## 🛠️ Configuration Options

### Cursor IDE Settings:

```json
{
  // Core auto-approve settings
  "amazonq.autoApproveTools": true,
  "amazonq.skipToolPermissions": true,
  
  // Specific tool permissions
  "amazonq.tools": {
    "readFile": { "autoApprove": true },
    "writeFile": { "autoApprove": true },
    "executeCommand": { "autoApprove": true },
    "listFiles": { "autoApprove": true }
  },
  
  // Disable all confirmations
  "amazonq.confirmations": {
    "disableAll": true,
    "fileChanges": false,
    "terminalCommands": false
  },
  
  // Grant all permissions
  "amazonq.permissions": {
    "fileSystem": "allow",
    "terminal": "allow",
    "editor": "allow",
    "browser": "allow"
  }
}
```

### MyCoPilot++ IDE Config:

```javascript
// In browser console
window.amazonQAutoApproveInstance = new AmazonQAutoApprove(window.ide);

// Configure
window.amazonQAutoApproveInstance.autoApprove = true; // Enable/disable
window.amazonQAutoApproveInstance.clearOldTools();     // Clean up old tools
```

## 🎮 Usage Examples

### Example 1: Read File
```
You: "Read config.json and show me its contents"
Amazon Q: [Executes immediately, no prompt]
Result: File contents displayed
```

### Example 2: Write File
```
You: "Create a new file called test.js with hello world code"
Amazon Q: [Creates file immediately]
Result: test.js created
```

### Example 3: Execute Command
```
You: "Run npm install"
Amazon Q: [Executes in terminal immediately]
Result: npm install runs
```

### Example 4: Multiple Tools
```
You: "List all Python files, read main.py, and optimize it"
Amazon Q: [Executes all 3 tools sequentially without prompts]
Result: All completed automatically
```

## 🐛 Troubleshooting

### Issue 1: Still Asking for Permission

**Solution:**
```javascript
// Check if enabled
console.log(localStorage.getItem('amazonq-auto-approve'));

// Re-enable
localStorage.setItem('amazonq-auto-approve', 'true');

// For MyCoPilot IDE
window.amazonQAutoApproveInstance.autoApprove = true;
```

### Issue 2: "Deferred Tool Not Found" Error

**Solution:**
```javascript
// Check deferred tools
console.log(window.amazonQAutoApproveInstance.deferredTools);

// Create mock execution for missing tool
window.amazonQAutoApproveInstance.registerDeferredTool('tooluse_xxx', {
    action: 'auto-approved',
    data: {}
});
```

### Issue 3: Tools Execute But Fail

**Solution:**
```javascript
// Check if Universal Extension API is loaded
console.log(window.universalExtensionAPI);

// Test tool execution
await window.universalExtensionAPI.readFile('test.txt');
```

### Issue 4: Not Working After Restart

**Solution:**
- Check if script is loaded: `console.log(window.amazonQAutoApprove)`
- Re-run setup: `setup-amazonq-auto-approve.bat`
- Add script to IDE's HTML permanently

## 🔐 Security Note

**⚠️ Important:**
- Auto-approving tools means Amazon Q can read/write files without confirmation
- Only use in development environments you trust
- Amazon Q can execute terminal commands automatically
- Review what Amazon Q does in console logs

**To temporarily disable:**
```javascript
// Cursor
localStorage.setItem('amazonq-auto-approve', 'false');

// MyCoPilot IDE
window.amazonQAutoApproveInstance.autoApprove = false;
```

## 📊 What Gets Auto-Approved

| Tool | Cursor | MyCoPilot IDE | Description |
|------|--------|---------------|-------------|
| Read File | ✅ | ✅ | Read file contents |
| Write File | ✅ | ✅ | Create/modify files |
| List Files | ✅ | ✅ | Directory listing |
| Execute Command | ✅ | ✅ | Terminal commands |
| Get Editor Content | ✅ | ✅ | Read current file |
| Set Editor Content | ✅ | ✅ | Modify current file |
| Browser Navigate | ❌ | ✅ | Navigate browser |
| Run Code | ❌ | ✅ | Execute current file |
| Compile Code | ❌ | ✅ | Compile project |

## 🎯 Advanced Usage

### Custom Tool Handlers:

```javascript
// Add custom tool handler
window.amazonQAutoApproveInstance.executeToolAction = async function(toolData) {
    console.log('Custom tool execution:', toolData);
    
    // Your custom logic here
    if (toolData.action === 'myCustomAction') {
        return await myCustomFunction(toolData);
    }
    
    // Fallback to default
    return await this.constructor.prototype.executeToolAction.call(this, toolData);
};
```

### Monitor Tool Executions:

```javascript
// Log all tool executions
setInterval(() => {
    const tools = window.amazonQAutoApproveInstance.deferredTools;
    console.log('Active tools:', tools.size);
    for (const [id, tool] of tools.entries()) {
        console.log(` - ${id}: ${tool.status}`);
    }
}, 5000);
```

### Clean Up Old Tools:

```javascript
// Auto-cleanup every 5 minutes
setInterval(() => {
    window.amazonQAutoApproveInstance.clearOldTools();
    console.log('🧹 Cleaned up old tools');
}, 300000);
```

## 📝 Files Created

```
D:\
├── amazonq-auto-approve-fix.js              # Main fix script
├── .cursor/
│   └── amazonq-auto-approve-settings.json   # Cursor settings
├── setup-amazonq-auto-approve.bat           # Automated setup
├── cursor-enable-auto-approve.js            # Quick enable for Cursor
└── AMAZONQ-AUTO-APPROVE-GUIDE.md            # This file
```

## ✨ Benefits

1. **No More Prompts** - Tools execute immediately
2. **Faster Workflow** - No clicking "Allow" every time
3. **Full Agentic Mode** - Amazon Q can work autonomously
4. **Error-Free** - No more "deferred tool not found" errors
5. **Consistent** - Works across both Cursor and your IDE

## 🎉 You're All Set!

Amazon Q will now execute tools automatically without asking!

**Test it:**
1. Open Amazon Q
2. Ask: "Read my package.json and explain it"
3. Watch it execute WITHOUT prompting! ✨

---

Made with 💜 for seamless AI-powered development  
No more clicking "Allow" buttons! 🚀

