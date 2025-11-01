/**
 * MyCopilot-IDE Custom ML Framework - Main Framework
 * Complete machine learning framework for code understanding and generation
 */

const { Tensor, TensorOps } = require('./tensor-operations');
const { DenseLayer, DropoutLayer, ActivationFunctions, LossFunctions, Optimizers } = require('./neural-layers');
const { NeuralNetwork, TrainingUtils } = require('./training-loop');
const { ModelSerializer } = require('./model-serialization');
const { InferenceEngine } = require('./inference-engine');

class MyCopilotMLFramework {
    constructor() {
        console.log('[ML FRAMEWORK] Initializing MyCopilot-IDE ML Framework...');
        
        this.modelSerializer = new ModelSerializer();
        this.inferenceEngine = new InferenceEngine();
        this.trainingUtils = TrainingUtils;
        
        // Framework capabilities
        this.capabilities = {
            tensorOperations: true,
            neuralNetworks: true,
            training: true,
            inference: true,
            modelSerialization: true,
            codeUnderstanding: false, // Will be enabled after training
            codeGeneration: false    // Will be enabled after training
        };
        
        console.log('[ML FRAMEWORK] Framework initialized successfully');
    }

    // Create a new neural network
    createNetwork(config = {}) {
        const network = new NeuralNetwork();
        
        // Set default configuration
        const defaultConfig = {
            lossFunction: 'mse',
            optimizer: 'adam',
            learningRate: 0.001
        };
        
        const finalConfig = { ...defaultConfig, ...config };
        
        // Set optimizer
        switch (finalConfig.optimizer) {
            case 'sgd':
                network.setOptimizer(Optimizers.sgd(finalConfig.learningRate));
                break;
            case 'adam':
                network.setOptimizer(Optimizers.adam(finalConfig.learningRate));
                break;
            default:
                network.setOptimizer(Optimizers.adam(finalConfig.learningRate));
        }
        
        network.setLossFunction(finalConfig.lossFunction);
        
        return network;
    }

    // Build a simple feedforward network
    buildFeedforwardNetwork(inputSize, hiddenSizes, outputSize, activation = 'relu', dropoutRate = 0.0) {
        console.log(`[ML FRAMEWORK] Building feedforward network: ${inputSize} -> ${hiddenSizes.join(' -> ')} -> ${outputSize}`);
        
        const network = this.createNetwork();
        
        // Input layer
        let currentSize = inputSize;
        
        // Hidden layers
        for (const hiddenSize of hiddenSizes) {
            network.addLayer(new DenseLayer(currentSize, hiddenSize, activation));
            
            if (dropoutRate > 0) {
                network.addLayer(new DropoutLayer(dropoutRate));
            }
            
            currentSize = hiddenSize;
        }
        
        // Output layer
        const outputActivation = outputSize === 1 ? 'linear' : 'softmax';
        network.addLayer(new DenseLayer(currentSize, outputSize, outputActivation));
        
        console.log(`[ML FRAMEWORK] Network built with ${network.layers.length} layers`);
        console.log(network.getSummary());
        
        return network;
    }

    // Train a model
    trainModel(model, trainingData, config = {}) {
        console.log('[ML FRAMEWORK] Starting model training...');
        
        const defaultConfig = {
            epochs: 100,
            batchSize: 32,
            validationSplit: 0.2,
            verbose: true
        };
        
        const finalConfig = { ...defaultConfig, ...config };
        
        // Prepare data
        const { inputs, targets } = this.prepareTrainingData(trainingData);
        
        // Split data
        const split = this.trainingUtils.trainTestSplit(inputs, targets, finalConfig.validationSplit);
        
        // Train model
        const history = model.train(
            split.trainInputs,
            split.trainTargets,
            finalConfig.epochs,
            finalConfig.batchSize,
            { inputs: split.testInputs, targets: split.testTargets },
            finalConfig.verbose
        );
        
        console.log('[ML FRAMEWORK] Training completed');
        
        return {
            model: model,
            history: history,
            testData: { inputs: split.testInputs, targets: split.testTargets }
        };
    }

