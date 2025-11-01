# Complete IDE Debugging & Feature Check Guide

## 🎯 **One-Click System Startup**

```bash
cd D:\mycopilot-plus-plus-ide
start-complete-system.bat
```

This starts:
- ✅ Keyless AI Proxy (port 3004)
- ✅ Heartbeat Monitor (port 3005)
- ✅ IDE Server (port 8080)
- ✅ Feature Checker

---

## 🔍 **IDE Feature Checker**

### **Run Full Feature Check:**
```javascript
// In browser console (F12)
fetch('http://localhost:8080/ide-feature-checker.js')
  .then(r => r.text())
  .then(code => eval(code))
  .then(() => window.runIDEFeatureCheck())
```

### **What It Checks:**

#### **UI Elements**
- ✅ Sidebar exists and functional
- ✅ Editor exists and accessible
- ✅ Terminal exists and visible
- ✅ All buttons clickable

#### **AI Systems**
- ✅ Universal Agent initialized
- ✅ Multi AI Integration working
- ✅ AI Panel Switcher functional
- ✅ Pi Engine operational

#### **Buttons & Controls**
- ✅ AI Provider buttons clickable
- ✅ Universal Agent toggle works
- ✅ Agent provider dropdown functional
- ✅ AI Panel prompt works
- ✅ Pi Engine rotate button works

#### **File Operations**
- ✅ Save file function exists
- ✅ Save as function exists
- ✅ Rename file function exists
- ✅ File explorer accessible

#### **Terminal**
- ✅ Terminal toggle works
- ✅ Terminal element visible

#### **Extensions**
- ✅ Extensions system initialized
- ✅ Marketplace function exists

#### **Keyless AI Integration**
- ✅ Keyless proxy accessible
- ✅ Amazon Q Auto Approve loaded
- ✅ All AI services available

#### **Heartbeat Monitor**
- ✅ Heartbeat monitor accessible

---

## 🚨 **Common Issues & Fixes**

### **Issue: UI Stuck/Buttons Not Clickable**

**Symptoms:**
- Can't click any buttons
- Modal overlays blocking everything
- "Pi Engine" or "AI Providers" stuck open

**Quick Fix:**
```javascript
// One-liner fix
document.querySelectorAll('.modal,.overlay,[role="dialog"]').forEach(el=>el.remove());document.body.style.pointerEvents='auto';console.log('✅ UI Fixed!');
```

**Permanent Fix:**
1. Edit `D:\mycopilot-plus-plus-ide\index.html`
2. Find Pi Engine section (line ~64)
3. Change to: `<div id="multi-ai-section" style="display:none;">`
4. Or delete entire Pi Engine section

---

### **Issue: AI Services Not Working**

**Symptoms:**
- "AI not ready" errors
- Keyless proxy not responding
- Amazon Q not accessible

**Diagnosis:**
```bash
# Check keyless proxy
curl http://localhost:3004/health

# Check heartbeat monitor
curl http://localhost:3005/status

# Test specific AI
curl -X POST http://localhost:3004/ask/gemini \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello!"}'
```

**Fix:**
```bash
# Restart keyless proxy
cd D:\mycopilot-plus-plus-ide
node server\multi-ai-keyless-proxy.js
```

---

### **Issue: Universal Agent Not Working**

**Symptoms:**
- Agentic mode not responding
- Dropdown not switching providers
- No AI responses

**Fix:**
```javascript
// Re-initialize Universal Agent
if (window.ide && window.ide.universalAgent) {
    window.ide.universalAgent.setProvider('chatgpt');
    window.ide.universalAgent.setAgenticMode(true);
    console.log('✅ Universal Agent re-initialized');
}
```

---

### **Issue: Amazon Q Not Working**

**Symptoms:**
- Amazon Q not in dropdown
- No Amazon Q responses
- "Amazon Q not ready"

**Fix:**
```javascript
// Add Amazon Q to Universal Agent
if (window.ide && window.ide.universalAgent) {
    window.ide.universalAgent.providers.amazonq = {
        name: 'Amazon Q',
        url: 'http://localhost:3004/ask/amazonq',
        enabled: true
    };
    
    // Add to dropdown
    const dropdown = document.getElementById('agent-provider');
    if (dropdown) {
        const option = document.createElement('option');
        option.value = 'amazonq';
        option.textContent = '📦 Amazon Q';
        dropdown.insertBefore(option, dropdown.options[1]);
    }
    console.log('✅ Amazon Q added');
}
```

---

## 🛠️ **Debugging Commands**

### **System Status Check:**
```bash
# Check all services
curl http://localhost:3004/health  # Keyless AI
curl http://localhost:3005/status  # Heartbeat
curl http://localhost:8080         # IDE
```

