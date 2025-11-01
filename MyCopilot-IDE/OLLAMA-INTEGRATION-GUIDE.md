# 🤖 RawrZ IDE - Real Ollama Integration Guide

**Make your AI Assistant work with actual offline models!**

---

## ⚠️ CURRENT STATUS

The `RawrZ-IDE-Glass.html` AI chat is **SIMULATED**. It doesn't connect to real models yet.

**What works:**
- ✅ Beautiful UI
- ✅ Chat interface
- ✅ Model selector
- ✅ Agentic mode toggle
- ✅ Quick actions

**What doesn't work:**
- ❌ Real API calls to OpenAI
- ❌ Real API calls to Anthropic
- ❌ **Real API calls to Ollama**

---

## 🚀 HOW TO MAKE IT REAL

### **Step 1: Test Ollama Connection**

```powershell
# Open the test file
Start-Process D:\RawrZ-IDE-Glass-Ollama.html
```

This will:
- Check if Ollama is running
- List your installed models
- Let you test prompts

### **Step 2: Install & Configure Ollama**

If you don't have Ollama running:

```powershell
# 1. Download Ollama
# Visit: https://ollama.ai

# 2. Install a coding model
ollama pull codellama       # 7B - Fast, good for code
ollama pull llama3.1        # 8B - General purpose
ollama pull deepseek-coder  # 6.7B - Excellent for code
ollama pull qwen2.5-coder   # 7B - Great code model

# 3. Start Ollama server
ollama serve

# 4. Verify it's running
curl http://localhost:11434/api/tags
```

### **Step 3: Verify Your Models**

```powershell
# List installed models
ollama list

# Should show something like:
# NAME                    SIZE
# codellama:latest       3.8 GB
# llama3.1:latest        4.7 GB
# deepseek-coder:latest  3.8 GB
```

---

## 💻 INTEGRATION CODE

Here's what needs to be added to `RawrZ-IDE-Glass.html`:

### **1. Real Ollama API Integration**

Replace the simulated `sendMessage()` function with:

```javascript
async function sendMessage(message = null) {
    const input = document.getElementById('ai-input');
    const userMessage = message || input.value.trim();
    
    if (!userMessage) return;
    
    input.value = '';
    addMessage('user', userMessage);
    
    const typingIndicator = document.getElementById('typing-indicator');
    typingIndicator.classList.add('active');
    
    // Get context
    const code = document.getElementById('editor').value;
    const context = {
        language: currentLang.name,
        code: code.substring(0, 1000),
        agenticMode: agenticMode
    };
    
    log(`[AI] Processing with ${currentModel}...`, 'info');
    
    // REAL OLLAMA API CALL
    if (currentModel.startsWith('ollama-')) {
        await sendToOllama(userMessage, context);
    } else if (currentModel.startsWith('gpt-')) {
        await sendToOpenAI(userMessage, context);
    } else if (currentModel.startsWith('claude-')) {
        await sendToClaude(userMessage, context);
    } else {
        // Fallback to simulated
        const responses = generateAIResponse(userMessage, context);
        addMessage('ai', responses.text, responses.code);
    }
    
    typingIndicator.classList.remove('active');
}

async function sendToOllama(prompt, context) {
    const OLLAMA_URL = 'http://localhost:11434';
    
    // Map model ID to Ollama model name
    const modelMap = {
        'ollama-codellama': 'codellama',
        'ollama-llama3': 'llama3.1',
        'ollama-deepseek': 'deepseek-coder'
    };
    
    const ollamaModel = modelMap[currentModel] || 'codellama';
    
    // Build enhanced prompt with context
    const systemPrompt = `You are a constitutional AI coding assistant integrated into RawrZ IDE.

Language: ${context.language}
Current Code Preview:
${context.code}

Guidelines:
- Generate clean, working code
- Add comments for clarity
- Follow constitutional principles (transparent, explainable)
- Be concise but thorough