    // Prepare training data
    prepareTrainingData(data) {
        if (Array.isArray(data) && data.length === 2) {
            // Data is [inputs, targets]
            return {
                inputs: Array.isArray(data[0]) ? this.trainingUtils.toTensors(data[0]) : data[0],
                targets: Array.isArray(data[1]) ? this.trainingUtils.toTensors(data[1]) : data[1]
            };
        } else if (data.inputs && data.targets) {
            // Data is {inputs, targets}
            return {
                inputs: Array.isArray(data.inputs) ? this.trainingUtils.toTensors(data.inputs) : data.inputs,
                targets: Array.isArray(data.targets) ? this.trainingUtils.toTensors(data.targets) : data.targets
            };
        } else {
            throw new Error('Invalid training data format');
        }
    }

    // Save trained model
    saveModel(model, modelName, metadata = {}) {
        console.log(`[ML FRAMEWORK] Saving model: ${modelName}`);
        
        const modelMetadata = {
            framework: 'MyCopilot-IDE-ML',
            version: '1.0.0',
            ...metadata
        };
        
        return this.modelSerializer.saveModel(model, modelName, modelMetadata);
    }

    // Load trained model
    loadModel(modelName) {
        console.log(`[ML FRAMEWORK] Loading model: ${modelName}`);
        return this.modelSerializer.loadModel(modelName);
    }

    // Run inference
    predict(modelName, input) {
        return this.inferenceEngine.predict(modelName, input);
    }

    // Batch inference
    predictBatch(modelName, inputs, batchSize = 32) {
        return this.inferenceEngine.predictBatch(modelName, inputs, batchSize);
    }

    // Create a code understanding model
    createCodeUnderstandingModel(vocabSize, embeddingSize = 128, hiddenSize = 256) {
        console.log('[ML FRAMEWORK] Creating code understanding model...');
        
        const model = this.buildFeedforwardNetwork(
            vocabSize,
            [embeddingSize, hiddenSize, hiddenSize],
            vocabSize,
            'relu',
            0.2
        );
        
        // Enable code understanding capability
        this.capabilities.codeUnderstanding = true;
        
        console.log('[ML FRAMEWORK] Code understanding model created');
        return model;
    }

    // Create a code generation model
    createCodeGenerationModel(vocabSize, embeddingSize = 256, hiddenSize = 512) {
        console.log('[ML FRAMEWORK] Creating code generation model...');
        
        const model = this.buildFeedforwardNetwork(
            vocabSize,
            [embeddingSize, hiddenSize, hiddenSize, hiddenSize],
            vocabSize,
            'relu',
            0.3
        );
        
        // Enable code generation capability
        this.capabilities.codeGeneration = true;
        
        console.log('[ML FRAMEWORK] Code generation model created');
        return model;
    }

    // Train on codebase data
    trainOnCodebase(model, codebaseData, config = {}) {
        console.log('[ML FRAMEWORK] Training on codebase data...');
        
        const defaultConfig = {
            epochs: 50,
            batchSize: 16,
            learningRate: 0.001,
            validationSplit: 0.1
        };
        
        const finalConfig = { ...defaultConfig, ...config };
        
        // Process codebase data
        const trainingPairs = this.processCodebaseData(codebaseData);
        
        // Convert to training format
        const inputs = trainingPairs.map(pair => pair.input);
        const targets = trainingPairs.map(pair => pair.target);
        const processedData = { inputs, targets };
        
        // Train model
        const result = this.trainModel(model, processedData, finalConfig);
        
        console.log('[ML FRAMEWORK] Codebase training completed');
        return result;
    }

    // Process codebase data for training
    processCodebaseData(codebaseData) {
        console.log('[ML FRAMEWORK] Processing codebase data...');
        
        // Simple tokenization (can be enhanced)
        const tokenizedData = this.tokenizeCodebase(codebaseData);
        
        // Create training pairs
        const trainingPairs = this.createTrainingPairs(tokenizedData);
        
        console.log(`[ML FRAMEWORK] Processed ${trainingPairs.length} training pairs`);
        return trainingPairs;
    }

