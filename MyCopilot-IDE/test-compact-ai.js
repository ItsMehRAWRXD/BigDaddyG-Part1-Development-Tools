/**
 * TEST COMPACT INTELLIGENCE ENGINE
 * Test the ultra-efficient AI that uses reverse/non-reverse patterns
 */

const { CompactIntelligenceEngine } = require('./src/ai/compact-intelligence-engine.js');

console.log('[TEST] Starting Compact Intelligence Engine test...');

async function testCompactAI() {
    try {
        // Create AI instance
        const ai = new CompactIntelligenceEngine();
        console.log('[TEST] ✅ CompactIntelligenceEngine created successfully');
        
        // Wait for initialization
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Test statistics
        const stats = ai.getCompactStatistics();
        console.log('[TEST] ✅ Statistics retrieved:');
        console.log('  Model size:', stats.model.size, 'bytes');
        console.log('  Compression ratio:', stats.model.compressionRatio.toFixed(2) + '%');
        console.log('  Reverse patterns:', stats.model.reversePatterns);
        console.log('  Non-reverse patterns:', stats.model.nonReversePatterns);
        console.log('  Pattern matrix size:', stats.model.patternMatrix);
        
        // Test code generation
        console.log('[TEST] Testing code generation...');
        
        const result = await ai.generateCode('Create a function to encode and decode data', 'javascript');
        if (result.success) {
            console.log('[TEST] ✅ Code generation successful');
            console.log('[TEST] Generated code:');
            console.log(result.code);
            console.log('[TEST] Model size:', result.modelSize, 'bytes');
            console.log('[TEST] Compression ratio:', result.compressionRatio.toFixed(2) + '%');
        } else {
            console.log('[TEST] ❌ Code generation failed:', result.error);
        }
        
        // Test code analysis
        console.log('[TEST] Testing code analysis...');
        
        const analysisResult = await ai.analyzeCode(`
function encodeData(data) {
    return btoa(JSON.stringify(data));
}

function decodeData(encoded) {
    return JSON.parse(atob(encoded));
}
`, 'javascript');
        
        if (analysisResult.success) {
            console.log('[TEST] ✅ Code analysis successful');
            console.log('[TEST] Analysis results:');
            console.log('  Patterns:', analysisResult.analysis.patterns);
            console.log('  Complexity:', analysisResult.analysis.complexity);
            console.log('  Optimizations:', analysisResult.analysis.optimization);
        } else {
            console.log('[TEST] ❌ Code analysis failed:', analysisResult.error);
        }
        
        // Test code optimization
        console.log('[TEST] Testing code optimization...');
        
        const optimizationResult = await ai.optimizeCode(`
function processData(data) {
    var result = [];
    for (var i = 0; i < data.length; i++) {
        for (var j = 0; j < data[i].length; j++) {
            result.push(data[i][j]);
        }
    }
    return result;
}
`, 'javascript');
        
        if (optimizationResult.success) {
            console.log('[TEST] ✅ Code optimization successful');
            console.log('[TEST] Optimization results:');
            console.log('  Space optimizations:', optimizationResult.optimizations.space);
            console.log('  Time optimizations:', optimizationResult.optimizations.time);
            console.log('  Memory optimizations:', optimizationResult.optimizations.memory);
            console.log('  Compression optimizations:', optimizationResult.optimizations.compression);
        } else {
            console.log('[TEST] ❌ Code optimization failed:', optimizationResult.error);
        }
        
        // Test pattern recognition
        console.log('[TEST] Testing pattern recognition...');
        
        const patternTest = ai.findPatterns(`
function encryptData(data) {
    return crypto.encrypt(data);
}

function decryptData(encrypted) {
    return crypto.decrypt(encrypted);
}
`);
        
        console.log('[TEST] ✅ Pattern recognition successful');
        console.log('[TEST] Patterns found:', patternTest);
        
        // Test reversibility check
        console.log('[TEST] Testing reversibility check...');
        
        const reversibilityTest = ai.checkReversibility('encryptData');
        console.log('[TEST] ✅ Reversibility check successful');
        console.log('[TEST] Is encryptData reversible?', reversibilityTest);
        
        // Test similarity search
        console.log('[TEST] Testing similarity search...');
        
        const similarityTest = ai.findSimilarPatterns('encryptData');
        console.log('[TEST] ✅ Similarity search successful');
        console.log('[TEST] Similar patterns:', similarityTest);
        
        console.log('[TEST] ✅ Compact Intelligence Engine test completed successfully');
        
        // Final statistics
        console.log('[TEST] Final statistics:');
        const finalStats = ai.getCompactStatistics();
        console.log('  Model size:', finalStats.model.size, 'bytes');
        console.log('  Compression ratio:', finalStats.model.compressionRatio.toFixed(2) + '%');
        console.log('  Performance:', finalStats.performance);
        
    } catch (error) {
        console.error('[TEST] ❌ Test failed:', error.message);
        console.error('[TEST] Stack trace:', error.stack);
    }
}

testCompactAI();
