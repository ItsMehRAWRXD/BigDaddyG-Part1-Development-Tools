/**
 * MyCopilot-IDE Custom ML Framework - Neural Network Layers
 * Implementation of various neural network layers and activation functions
 */

const { Tensor, TensorOps } = require('./tensor-operations');

// Activation Functions
class ActivationFunctions {
    static sigmoid(x) {
        if (x instanceof Tensor) {
            const result = new Array(x.size);
            for (let i = 0; i < x.size; i++) {
                result[i] = 1 / (1 + Math.exp(-x.data[i]));
            }
            return new Tensor(result, x.shape);
        }
        return 1 / (1 + Math.exp(-x));
    }

    static sigmoidDerivative(x) {
        if (x instanceof Tensor) {
            const sigmoidX = this.sigmoid(x);
            return sigmoidX.multiply(sigmoidX.subtract(1).multiply(-1));
        }
        const s = this.sigmoid(x);
        return s * (1 - s);
    }

    static relu(x) {
        if (x instanceof Tensor) {
            const result = new Array(x.size);
            for (let i = 0; i < x.size; i++) {
                result[i] = Math.max(0, x.data[i]);
            }
            return new Tensor(result, x.shape);
        }
        return Math.max(0, x);
    }

    static reluDerivative(x) {
        if (x instanceof Tensor) {
            const result = new Array(x.size);
            for (let i = 0; i < x.size; i++) {
                result[i] = x.data[i] > 0 ? 1 : 0;
            }
            return new Tensor(result, x.shape);
        }
        return x > 0 ? 1 : 0;
    }

    static tanh(x) {
        if (x instanceof Tensor) {
            const result = new Array(x.size);
            for (let i = 0; i < x.size; i++) {
                result[i] = Math.tanh(x.data[i]);
            }
            return new Tensor(result, x.shape);
        }
        return Math.tanh(x);
    }

    static tanhDerivative(x) {
        if (x instanceof Tensor) {
            const tanhX = this.tanh(x);
            return tanhX.multiply(tanhX).subtract(1).multiply(-1);
        }
        const t = this.tanh(x);
        return 1 - t * t;
    }

    static softmax(x) {
        if (x instanceof Tensor) {
            // Find max for numerical stability
            let max = x.data[0];
            for (let i = 1; i < x.size; i++) {
                if (x.data[i] > max) max = x.data[i];
            }

            // Compute exponentials
            const expData = new Array(x.size);
            let sum = 0;
            for (let i = 0; i < x.size; i++) {
                expData[i] = Math.exp(x.data[i] - max);
                sum += expData[i];
            }

            // Normalize
            const result = new Array(x.size);
            for (let i = 0; i < x.size; i++) {
                result[i] = expData[i] / sum;
            }
            return new Tensor(result, x.shape);
        }
        return x; // Single value
    }
}

// Base Layer Class
class Layer {
    constructor() {
        this.weights = null;
        this.bias = null;
        this.input = null;
        this.output = null;
        this.gradients = {
            weights: null,
            bias: null
        };
    }

    forward(input) {
        throw new Error('Forward method must be implemented');
    }

    backward(gradient) {
        throw new Error('Backward method must be implemented');
    }

    updateWeights(learningRate) {
        if (this.gradients.weights && this.weights) {
            this.weights = this.weights.subtract(this.gradients.weights.multiply(learningRate));
        }
        if (this.gradients.bias && this.bias) {
            this.bias = this.bias.subtract(this.gradients.bias.multiply(learningRate));
        }
    }
}

// Dense (Fully Connected) Layer
class DenseLayer extends Layer {
    constructor(inputSize, outputSize, activation = 'relu') {
        super();
        this.inputSize = inputSize;
        this.outputSize = outputSize;
        this.activation = activation;
        
        // Initialize weights using Xavier/Glorot initialization
        const xavier = Math.sqrt(2.0 / (inputSize + outputSize));
        this.weights = TensorOps.random([inputSize, outputSize], -xavier, xavier);
        this.bias = TensorOps.zeros([outputSize]);
    }

