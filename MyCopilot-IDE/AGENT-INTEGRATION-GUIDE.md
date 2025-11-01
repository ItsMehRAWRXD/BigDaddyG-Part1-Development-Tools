# RawrZ-ChatGPT-Agent Integration Guide

## Overview

`RawrZ-ChatGPT-Agent.ps1` transforms any operation into an autonomous, self-healing process using:

- **Percept**: Observe output/logs
- **Thought**: Reason using OpenAI/Ollama/Scripted brain
- **Action**: Execute, retry, fix, or escalate
- **Memory**: Persist decisions across runs

---

## Quick Start

### 1. Basic Agentic Build

```powershell
.\RawrZ-ChatGPT-Agent.ps1 -Role Build -Project Demo -Language Rust -Script {
    cargo build --release
}
```

**What happens:**
- Runs `cargo build --release`
- Captures all output
- AI analyzes success/failure
- Auto-retries on transient errors (max 3 times)
- Remembers outcome for future runs

---

## Integration Patterns

### Pattern 1: Wrap Existing Build System

**Before (manual):**
```powershell
& "$PSScriptRoot\Universal-Build-System.ps1" -Project MyApp -Language Rust
```

**After (autonomous):**
```powershell
& "$PSScriptRoot\RawrZ-ChatGPT-Agent.ps1" `
    -Role Build `
    -Project MyApp `
    -Language Rust `
    -Script {
        & "$PSScriptRoot\Universal-Build-System.ps1" -Project MyApp -Language Rust
    }
```

Now your build:
- ✅ Auto-retries on transient failures
- ✅ Attempts fixes for known issues
- ✅ Remembers patterns across runs
- ✅ Reports confidence in decisions

---

### Pattern 2: Wrap Test Framework

```powershell
& "$PSScriptRoot\RawrZ-ChatGPT-Agent.ps1" `
    -Role Test `
    -Project MyApp `
    -Language Python `
    -MaxRetries 5 `
    -Script {
        pytest tests/ --verbose
    }
