/**
 * MyCopilot-IDE Custom ML Framework - Inference Engine
 * High-performance inference system for trained models
 */

const { Tensor, TensorOps } = require('./tensor-operations');
const { ModelSerializer } = require('./model-serialization');

class InferenceEngine {
    constructor() {
        this.loadedModels = new Map();
        this.modelSerializer = new ModelSerializer();
        this.inferenceCache = new Map();
        this.performanceStats = {
            totalInferences: 0,
            totalTime: 0,
            averageTime: 0,
            cacheHits: 0,
            cacheMisses: 0
        };
    }

    // Load model for inference
    loadModel(modelName, cacheKey = null) {
        const cacheKeyToUse = cacheKey || modelName;
        
        if (this.loadedModels.has(cacheKeyToUse)) {
            console.log(`[INFERENCE ENGINE] Model already loaded: ${modelName}`);
            return this.loadedModels.get(cacheKeyToUse);
        }

        try {
            console.log(`[INFERENCE ENGINE] Loading model: ${modelName}`);
            const model = this.modelSerializer.loadModel(modelName);
            
            // Set model to inference mode (disable dropout, etc.)
            model.setTrainingMode(false);
            
            this.loadedModels.set(cacheKeyToUse, model);
            console.log(`[INFERENCE ENGINE] Model loaded successfully: ${modelName}`);
            
            return model;
        } catch (error) {
            console.error(`[INFERENCE ENGINE] Error loading model: ${error.message}`);
            throw error;
        }
    }

    // Unload model from memory
    unloadModel(modelName, cacheKey = null) {
        const cacheKeyToUse = cacheKey || modelName;
        
        if (this.loadedModels.has(cacheKeyToUse)) {
            this.loadedModels.delete(cacheKeyToUse);
            console.log(`[INFERENCE ENGINE] Model unloaded: ${modelName}`);
            return true;
        }
        
        return false;
    }

    // Single inference
    predict(modelName, input, cacheKey = null) {
        const startTime = Date.now();
        const cacheKeyToUse = cacheKey || modelName;
        
        // Check cache first
        const inputHash = this.hashInput(input);
        const cacheEntry = `${cacheKeyToUse}_${inputHash}`;
        
        if (this.inferenceCache.has(cacheEntry)) {
            this.performanceStats.cacheHits++;
            const cached = this.inferenceCache.get(cacheEntry);
            console.log(`[INFERENCE ENGINE] Cache hit for ${modelName}`);
            return cached;
        }
        
        this.performanceStats.cacheMisses++;
        
        try {
            // Load model if not already loaded
            const model = this.loadModel(modelName, cacheKeyToUse);
            
            // Convert input to tensor if needed
            const inputTensor = this.prepareInput(input);
            
            // Run inference
            const prediction = model.forward(inputTensor);
            
            // Convert output to usable format
            const result = this.processOutput(prediction, model);
            
            // Cache result
            this.inferenceCache.set(cacheEntry, result);
            
            // Update performance stats
            const inferenceTime = Date.now() - startTime;
            this.updatePerformanceStats(inferenceTime);
            
            console.log(`[INFERENCE ENGINE] Inference completed in ${inferenceTime}ms`);
            
            return result;
        } catch (error) {
            console.error(`[INFERENCE ENGINE] Error during inference: ${error.message}`);
            throw error;
        }
    }

    // Batch inference
    predictBatch(modelName, inputs, batchSize = 32, cacheKey = null) {
        const startTime = Date.now();
        const results = [];
        
        console.log(`[INFERENCE ENGINE] Starting batch inference: ${inputs.length} samples`);
        
        for (let i = 0; i < inputs.length; i += batchSize) {
            const batchEnd = Math.min(i + batchSize, inputs.length);
            const batch = inputs.slice(i, batchEnd);
            
            console.log(`[INFERENCE ENGINE] Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(inputs.length / batchSize)}`);
            
            for (const input of batch) {
                const result = this.predict(modelName, input, cacheKey);
                results.push(result);
            }
        }
        
        const totalTime = Date.now() - startTime;
        console.log(`[INFERENCE ENGINE] Batch inference completed in ${totalTime}ms (${(totalTime / inputs.length).toFixed(2)}ms per sample)`);
        
        return results;
    }

