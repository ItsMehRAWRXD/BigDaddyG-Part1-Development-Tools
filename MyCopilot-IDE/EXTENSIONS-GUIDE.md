# 🔌 Extensions Guide - GitHub Copilot & Amazon Q

**Complete guide to installing and using VSIX extensions in MyCopilot++ IDE**

---

## 📋 Quick Reference - NEW HOTKEYS!

### Extension Management
| Hotkey | Action |
|--------|--------|
| `Ctrl+Shift+X` | Open Extensions Marketplace |
| **`Ctrl+Shift+I`** | **View Installed Extensions** |
| **`Ctrl+Alt+G`** | **Activate GitHub Copilot** |
| **`Ctrl+Alt+Q`** | **Activate Amazon Q** |
| `Ctrl+Shift+P >` | Show Extension Commands |

---

## 🚀 HOW TO INSTALL & USE EXTENSIONS

### Method 1: Install from Marketplace

#### 1. **Open Marketplace**
```
Press: Ctrl+Shift+X
Or: Menu → View → Marketplace
```

#### 2. **Search for Extension**
```
- Type "github copilot" in search box
- Or type "amazon q"
- Browse results
```

#### 3. **Install Extension**
```
- Click extension in results
- Click "Install" button
- Wait for download & installation
- Extension activates automatically
```

#### 4. **Verify Installation**
```
Press: Ctrl+Shift+I (View Installed Extensions)
Look for your extension in the "Installed" tab
```

---

### Method 2: Install Local VSIX File

#### 1. **Get VSIX File**
```
Download from:
- https://marketplace.visualstudio.com
- https://open-vsx.org
- Local file you already have
```

#### 2. **Install VSIX**
```
1. Press Ctrl+Shift+X (Open Marketplace)
2. Click "Install from VSIX" button
3. Browse to your .vsix file
4. Click Open
5. Wait for installation
```

#### 3. **Activate Extension**
```
Extension auto-activates on install
Or press Ctrl+Shift+I to view/manage
```

---

## 🤖 GITHUB COPILOT - Complete Guide

### Installation

#### Step 1: Open Marketplace
```
Press: Ctrl+Shift+X
```

#### Step 2: Search
```
Type: "github copilot"
Look for: "GitHub Copilot" by GitHub
```

#### Step 3: Install
```
Click "Install" button
Wait for download (may take 1-2 minutes)
Extension will activate automatically
```

### Activation

#### Quick Activate (NEW!)
```
Press: Ctrl+Alt+G
```

This will:
- ✅ Activate GitHub Copilot if installed
- ✅ Show notification when ready
- ❌ Show install prompt if not installed

#### Manual Activate
```
1. Press Ctrl+Shift+I (View Installed Extensions)
2. Find "GitHub Copilot" in list
3. Click "Enable" if disabled
4. Extension is now active
```

### Using GitHub Copilot

#### 1. **Inline Suggestions (Auto-Complete)**
```
How it works:
- Start typing code
- Copilot suggests completions in gray text
- Press Tab to accept suggestion
- Press Esc to reject suggestion

Example:
Type: "function calculateTotal"
Copilot suggests: "(items) { return items.reduce... }"
Press Tab to accept
```

#### 2. **Chat Interface** (If supported)
```
1. Press Ctrl+Shift+P
2. Type: "Copilot: Open Chat"
3. Press Enter
4. Chat panel opens
5. Ask coding questions
```

#### 3. **Generate from Comment**
```
Type a comment describing what you want:
// Create a REST API endpoint for user login

Press Enter
Copilot generates:
app.post('/api/login', async (req, res) => {
  // ... complete implementation
});
```

#### 4. **Keyboard Shortcuts for Copilot**
```
Tab         - Accept suggestion
Esc         - Reject suggestion
Alt+]       - Next suggestion
Alt+[       - Previous suggestion
Alt+\       - Show inline suggestions
Ctrl+Enter  - Open completions panel
```

### Copilot Commands

#### Access via Command Palette
```
Press: Ctrl+Shift+P
Type: "Copilot"
See all available commands:
- Copilot: Enable/Disable
- Copilot: Open Completions
- Copilot: Explain This
- Copilot: Generate Tests
- Copilot: Fix This
```

---

## ☁️ AMAZON Q - Complete Guide

### Installation

#### Step 1: Open Marketplace
```
Press: Ctrl+Shift+X
```

#### Step 2: Search
```
Type: "amazon q"
Look for: "Amazon Q" or "AWS Toolkit" by AWS
Full name: AmazonWebServices.aws-toolkit-vscode
```

#### Step 3: Install
```
Click "Install" button
Wait for download
Extension will activate automatically
```

### Activation

#### Quick Activate (NEW!)
```
Press: Ctrl+Alt+Q
```

This will:
- ✅ Activate Amazon Q if installed
- ✅ Show notification when ready
- ❌ Show install prompt if not installed

#### Manual Activate
```
1. Press Ctrl+Shift+I (View Installed Extensions)
2. Find "Amazon Q" or "AWS Toolkit" in list
3. Click "Enable" if disabled
4. Extension is now active
```