```

Agent will:
- Detect flaky tests and retry
- Install missing dependencies automatically
- Track test patterns over time

---

### Pattern 3: Agentic CI/CD Pipeline

```powershell
# Full pipeline as autonomous agent
& "$PSScriptRoot\RawrZ-ChatGPT-Agent.ps1" -Role Package -Project MyApp -Language Rust -Script {
    # Build
    cargo build --release
    
    # Test
    cargo test --release
    
    # Package
    cargo deb
    
    # Deploy (if tests pass)
    scp target/debian/*.deb production:/packages/
}
```

Each step is monitored and reasoned about independently.

---

## External Control via UDP Socket

The agent exposes a UDP socket (default port 11440) for external monitoring and control.

### Query Agent Memory

```powershell
# PowerShell
$udp = [System.Net.Sockets.UdpClient]::new()
$cmd = '{"op":"memory","project":"MyApp"}' | ConvertTo-Json
$bytes = [Text.Encoding]::UTF8.GetBytes($cmd)
$udp.Send($bytes, $bytes.Length, 'localhost', 11440)
```

```bash
# Linux/macOS
echo '{"op":"memory","project":"MyApp"}' | nc -u localhost 11440
```

### Get Project Statistics

```powershell
echo '{"op":"stats","project":"MyApp"}' | nc -u localhost 11440
```

Returns:
```
Runs: 47 | Success: 42 | Fail: 5
```

### Reset Agent State

```powershell
echo '{"op":"reset"}' | nc -u localhost 11440
```

---

## Auto-Fix Examples

The agent includes extensible fix hooks that can detect and repair common issues:

### Example 1: Missing Semicolon (Rust/C/C++)

**Agent detects:**
```
error: expected `;`
```

**Agent action:**
- Attempts to add semicolons to common patterns
- Re-runs build
- Learns from outcome

### Example 2: Missing Python Dependency

**Agent detects:**
```
ModuleNotFoundError: No module named 'requests'
```

**Agent action:**
```powershell
pip install requests
# Re-run script
```

### Example 3: Cargo Cache Corruption

**Agent detects:**
```
error: fingerprint mismatch
```

**Agent action:**
```powershell
cargo clean
# Re-run build
```

---

## Custom Fix Hooks

Extend the agent by modifying the `Request-Fix` function:

```powershell
# Add to RawrZ-ChatGPT-Agent.ps1

function Request-Fix {
    param($Percept)
    
    $log = $Percept.Log.ToLower()
    
    # Your custom fix
    if ($log -match "error.*your_pattern") {
        Write-Host "[FIX] Applying custom fix" -ForegroundColor Yellow
        return {
            # Your fix logic here
            & $Script
        }
    }
    
    # ... existing fixes ...
}
```

---

## Backend Selection

The agent uses the same brain selection as `RawrZ-ChatGPT-Enhanced.ps1`:

### 1. OpenAI (when key present)
```powershell
$env:OPENAI_API_KEY = "sk-your-key"
.\RawrZ-ChatGPT-Agent.ps1 -Role Build -Project Demo -Language Rust -Script { cargo build }
```

**Features:**
- GPT-4o-mini reasoning
- Highest accuracy
- Best auto-fix suggestions

### 2. Ollama (local)
```powershell
# Ollama automatically detected if running
.\RawrZ-ChatGPT-Agent.ps1 -Role Build -Project Demo -Language Rust -Script { cargo build }
```

**Features:**
- Fully local
- Zero cloud calls
- Good accuracy

### 3. Scripted (always available)
```powershell
.\RawrZ-ChatGPT-Agent.ps1 -OfflinePreferred -Role Build -Project Demo -Language Rust -Script { cargo build }
```

**Features:**
- Rule-based reasoning
- Zero dependencies
- Fast, deterministic

---

## State File Structure

Agent state is stored in `.agent-state.json`:

```json
{
  "Version": 1,
  "Created": "2025-10-11T12:34:56Z",
  "Projects": {
    "MyApp": {
      "Retries": 0,
      "LastAction": "continue",
      "LastResult": "Success",
      "LastRun": "2025-10-11T12:45:00Z",
      "TotalRuns": 47,
      "SuccessCount": 42,
      "FailCount": 5,
      "Memory": [
        "[12:34:56] Build: cargo build succeeded [Success] (confidence: 0.95)",
        "[12:40:12] Test: 3 tests passed [Success] (confidence: 1.0)",
        "[12:45:00] Package: deb created [Success] (confidence: 0.92)"
      ]
    }
  }
}
```

---

## Integration with Existing Tools

### Universal-Build-System.ps1

```powershell
# Add at the top of Universal-Build-System.ps1

if ($env:RAWRZ_AGENTIC -eq 'true') {
    & "$PSScriptRoot\RawrZ-ChatGPT-Agent.ps1" `
        -Role Build `
        -Project $Name `
        -Language $Language `
        -Script {
            # Original build logic here
        }
    exit $LASTEXITCODE
}

# ... rest of build system ...
```

**Usage:**
```powershell
# Normal mode
.\Universal-Build-System.ps1 -Project MyApp -Language Rust

# Agentic mode
$env:RAWRZ_AGENTIC = 'true'
.\Universal-Build-System.ps1 -Project MyApp -Language Rust
```

---

## Advanced: Multi-Stage Pipeline

```powershell
# Each stage is autonomous
$stages = @(
    @{Role='Compile'; Script={cargo build --release}}
    @{Role='Test';    Script={cargo test --release}}
    @{Role='Package'; Script={cargo deb}}
    @{Role='Deploy';  Script={scp target/debian/*.deb prod:/}}
)

foreach ($stage in $stages) {
    $result = & "$PSScriptRoot\RawrZ-ChatGPT-Agent.ps1" `
        -Role $stage.Role `
        -Project MyApp `
        -Language Rust `
        -Script $stage.Script
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[PIPELINE] Stage $($stage.Role) failed, aborting" -ForegroundColor Red
        exit 1
    }
}

Write-Host "[PIPELINE] All stages completed successfully" -ForegroundColor Green
```

---

## Performance Tuning

### Reduce Token Usage (faster, cheaper)
```powershell
.\RawrZ-ChatGPT-Agent.ps1 -Role Build -Project Demo -Language Rust -MaxTokens 256 -Script { cargo build }
```

### Increase Retry Patience
```powershell
.\RawrZ-ChatGPT-Agent.ps1 -Role Test -Project Demo -Language Python -MaxRetries 10 -Script { pytest }
```

### Force Offline Mode
```powershell
.\RawrZ-ChatGPT-Agent.ps1 -OfflinePreferred -Role Build -Project Demo -Language Rust -Script { cargo build }
```

### Verbose Debugging
```powershell
.\RawrZ-ChatGPT-Agent.ps1 -Verbose -Role Build -Project Demo -Language Rust -Script { cargo build }
```

---

## Comparison: Manual vs Agentic

| Feature | Manual Script | RawrZ-Agent |
|---------|--------------|-------------|
| Execution | ✅ Yes | ✅ Yes |
| Error detection | ❌ Manual | ✅ Automatic |
| Auto-retry | ❌ No | ✅ Yes (exponential backoff) |
| Auto-fix | ❌ No | ✅ Yes (extensible hooks) |
| Memory/learning | ❌ No | ✅ Yes (persistent state) |
| Confidence scores | ❌ No | ✅ Yes |
| External control | ❌ No | ✅ Yes (UDP socket) |
| Offline capable | ✅ Yes | ✅ Yes |

---

## Security Notes

- Agent state is stored locally in `.agent-state.json`
- No data is sent to cloud unless OpenAI key is active
- UDP socket listens only on localhost
- All decisions are logged and auditable
- State file can be version-controlled or excluded via `.gitignore`

---

## Troubleshooting

### Agent keeps retrying forever
```powershell
# Lower max retries
.\RawrZ-ChatGPT-Agent.ps1 -MaxRetries 1 -Role Build -Project Demo -Language Rust -Script { cargo build }
```

### Brain responses are incorrect
```powershell
# Try a different backend
.\RawrZ-ChatGPT-Agent.ps1 -OfflinePreferred -Role Build -Project Demo -Language Rust -Script { cargo build }

# Or increase token budget for better reasoning
.\RawrZ-ChatGPT-Agent.ps1 -MaxTokens 1024 -Role Build -Project Demo -Language Rust -Script { cargo build }
```

### State file is corrupted
```powershell
# Reset state
Remove-Item .agent-state.json -Force
```

Or via UDP:
```powershell
echo '{"op":"reset"}' | nc -u localhost 11440
```

---

## Next Steps

1. **Test basic operation**: Run a simple build with the agent
2. **Monitor state file**: Watch `.agent-state.json` grow as agent learns
3. **Add custom fixes**: Extend `Request-Fix` for your specific errors
4. **Integrate with CI/CD**: Wrap your pipeline with agent loops
5. **Query agent memory**: Use UDP socket to track agent decisions

---

## Example: Complete Agentic Workflow

```powershell
# 1. Agentic build
& .\RawrZ-ChatGPT-Agent.ps1 -Role Build -Project MyApp -Language Rust -Script {
    cargo build --release
}

# 2. Agentic test (if build succeeds)
if ($LASTEXITCODE -eq 0) {
    & .\RawrZ-ChatGPT-Agent.ps1 -Role Test -Project MyApp -Language Rust -Script {
        cargo test --release
    }
}

# 3. Check agent memory
$udp = [System.Net.Sockets.UdpClient]::new()
$cmd = '{"op":"memory","project":"MyApp"}'
$bytes = [Text.Encoding]::UTF8.GetBytes($cmd)
$udp.Send($bytes, $bytes.Length, 'localhost', 11440)

# 4. View statistics
echo '{"op":"stats","project":"MyApp"}' | nc -u localhost 11440
```

---

## Summary

You now have a **production-ready autonomous agent system** that:

✅ Wraps any script/operation  
✅ Auto-retries with exponential backoff  
✅ Attempts intelligent auto-fixes  
✅ Learns from past runs  
✅ Exposes external control interface  
✅ Works offline with zero dependencies  
✅ Integrates seamlessly with existing tools  

Your entire toolchain can now be **self-driving**.

