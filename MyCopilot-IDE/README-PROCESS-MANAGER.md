# IDE Process Manager

Elegant process management for the IDE - no orphaned Node processes.

## Quick Start

```bash
# Start everything
npm start
# or
node processManager.js start

# Stop everything  
npm stop
# or
node processManager.js stop

# Check status
npm run status
```

## What It Does

### Starts Cleanly
- Kills any existing processes first
- Starts backend server on port 8080
- Waits for health check to pass
- Saves process IDs for cleanup

### Stops Elegantly  
- Graceful SIGTERM to all processes
- Force kill after 3 seconds if needed
- Cleans up PID files
- No orphaned processes left

### Auto-Recovery
- Frontend monitors backend health every 3 seconds
- Auto-restarts if backend goes down
- Shows user notifications
- Handles browser/Electron environments

## Files Created

- `processManager.js` - Core process management
- `healthChecker.js` - Frontend health monitoring  
- `server.js` - Minimal Express backend
- `ide-integration.js` - Add to your HTML
- `fix-duplicate-agenticbridge.js` - Fixes duplicate script issue
- `start-ide.bat` / `stop-ide.bat` - Windows shortcuts

## Integration

Add to your HTML:
```html
<script src="fix-duplicate-agenticbridge.js"></script>
<script src="ide-integration.js"></script>
```

## Usage

### Start IDE
```bash
npm start
```
- Kills existing processes
- Starts backend server
- Health check passes
- Frontend connects automatically

### Stop IDE
```bash
npm stop
```
- Graceful shutdown of all processes
- Cleanup of PID files
- No orphaned Node processes

### Status Check
```bash
npm run status
```
Shows running processes and health status.

## Features

✅ **Clean Startup** - No conflicts with existing processes  
✅ **Elegant Shutdown** - No orphaned processes  
✅ **Auto-Recovery** - Restarts failed processes  
✅ **Health Monitoring** - Real-time status checking  
✅ **Cross-Platform** - Works on Windows/Linux/Mac  
✅ **Browser Integration** - Works in Electron or web browser  

## Fixes Applied

1. **Duplicate AgenticBridge** - Removes duplicate script tags
2. **Backend 404s** - Provides proper Express server with all endpoints
3. **WebSocket Failures** - Proper WebSocket server setup
4. **Orphaned Processes** - Clean process lifecycle management
5. **Manual Startup** - Automatic process detection and restart