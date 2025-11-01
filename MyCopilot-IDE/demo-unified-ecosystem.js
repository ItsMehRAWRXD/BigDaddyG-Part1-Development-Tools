const { UnifiedAIEcosystem } = require('./src/ai/unified-ai-ecosystem');
const fs = require('fs');

async function demonstrateUnifiedEcosystem() {
    console.log('[DEMO] Initializing Unified AI Ecosystem...');
    
    try {
        // Initialize Unified AI Ecosystem
        const ecosystem = new UnifiedAIEcosystem();
        await ecosystem.initialize();
        
        console.log('[DEMO] Ecosystem Status:', JSON.stringify(ecosystem.getEcosystemStatus(), null, 2));
        
        // Load test data
        const testDataPath = '';
        const testData = JSON.parse(fs.readFileSync(testDataPath, 'utf8'));
        
        console.log('[DEMO] Creating custom model with ecosystem...');
        
        // Create custom model with ecosystem
        const customModel = await ecosystem.createCustomModel(testData.modelSpecs.coding);
        
        console.log('[DEMO] Training model with ecosystem...');
        
        // Train model with ecosystem
        const trainingResult = await ecosystem.trainModelWithEcosystem(
            customModel.id,
            testData.trainingData,
            { epochs: 10, batchSize: 16 }
        );
        
        console.log('[DEMO] Analyzing model with ecosystem...');
        
        // Analyze model with ecosystem
        const analysisResult = await ecosystem.analyzeModelWithEcosystem(customModel.id);
        
        console.log('[DEMO] Generating code with ecosystem...');
        
        // Generate code with ecosystem
        const codeResult = await ecosystem.generateCodeWithEcosystem(
            "Create a function that calculates the factorial of a number",
            { language: "javascript", style: "functional" }
        );
        
        console.log('[DEMO] Building model from scratch...');
        
        // Build model from scratch
        const scratchModel = await ecosystem.buildModelFromScratch({
            name: "ScratchModel",
            type: "transformer",
            purpose: "general purpose",
            spaceRequirement: 50 * 1024 * 1024 * 1024,  // 50GB
            layers: 25,
            parameters: 12500000000,  // 12.5B parameters
            baseLayerSize: 1024
        });
        
        // Get ecosystem statistics
        const ecosystemStats = ecosystem.getEcosystemStatistics();
        
        console.log('[DEMO] Ecosystem Statistics:');
        console.log(JSON.stringify(ecosystemStats, null, 2));
        
        return {
            success: true,
            customModel: customModel,
            trainingResult: trainingResult,
            analysisResult: analysisResult,
            codeResult: codeResult,
            scratchModel: scratchModel,
            ecosystemStats: ecosystemStats
        };
        
    } catch (error) {
        console.error('[DEMO] Unified AI Ecosystem demonstration failed:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

demonstrateUnifiedEcosystem().then(result => {
    console.log('[DEMO] Unified AI Ecosystem demonstration completed');
    console.log('Result:', JSON.stringify(result, null, 2));
}).catch(error => {
    console.error('[DEMO] Unified AI Ecosystem demonstration error:', error);
});
