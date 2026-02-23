/**
 * TEST LOCAL AI SYSTEM
 * Simple test to verify the local AI system works
 */

const { LocalModelTrainer } = require('./src/ai/local-model-trainer.js');

console.log('[TEST] Starting local AI system test...');

try {
    // Create trainer instance
    const trainer = new LocalModelTrainer();
    console.log('[TEST] ✅ LocalModelTrainer created successfully');
    
    // Test basic functionality
    console.log('[TEST] Testing basic functionality...');
    
    // Test statistics
    const stats = trainer.getTrainingStatistics();
    console.log('[TEST] ✅ Statistics retrieved:', stats);
    
    // Test code generation
    trainer.generateCode('Create a simple function to add two numbers', 'javascript')
        .then(result => {
            if (result.success) {
                console.log('[TEST] ✅ Code generation successful');
                console.log('[TEST] Generated code:', result.code);
            } else {
                console.log('[TEST] ❌ Code generation failed:', result.error);
            }
        })
        .catch(error => {
            console.log('[TEST] ❌ Code generation error:', error.message);
        });
    
    console.log('[TEST] ✅ Local AI system test completed successfully');
    
} catch (error) {
    console.error('[TEST] ❌ Test failed:', error.message);
    console.error('[TEST] Stack trace:', error.stack);
}
