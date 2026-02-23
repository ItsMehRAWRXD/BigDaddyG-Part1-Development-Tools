# TODO: Remove Mock/Placeholder Implementations

## Priority: HIGH - Replace with Real Implementations

### 1. AI Components (CRITICAL)

**js/ai/copilot.js**
- [ ] Remove mockSuggestions array
- [ ] Implement real AI suggestion API calls
- [ ] Connect to actual copilot service

**js/ai/agenticMode.js**
- [ ] Remove mockPlans object
- [ ] Implement real task planning logic
- [ ] Connect to AI agent service

**js/ai/composerMode.js**
- [ ] Remove mockResponses object
- [ ] Implement real code generation
- [ ] Connect to AI composer service

### 2. IDE Core (HIGH)

**js/ide.js**
- [ ] Remove mock file content in readFile()
- [ ] Implement real file system operations
- [ ] Use fs API or backend server

**js/ui/fileExplorer.js**
- [ ] Remove mockFiles object
- [ ] Implement real directory reading
- [ ] Connect to file system API

### 3. Panels (MEDIUM)

**js/panels/searchPanel.js**
- [ ] Remove mockResults array
- [ ] Implement real file search
- [ ] Use grep/ripgrep or search API

**js/panels/debugPanel.js**
- [ ] Remove renderMockData()
- [ ] Implement real debugger integration
- [ ] Connect to debug adapter protocol

### 4. Implementation Plan

**Phase 1: File System (Day 1)**
1. Create backend server with file operations
2. Replace mockFiles in fileExplorer
3. Replace mock readFile in ide.js
4. Test file operations

**Phase 2: AI Integration (Day 2-3)**
1. Connect copilot to real AI service
2. Implement agentic mode with real planning
3. Connect composer to code generation API
4. Test AI features

**Phase 3: Search & Debug (Day 4)**
1. Implement real file search
2. Connect debugger
3. Test all features

### 5. Backend Server Needed

Create: `D:\amazonq-ide\server.js`
```javascript
const express = require('express');
const fs = require('fs').promises;
const app = express();

app.get('/api/read-file', async (req, res) => {
    const content = await fs.readFile(req.query.path, 'utf8');
    res.json({ content });
});

app.post('/api/write-file', async (req, res) => {
    await fs.writeFile(req.body.path, req.body.content);
    res.json({ success: true });
});

app.get('/api/list-files', async (req, res) => {
    const files = await fs.readdir(req.query.directory);
    res.json({ files });
});

app.listen(8080);
```

### 6. AI Service Integration

**Options:**
- Use existing Ollama for local AI
- Connect to OpenAI API for copilot
- Use Claude API for composer
- Integrate Amazon Q SDK

### 7. Quick Wins (Do First)

1. File system operations (most critical)
2. Copilot suggestions (high value)
3. Search functionality (frequently used)
4. Debug panel (can wait)

### 8. Testing Checklist

After removing mocks:
- [ ] File explorer loads real files
- [ ] Editor opens real file content
- [ ] Copilot provides real suggestions
- [ ] Search finds actual results
- [ ] Agentic mode executes real tasks
- [ ] Composer generates real code

### 9. Fallback Strategy

If real implementation fails:
- Keep mock as fallback
- Show "Demo Mode" indicator
- Allow toggle between mock/real

### 10. Current Status

**Working (No Mocks):**
- Settings system
- Command palette
- Activity bar
- Tab system
- Status bar
- Terminal (uses xterm.js)
- Git panel (UI only)

**Needs Real Implementation:**
- File operations
- AI features
- Search
- Debug

## Next Steps

1. Read this TODO
2. Start with file system (highest priority)
3. Then AI integration
4. Test thoroughly
5. Remove this TODO when complete
