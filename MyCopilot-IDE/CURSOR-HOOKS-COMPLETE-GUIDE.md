# Cursor Hooks Complete Logging System

## Overview

A production-ready, comprehensive logging and metrics system for Cursor IDE using shell hooks. Provides request/response tracking, performance monitoring, error detection, and auto-cleanup.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Cursor IDE                                │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ├─ beforePromptSubmit.sh (Request Interceptor)
                 │  ├─ Generate Session ID
                 │  ├─ Log request start
                 │  ├─ Measure payload size
                 │  ├─ Auto-clear if > 500KB
                 │  ├─ Update request metrics
                 │  └─ Pass modified payload
                 │
                 └─ afterPromptSubmit.sh (Response Interceptor)
                    ├─ Match Session ID
                    ├─ Calculate duration
                    ├─ Log response completion
                    ├─ Detect errors in response
                    ├─ Update response metrics
                    └─ Clean up session temp file
```

## Files

### Hook Scripts
- **`beforePromptSubmit.sh`** - Request interceptor (77 lines)
- **`afterPromptSubmit.sh`** - Response interceptor (76 lines)

### Log Files (Auto-generated)
- **`/tmp/agent.log`** (or `%TEMP%\agent.log` on Windows)
  - Text log with timestamped entries
  - Auto-rotates (keeps last 100 lines)
  - Human-readable format

- **`/tmp/agent_metrics.json`** (or `%TEMP%\agent_metrics.json` on Windows)
  - JSON metrics file
  - Tracks aggregate statistics
  - Updated after each request/response

- **`/tmp/cursor_session.tmp`** (temporary)
  - Session correlation file
  - Created by beforePromptSubmit
  - Deleted by afterPromptSubmit

### Utility Scripts
- **`View-AgentLogs.ps1`** - Log viewer with filtering
- **`Show-AgentMetrics.ps1`** - Real-time metrics dashboard

## Features

### 1. Session Tracking
Each request/response pair gets a unique session ID:
```
SESSION_ID = {unix_timestamp}_{process_id}
```

Example:
```
1729584231_12345
```

### 2. Performance Monitoring
Tracks duration from request to response:
```
2024-10-11T10:30:00Z [SESSION:1729584231_12345] [BEFORE] Started
2024-10-11T10:30:15Z [SESSION:1729584231_12345] [AFTER] Completed in 15s
```

### 3. Auto-Cleanup
**Log Rotation:**
- Keeps only last 100 lines in `/tmp/agent.log`
- Prevents unbounded growth

**Payload Auto-Clear:**
- Monitors payload size
- If > 500KB, clears `conversationHistory` field (requires `jq`)
- Logs auto-clear event

### 4. Error Detection
Automatically detects errors in responses:
```
2024-10-11T10:30:15Z [SESSION:1729584231_12345] [AFTER] WARNING: Error detected in response
```

Triggers on keywords: `error`, `exception`, `failed`

### 5. Metrics Tracking
**Request Metrics:**
- Total requests
- Last request timestamp
- Last session ID

**Response Metrics:**
- Total responses
- Average duration
- Last duration
- Last response timestamp

Example `/tmp/agent_metrics.json`:
```json
{
  "total_requests": 42,
  "total_responses": 42,
  "avg_duration_s": 8.5,
  "last_duration_s": 12,
  "last_request": "2024-10-11T10:30:00Z",
  "last_response": "2024-10-11T10:30:12Z",
  "last_session_id": "1729584231_12345"
}
```

## Installation

### 1. Copy Hook Files
```bash
# Linux/macOS
cp beforePromptSubmit.sh ~/.cursor/hooks/
cp afterPromptSubmit.sh ~/.cursor/hooks/
chmod +x ~/.cursor/hooks/*.sh

# Windows (PowerShell)
Copy-Item beforePromptSubmit.sh C:\Users\$env:USERNAME\.cursor\hooks\
Copy-Item afterPromptSubmit.sh C:\Users\$env:USERNAME\.cursor\hooks\
```

### 2. Install Utility Scripts
```powershell
# Copy to your project directory
Copy-Item View-AgentLogs.ps1 D:\
Copy-Item Show-AgentMetrics.ps1 D:\
```

### 3. Restart Cursor IDE
The hooks are automatically detected and loaded.

## Usage

### View Logs

**Basic view:**
```powershell
.\View-AgentLogs.ps1
```

**Last 10 entries:**
```powershell
.\View-AgentLogs.ps1 -Tail 10
```

**Filter by keyword:**
```powershell
.\View-AgentLogs.ps1 -Filter "ERROR"
```

**Show only errors:**
```powershell
.\View-AgentLogs.ps1 -Errors
```

**Filter by session:**
```powershell
.\View-AgentLogs.ps1 -Session "1729584231_12345"
```

**Watch mode (live):**
```powershell
.\View-AgentLogs.ps1 -Watch
```

**Show statistics:**
```powershell
.\View-AgentLogs.ps1 -Stats
```

**Clear logs:**
```powershell
.\View-AgentLogs.ps1 -Clear
```

### View Metrics Dashboard

**Single snapshot:**
```powershell
.\Show-AgentMetrics.ps1
```

**Live dashboard (updates every 5s):**
```powershell
.\Show-AgentMetrics.ps1 -Live
```

**Custom refresh interval:**
```powershell
.\Show-AgentMetrics.ps1 -Live -RefreshInterval 2
```

## Log Format

### Log Entry Structure
```
{timestamp} [SESSION:{session_id}] [{type}] {message}
```

### Types
- **`[BEFORE]`** - Request started
- **`[AFTER]`** - Response completed

### Example Log
```
2024-10-11T10:30:00Z [SESSION:1729584231_12345] [BEFORE] Started
2024-10-11T10:30:00Z [SESSION:1729584231_12345] [BEFORE] Payload size: 123456 bytes
2024-10-11T10:30:15Z [SESSION:1729584231_12345] [AFTER] Completed in 15s
2024-10-11T10:30:15Z [SESSION:1729584231_12345] [AFTER] Response size: 45678 bytes
```

### With Auto-Clear
```
2024-10-11T10:31:00Z [SESSION:1729584292_12346] [BEFORE] Started
2024-10-11T10:31:00Z [SESSION:1729584292_12346] [BEFORE] AUTO-CLEAR: Payload too large (550000 bytes)
2024-10-11T10:31:00Z [SESSION:1729584292_12346] [BEFORE] Payload size: 550000 bytes
2024-10-11T10:31:08Z [SESSION:1729584292_12346] [AFTER] Completed in 8s
2024-10-11T10:31:08Z [SESSION:1729584292_12346] [AFTER] Response size: 12345 bytes
```

### With Errors
```
2024-10-11T10:32:00Z [SESSION:1729584320_12347] [BEFORE] Started
2024-10-11T10:32:00Z [SESSION:1729584320_12347] [BEFORE] Payload size: 23456 bytes
2024-10-11T10:32:05Z [SESSION:1729584320_12347] [AFTER] Completed in 5s
2024-10-11T10:32:05Z [SESSION:1729584320_12347] [AFTER] Response size: 8901 bytes
2024-10-11T10:32:05Z [SESSION:1729584320_12347] [AFTER] WARNING: Error detected in response
```

## Metrics Dashboard

The metrics dashboard shows:

### Basic Metrics
- Total requests/responses
- Average duration
- Last duration
- Last request/response timestamps
- Last session ID

### Log Analysis
- Total log entries
- Errors detected
- Auto-clears triggered
- Unique sessions
- Recent activity (last 5 minutes)

### Duration Distribution
Histogram showing request duration buckets:
- 0-5s
- 6-10s
- 11-30s
- 31-60s
- 60s+

### Recent Sessions
Last 5 sessions with their durations

## Configuration

### Adjust Log Rotation
Edit `beforePromptSubmit.sh`:
```bash
MAX_LINES=100  # Change to desired line count
```

### Adjust Payload Threshold
Edit `beforePromptSubmit.sh`:
```bash
MAX_PAYLOAD_SIZE=500000  # Change to desired byte count (500KB default)
```

### Change Log Location
Edit both hook files:
```bash
LOG_FILE="/tmp/agent.log"  # Change path
METRICS_FILE="/tmp/agent_metrics.json"  # Change path
```

## Troubleshooting

### Logs Not Appearing
1. **Check hooks are executable:**
   ```bash
   chmod +x ~/.cursor/hooks/*.sh
   ```

2. **Check `/tmp` is writable:**
   ```bash
   touch /tmp/test && rm /tmp/test
   ```

3. **Check Cursor is using hooks:**
   - Restart Cursor IDE
   - Submit a prompt
   - Check `/tmp/agent.log`

### Metrics Not Updating
1. **Check both hooks are installed:**
   ```bash
   ls -la ~/.cursor/hooks/
   ```

2. **Check for shell errors:**
   Add debug mode to hooks:
   ```bash
   set -x  # Add after #!/bin/sh
   ```

3. **Check JSON syntax:**
   ```bash
   cat /tmp/agent_metrics.json | jq .
   ```

### Auto-Clear Not Working
1. **Check `jq` is installed:**
   ```bash
   which jq
   ```

2. **Install `jq`:**
   ```bash
   # Ubuntu/Debian
   sudo apt install jq
   
   # macOS
   brew install jq
   
   # Windows (via Chocolatey)
   choco install jq
   ```

## Performance Impact

**Minimal overhead:**
- Hooks run in <100ms
- No network calls
- Simple file I/O only
- Robust error handling (never fails prompt submission)

**Disk usage:**
- Log file: ~10KB (capped at 100 lines)
- Metrics file: ~1KB
- Session temp file: ~50 bytes (deleted after each request)

## Integration with RawrZ Ecosystem

The logging system integrates seamlessly with:

- **Universal-REPL.ps1** - Log REPL commands
- **Universal-Debugger.ps1** - Log debug sessions
- **AllInOne-Enhanced.ps1** - Log model operations
- **All Pure-*-Compiler.ps1** - Log compilation requests

View unified logs:
```powershell
.\View-AgentLogs.ps1 | Where-Object { $_ -match 'compile|repl|debug|model' }
```

## Advanced Usage

### Export Logs for Analysis
```powershell
# Export to CSV
.\View-AgentLogs.ps1 | ConvertFrom-Csv | Export-Csv agent_report.csv

# Export specific session
.\View-AgentLogs.ps1 -Session "1729584231_12345" > session_12345.log
```

### Monitor Performance
```powershell
# Alert on slow requests (>30s)
.\View-AgentLogs.ps1 | Where-Object { $_ -match 'Completed in (\d+)s' -and [int]$Matches[1] -gt 30 }
```

### Track Error Rate
```powershell
# Calculate error percentage
$stats = .\View-AgentLogs.ps1 -Stats
$errorRate = ($stats.ErrorCount / $stats.TotalRequests) * 100
Write-Host "Error rate: $errorRate%"
```

## Security & Privacy

**What is logged:**
- Timestamps
- Session IDs
- Payload/response sizes (bytes only)
- Durations
- Error flags

**What is NOT logged:**
- Actual prompt content
- Response content
- Personal information
- API keys
- Code snippets

**Log rotation ensures:**
- No unbounded disk usage
- Old data automatically purged
- Privacy by default

## Conclusion

The Cursor Hooks Complete Logging System provides:

- ✅ Production-ready logging
- ✅ Performance monitoring
- ✅ Error detection
- ✅ Auto-cleanup
- ✅ Minimal overhead
- ✅ Privacy-respecting
- ✅ Easy to use
- ✅ Comprehensive metrics

Perfect for:
- Development workflow optimization
- Performance debugging
- Error tracking
- Usage analytics
- Integration with RawrZ toolchain

---

**Location:** `C:\Users\{USER}\.cursor\hooks\`  
**Logs:** `/tmp/agent.log` (or `%TEMP%\agent.log`)  
**Metrics:** `/tmp/agent_metrics.json` (or `%TEMP%\agent_metrics.json`)  
**Utilities:** `D:\View-AgentLogs.ps1`, `D:\Show-AgentMetrics.ps1`