    forward(input) {
        this.input = input;
        
        // Linear transformation: output = input * weights + bias
        const matmulResult = input.matmul(this.weights);
        const linearOutput = this.broadcastAdd(matmulResult, this.bias);
        
        // Apply activation function
        switch (this.activation) {
            case 'relu':
                this.output = ActivationFunctions.relu(linearOutput);
                break;
            case 'sigmoid':
                this.output = ActivationFunctions.sigmoid(linearOutput);
                break;
            case 'tanh':
                this.output = ActivationFunctions.tanh(linearOutput);
                break;
            case 'softmax':
                this.output = ActivationFunctions.softmax(linearOutput);
                break;
            case 'linear':
            default:
                this.output = linearOutput;
                break;
        }
        
        return this.output;
    }

    backward(gradient) {
        // Compute activation derivative
        let activationGradient;
        switch (this.activation) {
            case 'relu':
                activationGradient = ActivationFunctions.reluDerivative(this.input.matmul(this.weights).add(this.bias));
                break;
            case 'sigmoid':
                activationGradient = ActivationFunctions.sigmoidDerivative(this.input.matmul(this.weights).add(this.bias));
                break;
            case 'tanh':
                activationGradient = ActivationFunctions.tanhDerivative(this.input.matmul(this.weights).add(this.bias));
                break;
            case 'linear':
            default:
                activationGradient = TensorOps.ones(this.output.shape);
                break;
        }

        // Chain rule: gradient = gradient * activation_derivative
        const chainGradient = gradient.multiply(activationGradient);

        // Compute gradients
        this.gradients.weights = this.input.transpose().matmul(chainGradient);
        this.gradients.bias = chainGradient.sum();

        // Compute gradient for previous layer
        const inputGradient = chainGradient.matmul(this.weights.transpose());
        
        return inputGradient;
    }

    // Broadcast add for bias
    broadcastAdd(matrix, bias) {
        const result = new Array(matrix.size);
        const [rows, cols] = matrix.shape;
        
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                result[i * cols + j] = matrix.data[i * cols + j] + bias.data[j];
            }
        }
        
        return new Tensor(result, matrix.shape);
    }
}

// Dropout Layer
class DropoutLayer extends Layer {
    constructor(dropoutRate = 0.5) {
        super();
        this.dropoutRate = dropoutRate;
        this.mask = null;
        this.training = true;
    }

    forward(input) {
        this.input = input;
        
        if (this.training) {
            // Create dropout mask
            this.mask = new Array(input.size);
            for (let i = 0; i < input.size; i++) {
                this.mask[i] = Math.random() > this.dropoutRate ? 1 : 0;
            }
            this.mask = new Tensor(this.mask, input.shape);
            
            // Apply mask and scale
            this.output = input.multiply(this.mask).divide(1 - this.dropoutRate);
        } else {
            // During inference, no dropout
            this.output = input;
        }
        
        return this.output;
    }

    backward(gradient) {
        if (this.training && this.mask) {
            return gradient.multiply(this.mask).divide(1 - this.dropoutRate);
        }
        return gradient;
    }

    setTraining(training) {
        this.training = training;
    }
}

// Loss Functions
class LossFunctions {
    static meanSquaredError(predictions, targets) {
        const diff = predictions.subtract(targets);
        const squared = diff.multiply(diff);
        return squared.mean();
    }

    static meanSquaredErrorDerivative(predictions, targets) {
        return predictions.subtract(targets).multiply(2).divide(predictions.size);
    }

