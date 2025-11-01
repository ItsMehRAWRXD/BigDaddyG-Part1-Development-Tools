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

async function checkOllama() {
    try {
        // Check if Ollama is running
        const response = await httpRequest({
            hostname: 'localhost',
            port: 11434,
            path: '/api/tags',
            method: 'GET'
        });
        
        const data = JSON.parse(response.data);
        
        console.log('Ollama Status: Online');
        console.log('Available Models:');
        data.models.forEach(model => {
            console.log(`- ${model.name} (${(model.size / 1024 / 1024 / 1024).toFixed(1)}GB)`);
        });
        
        // Test generation with first available model
        if (data.models.length > 0) {
            const testModel = data.models[0].name;
            console.log(`\nTesting generation with ${testModel}...`);
            
            const genResponse = await httpRequest({
                hostname: 'localhost',
                port: 11434,
                path: '/api/generate',
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            }, JSON.stringify({
                model: testModel,
                prompt: 'Say hello in 3 words',
                stream: false
            }));
            
            const result = JSON.parse(genResponse.data);
            console.log('Response:', result.response);
        }
        
    } catch (error) {
        console.log('Ollama Status: Offline');
        console.log('Error:', error.message);
    }
}

checkOllama();