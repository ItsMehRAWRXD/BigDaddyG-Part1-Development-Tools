# RawrZ Agentic AI - Puppeteering System

## 🎭 **AI Service Puppeteering System**

The RawrZ extension now includes a comprehensive **puppeteering system** that allows you to authenticate once with Gmail and access multiple premium AI services through a unified interface.

## 🚀 **Supported AI Services**

### **API-Based Services (Require API Keys)**
- **Google Gemini** - Google's advanced AI model
- **ChatGPT** - OpenAI's GPT models (requires API key)
- **Kimi AI** - Advanced Chinese AI model
- **DeepSeek** - Open-source AI models

### **Web-Based Services (Browser Puppeteering)**
- **Claude** - Anthropic's Claude models (web interface)
- **OpenAI Web** - OpenAI's web playground (authenticated access)

## 🔐 **Authentication Setup**

### **1. Gmail OAuth Setup**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Configure OAuth consent screen
6. Set redirect URI to: `http://localhost:3001/auth/gmail/callback`
7. Copy Client ID and Client Secret

### **2. Environment Configuration**

Create a `.env` file in the extension directory:

```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3001/auth/gmail/callback
NODE_ENV=development
PUPPETEER_PORT=3001
```

### **3. API Keys Setup**

For API-based services, you'll need to set API keys:

1. **ChatGPT/OpenAI**: Get API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. **Gemini**: Get API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
3. **Kimi AI**: Get API key from [Kimi AI Platform](https://kimi.moonshot.cn/)
4. **DeepSeek**: Get API key from [DeepSeek Platform](https://platform.deepseek.com/)

## 🎯 **Usage**

### **Authentication**

1. Click the account icon in the status bar (bottom right)
2. Select "Authenticate with Gmail"
3. Complete OAuth flow in your browser
4. Return to VS Code - you'll be authenticated!

### **Setting API Keys**

1. Run command: `RawrZ: Set AI Service API Key`
2. Select the service you want to configure
3. Enter your API key when prompted

### **Using AI Services**

The system automatically routes requests to appropriate services:

```typescript
// In your code, use normal model names:
const result = await agentOrchestrator.generateCode(code, 'typescript', context, 'generate');

// The system will automatically:
// - Use Gemini for 'gemini' requests
// - Use ChatGPT for 'chatgpt' requests
// - Use web puppeteering for 'claude' requests
// - Fall back to local servers if puppeteering fails
```

### **Available Model Mappings**

| Model Name | Service | Type |
|------------|---------|------|
| `gemini` | Google Gemini | API |
| `chatgpt`, `gpt-4` | ChatGPT | API |
| `kimi` | Kimi AI | API |
| `deepseek` | DeepSeek | API |
| `claude` | Claude | Web |
| `openai-web` | OpenAI Web | Web |

## 🛡️ **Security Features**

### **Sandbox Modes**
- **Safe Mode**: No code execution, only analysis
- **Malware Sandbox Mode**: No I/O, process spawn, or external dependencies

### **Session Management**
- Automatic session cleanup on exit
- Secure token storage
- Encrypted API key storage

### **Browser Pool Management**
- Automatic browser lifecycle management
- Connection pooling for efficiency
- Proper cleanup on shutdown

## 🔧 **Advanced Configuration**

### **VS Code Settings**

```json
{
  "rawrz.puppeteer.enabled": true,
  "rawrz.puppeteer.port": 3001,
  "rawrz.sessionId": "your-session-id",
  "rawrz.aiServices.tokens": {
    "chatgpt": "encrypted-token",
    "gemini": "encrypted-token"
  }
}
```

### **Service-Specific Settings**

Each service can be configured individually:

```typescript
// Example: Custom temperature for specific service
const response = await agentOrchestrator.generateWithService(
    'chatgpt',
    prompt,
    { temperature: 0.8, max_tokens: 2000 }
);
```

## 🚨 **Troubleshooting**

### **Common Issues**

1. **Authentication fails**: Check OAuth credentials and redirect URI
2. **API calls fail**: Verify API keys are set correctly
3. **Web services fail**: Ensure you're logged into the web service in your browser
4. **Port conflicts**: Change `PUPPETEER_PORT` in .env file

### **Debug Mode**

Enable debug logging in VS Code settings:

```json
{
  "rawrz.debug": true
}
```

## 🎭 **How Puppeteering Works**

1. **Authentication**: Gmail OAuth provides session management
2. **Service Detection**: System maps model names to services
3. **API Services**: Direct HTTP calls with stored API keys
4. **Web Services**: Browser automation using Puppeteer
5. **Fallback**: Local servers if puppeteering fails
6. **Caching**: Results cached for performance

## 🔒 **Privacy & Security**

- **No data storage**: API keys encrypted locally
- **Session isolation**: Each service uses separate browser instances
- **Automatic cleanup**: All sessions and browsers cleaned up on exit
- **Local processing**: All authentication happens locally

## 🎯 **Benefits**

✅ **Single authentication** for multiple AI services
✅ **Unified API** for all AI interactions
✅ **Automatic fallback** to local servers
✅ **Browser automation** for web-only services
✅ **Secure token management**
✅ **Session persistence** across VS Code restarts

---

**Ready to revolutionize your AI workflow?** 🚀

With this puppeteering system, you can now access premium AI services with a single Gmail login, making your development workflow more powerful and seamless than ever before!
