# Amazon Q Local Emulation - Troubleshooting Guide

## 🔍 **Current Setup Analysis**

Your MyCopilot-IDE has a sophisticated Amazon Q emulation system with:

### ✅ **Components Found:**
1. **Amazon Q Auto-Approve System** (`amazonq-auto-approve-fix.js`)
2. **Multi-AI Keyless Proxy** (`multi-ai-keyless-proxy.js`)
3. **AI Integration Scripts** (`amazonq-ai-proxy-integration.js`, `complete-amazonq-integration.js`)
4. **Electron-based IDE** with proper main process (`electron-main.js`)
5. **All Dependencies Installed** (Express, Playwright, etc.)

---

## 🚀 **Quick Start Verification**

### Step 1: Start the Multi-AI Proxy
```bash
cd "D:\MyCopilot-IDE"
node multi-ai-keyless-proxy.js
```
**Expected Output:** `Multi-AI proxy on :3003`

### Step 2: Start the IDE
```bash
npm start
```
**Expected:** Electron window opens with MyCopilot IDE

### Step 3: Test Amazon Q Integration
Open browser console (F12) and run:
```javascript
// Check if Amazon Q auto-approve is loaded
console.log(window.amazonQAutoApprove);
console.log(window.aiProxy);
```

---

## 🔧 **Common Issues & Fixes**

### Issue 1: "Multi-AI proxy not running"
**Symptoms:** Console shows "AI Proxy not running. Start: node multi-ai-keyless-proxy.js"

**Fix:**
```bash
# Install missing dependencies
npm install playwright express cors

# Start proxy manually
node multi-ai-keyless-proxy.js
```

### Issue 2: "Amazon Q auto-approve not working"
**Symptoms:** Still getting permission prompts

**Fix:**
1. Check if script is loaded:
```javascript
window.amazonQAutoApprove.enableAutoApprove();
```

2. Force enable in VS Code settings:
```json
{
  "amazonq.autoApproveTools": true,
  "amazonq.autoApproveCodeChanges": true,
  "amazonq.skipToolPermissions": true
}
```

### Issue 3: "Electron app won't start"
**Symptoms:** `npm start` fails

**Fix:**
```bash
# Check if main file exists
ls electron-main.js

# If missing, use fallback
npm run start-simple
```

### Issue 4: "Browser profiles not created"
**Symptoms:** Playwright fails to launch browsers

**Fix:**
```bash
# Create profile directories
mkdir profiles
mkdir profiles\gemini
mkdir profiles\chatgpt
mkdir profiles\claude
mkdir profiles\kimi

# Install Playwright browsers
npx playwright install
```

---

## 🧪 **Testing Your Setup**

### Test 1: Proxy Status Check
```bash
curl http://localhost:3003/status
```
**Expected:** JSON with service statuses

### Test 2: AI Service Test
```bash
curl -X POST http://localhost:3003/ask/ollama -H "Content-Type: application/json" -d "{\"prompt\":\"Hello\"}"
```

### Test 3: Amazon Q Auto-Approve Test
In IDE console:
```javascript
// Test auto-approve functionality
if (window.amazonQAutoApproveInstance) {
    window.amazonQAutoApproveInstance.registerDeferredTool('test-123', {
        action: 'readFile',
        path: 'test.txt'
    });
    window.amazonQAutoApproveInstance.executeDeferredTool('test-123');
}
```

---

## 🔄 **Recovery Scripts**

### Full Reset Script
```bash
# Kill all processes
taskkill /F /IM node.exe
taskkill /F /IM electron.exe
taskkill /F /IM MyCopilot-IDE.exe

# Clean and restart
cd "D:\MyCopilot-IDE"
npm install
node multi-ai-keyless-proxy.js &
npm start
```

### Port Cleanup Script
```bash
# Free up ports
netstat -ano | findstr :3003
netstat -ano | findstr :3004
# Kill processes using these ports if needed
```

---

## 📋 **Verification Checklist**

- [ ] Node.js and npm installed
- [ ] All npm dependencies installed (`npm list`)
- [ ] Multi-AI proxy starts without errors
- [ ] Electron app launches successfully
- [ ] Browser profiles created for AI services
- [ ] Amazon Q auto-approve scripts loaded
- [ ] Console shows no JavaScript errors
- [ ] AI proxy responds to status requests
- [ ] Amazon Q integration works in IDE

---

## 🆘 **Emergency Fixes**

### If Everything Fails:
1. **Backup your project**
2. **Run the nuclear reset:**
```bash
cd "D:\MyCopilot-IDE"
rm -rf node_modules
rm -rf profiles
npm install
npx playwright install
```

3. **Start fresh:**
```bash
node multi-ai-keyless-proxy.js
# In new terminal:
npm start
```

---

## 📞 **Getting Help**

If issues persist:
1. Check the error logs in `D:\MyCopilot-IDE\error-log.json`
2. Run with debug mode: `DEBUG=* npm start`
3. Check browser console for JavaScript errors
4. Verify all file paths are correct for Windows

---

## 🎯 **Success Indicators**

You'll know it's working when:
- ✅ Multi-AI proxy shows "ready" status for all services
- ✅ Amazon Q auto-approve shows "enabled" in console
- ✅ IDE loads without errors
- ✅ AI commands execute without permission prompts
- ✅ All backend services start successfully

---

## 🔧 **Advanced Configuration**

### Custom AI Service URLs:
Edit `multi-ai-keyless-proxy.js`:
```javascript
const AI_CONFIGS = {
  // Add your custom AI endpoints here
  custom: {
    url: 'http://your-ai-service.com',
    isAPI: true
  }
};
```

### Amazon Q Settings Override:
Edit `amazonq-auto-approve-fix.js`:
```javascript
// Force auto-approve for all tools
this.autoApprove = true;
this.skipPermissionCheck = true;
```