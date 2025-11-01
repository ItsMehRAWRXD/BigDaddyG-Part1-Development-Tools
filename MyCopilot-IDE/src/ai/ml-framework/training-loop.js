/**
 * MyCopilot-IDE Custom ML Framework - Training Loop
 * Complete training system with forward/backward propagation
 */

const { Tensor, TensorOps } = require('./tensor-operations');
const { LossFunctions, Optimizers } = require('./neural-layers');

class NeuralNetwork {
    constructor() {
        this.layers = [];
        this.optimizer = null;
        this.lossFunction = 'mse';
        this.trainingHistory = {
            loss: [],
            accuracy: [],
            epoch: []
        };
    }

    addLayer(layer) {
        this.layers.push(layer);
        return this;
    }

    setOptimizer(optimizer) {
        this.optimizer = optimizer;
        return this;
    }

    setLossFunction(lossFunction) {
        this.lossFunction = lossFunction;
        return this;
    }

    // Forward pass through all layers
    forward(input) {
        let current = input;
        for (const layer of this.layers) {
            current = layer.forward(current);
        }
        return current;
    }

    // Backward pass through all layers
    backward(gradient) {
        let current = gradient;
        for (let i = this.layers.length - 1; i >= 0; i--) {
            current = this.layers[i].backward(current);
        }
        return current;
    }

    // Compute loss
    computeLoss(predictions, targets) {
        switch (this.lossFunction) {
            case 'mse':
                return LossFunctions.meanSquaredError(predictions, targets);
            case 'crossentropy':
                return LossFunctions.crossEntropy(predictions, targets);
            default:
                return LossFunctions.meanSquaredError(predictions, targets);
        }
    }

    // Compute loss derivative
    computeLossDerivative(predictions, targets) {
        switch (this.lossFunction) {
            case 'mse':
                return LossFunctions.meanSquaredErrorDerivative(predictions, targets);
            case 'crossentropy':
                return LossFunctions.crossEntropyDerivative(predictions, targets);
            default:
                return LossFunctions.meanSquaredErrorDerivative(predictions, targets);
        }
    }

    // Single training step
    trainStep(input, target) {
        // Forward pass
        const prediction = this.forward(input);
        
        // Compute loss
        const loss = this.computeLoss(prediction, target);
        
        // Backward pass
        const lossGradient = this.computeLossDerivative(prediction, target);
        this.backward(lossGradient);
        
        // Update weights
        if (this.optimizer) {
            for (const layer of this.layers) {
                this.optimizer.update(layer);
            }
        }
        
        return {
            loss: loss.data[0],
            prediction: prediction
        };
    }

    // Train on a batch of data
    trainBatch(inputs, targets, batchSize = 32) {
        const numSamples = inputs.length;
        let totalLoss = 0;
        let correctPredictions = 0;

        for (let i = 0; i < numSamples; i += batchSize) {
            const batchEnd = Math.min(i + batchSize, numSamples);
            const batchInputs = inputs.slice(i, batchEnd);
            const batchTargets = targets.slice(i, batchEnd);

            for (let j = 0; j < batchInputs.length; j++) {
                const input = batchInputs[j];
                const target = batchTargets[j];
                
                const result = this.trainStep(input, target);
                totalLoss += result.loss;
                
                // Calculate accuracy (for classification)
                if (this.lossFunction === 'crossentropy') {
                    const predictedClass = this.getPredictedClass(result.prediction);
                    const actualClass = this.getPredictedClass(target);
                    if (predictedClass === actualClass) {
                        correctPredictions++;
                    }
                }
            }
        }

        const avgLoss = totalLoss / numSamples;
        const accuracy = this.lossFunction === 'crossentropy' ? correctPredictions / numSamples : null;

        return {
            loss: avgLoss,
            accuracy: accuracy
        };
    }

    // Get predicted class from output probabilities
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

    // Full training loop
    train(inputs, targets, epochs = 100, batchSize = 32, validationData = null, verbose = true) {
        console.log(`[TRAINING] Starting training for ${epochs} epochs...`);
        console.log(`[TRAINING] Dataset size: ${inputs.length} samples`);
        console.log(`[TRAINING] Batch size: ${batchSize}`);
        console.log(`[TRAINING] Loss function: ${this.lossFunction}`);
        console.log(`[TRAINING] Optimizer: ${this.optimizer ? this.optimizer.constructor.name : 'None'}`);
        
        const startTime = Date.now();
        
        for (let epoch = 0; epoch < epochs; epoch++) {
            // Shuffle data
            const shuffledData = this.shuffleData(inputs, targets);
            const shuffledInputs = shuffledData.inputs;
            const shuffledTargets = shuffledData.targets;
            
            // Train on batch
            const trainResult = this.trainBatch(shuffledInputs, shuffledTargets, batchSize);
            
            // Validation
            let valResult = null;
            if (validationData) {
                valResult = this.evaluate(validationData.inputs, validationData.targets);
            }
            
            // Store history
            this.trainingHistory.loss.push(trainResult.loss);
            this.trainingHistory.accuracy.push(trainResult.accuracy);
            this.trainingHistory.epoch.push(epoch);
            
            // Log progress
            if (verbose && (epoch % 10 === 0 || epoch === epochs - 1)) {
                const elapsed = (Date.now() - startTime) / 1000;
                let logMessage = `[EPOCH ${epoch + 1}/${epochs}] Loss: ${trainResult.loss.toFixed(6)}`;
                
                if (trainResult.accuracy !== null) {
                    logMessage += `, Accuracy: ${(trainResult.accuracy * 100).toFixed(2)}%`;
                }
                
                if (valResult) {
                    logMessage += `, Val Loss: ${valResult.loss.toFixed(6)}`;
                    if (valResult.accuracy !== null) {
                        logMessage += `, Val Accuracy: ${(valResult.accuracy * 100).toFixed(2)}%`;
                    }
                }
                
                logMessage += `, Time: ${elapsed.toFixed(2)}s`;
                console.log(logMessage);
            }
        }
        
        const totalTime = (Date.now() - startTime) / 1000;
        console.log(`[TRAINING] Training completed in ${totalTime.toFixed(2)} seconds`);
        
        return this.trainingHistory;
    }

