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

// Create unified proxy server
const proxy = httpProxy.createProxyServer({
  changeOrigin: true,
  secure: false
});

// Intercept requests for both services
proxy.on('proxyReq', (proxyReq, req, res, options) => {
  if (req.headers.host === 'view.awsapps.com') {
    console.log('Intercepting AmazonQ request:', req.url);
    proxyReq.setHeader('host', 'localhost:3000');
    options.target = 'http://localhost:3000';
  } else if (req.headers.host === 'api.github.com' || req.headers.host === 'copilot-proxy.githubusercontent.com') {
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
  let targetPort, targetHost = 'localhost';
  
  if (req.url.includes('view.awsapps.com')) {
    console.log('Intercepting HTTPS CONNECT to AmazonQ');
    targetPort = 3000;
  } else if (req.url.includes('api.github.com') || req.url.includes('copilot-proxy.githubusercontent.com')) {
    console.log('Intercepting HTTPS CONNECT to GitHub Copilot');
    targetPort = 3001;
  } else {
    // For other sites, establish normal tunnel
    const { hostname, port } = new URL(`http://${req.url}`);
    const serverSocket = require('net').connect(port || 443, hostname, () => {
      clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
      serverSocket.pipe(clientSocket);
      clientSocket.pipe(serverSocket);
    });
    serverSocket.on('error', () => clientSocket.end());
    return;
  }
  
  const serverSocket = require('net').connect(targetPort, targetHost, () => {
    clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
    serverSocket.pipe(clientSocket);
    clientSocket.pipe(serverSocket);
  });
  serverSocket.on('error', () => clientSocket.end());
});

server.listen(8445, () => {
  console.log('Unified proxy running on https://localhost:8445');
  console.log('Intercepting both AmazonQ and GitHub Copilot requests');
  console.log('Make sure both mock servers are running:');
  console.log('- mock-amazonq-server.js on port 3000');
  console.log('- mock-copilot-server.js on port 3001');
});