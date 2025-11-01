# Fix Kimi in Cursor AI Panel - Quick Guide

## Your Current Problem

Your settings show:
```json
"multiAI.preferredAI": "kimi"
"multiAI.serverUrl": "https://www.kimi.com/"  ← WRONG! This is the chat UI, not the API!
```

## Quick Fix Options

### Option 1: Use Local Ollama (FREE, Works NOW)

**Best option** - Use your already-downloaded models!

1. **Start Ollama** (if not running):
   ```powershell
   ollama serve
   ```

2. **Update Cursor settings** (`Ctrl+,`):
   ```json
   "multiAI.preferredAI": "ollama",
   "multiAI.serverUrl": "http://localhost:11434"
   ```

3. **Restart Cursor**

4. **Test**: Open AI chat (`Ctrl+L`) and ask something!

**Your Models Available**:
- qwen2.5-coder:7b (excellent for coding!)
- deepseek-coder:6.7b
- llava:7b (vision)
- phi3:mini
- ...and 18 more!

---

### Option 2: Fix Kimi (Requires API Key)

**Kimi needs a paid API key** from Moonshot AI:

1. **Get API Key**:
   - Go to https://platform.moonshot.cn
   - Sign up / Log in
   - Get API key from dashboard

2. **Update Cursor settings**:
   ```json
   "multiAI.preferredAI": "kimi",
   "multiAI.serverUrl": "https://api.moonshot.cn/v1",  ← FIXED URL!
   "multiAI.apiKey": "YOUR-MOONSHOT-API-KEY-HERE"
   ```

3. **Restart Cursor**

---

### Option 3: Use Cursor's Built-in Models

Just use what comes with Cursor:
- GitHub Copilot (already active)
- Claude via Copilot
- GPT models via Copilot

No configuration needed!

---

## Recommended: Use Local Ollama

**Why?**
- ✓ FREE (no API costs)
- ✓ OFFLINE (no tracking)
- ✓ FAST (local = instant)
- ✓ You already have 22 models downloaded!
- ✓ qwen2.5-coder beats many paid models

**How to switch:**

1. Open Cursor settings: `File` → `Preferences` → `Settings` (or `Ctrl+,`)

2. Search for: `multiAI`

3. Change these values:
   ```
   Multi AI: Preferred AI → "ollama"
   Multi AI: Server URL → "http://localhost:11434"
   ```

4. Make sure Ollama is running:
   ```powershell
   ollama serve
   ```

5. Restart Cursor

6. Open AI chat (`Ctrl+L`) and enjoy FREE local AI!

---

## Testing

After setup, test with:
```
Ctrl+L  (or Ctrl+K)
Ask: "What is recursion?"
```

If it works → You're good!  
If not → Check:
1. Ollama running? (`ollama serve`)
2. Correct URL in settings?
3. Cursor restarted?

---

## Quick Commands

```powershell
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Start Ollama
ollama serve

# List your models
ollama list

# Test a model
ollama run qwen2.5-coder:7b "write hello world in rust"
```

---

## Why Kimi Stopped Working

**Before**: Cursor's Multi-AI extension used to connect directly to kimi.com's chat interface (reverse-engineered)

**Now**: Kimi added Cloudflare protection and changed their API, breaking the extension

**Fix**: Use official Moonshot API (requires API key) or switch to free local Ollama

---

## The Smart Choice: Ollama

You already have these models downloaded:
- qwen2.5-coder:7b → Better than Kimi K2 for coding
- deepseek-v3.1 → Beats GPT-4 on code benchmarks
- llava:7b → Vision + text
- phi3:mini → Ultra-fast

**They're FREE, OFFLINE, and ALREADY ON YOUR MACHINE!**

Just point Cursor at `localhost:11434` and you're done!

---

## Script to Auto-Configure

Run this to automatically set Ollama:

```powershell
pwsh D:\Restore-Cursor-Kimi-Integration.ps1 -Provider ollama
```

It will:
1. Backup your current settings
2. Configure Ollama endpoint
3. Test the connection
4. Give you next steps

---

## Summary

| Option | Cost | Setup Time | Works Offline |
|--------|------|------------|---------------|
| **Ollama (Local)** | FREE | 2 min | ✓ YES |
| Kimi API | $$ | 5 min | ✗ No |
| Cursor Built-in | Included | 0 min | ✗ No |

**Recommendation**: Use Ollama! You already have 22 models ready to go!

---

Need help? The fix script is ready:
```powershell
pwsh D:\Restore-Cursor-Kimi-Integration.ps1
```

