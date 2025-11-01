/* cursor-websocket-bridge.js - Cursor WebSocket Bridge */

const WebSocket = require('ws');
const express = require('express');
const http = require('http');

class CursorWebSocketBridge {
    constructor() {
        this.app = express();
        this.server = http.createServer(this.app);
        this.wss = new WebSocket.Server({ server: this.server });
        this.clients = new Map();
        this.port = 8081;
    }

    initialize() {
        console.log('Initializing Cursor WebSocket Bridge...');
        
        this.app.use(express.json());
        this.app.use(express.static(__dirname));
        
        // Health endpoint
        this.app.get('/health', (req, res) => {
            res.json({ 
                status: 'ok', 
                clients: this.clients.size,
                timestamp: Date.now() 
            });
        });
        
        // WebSocket connection handling
        this.wss.on('connection', (ws, req) => {
            const clientId = Date.now().toString();
            this.clients.set(clientId, ws);
            
            console.log(`Client connected: ${clientId}`);
            
            ws.on('message', (data) => {
                try {
                    const message = JSON.parse(data);
                    this.handleMessage(clientId, message);
                } catch (error) {
                    console.error('Failed to parse message:', error);
                }
            });
            
            ws.on('close', () => {
                this.clients.delete(clientId);
                console.log(`Client disconnected: ${clientId}`);
            });
            
            ws.on('error', (error) => {
                console.error(`Client error (${clientId}):`, error);
                this.clients.delete(clientId);
            });
            
            // Send welcome message
            ws.send(JSON.stringify({
                type: 'welcome',
                clientId: clientId,
                timestamp: Date.now()
            }));
        });
        
        this.server.listen(this.port, () => {
            console.log(`Cursor WebSocket Bridge running on port ${this.port}`);
        });
    }
    
    handleMessage(clientId, message) {
        console.log(`Message from ${clientId}:`, message);
        
        switch (message.type) {
            case 'ping':
                this.sendToClient(clientId, { type: 'pong', timestamp: Date.now() });
                break;
            case 'broadcast':
                this.broadcast(message.data, clientId);
                break;
            case 'command':
                this.executeCommand(clientId, message.command, message.args);
                break;
            default:
                console.log('Unknown message type:', message.type);
        }
    }
    
    sendToClient(clientId, data) {
        const client = this.clients.get(clientId);
        if (client && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    }
    
    broadcast(data, excludeClientId = null) {
        this.clients.forEach((client, clientId) => {
            if (clientId !== excludeClientId && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                    type: 'broadcast',
                    data: data,
                    timestamp: Date.now()
                }));
            }
        });
    }
    
    executeCommand(clientId, command, args) {
        console.log(`Executing command: ${command}`, args);
        
        switch (command) {
            case 'restart-backend':
                this.restartBackend();
                break;
            case 'health-check':
                this.sendHealthStatus(clientId);
                break;
            case 'list-clients':
                this.sendClientList(clientId);
                break;
            default:
                console.log('Unknown command:', command);
        }
    }
    
    restartBackend() {
        console.log('Restarting backend...');
        this.broadcast({
            type: 'backend-restart',
            message: 'Backend restart requested'
        });
    }
    
    sendHealthStatus(clientId) {
        this.sendToClient(clientId, {
            type: 'health-status',
            status: 'healthy',
            clients: this.clients.size,
            uptime: process.uptime(),
            timestamp: Date.now()
        });
    }
    
    sendClientList(clientId) {
        const clientList = Array.from(this.clients.keys());
        this.sendToClient(clientId, {
            type: 'client-list',
            clients: clientList,
            count: clientList.length,
            timestamp: Date.now()
        });
    }
    
    shutdown() {
        console.log('Shutting down Cursor WebSocket Bridge...');
        
        this.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.close();
            }
        });
        
        this.server.close(() => {
            console.log('Cursor WebSocket Bridge shut down');
        });
    }
}

// Start the bridge
const bridge = new CursorWebSocketBridge();
bridge.initialize();

// Handle graceful shutdown
process.on('SIGINT', () => {
    bridge.shutdown();
    process.exit(0);
});

process.on('SIGTERM', () => {
    bridge.shutdown();
    process.exit(0);
});

module.exports = CursorWebSocketBridge;