### Using Amazon Q

#### 1. **Chat Interface**
```
1. Look for Amazon Q icon in sidebar (left side)
2. Click the Amazon Q icon
3. Or press Ctrl+Shift+P and type "Amazon Q: Open Chat"
4. Chat panel opens
5. Ask AWS or coding questions
```

#### 2. **Code Suggestions**
```
Similar to Copilot:
- Type code
- Amazon Q suggests completions
- Press Tab to accept
- Press Esc to reject
```

#### 3. **AWS Integration**
```
Amazon Q provides:
- AWS service recommendations
- Infrastructure as Code suggestions
- Security best practices
- Cost optimization tips
- CloudFormation templates
```

#### 4. **Keyboard Shortcuts for Amazon Q**
```
Tab         - Accept suggestion
Esc         - Reject suggestion
Ctrl+Alt+Q  - Activate extension
```

### Amazon Q Commands

#### Access via Command Palette
```
Press: Ctrl+Shift+P
Type: "Amazon Q"
See all available commands:
- Amazon Q: Open Chat
- Amazon Q: Explain Code
- Amazon Q: Optimize Code
- Amazon Q: Generate Tests
- Amazon Q: Security Scan
```

---

## 📊 VIEWING INSTALLED EXTENSIONS

### Method 1: Dedicated Shortcut (NEW!)
```
Press: Ctrl+Shift+I
```

This opens Extensions Marketplace directly to the "Installed" tab.

### Method 2: Via Marketplace
```
1. Press Ctrl+Shift+X (Open Marketplace)
2. Click "Installed" tab at top
3. See all installed extensions
```

### What You'll See
```
Extension List shows:
- Extension Name
- Publisher
- Version Number
- Status (Enabled/Disabled)
- Action Buttons:
  * Enable/Disable
  * Uninstall
  * Settings
```

---

## 🎯 EXTENSION COMMANDS

### Accessing Extension Commands

#### Method 1: Command Palette
```
Press: Ctrl+Shift+P
Type: > (greater than symbol)
All extension commands appear
Type to filter
Press Enter to execute
```

#### Method 2: Direct from Help Menu
```
1. Click "Help" in menu bar
2. Click "Extension Commands"
3. Command Palette opens with ">" pre-filled
4. Type to find command
```

### Common Extension Commands

#### GitHub Copilot
```
> Copilot: Enable
> Copilot: Disable
> Copilot: Open Completions Panel
> Copilot: Explain This
> Copilot: Generate Tests
> Copilot: Fix This
> Copilot: Toggle Inline Suggestions
```

#### Amazon Q
```
> Amazon Q: Open Chat
> Amazon Q: Explain Code
> Amazon Q: Optimize This
> Amazon Q: Generate Tests
> Amazon Q: Security Scan
> Amazon Q: Refactor Code
```

---

## 🔧 TROUBLESHOOTING

### GitHub Copilot Not Working

#### Problem: No suggestions appearing
```
Solutions:
1. Press Ctrl+Alt+G to activate
2. Check status bar for Copilot icon
3. Press Ctrl+Shift+P → "Copilot: Enable"
4. Restart IDE
5. Sign in to GitHub account (if prompted)
```

#### Problem: "Not authorized" error
```
Solutions:
1. Extension needs GitHub login
2. Click Copilot icon in status bar
3. Follow login prompts
4. Authorize in browser
5. Return to IDE
```

#### Problem: Extension not found
```
Solutions:
1. Press Ctrl+Shift+X
2. Search "github copilot"
3. Install if not installed
4. Wait 2-3 minutes for download
5. Press Ctrl+Alt+G to activate
```

### Amazon Q Not Working

#### Problem: Extension not showing
```
Solutions:
1. Press Ctrl+Shift+I to check if installed
2. If not installed: Ctrl+Shift+X → Search "amazon q"
3. Install "AWS Toolkit"
4. Press Ctrl+Alt+Q to activate
```

#### Problem: No AWS icon in sidebar
```
Solutions:
1. Press Ctrl+Alt+Q (activates extension)
2. Look for AWS logo in left sidebar
3. If not visible, restart IDE
4. Check extension is enabled (Ctrl+Shift+I)
```

#### Problem: "Not configured" error
```
Solutions:
1. Extension needs AWS credentials (optional)
2. Can use without credentials for coding help
3. For AWS features: configure credentials
4. Press Ctrl+Shift+P → "AWS: Configure Credentials"
```

### General Extension Issues

#### Problem: Extension installed but not working
```
Solutions:
1. Press Ctrl+Shift+I (View Installed)
2. Find extension in list
3. Click "Enable" if disabled
4. Click settings icon for configuration
5. Restart IDE if needed
```

#### Problem: Can't find extension commands
```
Solutions:
1. Press Ctrl+Shift+P
2. Type ">" (shows commands)
3. Type extension name
4. Commands appear
5. If empty: extension not activated
```

