const { ModelFactory } = require('./src/ai/model-factory');
const fs = require('fs');

async function demonstrateModelFactory() {
    console.log('[DEMO] Initializing Model Factory...');
    
    try {
        // Initialize Model Factory
        const modelFactory = new ModelFactory();
        await modelFactory.initialize();
        
        // Load test data
        const testData = JSON.parse(fs.readFileSync('D:\MyCopilot-IDE\test-data.json', 'utf8'));
        
        console.log('[DEMO] Creating 200GB coding model...');
        
        // Create 200GB coding model
        const codingModel = await modelFactory.createCodingModel(200, {
            name: 'CodingModel200GB',
            layers: 100,
            parameters: 50000000000,
            baseLayerSize: 2048,
            epochs: 1000,
            batchSize: 16
        });
        
        console.log('[DEMO] Creating 100GB language model...');
        
        // Create 100GB language model
        const languageModel = await modelFactory.createLanguageModel(100, {
            name: 'LanguageModel100GB',
            layers: 50,
            parameters: 25000000000,
            baseLayerSize: 1536,
            epochs: 500,
            batchSize: 32
        });
        
        console.log('[DEMO] Creating 50GB image model...');
        
        // Create 50GB image model
        const imageModel = await modelFactory.createImageModel(50, {
            name: 'ImageModel50GB',
            layers: 25,
            parameters: 12500000000,
            baseLayerSize: 1024,
            epochs: 300,
            batchSize: 64
        });
        
        // Get factory statistics
        const stats = modelFactory.getFactoryStatistics();
        
        console.log('[DEMO] Model Factory Statistics:');
        console.log('Total Models:', stats.totalModels);
        console.log('Total Space:', modelFactory.formatBytes(stats.totalSpace));
        console.log('Models:', JSON.stringify(stats.models, null, 2));
        
        return {
            success: true,
            models: [codingModel, languageModel, imageModel],
            statistics: stats
        };
        
    } catch (error) {
        console.error('[DEMO] Model Factory demonstration failed:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

demonstrateModelFactory().then(result => {
    console.log('[DEMO] Model Factory demonstration completed');
    console.log('Result:', JSON.stringify(result, null, 2));
}).catch(error => {
    console.error('[DEMO] Model Factory demonstration error:', error);
});
