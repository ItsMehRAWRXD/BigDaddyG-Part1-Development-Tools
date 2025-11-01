const express = require('express');
const app = express();
const port = 3001;

app.use(express.json());

// Mock Copilot completions endpoint
app.post('/v1/engines/copilot-codex/completions', (req, res) => {
  console.log('Mock Copilot completion request:', req.body);
  res.status(200).json({
    choices: [{
      text: "// Mock completion from local server\nconsole.log('Hello from mock Copilot!');",
      index: 0,
      finish_reason: "stop"
    }]
  });
});

// Mock telemetry endpoint
app.post('/telemetry', (req, res) => {
  console.log('Mock Copilot telemetry:', req.body);
  res.status(200).json({ status: 'ok' });
});

// Mock authentication endpoint
app.get('/user', (req, res) => {
  console.log('Mock Copilot user request');
  res.status(200).json({
    login: "mock-user",
    copilot_enabled: true
  });
});

// Catch all other GitHub API requests
app.all('/api/*', (req, res) => {
  console.log('Mock GitHub API request:', req.method, req.path);
  res.status(200).json({ result: 'Mocked offline response' });
});

app.listen(port, () => {
  console.log(`Mock GitHub Copilot server running on http://localhost:${port}`);
});