#### Problem: Extension disappeared after restart
```
Solutions:
1. Press Ctrl+Shift+I
2. Check if extension is listed
3. If not: reinstall from marketplace
4. Extension settings persist in:
   %APPDATA%\MyCopilot-IDE\extensions\
```

---

## 💡 TIPS & BEST PRACTICES

### Productivity Tips

#### 1. **Use Both AI Assistants Together**
```
GitHub Copilot: For code completion
Amazon Q: For AWS/architecture advice
Ollama (Ctrl+Alt+B): For offline coding help

Combine for maximum productivity!
```

#### 2. **Learn the Shortcuts**
```
Memorize these 3:
- Ctrl+Alt+G → Activate Copilot
- Ctrl+Alt+Q → Activate Amazon Q
- Ctrl+Shift+I → View all extensions
```

#### 3. **Use Command Palette**
```
Ctrl+Shift+P is your friend:
- Quick access to all extension features
- Type ">" to see all commands
- Filter by extension name
```

#### 4. **Check Status Bar**
```
Bottom of IDE shows:
- Copilot status icon
- Amazon Q status
- Click icons for quick actions
```

### Extension Management

#### Keep Extensions Updated
```
1. Press Ctrl+Shift+X
2. Click "Installed" tab
3. Look for update buttons
4. Click "Update" for each
```

#### Disable Unused Extensions
```
1. Press Ctrl+Shift+I
2. Find unused extension
3. Click "Disable" button
4. Improves IDE performance
```

#### Organize Extensions
```
- Install only what you need
- Disable during large projects
- Re-enable when needed
- Keeps IDE fast
```

---

## 📚 COMPLETE EXTENSION SHORTCUTS

### New Extension Hotkeys
```
Ctrl+Shift+I     View Installed Extensions
Ctrl+Alt+G       Activate GitHub Copilot
Ctrl+Alt+Q       Activate Amazon Q
Ctrl+Shift+P >   Show Extension Commands
```

### Marketplace Shortcuts
```
Ctrl+Shift+X     Open Extensions Marketplace
Ctrl+F           Search in marketplace
Enter            Install selected extension
```

### Extension Usage
```
Tab              Accept AI suggestion
Esc              Reject AI suggestion
Alt+]            Next suggestion
Alt+[            Previous suggestion
Ctrl+Space       Trigger suggestions manually
```

---

## 🎯 QUICK START CHECKLIST

### For GitHub Copilot
- [ ] Press `Ctrl+Shift+X` (Open Marketplace)
- [ ] Search "github copilot"
- [ ] Click "Install"
- [ ] Wait for installation
- [ ] Press `Ctrl+Alt+G` (Activate)
- [ ] Start typing code
- [ ] Press `Tab` to accept suggestions

### For Amazon Q
- [ ] Press `Ctrl+Shift+X` (Open Marketplace)
- [ ] Search "amazon q" or "aws toolkit"
- [ ] Click "Install"
- [ ] Wait for installation
- [ ] Press `Ctrl+Alt+Q` (Activate)
- [ ] Look for AWS icon in sidebar
- [ ] Open chat panel

### Verify Installation
- [ ] Press `Ctrl+Shift+I` (View Installed)
- [ ] See both extensions listed
- [ ] Both show "Enabled" status
- [ ] ✅ Ready to code!

---

## 🎓 LEARNING RESOURCES

### GitHub Copilot
- Official Docs: https://docs.github.com/copilot
- Pricing: Subscription required
- Features: Code completion, chat, explanations
- Languages: All major languages

### Amazon Q
- Official Docs: https://aws.amazon.com/q/
- Pricing: Free tier available
- Features: AWS help, code optimization, security
- Specializes: AWS, cloud architecture

### MyCopilot++ IDE
- Use `Ctrl+Alt+B` for offline Ollama AI
- Use `Ctrl+Alt+G` for GitHub Copilot
- Use `Ctrl+Alt+Q` for Amazon Q
- Use all three together for best results!

---

## ✅ SUMMARY

**NEW FEATURES ADDED:**
- ✅ `Ctrl+Shift+I` - View Installed Extensions
- ✅ `Ctrl+Alt+G` - Activate GitHub Copilot
- ✅ `Ctrl+Alt+Q` - Activate Amazon Q
- ✅ Help → Extension Commands menu
- ✅ Auto-activation and status notifications
- ✅ Quick access from Help menu

**HOW TO USE:**
1. Install extensions from marketplace (`Ctrl+Shift+X`)
2. View installed with `Ctrl+Shift+I`
3. Activate Copilot with `Ctrl+Alt+G`
4. Activate Amazon Q with `Ctrl+Alt+Q`
5. Access commands with `Ctrl+Shift+P >`
6. Start coding with AI assistance!

**BENEFITS:**
- Quick activation without menus
- Easy to remember shortcuts
- Instant access to extension features
- Works alongside Ollama AI
- Professional coding experience

---

**Build**: `build-20251013-180952`  
**Status**: ✅ All Extension Features Working!  
**Ready**: Install and activate extensions now! 🚀

