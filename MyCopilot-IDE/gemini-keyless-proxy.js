const { chromium } = require('playwright');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let page;
let ready = false;

async function initGemini() {
  const context = await chromium.launchPersistentContext('./gemini-profile', {
    headless: true
  });
  
  page = context.pages()[0] || await context.newPage();
  await page.goto('https://gemini.google.com');
  await page.waitForSelector('textarea[placeholder*="Enter a prompt"]', { timeout: 60000 });
  ready = true;
  console.log('[Gemini] Ready');
}

async function askGemini(prompt) {
  if (!ready) throw new Error('Gemini not ready');
  
  const countBefore = await page.locator('[data-test-id="conversation-turn"]').count();
  await page.fill('textarea[placeholder*="Enter a prompt"]', prompt);
  await page.press('textarea[placeholder*="Enter a prompt"]', 'Enter');
  
  await page.waitForFunction(
    ({ before }) => document.querySelectorAll('[data-test-id="conversation-turn"]').length > before,
    { before: countBefore },
    { timeout: 60000 }
  );
  
  await page.waitForTimeout(2000);
  return page.locator('[data-test-id="conversation-turn"]').last().innerText();
}

app.post('/ask', async (req, res) => {
  try {
    const reply = await askGemini(req.body.prompt);
    res.json({ reply, service: 'gemini' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/status', (req, res) => {
  res.json({ ready, service: 'gemini' });
});

initGemini().catch(console.error);
app.listen(3002, () => console.log('Gemini proxy on :3002'));