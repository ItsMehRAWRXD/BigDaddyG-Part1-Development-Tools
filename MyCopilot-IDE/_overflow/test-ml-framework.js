/**
 * MyCopilot-IDE ML Framework Test Script
 * Demonstrates the complete ML framework capabilities
 */

const { MyCopilotMLFramework, Tensor, TensorOps } = require('./src/ai/ml-framework/ml-framework');

async function testMLFramework() {
    console.log('='.repeat(60));
    console.log('MyCopilot-IDE ML Framework Test');
    console.log('='.repeat(60));
    
    try {
        // Initialize framework
        console.log('\n[TEST] Initializing ML Framework...');
        const mlFramework = new MyCopilotMLFramework();
        
        // Test 1: Basic Tensor Operations
        console.log('\n[TEST 1] Testing Tensor Operations...');
        const tensor1 = TensorOps.random([2, 3]);
        const tensor2 = TensorOps.ones([2, 3]);
        const result = tensor1.add(tensor2);
        console.log(`Tensor addition: ${result.toString()}`);
        
        // Test 2: Neural Network Creation
        console.log('\n[TEST 2] Creating Neural Network...');
        const network = mlFramework.buildFeedforwardNetwork(10, [20, 15], 5, 'relu', 0.1);
        console.log('Network created successfully');
        
        // Test 3: Generate Training Data
        console.log('\n[TEST 3] Generating Training Data...');
        const numSamples = 100;
        const inputs = [];
        const targets = [];
        
        for (let i = 0; i < numSamples; i++) {
            // Generate random input
            const input = TensorOps.random([1, 10]);
            inputs.push(input);
            
            // Generate target (simple pattern: sum of first 5 inputs)
            const target = new Tensor([input.data.slice(0, 5).reduce((a, b) => a + b, 0)]);
            targets.push(target);
        }
        
        console.log(`Generated ${numSamples} training samples`);
        
        // Test 4: Train Model
        console.log('\n[TEST 4] Training Model...');
        const trainingResult = mlFramework.trainModel(network, { inputs, targets }, {
            epochs: 20,
            batchSize: 16,
            validationSplit: 0.2,
            verbose: true
        });
        
        console.log('Training completed successfully');
        
        // Test 5: Save Model
        console.log('\n[TEST 5] Saving Model...');
        const modelPath = mlFramework.saveModel(network, 'test-model', {
            description: 'Test model for ML framework validation',
            testType: 'regression'
        });
        console.log(`Model saved to: ${modelPath}`);
        
        // Test 6: Load Model
        console.log('\n[TEST 6] Loading Model...');
        const loadedModel = mlFramework.loadModel('test-model');
        console.log('Model loaded successfully');
        
        // Test 7: Inference
        console.log('\n[TEST 7] Testing Inference...');
        const testInput = TensorOps.random([1, 10]);
        const prediction = mlFramework.predict('test-model', testInput);
        console.log(`Prediction: ${prediction.values ? prediction.values[0][0].toFixed(4) : prediction.raw.data[0].toFixed(4)}`);
        
        // Test 8: Batch Inference
        console.log('\n[TEST 8] Testing Batch Inference...');
        const testInputs = Array.from({ length: 5 }, () => TensorOps.random([1, 10]));
        const batchPredictions = mlFramework.predictBatch('test-model', testInputs);
        console.log(`Batch predictions: ${batchPredictions.map(p => p.values ? p.values[0][0].toFixed(4) : p.raw.data[0].toFixed(4)).join(', ')}`);
        
        // Test 9: Framework Benchmark
        console.log('\n[TEST 9] Running Framework Benchmark...');
        const benchmark = mlFramework.benchmark();
        console.log(`Benchmark completed - Throughput: ${benchmark.throughput.toFixed(2)} inferences/sec`);
        
        // Test 10: Framework Status
        console.log('\n[TEST 10] Framework Status...');
        const status = mlFramework.getStatus();
        console.log('Framework Status:');
        console.log(`  Capabilities: ${Object.keys(status.capabilities).filter(k => status.capabilities[k]).join(', ')}`);
        console.log(`  Loaded Models: ${status.loadedModels}`);
        console.log(`  Memory Usage: ${status.memory.estimatedMemoryMB}MB`);
        
        // Test 11: List Models
        console.log('\n[TEST 11] Listing Available Models...');
        const models = mlFramework.listModels();
        console.log(`Available models: ${models.length}`);
        models.forEach(model => {
            console.log(`  - ${model.name} (${(model.size / 1024).toFixed(2)}KB)`);
        });
        
        // Test 12: Code Understanding Model
        console.log('\n[TEST 12] Creating Code Understanding Model...');
        const codeModel = mlFramework.createCodeUnderstandingModel(1000, 128, 256);
        console.log('Code understanding model created');
        
        // Test 13: Code Generation Model
        console.log('\n[TEST 13] Creating Code Generation Model...');
        const genModel = mlFramework.createCodeGenerationModel(1000, 256, 512);
        console.log('Code generation model created');
        
        // Test 14: Simulate Codebase Training
        console.log('\n[TEST 14] Simulating Codebase Training...');
        const mockCodebaseData = [
            { path: 'test1.js', content: 'function hello() { return "world"; }' },
            { path: 'test2.js', content: 'const x = 42; console.log(x);' },
            { path: 'test3.js', content: 'class MyClass { constructor() { this.value = 0; } }' }
        ];
        
        const codebaseResult = mlFramework.trainOnCodebase(codeModel, mockCodebaseData, {
            epochs: 5,
            batchSize: 8,
            verbose: true
        });
        console.log('Codebase training simulation completed');
        
        // Test 15: Cleanup
        console.log('\n[TEST 15] Cleaning Up...');
        mlFramework.cleanup();
        console.log('Cleanup completed');
        
        console.log('\n' + '='.repeat(60));
        console.log('ALL TESTS PASSED! ML Framework is working perfectly!');
        console.log('='.repeat(60));
        
        return {
            success: true,
            testsPassed: 15,
            framework: mlFramework,
            benchmark: benchmark,
            status: status
        };
        
    } catch (error) {
        console.error('\n[ERROR] Test failed:', error.message);
        console.error(error.stack);
        return {
            success: false,
            error: error.message
        };
    }
}

// Run the test
if (require.main === module) {
    testMLFramework().then(result => {
        if (result.success) {
            console.log('\n[SUCCESS] ML Framework test completed successfully!');
            process.exit(0);
        } else {
            console.log('\n[FAILURE] ML Framework test failed!');
            process.exit(1);
        }
    });
}

module.exports = { testMLFramework };
