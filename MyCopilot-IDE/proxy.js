import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const LOCAL_LLM_URL = process.env.LOCAL_LLM_URL || "http://localhost:11434/api/generate";

app.post("/completion", async (req, res) => {
  try {
    const { prompt, max_tokens = 256 } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt required" });

    const llmPayload = {
      model: "codellama",
      prompt: prompt + "\n// Complete this code:",
      stream: false,
      options: { num_predict: max_tokens }
    };

    const r = await fetch(LOCAL_LLM_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(llmPayload),
    });

    if (!r.ok) {
      return res.status(502).json({ error: "LLM error" });
    }

    const data = await r.json();
    const text = data.response || "";

    return res.json({ completion: text.trim() });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Local proxy on port ${PORT}`));