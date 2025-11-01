// bridge-minimal.js - Minimal Express proxy for OpenAI API
const express = require("express");
const fetch = require("node-fetch");

const app = express();
app.use(express.json());

const API_KEY = process.env.OPENAI_API_KEY; // set this in your env
const BASE_URL = "https://api.openai.com/v1";

// Root sanity check
app.get("/", (req, res) => {
  res.json({
    name: "ChatGPT API Bridge",
    status: "running",
    endpoints: {
      chat: "POST /api/chat",
      health: "GET /api/health"
    },
    timestamp: new Date().toISOString()
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: API_KEY ? "ready" : "needs_api_key",
    apiKey: !!API_KEY,
    timestamp: new Date().toISOString()
  });
});

// Route: POST /api/chat
app.post("/api/chat", async (req, res) => {
  if (!API_KEY) {
    return res.status(401).json({ error: "API key not set. Set OPENAI_API_KEY environment variable." });
  }

  try {
    const { prompt, model = "gpt-4o-mini", messages } = req.body;
    
    // Handle both prompt and messages formats
    const chatMessages = messages || [
      { role: "system", content: "You are a helpful assistant." },
      { role: "user", content: prompt || "Say hello!" }
    ];

    console.log("📤 Sending request to OpenAI API...");
    
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: model,
        messages: chatMessages,
        max_tokens: 1000,
        temperature: 0.7
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenAI API error: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    console.log("📥 Received response from OpenAI API");
    
    res.json(data);
  } catch (err) {
    console.error("❌ Bridge error:", err.message);
    res.status(500).json({ error: "Bridge failed: " + err.message });
  }
});

// Handle any other /api routes
app.get("/api", (req, res) => {
  res.json({
    message: "ChatGPT API Bridge",
    availableEndpoints: {
      "POST /api/chat": "Send chat completion request",
      "GET /api/health": "Check bridge status"
    },
    usage: {
      example: "POST /api/chat with {\"prompt\": \"Hello!\"} or {\"messages\": [{\"role\": \"user\", \"content\": \"Hello!\"}]}"
    }
  });
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`🚀 Bridge running at http://localhost:${PORT}`);
  console.log(`📡 Available endpoints:`);
  console.log(`   GET  / - Bridge info`);
  console.log(`   GET  /api - API info`);
  console.log(`   GET  /api/health - Health check`);
  console.log(`   POST /api/chat - Chat completion`);
  console.log(`\n🔧 VS Code Extension Configuration:`);
  console.log(`   API Base URL: http://localhost:${PORT}/api`);
  console.log(`   Model: gpt-4o-mini (or any OpenAI model)`);
  
  if (API_KEY) {
    console.log(`\n✅ API key loaded from environment variable`);
  } else {
    console.log(`\n⚠️  Set OPENAI_API_KEY environment variable to use the bridge`);
    console.log(`   Example: $env:OPENAI_API_KEY="sk-your-key-here"`);
  }
});
