const { ModelCompiler } = require('./src/ai/model-compiler');

async function demonstrateModelCompiler() {
    console.log('[DEMO] Initializing Model Compiler...');
    
    try {
        // Initialize Model Compiler
        const modelCompiler = new ModelCompiler();
        await modelCompiler.initialize();
        
        console.log('[DEMO] Creating sample model for compilation...');
        
        // Create sample model
        const sampleModel = {
            id: 'sample-model-001',
            name: 'SampleModel',
            type: 'transformer',
            purpose: 'demonstration',
            architecture: {
                layers: [
                    { id: 0, type: 'input', size: 1000, activation: 'linear' },
                    { id: 1, type: 'dense', size: 512, activation: 'relu' },
                    { id: 2, type: 'dense', size: 256, activation: 'relu' },
                    { id: 3, type: 'output', size: 100, activation: 'softmax' }
                ],
                parameters: 1000000
            },
            training: {
                epochs: 100,
                batchSize: 32,
                learningRate: 0.001,
                optimizer: 'adam',
                lossFunction: 'crossentropy'
            }
        };
        
        console.log('[DEMO] Compiling model...');
        
        // Compile model
        const compiledModel = await modelCompiler.compileModel(sampleModel);
        
        console.log('[DEMO] Generating executable...');
        
        // Generate executable
        const executable = await modelCompiler.generateExecutable(compiledModel);
        
        console.log('[DEMO] Testing compiled model...');
        
        // Test compiled model
        const testResult = await modelCompiler.testModel(compiledModel, {
            input: [1, 2, 3, 4, 5],
            expectedOutput: [0.1, 0.2, 0.3, 0.4, 0.5]
        });
        
        // Get compiler statistics
        const compilerStats = modelCompiler.getCompilerStatistics();
        
        console.log('[DEMO] Model Compiler Statistics:');
        console.log(JSON.stringify(compilerStats, null, 2));
        
        return {
            success: true,
            compiledModel: compiledModel,
            executable: executable,
            testResult: testResult,
            compilerStats: compilerStats
        };
        
    } catch (error) {
        console.error('[DEMO] Model Compiler demonstration failed:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

demonstrateModelCompiler().then(result => {
    console.log('[DEMO] Model Compiler demonstration completed');
    console.log('Result:', JSON.stringify(result, null, 2));
}).catch(error => {
    console.error('[DEMO] Model Compiler demonstration error:', error);
});
