const { chromium } = require('playwright');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const AI_CONFIGS = {
  gemini: {
    url: 'https://gemini.google.com',
    input: 'textarea[placeholder*="Enter a prompt"]',
    waitFor: '[data-test-id="conversation-turn"]',
    getResponse: () => document.querySelectorAll('[data-test-id="conversation-turn"]').length
  },
  chatgpt: {
    url: 'https://chat.openai.com',
    input: 'textarea[placeholder*="Message"]',
    waitFor: '[data-message-author-role="assistant"]',
    getResponse: () => document.querySelectorAll('[data-message-author-role="assistant"]').length
  },
  claude: {
    url: 'https://claude.ai',
    input: 'div[contenteditable="true"]',
    waitFor: '.font-claude-message',
    getResponse: () => document.querySelectorAll('.font-claude-message').length
  },
  kimi: {
    url: 'https://kimi.moonshot.cn',
    input: 'textarea[placeholder*="输入"]',
    waitFor: '.message-group',
    getResponse: () => document.querySelectorAll('.message-group').length,
    getLastResponse: () => {
      const msgs = [...document.querySelectorAll('.message-group')];
      return msgs.slice(-2, -1)[0]?.innerText || '';
    }
  },
  ollama: {
    url: 'http://localhost:11434',
    isAPI: true
  }
};

const browsers = new Map();

async function getBrowser(service) {
  if (browsers.has(service)) return browsers.get(service);
  
  const config = AI_CONFIGS[service];
  const context = await chromium.launchPersistentContext(`./profiles/${service}`, {
    headless: true
  });
  
  const page = context.pages()[0] || await context.newPage();
  await page.goto(config.url);
  await page.waitForSelector(config.input, { timeout: 60000 });
  
  browsers.set(service, page);
  return page;
}

async function askAI(service, prompt) {
  const config = AI_CONFIGS[service];
  
  // Handle Ollama API
  if (config.isAPI) {
    try {
      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'llama2', prompt, stream: false })
      });
      const result = await response.json();
      return result.response;
    } catch (error) {
      throw new Error('Ollama not running. Start with: ollama serve');
    }
  }
  
  const page = await getBrowser(service);
  const countBefore = await page.evaluate(config.getResponse);
  await page.fill(config.input, prompt);
  await page.press(config.input, 'Enter');
  
  await page.waitForFunction(
    ({ before, fn }) => fn() > before,
    { before: countBefore, fn: config.getResponse },
    { timeout: 60000 }
  );
  
  await page.waitForTimeout(1500);
  
  // Handle Kimi special response parsing
  if (service === 'kimi' && config.getLastResponse) {
    return page.evaluate(config.getLastResponse);
  }
  
  return page.locator(config.waitFor).last().innerText();
}

app.post('/ask/:service', async (req, res) => {
  const { service } = req.params;
  const { prompt } = req.body;
  
  if (!AI_CONFIGS[service]) {
    return res.status(400).json({ error: `Unsupported: ${service}` });
  }
  
  try {
    const reply = await askAI(service, prompt);
    res.json({ service, reply });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/status', (req, res) => {
  const status = {};
  for (const service of Object.keys(AI_CONFIGS)) {
    if (service === 'ollama') {
      status[service] = 'api_based';
    } else {
      status[service] = browsers.has(service) ? 'ready' : 'not_initialized';
    }
  }
  res.json({ status });
});

app.listen(3004, () => console.log('Complete AI proxy on :3004'));

process.on('SIGINT', async () => {
  for (const [service, page] of browsers) {
    await page.context().close();
  }
  process.exit(0);
});