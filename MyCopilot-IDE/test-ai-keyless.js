// Test script for AI Keyless System

async function testAIProxy() {
  const baseUrl = 'http://localhost:3003';
  
  console.log('Testing AI Keyless System...');
  
  try {
    // Check status
    const statusRes = await fetch(`${baseUrl}/status`);
    const status = await statusRes.json();
    console.log('Status:', status);
    
    // Test Gemini
    console.log('\nTesting Gemini...');
    const geminiRes = await fetch(`${baseUrl}/ask/gemini`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Say hello in one word' })
    });
    const geminiResult = await geminiRes.json();
    console.log('Gemini:', geminiResult.reply);
    
    console.log('\n✅ All tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('Make sure to run: start-ai-keyless-system.bat');
  }
}

testAIProxy();