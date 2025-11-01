# Copilot Access Complete

## Global Copilot API Available

All IDE features now accessible via `window.copilot` API.

## Usage

### Terminal Operations
```javascript
// Create terminals
copilot.terminal.create('powershell');
copilot.terminal.create('bash');

// Split terminal
copilot.terminal.split();

// Switch terminal
copilot.terminal.switch('terminal-1');

// Close terminal
copilot.terminal.close('terminal-2');

// Change shell
copilot.terminal.changeShell('cmd');

// Execute command
await copilot.terminal.execute('dir', 'powershell');

// Clear terminal
copilot.terminal.clear();
```

### File Operations
```javascript
// Open file
await copilot.file.open('d:\\test.js');

// Save file
await copilot.file.save();

// Save all files
await copilot.file.saveAll();

// Create new file
copilot.file.create();

// Close file
copilot.file.close();
```

### Editor Operations
```javascript
// Get active editor
const editor = copilot.editor.getActive();

// Format document
copilot.editor.format();

// Go to line
copilot.editor.goToLine(42);
```

### Search Operations
```javascript
// Show search panel
copilot.search.show();

// Search in files
await copilot.search.inFiles('TODO', { regex: false });

// Replace in files
await copilot.search.replace('old', 'new', { regex: false });
```

### Git Operations
```javascript
// Get status
await copilot.git.status();

// Stage file
await copilot.git.stage('file.js');

// Commit
await copilot.git.commit('message', 'author');

// Get branches
await copilot.git.branches();

// Create branch
await copilot.git.createBranch('feature');

// Switch branch
await copilot.git.switchBranch('main');

// Get history
await copilot.git.history(50);
```

### AI Operations
```javascript
// Explain selected code
await copilot.ai.explain();

// Optimize selected code
await copilot.ai.optimize();

// Generate tests
await copilot.ai.generateTests();
```

### Layout Operations
```javascript
// Toggle sidebar
copilot.layout.toggleSidebar();

// Toggle terminal
copilot.layout.toggleTerminal();

// Switch panel
copilot.layout.switchPanel('git');
```

### Notifications
```javascript
// Show success
copilot.notify.success('Operation complete');

// Show error
copilot.notify.error('Operation failed');

// Show info
copilot.notify.info('Information');
```

## Files Created

1. **js/copilotAPI.js** - Unified API for all IDE features
2. **COPILOT-ACCESS.md** - Comprehensive documentation
3. **COPILOT-ACCESS-COMPLETE.md** - This file

## Files Modified

1. **js/ide.js** - Integrated CopilotAPI, exposed as window.copilot
2. **index.html** - Added copilotAPI.js script

## Access Methods

### Browser Console
```javascript
// Direct access
window.copilot.terminal.create('bash');

// Or via IDE
window.ide.terminalManager.createTerminal('bash');
```

### From Scripts
```javascript
// Access via global
copilot.file.open('test.js');

// Access via IDE instance
ide.openFile('test.js');
```

### From Node.js
```javascript
// Self-management
const CopilotSelfManager = require('./ai-copilot-platform/copilot_self_manager.js');
const manager = new CopilotSelfManager();
manager.scanExistingFiles();

// Session indexing
const SessionIndexer = require('./session_indexer.js');
const indexer = new SessionIndexer();
indexer.scanProject();
```

## Complete Feature List

### Terminal
- Create terminal (any shell)
- Split terminal
- Switch between terminals
- Close terminals
- Change shell
- Execute commands
- Clear terminal

### File Management
- Open files
- Save files
- Save all files
- Create new files
- Close files
- Mark files as dirty

### Editor
- Get active editor
- Format document
- Go to line
- Selection operations

### Search
- Show search panel
- Search in files
- Replace in files
- Regex support

### Git
- Status
- Stage/unstage
- Commit
- Branches
- Create/switch branches
- History
- Diff
- Blame

### AI
- Explain code
- Optimize code
- Generate tests
- Code suggestions

### Layout
- Toggle sidebar
- Toggle terminal
- Switch panels
- Resize panels

### Notifications
- Success messages
- Error messages
- Info messages

## Testing

### Test Terminal Access
```javascript
// Create 3 terminals
copilot.terminal.create('powershell');
copilot.terminal.create('cmd');
copilot.terminal.create('bash');

// Execute commands
await copilot.terminal.execute('echo Hello', 'bash');
```

### Test File Access
```javascript
// Open and save file
await copilot.file.open('d:\\test.js');
await copilot.file.save();
```

### Test Git Access
```javascript
// Check status and commit
const status = await copilot.git.status();
await copilot.git.stage('file.js');
await copilot.git.commit('Update', 'Copilot');
```

## Status

All IDE features accessible to copilots via:
- `window.copilot` - Unified API
- `window.ide` - Direct IDE access
- Node.js modules - Self-management

No restrictions. Full control.