    // Prepare input for model
    prepareInput(input) {
        if (input instanceof Tensor) {
            return input;
        } else if (Array.isArray(input)) {
            return new Tensor(input);
        } else if (typeof input === 'number') {
            return new Tensor([input]);
        } else {
            throw new Error(`Unsupported input type: ${typeof input}`);
        }
    }

    // Process model output
    processOutput(output, model) {
        if (model.lossFunction === 'crossentropy') {
            // Classification - return probabilities and predicted class
            const probabilities = output.toArray();
            const predictedClass = this.getPredictedClass(output);
            const confidence = probabilities[predictedClass];
            
            return {
                type: 'classification',
                probabilities: probabilities,
                predictedClass: predictedClass,
                confidence: confidence,
                raw: output
            };
        } else {
            // Regression - return raw values
            const values = output.toArray();
            
            return {
                type: 'regression',
                values: values,
                raw: output
            };
        }
    }

    // Get predicted class from output
    getPredictedClass(output) {
        let maxIndex = 0;
        let maxValue = output.data[0];
        
        for (let i = 1; i < output.size; i++) {
            if (output.data[i] > maxValue) {
                maxValue = output.data[i];
                maxIndex = i;
            }
        }
        
        return maxIndex;
    }

    // Hash input for caching
    hashInput(input) {
        if (input instanceof Tensor) {
            return this.hashArray(input.data);
        } else if (Array.isArray(input)) {
            return this.hashArray(input);
        } else {
            return input.toString();
        }
    }

    // Simple hash function for arrays
    hashArray(arr) {
        let hash = 0;
        for (let i = 0; i < arr.length; i++) {
            const char = arr[i].toString();
            for (let j = 0; j < char.length; j++) {
                const code = char.charCodeAt(j);
                hash = ((hash << 5) - hash) + code;
                hash = hash & hash; // Convert to 32-bit integer
            }
        }
        return hash.toString();
    }

    // Update performance statistics
    updatePerformanceStats(inferenceTime) {
        this.performanceStats.totalInferences++;
        this.performanceStats.totalTime += inferenceTime;
        this.performanceStats.averageTime = this.performanceStats.totalTime / this.performanceStats.totalInferences;
    }

    // Get performance statistics
    getPerformanceStats() {
        return {
            ...this.performanceStats,
            cacheHitRate: this.performanceStats.cacheHits / (this.performanceStats.cacheHits + this.performanceStats.cacheMisses),
            loadedModels: this.loadedModels.size,
            cacheSize: this.inferenceCache.size
        };
    }

    // Clear inference cache
    clearCache() {
        this.inferenceCache.clear();
        console.log(`[INFERENCE ENGINE] Cache cleared`);
    }

    // Warm up model (run dummy inference)
    warmupModel(modelName, inputShape, cacheKey = null) {
        console.log(`[INFERENCE ENGINE] Warming up model: ${modelName}`);
        
        try {
            // Create dummy input
            const dummyInput = TensorOps.random(inputShape);
            
            // Run inference
            this.predict(modelName, dummyInput, cacheKey);
            
            console.log(`[INFERENCE ENGINE] Model warmed up: ${modelName}`);
            return true;
        } catch (error) {
            console.error(`[INFERENCE ENGINE] Error warming up model: ${error.message}`);
            return false;
        }
    }