    static crossEntropy(predictions, targets) {
        // Add small epsilon to avoid log(0)
        const epsilon = 1e-15;
        const clipped = predictions.add(epsilon);
        
        // Compute cross-entropy: -sum(target * log(prediction))
        const logPred = new Array(clipped.size);
        for (let i = 0; i < clipped.size; i++) {
            logPred[i] = Math.log(clipped.data[i]);
        }
        const logPredTensor = new Tensor(logPred, clipped.shape);
        
        const product = targets.multiply(logPredTensor);
        return product.sum().multiply(-1);
    }

    static crossEntropyDerivative(predictions, targets) {
        const epsilon = 1e-15;
        const clipped = predictions.add(epsilon);
        return targets.divide(clipped).multiply(-1);
    }
}

// Optimizers
class Optimizers {
    static sgd(learningRate = 0.01) {
        return {
            learningRate: learningRate,
            update: (layer) => {
                layer.updateWeights(learningRate);
            }
        };
    }

    static adam(learningRate = 0.001, beta1 = 0.9, beta2 = 0.999, epsilon = 1e-8) {
        return {
            learningRate: learningRate,
            beta1: beta1,
            beta2: beta2,
            epsilon: epsilon,
            m: new Map(), // First moment estimates
            v: new Map(), // Second moment estimates
            t: 0, // Time step
            
            update: (layer) => {
                this.t++;
                
                // Initialize moments if not exists
                if (!this.m.has(layer)) {
                    this.m.set(layer, {
                        weights: TensorOps.zeros(layer.weights.shape),
                        bias: TensorOps.zeros(layer.bias.shape)
                    });
                    this.v.set(layer, {
                        weights: TensorOps.zeros(layer.weights.shape),
                        bias: TensorOps.zeros(layer.bias.shape)
                    });
                }
                
                const m = this.m.get(layer);
                const v = this.v.get(layer);
                
                // Update biased first moment estimate
                m.weights = m.weights.multiply(this.beta1).add(layer.gradients.weights.multiply(1 - this.beta1));
                m.bias = m.bias.multiply(this.beta1).add(layer.gradients.bias.multiply(1 - this.beta1));
                
                // Update biased second raw moment estimate
                v.weights = v.weights.multiply(this.beta2).add(layer.gradients.weights.multiply(layer.gradients.weights).multiply(1 - this.beta2));
                v.bias = v.bias.multiply(this.beta2).add(layer.gradients.bias.multiply(layer.gradients.bias).multiply(1 - this.beta2));
                
                // Compute bias-corrected first moment estimate
                const mHatWeights = m.weights.divide(1 - Math.pow(this.beta1, this.t));
                const mHatBias = m.bias.divide(1 - Math.pow(this.beta1, this.t));
                
                // Compute bias-corrected second raw moment estimate
                const vHatWeights = v.weights.divide(1 - Math.pow(this.beta2, this.t));
                const vHatBias = v.bias.divide(1 - Math.pow(this.beta2, this.t));
                
                // Update parameters
                const sqrtVHatWeights = new Array(vHatWeights.size);
                const sqrtVHatBias = new Array(vHatBias.size);
                
                for (let i = 0; i < vHatWeights.size; i++) {
                    sqrtVHatWeights[i] = Math.sqrt(vHatWeights.data[i] + this.epsilon);
                }
                for (let i = 0; i < vHatBias.size; i++) {
                    sqrtVHatBias[i] = Math.sqrt(vHatBias.data[i] + this.epsilon);
                }
                
                const sqrtVHatWeightsTensor = new Tensor(sqrtVHatWeights, vHatWeights.shape);
                const sqrtVHatBiasTensor = new Tensor(sqrtVHatBias, vHatBias.shape);
                
                layer.weights = layer.weights.subtract(mHatWeights.divide(sqrtVHatWeightsTensor).multiply(this.learningRate));
                layer.bias = layer.bias.subtract(mHatBias.divide(sqrtVHatBiasTensor).multiply(this.learningRate));
            }
        };
    }
}

module.exports = {
    Layer,
    DenseLayer,
    DropoutLayer,
    ActivationFunctions,
    LossFunctions,
    Optimizers
};
