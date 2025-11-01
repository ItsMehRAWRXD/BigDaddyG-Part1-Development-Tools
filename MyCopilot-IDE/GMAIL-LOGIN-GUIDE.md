# Gmail Login Guide - Universal Chat Proxy

## Overview

Use your **paid ChatGPT, Claude, or free Gemini** accounts in MyCopilot++ IDE **without API keys**! Just login with Gmail once, and you're set forever.

## Supported Providers with Gmail

| Provider | Cost | Gmail Login | Notes |
|----------|------|-------------|-------|
| **ChatGPT** | Paid ($20/mo) | ✅ Yes | Your ChatGPT Plus subscription |
| **Claude** | Free/Paid | ✅ Yes | Free tier or Pro subscription |
| **Gemini** | Free | ✅ Yes | Google's free AI |
| **Kimi** | Free | ❌ No login | Works immediately |
| **Perplexity** | Free | ❌ No login | Works immediately |

## How It Works

```
Traditional API:
You → API Key → Provider → $$$ Pay per token

Gmail OAuth:
You → Gmail Login → Your Subscription → Free usage!
```

### Advantages

✅ **No API keys needed** - Just use your Gmail  
✅ **Use existing subscriptions** - If you pay for ChatGPT Plus, use it!  
✅ **One-time login** - Sessions persist for ~30 days  
✅ **Secure OAuth** - Industry-standard authentication  
✅ **Multiple providers** - Login to each once  

## First-Time Setup

### Step 1: Start the Proxy

```powershell
# Option A: Manual start
cd D:\
node Universal-Chat-Proxy.js

# Option B: Use launcher (auto-starts proxy)
pwsh Launch-Universal-AI-IDE.ps1
```

### Step 2: Gmail Login Flow

**What Happens:**

```
1. Proxy starts
2. You select a provider in IDE (e.g., ChatGPT)
3. Browser window opens (visible, not headless)
4. Provider's website loads
5. Click "Continue with Google" or Gmail button
6. Gmail OAuth popup appears
7. Enter your Gmail credentials
8. Grant permissions
9. Wait for redirect
10. Browser closes automatically
11. Session saved!
12. Future runs: Automatic (headless)
```

### Step 3: Visual Walkthrough

#### ChatGPT Login

```
Browser opens → https://chatgpt.com/auth/login

┌─────────────────────────────────────────┐
│  Welcome to ChatGPT                     │
│                                         │
│  [Log in with Google] ← Click this     │
│  [ Log in with Email ]                 │
│                                         │
└─────────────────────────────────────────┘

↓

Gmail OAuth popup:

┌─────────────────────────────────────────┐
│  Sign in - Google Accounts              │
│                                         │
│  Email: [your-email@gmail.com]         │
│  Password: [**********]                │
│                                         │
│  [Next]  ← Click                       │
└─────────────────────────────────────────┘

↓

Grant permissions:

┌─────────────────────────────────────────┐
│  ChatGPT wants to:                      │
│  - View your email address              │
│  - View your basic profile info         │
│                                         │
│  [Cancel]  [Allow] ← Click Allow       │
└─────────────────────────────────────────┘

↓

Redirect to ChatGPT (logged in):

┌─────────────────────────────────────────┐
│  ChatGPT                                │
│  ✓ Logged in as: your-email@gmail.com  │
│                                         │
│  [Browser closes automatically]         │
└─────────────────────────────────────────┘

✅ Session saved to .chat-proxy-sessions/chatgpt.json
```

#### Claude Login

```
Browser opens → https://claude.ai/login

┌─────────────────────────────────────────┐
│  Welcome to Claude                      │
│                                         │
│  [Continue with Google] ← Click this   │
│  [ Continue with Email ]               │
│                                         │
└─────────────────────────────────────────┘

(Same Gmail OAuth flow as above)

✅ Session saved to .chat-proxy-sessions/claude.json
```

#### Gemini Login

```
Browser opens → https://gemini.google.com/

(Auto-detects Gmail if you're logged into Google)

If not logged in:

┌─────────────────────────────────────────┐
│  Sign in - Google Account               │
│                                         │
│  Email: [your-email@gmail.com]         │
│  Password: [**********]                │
│                                         │
│  [Sign in]                             │
└─────────────────────────────────────────┘

✅ Session saved to .chat-proxy-sessions/gemini.json
```

## Using in IDE

### Method 1: During Normal Use

```
1. Open MyCopilot++ IDE
2. Press Ctrl+Alt+B (AI Pane)
3. Select provider: "ChatGPT (Paid)"
4. Type message and send
5. If not logged in:
   - Browser opens
   - Complete Gmail login
   - Browser closes
   - Message sends automatically
```

### Method 2: Pre-Login (Recommended)

```
1. Start proxy: node Universal-Chat-Proxy.js
2. In IDE: Select each provider you want to use
3. Complete Gmail login for each
4. All future use: Automatic!
```

## Session Management

### Where Sessions Are Stored

```
D:\.chat-proxy-sessions/
  ├── chatgpt.json      (ChatGPT session)
  ├── claude.json       (Claude session)
  └── gemini.json       (Gemini session)
```

### Session Lifespan

- **Typical**: 30 days
- **After**: Re-login required (automatic prompt)
- **Manual Reset**: Delete `.json` file

### Checking Sessions

```powershell
# List saved sessions
Get-ChildItem .\.chat-proxy-sessions\

# View session details
Get-Content .\.chat-proxy-sessions\chatgpt.json | ConvertFrom-Json
```

## Troubleshooting

### Issue: Browser doesn't open

**Cause**: Proxy not running or port conflict

**Solution**:
```powershell
# Check if proxy is running
Get-Process node -ErrorAction SilentlyContinue

# Check port 3030
netstat -an | Select-String "3030"

# Restart proxy
taskkill /F /IM node.exe
node Universal-Chat-Proxy.js
```