    // Evaluate model on test data
    evaluate(inputs, targets) {
        let totalLoss = 0;
        let correctPredictions = 0;
        
        for (let i = 0; i < inputs.length; i++) {
            const prediction = this.forward(inputs[i]);
            const loss = this.computeLoss(prediction, targets[i]);
            totalLoss += loss.data[0];
            
            if (this.lossFunction === 'crossentropy') {
                const predictedClass = this.getPredictedClass(prediction);
                const actualClass = this.getPredictedClass(targets[i]);
                if (predictedClass === actualClass) {
                    correctPredictions++;
                }
            }
        }
        
        const avgLoss = totalLoss / inputs.length;
        const accuracy = this.lossFunction === 'crossentropy' ? correctPredictions / inputs.length : null;
        
        return {
            loss: avgLoss,
            accuracy: accuracy
        };
    }

    // Predict on new data
    predict(inputs) {
        const predictions = [];
        
        for (const input of inputs) {
            const prediction = this.forward(input);
            predictions.push(prediction);
        }
        
        return predictions;
    }

    // Shuffle data for training
    shuffleData(inputs, targets) {
        const indices = Array.from({ length: inputs.length }, (_, i) => i);
        
        // Fisher-Yates shuffle
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        
        const shuffledInputs = indices.map(i => inputs[i]);
        const shuffledTargets = indices.map(i => targets[i]);
        
        return {
            inputs: shuffledInputs,
            targets: shuffledTargets
        };
    }

    // Set training mode for all layers
    setTrainingMode(training) {
        for (const layer of this.layers) {
            if (layer.setTraining) {
                layer.setTraining(training);
            }
        }
    }

    // Get model summary
    getSummary() {
        let totalParams = 0;
        let summary = "Neural Network Summary:\n";
        summary += "=" * 50 + "\n";
        
        for (let i = 0; i < this.layers.length; i++) {
            const layer = this.layers[i];
            let layerParams = 0;
            
            if (layer.weights) {
                layerParams += layer.weights.size;
            }
            if (layer.bias) {
                layerParams += layer.bias.size;
            }
            
            totalParams += layerParams;
            
            summary += `Layer ${i + 1}: ${layer.constructor.name}\n`;
            if (layer.weights) {
                summary += `  Weights: ${layer.weights.shape.join(' x ')}\n`;
            }
            if (layer.bias) {
                summary += `  Bias: ${layer.bias.shape.join(' x ')}\n`;
            }
            summary += `  Parameters: ${layerParams}\n\n`;
        }
        
        summary += `Total Parameters: ${totalParams}\n`;
        summary += `Loss Function: ${this.lossFunction}\n`;
        summary += `Optimizer: ${this.optimizer ? this.optimizer.constructor.name : 'None'}\n`;
        
        return summary;
    }
}

// Training utilities
class TrainingUtils {
    // Convert data to tensors
    static toTensors(data) {
        if (Array.isArray(data[0])) {
            // 2D array - convert each row to tensor
            return data.map(row => new Tensor(row));
        } else {
            // 1D array - convert to tensor
            return new Tensor(data);
        }
    }

    // One-hot encode labels
    static oneHotEncode(labels, numClasses) {
        const encoded = [];
        for (const label of labels) {
            const oneHot = new Array(numClasses).fill(0);
            oneHot[label] = 1;
            encoded.push(new Tensor(oneHot));
        }
        return encoded;
    }

    // Normalize data
    static normalize(data, mean = null, std = null) {
        if (mean === null || std === null) {
            // Calculate mean and std
            const flatData = data.flat();
            mean = flatData.reduce((a, b) => a + b, 0) / flatData.length;
            std = Math.sqrt(flatData.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / flatData.length);
        }
        
        return {
            normalized: data.map(row => row.map(val => (val - mean) / std)),
            mean: mean,
            std: std
        };
    }

    // Split data into train/validation sets
    static trainTestSplit(inputs, targets, testSize = 0.2) {
        const numSamples = inputs.length;
        const numTest = Math.floor(numSamples * testSize);
        const numTrain = numSamples - numTest;
        
        // Shuffle indices
        const indices = Array.from({ length: numSamples }, (_, i) => i);
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        
        const trainIndices = indices.slice(0, numTrain);
        const testIndices = indices.slice(numTrain);
        
        return {
            trainInputs: trainIndices.map(i => inputs[i]),
            trainTargets: trainIndices.map(i => targets[i]),
            testInputs: testIndices.map(i => inputs[i]),
            testTargets: testIndices.map(i => targets[i])
        };
    }
}

module.exports = {
    NeuralNetwork,
    TrainingUtils,
    Optimizers
};
