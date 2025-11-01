/**
 * TEST SIMPLE LOCAL AI
 * Test the simplified local AI system
 */

const { SimpleLocalAI } = require('./src/ai/simple-local-ai.js');

console.log('[TEST] Starting simple local AI system test...');

async function testSimpleAI() {
    try {
        // Create AI instance
        const ai = new SimpleLocalAI();
        console.log('[TEST] ✅ SimpleLocalAI created successfully');
        
        // Wait for initialization
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Test statistics
        const stats = ai.getStatistics();
        console.log('[TEST] ✅ Statistics retrieved:', stats);
        
        // Test code generation
        console.log('[TEST] Testing code generation...');
        
        const result = await ai.generateCode('Create a function to calculate fibonacci numbers', 'javascript');
        if (result.success) {
            console.log('[TEST] ✅ Code generation successful');
            console.log('[TEST] Generated code:');
            console.log(result.code);
        } else {
            console.log('[TEST] ❌ Code generation failed:', result.error);
        }
        
        // Test code analysis
        console.log('[TEST] Testing code analysis...');
        
        const analysisResult = await ai.analyzeCode(`
function calculateTotal(items) {
    let total = 0;
    for (let item of items) {
        total += item.price;
    }
    return total;
}
`, 'javascript');
        
        if (analysisResult.success) {
            console.log('[TEST] ✅ Code analysis successful');
            console.log('[TEST] Analysis results:', analysisResult.analysis);
        } else {
            console.log('[TEST] ❌ Code analysis failed:', analysisResult.error);
        }
        
        console.log('[TEST] ✅ Simple local AI system test completed successfully');
        
    } catch (error) {
        console.error('[TEST] ❌ Test failed:', error.message);
        console.error('[TEST] Stack trace:', error.stack);
    }
}

testSimpleAI();