### Issue: Login fails repeatedly

**Cause**: Gmail blocking automation, 2FA issues

**Solutions**:
```
Option 1: Use "App Password"
  1. Gmail Settings → Security
  2. Enable 2-Factor Authentication
  3. Generate "App Password"
  4. Use that password during login

Option 2: Allow "Less Secure Apps"
  1. Gmail Settings → Security
  2. Enable "Less secure app access"
  3. Try login again

Option 3: Use different account
  - Try personal Gmail vs work Gmail
  - Some organizations block OAuth
```

### Issue: "Session expired"

**Cause**: Session cookies expired

**Solution**:
```powershell
# Delete expired session
Remove-Item .\.chat-proxy-sessions\chatgpt.json

# Next use will prompt re-login
```

### Issue: ChatGPT requires subscription

**Cause**: You don't have ChatGPT Plus

**Solutions**:
```
Option 1: Subscribe to ChatGPT Plus ($20/mo)
  https://chat.openai.com/settings/billing

Option 2: Use free providers instead
  - Gemini (free, Gmail login)
  - Kimi (free, no login)
  - Perplexity (free, no login)

Option 3: Use local Ollama (100% free)
  - No internet needed
  - No subscriptions
  - Completely private
```

### Issue: "Browser timeout during login"

**Cause**: Took too long (5 min limit)

**Solution**:
```
1. Be ready with Gmail credentials
2. Start proxy
3. Complete login quickly
4. If timeout: Restart and try again
```

### Issue: Multiple Gmail accounts

**Best Practice**:
```
Use ONE Gmail account for all providers:
  - ChatGPT → your-email@gmail.com
  - Claude → your-email@gmail.com
  - Gemini → your-email@gmail.com

Benefits:
  ✓ Easy to manage
  ✓ One set of credentials
  ✓ Consistent session timing
```

## Security & Privacy

### What Gets Stored?

```json
// .chat-proxy-sessions/chatgpt.json
{
  "name": "session_token",
  "value": "eyJhbGc...",
  "domain": ".chatgpt.com",
  "path": "/",
  "expires": 1234567890,
  "httpOnly": true,
  "secure": true
}
```

**Stored**: Session cookies only  
**NOT Stored**: Passwords, API keys, credit cards  

### Is It Safe?

✅ **OAuth Standard** - Industry-standard authentication  
✅ **Local Only** - Cookies stored on your machine  
✅ **HTTPS** - All connections encrypted  
✅ **No Passwords** - Never stores Gmail password  
✅ **Revocable** - Can revoke access from Gmail settings  

### Revoking Access

```
1. Go to: https://myaccount.google.com/permissions
2. Find: ChatGPT / Claude / Gemini
3. Click: "Remove Access"
4. Delete: .chat-proxy-sessions/*.json files
5. Re-login when needed
```

## Advanced Usage

### Login to Multiple Providers at Once

```powershell
# Start proxy
node Universal-Chat-Proxy.js

# In another terminal, trigger logins
Invoke-RestMethod -Uri 'http://localhost:3030/v1/models' -Method Get

# In IDE:
# 1. Select ChatGPT → Complete login
# 2. Select Claude → Complete login
# 3. Select Gemini → Complete login
# Done! All cached.
```

### Backup Sessions

```powershell
# Backup all sessions
Copy-Item .\.chat-proxy-sessions\*.json -Destination D:\backup\

# Restore sessions
Copy-Item D:\backup\*.json -Destination .\.chat-proxy-sessions\
```

### Share Sessions (Team Use)

```powershell
# ⚠️ Security Warning: Only share with trusted team members

# Export sessions
$sessions = Get-ChildItem .\.chat-proxy-sessions\*.json
foreach ($s in $sessions) {
    $content = Get-Content $s.FullName
    Write-Output "=== $($s.Name) ==="
    Write-Output $content
}

# Team member imports
# 1. Create .chat-proxy-sessions/
# 2. Save sessions as .json files
# 3. Use proxy normally
```

## Comparison: API Keys vs Gmail OAuth

| Feature | API Keys | Gmail OAuth |
|---------|----------|-------------|
| **Setup** | Get key from provider | Login with Gmail once |
| **Cost** | Pay per token | Use existing subscription |
| **Renewal** | Manual key rotation | Auto-refresh (~30 days) |
| **Security** | Key in config files | OAuth tokens (more secure) |
| **Sharing** | Easy to share key | Share session files |
| **Revoke** | Delete key | Revoke from Gmail |
| **Privacy** | API provider sees all | Same (chat content visible) |

## Best Practices

### ✅ DO:

- **Use strong Gmail password**
- **Enable 2-Factor Authentication**
- **Keep session files secure**
- **Backup sessions regularly**
- **Use one Gmail for all providers**
- **Test login during setup**
- **Read provider terms of service**

### ❌ DON'T:

- **Share Gmail password with anyone**
- **Use company Gmail (may violate policy)**
- **Store sessions in public repos**
- **Login on untrusted machines**
- **Share sessions with strangers**
- **Use for sensitive company code** (check policy)

## Summary

🎯 **Gmail OAuth lets you use web AI providers without API keys!**

✅ **One-time login** per provider  
✅ **Sessions persist** for ~30 days  
✅ **Automatic refresh** when expired  
✅ **Secure OAuth** - no passwords stored  
✅ **Use subscriptions** you already pay for  
✅ **Multiple providers** - ChatGPT, Claude, Gemini  

**Ready to use your ChatGPT Plus subscription in the IDE!** 🚀

---

*Need help? Check `MYCOPILOT-UNIVERSAL-AI-GUIDE.md` or run `Demo-Gmail-Login.ps1`*

