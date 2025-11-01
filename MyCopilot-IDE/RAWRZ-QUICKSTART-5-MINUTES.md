# RawrZ AI Ecosystem - 5-Minute Quick Start

## 🎯 Goal

Get from zero to fully autonomous, offline-capable AI toolchain in **5 minutes**.

---

## ⚡ Quick Start (Choose One)

### Option 1: Fast Offline Setup (~2 minutes)
```powershell
# One command - downloads 1 model (~2 GB), integrates everything
.\RawrZ-Complete-Integration.ps1 -QuickOffline -InstallToProfile -StartCluster
```

**What you get:**
- ✅ 1 offline model (llama3.2:3b-q4_0)
- ✅ All tools become autonomous
- ✅ Auto-retry, auto-fix, memory
- ✅ Loaded in every PowerShell session

---

### Option 2: Full Power Setup (~15 minutes)
```powershell
# Downloads 5 models (~20 GB), full cluster
.\RawrZ-Complete-Integration.ps1 -FullPower -InstallToProfile -StartCluster
```

**What you get:**
- ✅ 5 offline models (tiny → large)
- ✅ Load-balanced cluster
- ✅ Best quality reasoning
- ✅ Graceful degradation

---

### Option 3: Wire-Only (~30 seconds)
```powershell
# Skip downloads, just integrate existing components
.\RawrZ-Complete-Integration.ps1 -WireOnly -InstallToProfile
```

**What you get:**
- ✅ Agentic layer injected
- ✅ Tools wrapped with agent
- ✅ Uses existing brains (OpenAI/Ollama/Scripted)

---

## 🚀 Immediate Usage

### After setup completes:

1. **Load ecosystem** (if not using -InstallToProfile):
   ```powershell
   .\Start-RawrZ.ps1
   ```

2. **Use any tool** — it's now autonomous:
   ```powershell
   Universal-Build-System MyApp Rust --release
   ```

   **Behind the scenes:**
   - Builds normally
   - If error occurs → analyzes with AI
   - Auto-retries if transient
   - Auto-fixes if possible
   - Remembers outcome
   - Reports confidence

3. **View agent memory**:
   ```powershell
   echo '{"op":"memory","project":"MyApp"}' | nc -u localhost:11440
   ```

   **Output:**
   ```
   [12:34] Build: cargo build succeeded [Success] (confidence: 0.95, brain: SuperAgent)
   [12:40] Test: 3 tests passed [Success] (confidence: 1.0, brain: SuperAgent)
   [12:45] Build: Fixed cache corruption [Success] (confidence: 0.92, brain: OpenAI)
   ```

---

## 🧪 Quick Tests

### Test 1: Agent Auto-Retry
```powershell
# Simulate flaky operation
.\RawrZ-ChatGPT-Agent.ps1 -Role Test -Project TestFlaky -Language Rust -Script {
    if ((Get-Random -Max 2) -eq 0) {
        Write-Host "[ERROR] Transient failure"
        exit 1
    }
    Write-Host "[SUCCESS] Operation succeeded"
    exit 0
}
```

**Expected:** Retries until success (max 3 attempts)

---

### Test 2: MAX Model Direct
```powershell
# Chat with offline model
curl -X POST http://localhost:11437/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"write fibonacci in rust"}]}'
```

**Expected:** Get Rust code response from local model

---

### Test 3: Agentic Build
```powershell
# Load aliases
. .\RawrZ-Agentic-Aliases.ps1

# Run agentic build
Universal-Build-System MyTestApp Rust --release
```

**Expected:** Build runs with full agent loop (percept → thought → action → memory)

---

## 📁 What You Have

```
D:\
├── RawrZ-ChatGPT-Agent.ps1           # Agent core
├── RawrZ-ChatGPT-Enhanced.ps1        # ChatGPT bridge
├── RawrZ-AgentInjector.ps1           # Tool wrapper
├── RawrZ-MAX-Downloader.ps1          # Model downloader
├── RawrZ-MAX-Cluster.ps1             # Cluster orchestrator
├── RawrZ-Complete-Integration.ps1    # Master setup
├── Start-RawrZ.ps1                   # Quick launcher
├── RawrZ-Agentic-Aliases.ps1         # Convenience aliases
├── Universal-*.ps1                   # Your tools (original)
├── Universal-*.Agent.ps1             # Agentic wrappers
├── models/                           # Downloaded GGUF models
│   └── llama3.2:3b-q4_0.gguf        # (~2 GB)
└── .rawrz-chat-cache/                # State & config
    ├── agent-state.json
    ├── config.json
    ├── max-models.json
    └── brains/
```

