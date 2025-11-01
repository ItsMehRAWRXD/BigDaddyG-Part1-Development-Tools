# Security Patches for MyCopilot-IDE

## Critical Security Issues Found

### 1. Electron Security Configuration (HIGH PRIORITY)

**Files Affected:**
- `main.js` (lines 11-16)
- `electron-main.js` (lines 200-205)

**Issue:** Insecure Electron configuration with nodeIntegration enabled and contextIsolation disabled.

**Patch for main.js:**
```javascript
// BEFORE (INSECURE):
webPreferences: {
  nodeIntegration: true,
  contextIsolation: false,
  enableRemoteModule: true
}

// AFTER (SECURE):
webPreferences: {
  nodeIntegration: false,
  contextIsolation: true,
  enableRemoteModule: false,
  webSecurity: true,
  preload: path.join(__dirname, 'electron-preload.js')
}
```

**Required Preload Script (electron-preload.js):**
```javascript
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // File operations
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('write-file', filePath, content),
  
  // Safe command execution
  executeCommand: (command, options) => ipcRenderer.invoke('execute-command', command, options),
  
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings)
});
```

### 2. Command Injection Vulnerability (CRITICAL)

**File Affected:** `terminal-backend.js` (lines 80-100)

**Issue:** Direct command execution without validation allows arbitrary code execution.

**Patch:**
```javascript
// Add command validation
const ALLOWED_COMMANDS = [
  'ls', 'dir', 'cd', 'pwd', 'echo', 'cat', 'type', 'find', 'grep',
  'git', 'npm', 'node', 'python', 'powershell', 'pwsh'
];

const DANGEROUS_PATTERNS = [
  /[;&|`$(){}[\]]/,  // Shell metacharacters
  /\.\./,            // Directory traversal
  /rm\s+-rf/,        // Dangerous deletions
  /del\s+\/[sq]/,    // Windows dangerous deletions
  /format\s+[a-z]:/i // Format commands
];

function validateCommand(command) {
  // Check for dangerous patterns
  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(command)) {
      throw new Error(`Command contains dangerous pattern: ${pattern}`);
    }
  }
  
  // Extract base command
  const baseCommand = command.trim().split(/\s+/)[0].toLowerCase();
  
  // Check if command is in allowlist
  if (!ALLOWED_COMMANDS.includes(baseCommand)) {
    throw new Error(`Command not allowed: ${baseCommand}`);
  }
  
  return true;
}

// Modified executeCommand function
async function executeCommand(command, shell = 'powershell', cwd = process.cwd()) {
  // Validate command first
  try {
    validateCommand(command);
  } catch (error) {
    return {
      stdout: '',
      stderr: `Security Error: ${error.message}`,
      exitCode: 1,
      cwd: cwd
    };
  }
  
  // Rest of the function remains the same...
}
```

### 3. Unsafe JSON Parsing (MEDIUM)

**File Affected:** `AI/RawrZ-ChatGPT-Agent.ps1` (lines 150-160)

**Patch:**
```powershell
# BEFORE (UNSAFE):
$response | ConvertFrom-Json

# AFTER (SAFE):
function ConvertFrom-JsonSafe {
    param([string]$JsonString)
    
    try {
        # Validate JSON structure first
        if ([string]::IsNullOrWhiteSpace($JsonString)) {
            throw "Empty JSON string"
        }
        
        # Basic JSON validation
        if (-not ($JsonString.Trim().StartsWith('{') -or $JsonString.Trim().StartsWith('['))) {
            throw "Invalid JSON format"
        }
        
        # Parse with error handling
        $result = $JsonString | ConvertFrom-Json -ErrorAction Stop
        
        # Validate required fields for AI responses
        if ($result -and $result.PSObject.Properties['status']) {
            return $result
        } else {
            throw "Missing required fields in JSON response"
        }
    }
    catch {
        Write-Warning "JSON parse failed: $($_.Exception.Message)"
        # Return safe fallback
        return [PSCustomObject]@{
            status = 'fail'
            retry = $false
            action = 'cancel'
            summary = 'JSON parse error'
            confidence = 0.0
        }
    }
}

# Usage:
$decision = ConvertFrom-JsonSafe $response
```

### 4. Unsafe Cookie Storage (HIGH)

**File Affected:** `Universal-Chat-Proxy.js` (lines 150-170)

**Patch:**
```javascript
const crypto = require('crypto');

// Encryption key (should be from environment variable)
const ENCRYPTION_KEY = process.env.COOKIE_ENCRYPTION_KEY || crypto.randomBytes(32);
const IV_LENGTH = 16;

function encryptData(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipher('aes-256-cbc', ENCRYPTION_KEY);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

function decryptData(text) {
  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = textParts.join(':');
  const decipher = crypto.createDecipher('aes-256-cbc', ENCRYPTION_KEY);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

// Modified save/load functions
async function saveCookies(provider, cookies) {
  await ensureSessionDir();
  const cookiePath = path.join(COOKIE_DIR, `${provider}.enc`);
  const encryptedData = encryptData(JSON.stringify(cookies));
  await fs.writeFile(cookiePath, encryptedData);
  
  // Set secure file permissions (Unix-like systems)
  if (process.platform !== 'win32') {
    await fs.chmod(cookiePath, 0o600);
  }
  
  console.log(`[SESSION] Saved encrypted cookies for ${provider}`);
}

async function loadCookies(provider) {
  try {
    const cookiePath = path.join(COOKIE_DIR, `${provider}.enc`);
    const encryptedData = await fs.readFile(cookiePath, 'utf8');
    const decryptedData = decryptData(encryptedData);
    return JSON.parse(decryptedData);
  } catch (err) {
    return null;
  }
}
```

## Implementation Priority

1. **CRITICAL**: Fix command injection in terminal-backend.js
2. **HIGH**: Secure Electron configuration in main.js and electron-main.js
3. **HIGH**: Encrypt cookie storage in Universal-Chat-Proxy.js
4. **MEDIUM**: Add safe JSON parsing in PowerShell scripts
5. **LOW**: Clean up code quality issues

## Testing After Patches

1. Test Electron security with DevTools disabled
2. Verify terminal commands are properly validated
3. Confirm encrypted cookies work correctly
4. Test AI agent with malformed JSON responses
5. Run full integration tests

## Additional Security Recommendations

1. Add Content Security Policy (CSP) headers
2. Implement request rate limiting
3. Add input validation for all user inputs
4. Use environment variables for sensitive configuration
5. Regular security audits and dependency updates
6. Implement proper logging and monitoring
7. Add user permission system for sensitive operations

---

**Note:** Apply these patches in order of priority. Test thoroughly in a development environment before deploying to production.