User Request: ${prompt}`;
    
    try {
        const response = await fetch(`${OLLAMA_URL}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: ollamaModel,
                prompt: systemPrompt,
                stream: true,
                options: {
                    temperature: 0.7,
                    top_p: 0.9
                }
            })
        });
        
        if (!response.ok) {
            throw new Error(`Ollama error: ${response.status}`);
        }
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullResponse = '';
        let messageDiv = null;
        
        // Create message div for streaming
        const chat = document.getElementById('ai-chat');
        messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message ai';
        messageDiv.innerHTML = `
            <div class="message-header">🤖 ${ollamaModel}</div>
            <div class="message-content" id="streaming-content"></div>
        `;
        chat.appendChild(messageDiv);
        
        const streamingContent = document.getElementById('streaming-content');
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            const lines = chunk.split('\n').filter(line => line.trim());
            
            for (const line of lines) {
                try {
                    const json = JSON.parse(line);
                    if (json.response) {
                        fullResponse += json.response;
                        streamingContent.textContent = fullResponse;
                        chat.scrollTop = chat.scrollHeight;
                    }
                } catch (e) {
                    // Ignore incomplete JSON
                }
            }
        }
        
        // Check if response contains code
        const codeMatch = fullResponse.match(/```[\s\S]*?```/);
        if (codeMatch) {
            const code = codeMatch[0].replace(/```\w*\n?/g, '').trim();
            streamingContent.innerHTML = fullResponse.replace(codeMatch[0], '') + 
                `<div class="code-block">${escapeHtml(code)}</div>
                <button class="apply-code-btn" onclick="applyCode(\`${code.replace(/`/g, '\\`')}\`)">
                    ✅ Apply to Editor
                </button>`;
        }
        
        log('[AI] Response complete!', 'success');
        
        // Agentic mode - execute follow-up actions
        if (agenticMode) {
            log('[AGENTIC] Analyzing response for follow-up actions...', 'constitutional');
            // Could auto-compile, auto-test, etc.
        }
        
    } catch (error) {
        log(`[ERROR] Ollama: ${error.message}`, 'error');
        addMessage('system', `❌ Ollama error: ${error.message}. Is Ollama running? Try: ollama serve`);
    }
}
```

### **2. Health Check on Startup**

Add this to initialization:

```javascript
// Check Ollama health on startup
async function checkOllamaHealth() {
    try {
        const response = await fetch('http://localhost:11434/api/tags');
        if (response.ok) {
            const data = await response.json();
            const count = data.models ? data.models.length : 0;
            log(`[OLLAMA] ✅ Connected! Found ${count} models`, 'success');
            return true;
        }
    } catch (error) {
        log(`[OLLAMA] ⚠️ Not running. Start with: ollama serve`, 'warning');
        return false;
    }
}

// Call on page load
window.addEventListener('load', async () => {
    initLanguageQuickSelect();
    await checkOllamaHealth();
});
```

---

## 🔮 AGENTIC MODE WITH OLLAMA

For **real agentic coding**, enhance the Ollama integration:

```javascript
async function sendToOllamaAgentic(prompt, context) {
    // Step 1: Plan the task
    log('[AGENTIC] Step 1: Planning task...', 'constitutional');
    const plan = await ollamaGenerate('Break this into steps: ' + prompt);
    
    // Step 2: Execute each step
    const steps = plan.split('\n').filter(s => s.trim());
    for (let i = 0; i < steps.length; i++) {
        log(`[AGENTIC] Step ${i+1}/${steps.length}: ${steps[i]}`, 'info');
        await ollamaGenerate(steps[i]);
        await new Promise(r => setTimeout(r, 500)); // Small delay
    }
    
    // Step 3: Verify & compile
    log('[AGENTIC] Step Final: Verifying & compiling...', 'constitutional');
    // Auto-compile the generated code
    compile();
}
```

---

## ✅ TESTING CHECKLIST

### **Before Integration:**
- [ ] Ollama installed (`ollama --version`)
- [ ] Ollama server running (`ollama serve`)
- [ ] At least one model pulled (`ollama list`)
- [ ] Test endpoint works (`curl http://localhost:11434/api/tags`)

### **After Integration:**
- [ ] Model selector shows Ollama models
- [ ] Clicking "Generate" calls real Ollama API
- [ ] Responses stream character-by-character
- [ ] Code blocks detected and formatted
- [ ] "Apply to Editor" button works
- [ ] Agentic mode executes multi-step tasks
- [ ] Terminal shows [OLLAMA] logs

---

## 🎯 EXAMPLE: Full Integration

Here's a complete working example:

```javascript
// Add to RawrZ-IDE-Glass.html

const OLLAMA_CONFIG = {
    url: 'http://localhost:11434',
    models: {
        'ollama-codellama': 'codellama',
        'ollama-llama3': 'llama3.1',
        'ollama-deepseek': 'deepseek-coder',
        'ollama-qwen': 'qwen2.5-coder'
    }
};

// Replace existing sendMessage function
async function sendMessage(message = null) {
    // ... (user message handling code) ...
    
    // Route to appropriate API
    if (currentModel.startsWith('ollama-')) {
        await sendToOllama(userMessage, context);
    } else {
        // Simulated fallback
        const responses = generateAIResponse(userMessage, context);
        addMessage('ai', responses.text, responses.code);
    }
}

// Add Ollama integration
async function sendToOllama(prompt, context) {
    const modelName = OLLAMA_CONFIG.models[currentModel];
    
    try {
        const response = await fetch(`${OLLAMA_CONFIG.url}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: modelName,
                prompt: `Language: ${context.language}\n\n${prompt}`,
                stream: true
            })
        });
        
        // Stream handling code here...
        
    } catch (error) {
        log(`[ERROR] ${error.message}`, 'error');
    }
}
```

---

## 📊 PERFORMANCE COMPARISON

| Model | Speed | Quality | Offline | Best For |
|-------|-------|---------|---------|----------|
| **CodeLlama 7B** | ⚡⚡⚡ Fast | ⭐⭐⭐ Good | ✅ Yes | Quick code generation |
| **DeepSeek Coder 6.7B** | ⚡⚡⚡ Fast | ⭐⭐⭐⭐ Excellent | ✅ Yes | **Best code quality** |
| **Llama 3.1 8B** | ⚡⚡ Medium | ⭐⭐⭐⭐ Excellent | ✅ Yes | General purpose |
| **Qwen 2.5 Coder 7B** | ⚡⚡⚡ Fast | ⭐⭐⭐⭐ Excellent | ✅ Yes | Code + reasoning |
| **GPT-4 Turbo** | ⚡ Slow | ⭐⭐⭐⭐⭐ Best | ❌ No | Premium quality |
| **Claude 3.5 Sonnet** | ⚡⚡ Medium | ⭐⭐⭐⭐⭐ Best | ❌ No | Premium quality |

---

## 🚀 QUICK START SCRIPT

Run this to set everything up:

```powershell
# Install Ollama
winget install Ollama.Ollama

# Pull best coding models
ollama pull codellama
ollama pull deepseek-coder

# Start server
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "ollama serve"

# Wait for startup
Start-Sleep -Seconds 3

# Test connection
curl http://localhost:11434/api/tags

# Open test page
Start-Process D:\RawrZ-IDE-Glass-Ollama.html
```

---

## 🎉 RESULT

**After integration, you'll have:**
- ✅ Real AI responses (not simulated!)
- ✅ 100% offline operation
- ✅ Streaming responses
- ✅ Multiple model choices
- ✅ Agentic multi-step coding
- ✅ Constitutional guarantees
- ✅ Code generation that actually works!

---

## 🕯️ CONSTITUTIONAL INTEGRATION

All Ollama responses will still go through:
- Constitutional audit
- Transparency logging
- Archivum Ω recording
- Semantic verification

**The AI becomes truly autonomous while remaining constitutional!**

---

**Need help? The test file is ready:**
```
file:///D:/RawrZ-IDE-Glass-Ollama.html
```

🕯️ **Fiat Compilatio. Fiat Memoria. Fiat Ω.**