---

## 🎛️ Common Operations

### Start MAX server manually
```powershell
.\RawrZ-MAX-Downloader.ps1 -Serve -Model llama3.2:3b-q4_0
```

### Start cluster manually
```powershell
.\RawrZ-MAX-Cluster.ps1 -Serve
```

### List available models
```powershell
.\RawrZ-MAX-Downloader.ps1 -ListModels
```

### Download additional model
```powershell
.\RawrZ-MAX-Downloader.ps1 -Model mistral:7b-q4_0 -IntegrateWithAgentic
```

### View agent statistics
```powershell
echo '{"op":"stats","project":"MyApp"}' | nc -u localhost:11440
```

### Reset agent memory
```powershell
echo '{"op":"reset"}' | nc -u localhost:11440
```

---

## 🔄 Offline Mode

### Force 100% offline operation
```powershell
# Set environment variable
$env:RAWRZ_MODE = "offline"

# All operations now use only local brains
Universal-Build-System MyApp Rust --release
# → No cloud API calls, 100% local reasoning
```

---

## 🛠️ Customize

### Add custom auto-fix
Edit `RawrZ-ChatGPT-Agent.ps1` → function `Request-Fix`:
```powershell
if ($log -match "your_error_pattern") {
    Write-Host "[FIX] Applying custom fix" -ForegroundColor Yellow
    return {
        # Your fix logic
        & $Script
    }
}
```

### Add custom brain module
Create `.rawrz-chat-cache/brains/custom.ps1`:
```powershell
function Invoke-CustomLogic {
    param($Prompt)
    if ($Prompt -match "special_case") {
        return "Custom response"
    }
}
```

### Edit system personality
Edit `.rawrz-chat-cache/system.txt`:
```
You are RawrZ-Agent, a highly experienced DevOps engineer.
Your specialty is Rust compilation and you prefer conservative retry strategies.
Always provide detailed reasoning for your decisions.
```

---

## 🔧 Troubleshooting

### MAX server not starting
```powershell
# Check if model exists
Test-Path .\models\llama3.2:3b-q4_0.gguf

# If not, download
.\RawrZ-MAX-Downloader.ps1 -Model llama3.2:3b-q4_0
```

### Agent not detecting super-agent
```powershell
# Test manually
Invoke-RestMethod -Uri 'http://localhost:11437/health'

# Start MAX server if not running
.\RawrZ-MAX-Downloader.ps1 -Serve -Model llama3.2:3b-q4_0
```

### Tools not agentic
```powershell
# Re-inject agentic layer
.\RawrZ-AgentInjector.ps1 -Force

# Load aliases
. .\RawrZ-Agentic-Aliases.ps1
```

### Remove everything
```powershell
# Uninject agentic layer
.\RawrZ-AgentInjector.ps1 -Uninject

# Uninstall from profile
.\Install-AgenticProfile.ps1 -Uninstall

# Delete state (optional)
Remove-Item .rawrz-chat-cache -Recurse -Force

# Delete models (optional)
Remove-Item models -Recurse -Force
```

---

## 📚 Full Documentation

- **System Architecture**: `RAWRZ-COMPLETE-SYSTEM-ARCHITECTURE.md`
- **Agent Integration**: `AGENT-INTEGRATION-PATCH-SUMMARY.md`
- **Self-Driving Toolchain**: `SELF-DRIVING-TOOLCHAIN-QUICKSTART.md`
- **MAX Models**: See `-ListModels` output

---

## 🎉 You're Done!

**You now have:**
✅ Fully autonomous toolchain  
✅ 100% offline-capable AI  
✅ Auto-retry, auto-fix, memory  
✅ Zero dependencies (no Ollama, no Docker, no cloud)  
✅ Cross-platform (Windows/macOS/Linux)  
✅ Fully reversible  

**Next:** Just use your tools normally. They're now self-driving.

```powershell
# Example: Run build (it will auto-retry and auto-fix if needed)
Universal-Build-System MyAwesomeProject Rust --release

# Example: Run tests (flaky tests will be retried automatically)
Universal-Test-Framework MyAwesomeProject Python

# Example: Full pipeline (each stage autonomous)
Universal-Build-System MyApp Rust
Universal-Test-Framework MyApp Rust
Universal-Package MyApp Rust
```

Every operation is now:
- **Observed** (percept)
- **Analyzed** (thought via AI)
- **Acted upon** (retry/fix/continue)
- **Remembered** (persistent memory)

**Your toolchain is alive.** 🚀

---

**Total time to autonomous AI: 5 minutes**

**End of Quick Start Guide**

