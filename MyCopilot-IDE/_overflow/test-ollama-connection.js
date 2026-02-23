const { spawn } = require('child_process');

console.log('Testing Ollama connection...\n');

// Test 1: Check if Ollama is running
console.log('Test 1: Checking if Ollama is running...');
const testPrompt = 'Say "Hello from Ollama" in one line';

const ollama = spawn('ollama', ['run', 'codellama:7b', testPrompt]);

let response = '';
let hasResponse = false;

ollama.stdout.on('data', (data) => {
    response += data.toString();
    hasResponse = true;
    process.stdout.write(data);
});

ollama.stderr.on('data', (data) => {
    console.error('Error:', data.toString());
});

ollama.on('close', (code) => {
    console.log('\n\nTest Results:');
    console.log('Exit code:', code);
    console.log('Got response:', hasResponse);
    console.log('Response length:', response.length);
    
    if (hasResponse && code === 0) {
        console.log('\n✓ Ollama is working correctly!');
        console.log('✓ codellama:7b is responding');
        console.log('\nYou can now run: TEST-IDE-NOW.bat');
    } else {
        console.log('\n✗ Ollama test failed');
        console.log('Make sure Ollama is running: ollama serve');
    }
});

setTimeout(() => {
    if (!hasResponse) {
        console.log('\n✗ Timeout - Ollama not responding');
        console.log('Make sure Ollama is running: ollama serve');
        ollama.kill();
        process.exit(1);
    }
}, 15000);