    // Simple tokenization
    tokenizeCodebase(codebaseData) {
        const tokens = new Set();
        const tokenizedFiles = [];
        
        for (const file of codebaseData) {
            const fileTokens = this.tokenizeFile(file.content);
            tokens.add(...fileTokens);
            tokenizedFiles.push({
                path: file.path,
                tokens: fileTokens
            });
        }
        
        const vocab = Array.from(tokens);
        const vocabMap = new Map(vocab.map((token, index) => [token, index]));
        
        return {
            vocab: vocab,
            vocabMap: vocabMap,
            files: tokenizedFiles
        };
    }

    // Tokenize a single file
    tokenizeFile(content) {
        // Simple tokenization - split on whitespace and punctuation
        return content
            .replace(/[^\w\s]/g, ' $& ')
            .split(/\s+/)
            .filter(token => token.length > 0);
    }

    // Create training pairs from tokenized data
    createTrainingPairs(tokenizedData) {
        const pairs = [];
        const { vocabMap } = tokenizedData;
        
        for (const file of tokenizedData.files) {
            const tokens = file.tokens;
            
            // Create sliding window pairs
            for (let i = 0; i < tokens.length - 1; i++) {
                const input = this.tokenToVector(tokens[i], vocabMap);
                const target = this.tokenToVector(tokens[i + 1], vocabMap);
                
                pairs.push({ input, target });
            }
        }
        
        return pairs;
    }

    // Convert token to one-hot vector
    tokenToVector(token, vocabMap) {
        const vocabSize = vocabMap.size;
        const vector = new Array(vocabSize).fill(0);
        
        if (vocabMap.has(token)) {
            vector[vocabMap.get(token)] = 1;
        }
        
        // Return as 2D tensor [1, vocabSize]
        return new Tensor([vector], [1, vocabSize]);
    }

    // Get framework status
    getStatus() {
        return {
            capabilities: this.capabilities,
            loadedModels: this.inferenceEngine.getLoadedModels().length,
            performance: this.inferenceEngine.getPerformanceStats(),
            memory: this.inferenceEngine.getMemoryUsage()
        };
    }

    // List available models
    listModels() {
        return this.modelSerializer.listModels();
    }

    // Benchmark framework
    benchmark() {
        console.log('[ML FRAMEWORK] Running framework benchmark...');
        
        // Create a simple test model
        const testModel = this.buildFeedforwardNetwork(10, [20, 10], 5);
        
        // Generate test data
        const testInputs = Array.from({ length: 100 }, () => TensorOps.random([1, 10]));
        const testTargets = Array.from({ length: 100 }, () => TensorOps.random([1, 5]));
        
        // Train for a few epochs
        const startTime = Date.now();
        const result = this.trainModel(testModel, { inputs: testInputs, targets: testTargets }, {
            epochs: 10,
            verbose: false
        });
        const trainingTime = Date.now() - startTime;
        
        // Test inference
        const inferenceStart = Date.now();
        for (let i = 0; i < 100; i++) {
            testModel.forward(testInputs[i]);
        }
        const inferenceTime = Date.now() - inferenceStart;
        
        const benchmark = {
            trainingTime: trainingTime,
            inferenceTime: inferenceTime,
            averageInferenceTime: inferenceTime / 100,
            throughput: 100 / (inferenceTime / 1000)
        };
        
        console.log('[ML FRAMEWORK] Benchmark completed:');
        console.log(`  Training time: ${trainingTime}ms`);
        console.log(`  Inference time: ${inferenceTime}ms (${benchmark.averageInferenceTime.toFixed(2)}ms per sample)`);
        console.log(`  Throughput: ${benchmark.throughput.toFixed(2)} inferences/sec`);
        
        return benchmark;
    }

    // Cleanup
    cleanup() {
        console.log('[ML FRAMEWORK] Cleaning up framework...');
        
        this.inferenceEngine.clearCache();
        this.inferenceEngine.optimize();
        
        console.log('[ML FRAMEWORK] Cleanup completed');
    }
}

module.exports = {
    MyCopilotMLFramework,
    Tensor,
    TensorOps,
    DenseLayer,
    DropoutLayer,
    ActivationFunctions,
    LossFunctions,
    Optimizers,
    NeuralNetwork,
    TrainingUtils,
    ModelSerializer,
    InferenceEngine
};
