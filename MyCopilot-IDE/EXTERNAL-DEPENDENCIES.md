# External Dependencies Required

## Critical Dependencies (Must Include)

### 1. CodeMirror - Code Editor
**Version**: 5.65.x or 6.x
**Purpose**: Main code editor functionality
**CDN Links**:
```html
<!-- CodeMirror 5 -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/codemirror.min.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/codemirror.min.js"></script>

<!-- Language Modes -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/javascript/javascript.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/python/python.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/xml/xml.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/css/css.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/sql/sql.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/markdown/markdown.min.js"></script>

<!-- Addons -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/edit/closebrackets.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/edit/matchbrackets.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/fold/foldcode.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/fold/foldgutter.min.js"></script>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/fold/foldgutter.min.css">

<!-- Theme -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/theme/material-darker.min.css">
```

**NPM Install**:
```bash
npm install codemirror@5.65.2
```

**Files Used In**:
- `main.js` - Editor initialization

---

### 2. xterm.js - Terminal Emulator
**Version**: 5.x
**Purpose**: Integrated terminal functionality
**CDN Links**:
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/xterm@5.3.0/css/xterm.css">
<script src="https://cdn.jsdelivr.net/npm/xterm@5.3.0/lib/xterm.js"></script>
```

**NPM Install**:
```bash
npm install xterm@5.3.0
```

**Files Used In**:
- `main.js` - Terminal initialization

---

### 3. Font Awesome - Icons
**Version**: 6.x
**Purpose**: UI icons throughout the application
**CDN Link**:
```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
```

**Files Used In**:
- All UI components (sidebar.js, panels.js, statusbar.js, etc.)

---

## Optional Dependencies (Recommended)

### 4. AWS SDK for JavaScript (v3)
**Purpose**: Real AWS Bedrock integration (currently mocked)
**NPM Install**:
```bash
npm install @aws-sdk/client-bedrock-runtime
```

**Usage**:
```javascript
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
```

**Files to Update**:
- `amazonq.js` - Replace mock implementation

---

### 5. Marked.js - Markdown Parser
**Purpose**: Better markdown rendering in chat
**CDN Link**:
```html
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
```

**NPM Install**:
```bash
npm install marked
```

---

## Installation Instructions

### Option 1: CDN (Quick Start)
Add to `index.html` in `<head>`:
```html
<!-- CodeMirror -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/codemirror.min.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/theme/material-darker.min.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/fold/foldgutter.min.css">

<!-- xterm.js -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/xterm@5.3.0/css/xterm.css">

<!-- Font Awesome -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
```

Add before closing `</body>`:
```html
<!-- CodeMirror -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/codemirror.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/javascript/javascript.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/python/python.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/xml/xml.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/mode/css/css.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/edit/closebrackets.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/edit/matchbrackets.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/fold/foldcode.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.2/addon/fold/foldgutter.min.js"></script>

<!-- xterm.js -->
<script src="https://cdn.jsdelivr.net/npm/xterm@5.3.0/lib/xterm.js"></script>

<!-- Your app scripts -->
<script src="js/ui/chatInterface.js"></script>
<script src="js/ui/panels.js"></script>
<script src="js/ui/sidebar.js"></script>
<script src="js/ui/statusbar.js"></script>
<script src="js/core/fileManager.js"></script>
<script src="js/core/projectManager.js"></script>
<script src="js/ai/amazonq.js"></script>
<script src="js/ai/copilot.js"></script>
<script src="js/main.js"></script>
```

### Option 2: NPM (Production)
```bash
npm install codemirror@5.65.2 xterm@5.3.0
```

Then bundle with webpack/rollup or use import maps.

---

## Fallback Strategy

If external dependencies fail to load, add fallback handling in `main.js`:

```javascript
// Check if CodeMirror loaded
if (typeof CodeMirror === 'undefined') {
    console.error('CodeMirror not loaded');
    document.getElementById('code-editor').innerHTML = 
        '<textarea id="fallback-editor"></textarea>';
}

// Check if Terminal loaded
if (typeof Terminal === 'undefined') {
    console.error('xterm.js not loaded');
    document.getElementById('terminal').innerHTML = 
        '<div>Terminal unavailable</div>';
}
```

---

## Verification

Add to `main.js` initialization:
```javascript
console.log('Dependencies loaded:', {
    CodeMirror: typeof CodeMirror !== 'undefined',
    Terminal: typeof Terminal !== 'undefined',
    FontAwesome: document.querySelector('.fa') !== null
});
```

---

## Next Steps

1. Add CDN links to `index.html`
2. Test editor initialization
3. Test terminal functionality
4. Verify icons display correctly
5. Consider NPM installation for production build