### **Browser Console Commands:**
```javascript
// Check IDE object
console.log(window.ide);

// Check Universal Agent
console.log(window.ide.universalAgent);

// Check AI Panel
console.log(window.ide.aiPanelSwitcher);

// Check Multi AI
console.log(window.ide.multiAI);

// Check Keyless AI
console.log(window.amazonQAutoApproveInstance);

// Test AI services
window.amazonQAutoApproveInstance.chatgpt("Hello!");
window.amazonQAutoApproveInstance.gemini("Test");
window.amazonQAutoApproveInstance.askAllAI("What's the weather?");
```

### **Feature Check Commands:**
```javascript
// Run feature check
window.runIDEFeatureCheck();

// Apply suggested fixes
window.fixIDESuggestions();

// Check specific category
const checker = new IDEFeatureChecker();
checker.testKeylessProxy();
checker.testAllAIServices();
```

---

## 📊 **Monitoring Dashboards**

### **Heartbeat Dashboard:**
- **URL:** http://localhost:3005/dashboard
- **Features:**
  - Real-time service status
  - System resource monitoring
  - Alert notifications
  - Auto-refresh every 30s

### **Keyless AI Dashboard:**
- **URL:** http://localhost:3004
- **Features:**
  - AI service status
  - Response times
  - Error logs
  - Usage statistics

---

## 🔧 **Manual Service Starts**

### **Start Keyless AI Proxy:**
```bash
cd D:\mycopilot-plus-plus-ide
node server\multi-ai-keyless-proxy.js
```

### **Start Heartbeat Monitor:**
```bash
cd D:\mycopilot-plus-plus-ide
node server\heartbeat-monitor.js
```

### **Start IDE Server:**
```bash
cd D:\mycopilot-plus-plus-ide
python -m http.server 8080
```

---

## 🎮 **Testing All Features**

### **Test UI Elements:**
```javascript
// Test button clickability
const buttons = document.querySelectorAll('.ai-btn');
buttons.forEach(btn => {
    const rect = btn.getBoundingClientRect();
    const elementAtPoint = document.elementFromPoint(rect.left + 5, rect.top + 5);
    console.log(btn.textContent, elementAtPoint === btn ? '✅' : '❌');
});
```

### **Test AI Services:**
```javascript
// Test all AIs
const services = ['chatgpt', 'claude', 'gemini', 'kimi', 'amazonq'];
services.forEach(async (service) => {
    try {
        const response = await fetch(`http://localhost:3004/ask/${service}`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({prompt: 'test'})
        });
        console.log(`${service}: ${response.ok ? '✅' : '❌'}`);
    } catch (error) {
        console.log(`${service}: ❌ ${error.message}`);
    }
});
```

### **Test Universal Agent:**
```javascript
// Test agent switching
if (window.ide && window.ide.universalAgent) {
    const providers = ['chatgpt', 'claude', 'gemini', 'amazonq'];
    providers.forEach(provider => {
        window.ide.universalAgent.setProvider(provider);
        console.log(`Provider set to: ${provider}`);
    });
}
```

---

## 🚀 **Quick Fixes**

### **Everything Broken?**
```bash
# Restart everything
cd D:\mycopilot-plus-plus-ide
start-complete-system.bat
```

### **UI Stuck?**
```javascript
// Emergency UI fix
document.querySelectorAll('.modal,.overlay,[role="dialog"]').forEach(el=>el.remove());document.body.style.pointerEvents='auto';console.log('✅ Emergency fix applied!');
```

### **AI Not Working?**
```javascript
// Reconnect keyless AI
window.ide.universalAgent.sendToProvider = async function(prompt, provider) {
    const res = await fetch(`http://localhost:3004/ask/${provider}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({prompt})
    });
    return (await res.json()).response;
};
console.log('✅ Keyless AI reconnected!');
```

---

## 📋 **Checklist**

### **Daily Health Check:**
- [ ] Open http://localhost:3005/dashboard
- [ ] Verify all services green
- [ ] Test one AI service
- [ ] Check for alerts

### **Weekly Maintenance:**
- [ ] Run full feature check
- [ ] Update browser profiles
- [ ] Clear old logs
- [ ] Test all AI providers

### **Troubleshooting:**
- [ ] Check console for errors
- [ ] Verify services running
- [ ] Test network connectivity
- [ ] Restart if needed

---

## 🎯 **Quick Commands Summary**

```bash
# Start everything
start-complete-system.bat

# Check status
curl http://localhost:3005/health

# Test AI
curl -X POST http://localhost:3004/ask/gemini \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello!"}'

# Fix UI (in console)
document.querySelectorAll('.modal,.overlay').forEach(el=>el.remove());document.body.style.pointerEvents='auto';

# Run feature check (in console)
fetch('http://localhost:8080/ide-feature-checker.js').then(r=>r.text()).then(code=>eval(code)).then(()=>window.runIDEFeatureCheck());
```

---

## 🎉 **You're Ready!**

Your complete AI IDE system now has:
- ✅ **Full feature checking**
- ✅ **Real-time monitoring**
- ✅ **Automatic debugging**
- ✅ **One-click fixes**
- ✅ **Comprehensive logging**

**Everything is debuggable and fixable!** 🚀
