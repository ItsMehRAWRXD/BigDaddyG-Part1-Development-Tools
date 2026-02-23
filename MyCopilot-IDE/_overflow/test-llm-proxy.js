const http = require('http');

function httpRequest(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data: body }));
        });
        req.on('error', reject);
        if (data) req.write(data);
        req.end();
    });
}

async function testLLMProxy() {
    try {
        console.log('Testing LLM generation via backend proxy...');
        
        const response = await httpRequest({
            hostname: 'localhost',
            port: 8080,
            path: '/api/ollama',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, JSON.stringify({
            model: 'codellama:7b',
            prompt: 'Write hello in JavaScript',
            stream: false
        }));
        
        console.log('Status:', response.status);
        const result = JSON.parse(response.data);
        console.log('Response:', result.response);
        
    } catch (error) {
        console.log('Error:', error.message);
    }
}

testLLMProxy();