const httpProxy = require('http-proxy');
const https = require('https');
const fs = require('fs');
const path = require('path');

// Reuse existing certificates
const keyPath = path.join(__dirname, 'key.pem');
const certPath = path.join(__dirname, 'cert.pem');

const pem = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath)
};

// Create proxy server for GitHub Copilot
const proxy = httpProxy.createProxyServer({
  target: 'https://api.github.com',
  changeOrigin: true,
  secure: false
});

// Intercept GitHub Copilot requests
proxy.on('proxyReq', (proxyReq, req, res, options) => {
  if (req.headers.host === 'api.github.com' || req.headers.host === 'copilot-proxy.githubusercontent.com') {
    console.log('Intercepting Copilot request:', req.url);
    proxyReq.setHeader('host', 'localhost:3001');
    options.target = 'http://localhost:3001';
  }
});

// HTTPS server for MITM
const server = https.createServer({
  key: pem.key,
  cert: pem.cert
}, (req, res) => {
  proxy.web(req, res);
});

// Handle CONNECT for HTTPS tunneling
server.on('connect', (req, clientSocket, head) => {
  if (req.url.includes('api.github.com') || req.url.includes('copilot-proxy.githubusercontent.com')) {
    console.log('Intercepting HTTPS CONNECT to GitHub Copilot');
    const serverSocket = require('net').connect(3001, 'localhost', () => {
      clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
      serverSocket.pipe(clientSocket);
      clientSocket.pipe(serverSocket);
    });
    serverSocket.on('error', () => clientSocket.end());
  } else {
    // For other sites, establish normal tunnel
    const { hostname, port } = new URL(`http://${req.url}`);
    const serverSocket = require('net').connect(port || 443, hostname, () => {
      clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
      serverSocket.pipe(clientSocket);
      clientSocket.pipe(serverSocket);
    });
    serverSocket.on('error', () => clientSocket.end());
  }
});

server.listen(8444, () => {
  console.log('GitHub Copilot proxy running on https://localhost:8444');
  console.log('Configure VS Code proxy to http://localhost:8444');
  console.log('Make sure mock-copilot-server.js is running on port 3001');
});