async function testCompleteAI() {
  const baseUrl = 'http://localhost:3004';
  const services = ['gemini', 'chatgpt', 'claude', 'kimi', 'ollama'];
  
  console.log('Testing Complete AI System...');
  
  try {
    const statusRes = await fetch(`${baseUrl}/status`);
    const status = await statusRes.json();
    console.log('Status:', status);
    
    for (const service of services) {
      console.log(`\nTesting ${service}...`);
      try {
        const res = await fetch(`${baseUrl}/ask/${service}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: 'Say hello in one word' })
        });
        const result = await res.json();
        console.log(`${service}:`, result.reply?.substring(0, 100) || result.error);
      } catch (error) {
        console.log(`${service}: ${error.message}`);
      }
    }
    
    console.log('\n✅ Test completed!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testCompleteAI();