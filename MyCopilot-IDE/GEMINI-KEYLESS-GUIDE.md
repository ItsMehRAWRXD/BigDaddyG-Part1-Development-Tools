# Gemini Keyless Entry System

## Quick Start

```bash
# Start the system
D:\start-ai-keyless-system.bat

# Test it works
node test-ai-keyless.js
```

## What This Does

- ✅ **No API keys needed** - Uses browser automation
- ✅ **Works with Gemini, ChatGPT, Claude** - All in one proxy
- ✅ **Amazon Q integration** - Seamless agentic mode
- ✅ **Persistent sessions** - Login once, use forever

## Amazon Q Integration

Once running, you can use in Amazon Q:

```javascript
// Single AI service
window.amazonQAutoApproveInstance.gemini('Write a function');
window.amazonQAutoApproveInstance.chatgpt('Debug this code');
window.amazonQAutoApproveInstance.claude('Review my code');

// Ask all AIs at once
window.amazonQAutoApproveInstance.askAllAI('Explain async/await');
```

## IDE Integration

Add to your IDE's HTML:
```html
<script src="../amazonq-ai-proxy-integration.js"></script>
```

## API Usage

```javascript
// Direct API calls
const response = await fetch('http://localhost:3003/ask/gemini', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt: 'Your question here' })
});

const result = await response.json();
console.log(result.reply);
```

## Supported Services

- **Gemini** - `http://localhost:3003/ask/gemini`
- **ChatGPT** - `http://localhost:3003/ask/chatgpt`  
- **Claude** - `http://localhost:3003/ask/claude`

## Files Created

- `multi-ai-keyless-proxy.js` - Main proxy server
- `amazonq-ai-proxy-integration.js` - Amazon Q integration
- `start-ai-keyless-system.bat` - One-click startup
- `test-ai-keyless.js` - Test script

## Troubleshooting

**Proxy not starting?**
- Install Node.js
- Run: `npm install playwright express cors`
- Run: `npx playwright install chromium`

**Services not responding?**
- First run requires manual login in browser
- Check browser profiles in `./profiles/` directory
- Restart proxy if sessions expire

**Amazon Q not integrated?**
- Make sure Amazon Q auto-approve is enabled
- Add integration script to your IDE
- Check browser console for errors

## Security Note

This system automates real browser sessions. Only use in trusted development environments.