    // Benchmark model performance
    benchmarkModel(modelName, testInputs, iterations = 100, cacheKey = null) {
        console.log(`[INFERENCE ENGINE] Benchmarking model: ${modelName} (${iterations} iterations)`);
        
        const times = [];
        const dummyInput = testInputs[0] || TensorOps.random([1, 10]);
        
        // Warm up
        this.predict(modelName, dummyInput, cacheKey);
        
        // Benchmark
        for (let i = 0; i < iterations; i++) {
            const startTime = Date.now();
            this.predict(modelName, dummyInput, cacheKey);
            const endTime = Date.now();
            times.push(endTime - startTime);
        }
        
        // Calculate statistics
        const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
        const minTime = Math.min(...times);
        const maxTime = Math.max(...times);
        const stdDev = Math.sqrt(times.reduce((a, b) => a + Math.pow(b - avgTime, 2), 0) / times.length);
        
        const benchmark = {
            modelName: modelName,
            iterations: iterations,
            averageTime: avgTime,
            minTime: minTime,
            maxTime: maxTime,
            stdDev: stdDev,
            throughput: 1000 / avgTime // inferences per second
        };
        
        console.log(`[INFERENCE ENGINE] Benchmark results for ${modelName}:`);
        console.log(`  Average time: ${avgTime.toFixed(2)}ms`);
        console.log(`  Min time: ${minTime}ms`);
        console.log(`  Max time: ${maxTime}ms`);
        console.log(`  Std dev: ${stdDev.toFixed(2)}ms`);
        console.log(`  Throughput: ${benchmark.throughput.toFixed(2)} inferences/sec`);
        
        return benchmark;
    }

    // Get loaded models info
    getLoadedModels() {
        const models = [];
        for (const [name, model] of this.loadedModels) {
            models.push({
                name: name,
                summary: model.getSummary(),
                layers: model.layers.length,
                lossFunction: model.lossFunction
            });
        }
        return models;
    }

    // Preload multiple models
    preloadModels(modelNames) {
        console.log(`[INFERENCE ENGINE] Preloading ${modelNames.length} models...`);
        
        const results = [];
        for (const modelName of modelNames) {
            try {
                this.loadModel(modelName);
                results.push({ name: modelName, status: 'success' });
            } catch (error) {
                results.push({ name: modelName, status: 'error', error: error.message });
            }
        }
        
        console.log(`[INFERENCE ENGINE] Preloading completed: ${results.filter(r => r.status === 'success').length}/${modelNames.length} successful`);
        return results;
    }

    // Memory management
    getMemoryUsage() {
        const loadedModels = this.loadedModels.size;
        const cacheSize = this.inferenceCache.size;
        
        // Estimate memory usage (rough calculation)
        let estimatedMemory = 0;
        for (const [name, model] of this.loadedModels) {
            for (const layer of model.layers) {
                if (layer.weights) {
                    estimatedMemory += layer.weights.size * 8; // 8 bytes per float64
                }
                if (layer.bias) {
                    estimatedMemory += layer.bias.size * 8;
                }
            }
        }
        
        return {
            loadedModels: loadedModels,
            cacheSize: cacheSize,
            estimatedMemoryMB: (estimatedMemory / (1024 * 1024)).toFixed(2)
        };
    }

    // Cleanup and optimization
    optimize() {
        console.log(`[INFERENCE ENGINE] Optimizing inference engine...`);
        
        // Clear old cache entries (keep only recent ones)
        if (this.inferenceCache.size > 1000) {
            const entries = Array.from(this.inferenceCache.entries());
            const toKeep = entries.slice(-500); // Keep last 500 entries
            this.inferenceCache.clear();
            for (const [key, value] of toKeep) {
                this.inferenceCache.set(key, value);
            }
            console.log(`[INFERENCE ENGINE] Cache optimized: ${entries.length} -> ${toKeep.length} entries`);
        }
        
        // Reset performance stats periodically
        if (this.performanceStats.totalInferences > 10000) {
            this.performanceStats.totalInferences = 0;
            this.performanceStats.totalTime = 0;
            this.performanceStats.averageTime = 0;
            console.log(`[INFERENCE ENGINE] Performance stats reset`);
        }
        
        console.log(`[INFERENCE ENGINE] Optimization completed`);
    }
}

module.exports = { InferenceEngine };
