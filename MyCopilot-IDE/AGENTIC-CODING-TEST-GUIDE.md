# Agentic Coding - Quick Test Guide

## How to Test the New Agentic Features

### Step 1: Open the AI Pane
- Press **`Ctrl+Alt+B`** or click the AI icon in the toolbar
- The AI pane should appear on the right side

### Step 2: Locate the Agentic Controls
Look for the **"🤖 Agentic Coding"** section below the AI provider/model selectors:
```
┌─────────────────────────────────┐
│ 🤖 Agentic Coding         [  ] │  ← Main toggle (currently OFF)
└─────────────────────────────────┘
```

### Step 3: Enable Agentic Mode
- Click the **main toggle switch** next to "🤖 Agentic Coding"
- The toggle should turn **blue** and the options should appear:
  ```
  🤖 Agentic Coding         [✓]
    Auto-Complete Code      [  ]
    Auto-Run PowerShell     [  ]
    Auto-Run CMD            [  ]
    Auto-Execute Code Blocks[  ]
  ```

### Step 4: Test Auto-Complete
1. **Enable** "Auto-Complete Code" toggle
2. **Ask AI**: "Write a JavaScript function to calculate factorial"
3. **Expected Result**: 
   - AI responds with code
   - Code is **automatically inserted** into the active editor
   - Notification: "✨ Inserted javascript code into editor"

### Step 5: Test Auto-Run PowerShell
1. **Enable** "Auto-Run PowerShell" toggle
2. **Ask AI**: "Write PowerShell to show current date and time"
3. **Expected Result**:
   - AI responds with PowerShell code
   - Code is **automatically executed**
   - Notification: "⚡ Running PowerShell..." → "✅ PowerShell executed successfully"
   - Check console for output

### Step 6: Test Auto-Run CMD
1. **Enable** "Auto-Run CMD" toggle
2. **Ask AI**: "Write a CMD command to list files"
3. **Expected Result**:
   - AI responds with CMD code
   - Code is **automatically executed**
   - Notification: "⚡ Running CMD..." → "✅ CMD executed successfully"

### Step 7: Test Auto-Execute (Multi-Language)
1. **Enable** "Auto-Execute Code Blocks" toggle
2. **Test Python**: "Write Python code to print 'Hello World'"
   - Expected: Auto-executes with Python
3. **Test Node.js**: "Write Node.js code to show process version"
   - Expected: Auto-executes with Node
4. **Test JavaScript**: "Write JS to calculate 2+2"
   - Expected: Executes in IDE context

### Step 8: Test All Together
1. **Enable ALL toggles**
2. **Ask AI**: "Write PowerShell to get system info and save to a file"
3. **Expected Results**:
   - Code appears in AI chat
   - Code is **inserted into editor**
   - Code is **automatically executed**
   - Multiple notifications appear
   - Check for created file

## Notifications to Watch For

### Enable/Disable Notifications
- 🤖 **Agentic Coding Enabled** (when main toggle ON)
- **Agentic Coding Disabled** (when main toggle OFF)
- ✨ **Auto-Complete ON/OFF**
- ⚡ **Auto-Run PowerShell ON/OFF**
- ⚡ **Auto-Run CMD ON/OFF**
- 🚀 **Auto-Execute ON/OFF**

### Execution Notifications
- ⚡ **Running PowerShell...**
- ⚡ **Running CMD...**
- 🚀 **Executing [language]...**
- ✅ **[Language] executed successfully**
- ❌ **[Language] execution failed**
- ✨ **Inserted [language] code into editor**

## Settings Persistence Test
1. **Enable all toggles**
2. **Close the IDE**
3. **Reopen the IDE**
4. **Open AI Pane**
5. **Expected**: All toggles should **remain enabled** (localStorage persistence)

## Safety Features to Verify

### 1. Master Toggle Override
- When **main toggle is OFF**, all sub-features should be **disabled**
- Even if sub-toggles are ON, nothing should execute

### 2. Selective Execution
- If only **Auto-Complete** is ON → Code inserts but doesn't run
- If only **Auto-Run PS** is ON → Only PowerShell runs, not Python/JS

### 3. Error Handling
- Ask for invalid code (e.g., "Write Python with syntax error")
- Should show **error notification** instead of crashing

## Console Debug Output

Open **DevTools** (Ctrl+Shift+I) to see detailed logs:
```
[AgenticCoding] Initializing...
[AgenticCoding] Ready
[AgenticCoding] Settings saved: {...}
[AgenticCoding] Processing response for agentic actions...
[AgenticCoding] Auto-inserting javascript code into editor...
[Agentic] Running PowerShell script...
[Agentic] PowerShell exited with code 0
```

## Troubleshooting

### Issue: Toggles don't appear
- **Solution**: Ensure main toggle is clicked to show options

### Issue: Code doesn't execute
- **Solution**: Check that:
  1. Main toggle is ON
  2. Specific feature toggle is ON
  3. AI provider is working (Ollama running, or browser logged in)

### Issue: No notifications
- **Solution**: Check browser console for errors

### Issue: Settings don't persist
- **Solution**: Check localStorage in DevTools → Application → Local Storage

## Advanced Test: Multi-Language AI Request

**Ask AI**: 
```
"Write three code examples:
1. PowerShell to get CPU info
2. Python to calculate fibonacci
3. JavaScript to reverse a string"
```

**Expected with ALL toggles ON**:
1. All 3 code blocks appear in chat
2. PowerShell auto-runs
3. Python auto-executes
4. JavaScript auto-executes
5. All 3 insert into editor
6. Multiple success notifications

## Success Criteria

✅ **Feature Working** if:
- Toggles are visible and clickable
- Settings persist after restart
- Notifications appear for each action
- Code executes/inserts as expected
- Console shows debug logs
- No errors in DevTools console

🚀 **Ready for Production** if all tests pass!

