/**
 * MyCopilot-IDE Custom ML Framework - Model Serialization
 * Save and load trained models to/from disk
 */

const fs = require('fs');
const path = require('path');
const { Tensor } = require('./tensor-operations');
const { DenseLayer, DropoutLayer } = require('./neural-layers');

class ModelSerializer {
    constructor() {
        this.modelDirectory = path.join(__dirname, '..', '..', 'models');
        this.ensureModelDirectory();
    }

    ensureModelDirectory() {
        if (!fs.existsSync(this.modelDirectory)) {
            fs.mkdirSync(this.modelDirectory, { recursive: true });
        }
    }

    // Save model to disk
    saveModel(model, modelName, metadata = {}) {
        const modelPath = path.join(this.modelDirectory, `${modelName}.json`);
        const timestamp = new Date().toISOString();
        
        const modelData = {
            metadata: {
                name: modelName,
                timestamp: timestamp,
                version: '1.0.0',
                framework: 'MyCopilot-IDE-ML',
                ...metadata
            },
            architecture: this.serializeArchitecture(model),
            weights: this.serializeWeights(model),
            trainingHistory: model.trainingHistory || {},
            config: {
                lossFunction: model.lossFunction,
                optimizer: this.serializeOptimizer(model.optimizer)
            }
        };

        try {
            fs.writeFileSync(modelPath, JSON.stringify(modelData, null, 2));
            console.log(`[MODEL SERIALIZER] Model saved to: ${modelPath}`);
            return modelPath;
        } catch (error) {
            console.error(`[MODEL SERIALIZER] Error saving model: ${error.message}`);
            throw error;
        }
    }

    // Load model from disk
    loadModel(modelName) {
        const modelPath = path.join(this.modelDirectory, `${modelName}.json`);
        
        if (!fs.existsSync(modelPath)) {
            throw new Error(`Model file not found: ${modelPath}`);
        }

        try {
            const modelData = JSON.parse(fs.readFileSync(modelPath, 'utf8'));
            console.log(`[MODEL SERIALIZER] Loading model: ${modelData.metadata.name}`);
            console.log(`[MODEL SERIALIZER] Created: ${modelData.metadata.timestamp}`);
            console.log(`[MODEL SERIALIZER] Framework: ${modelData.metadata.framework}`);
            
            return this.deserializeModel(modelData);
        } catch (error) {
            console.error(`[MODEL SERIALIZER] Error loading model: ${error.message}`);
            throw error;
        }
    }

    // Serialize model architecture
    serializeArchitecture(model) {
        const architecture = [];
        
        for (const layer of model.layers) {
            const layerData = {
                type: layer.constructor.name,
                config: {}
            };
            
            if (layer instanceof DenseLayer) {
                layerData.config = {
                    inputSize: layer.inputSize,
                    outputSize: layer.outputSize,
                    activation: layer.activation
                };
            } else if (layer instanceof DropoutLayer) {
                layerData.config = {
                    dropoutRate: layer.dropoutRate
                };
            }
            
            architecture.push(layerData);
        }
        
        return architecture;
    }

    // Serialize model weights
    serializeWeights(model) {
        const weights = [];
        
        for (const layer of model.layers) {
            const layerWeights = {};
            
            if (layer.weights) {
                layerWeights.weights = {
                    data: layer.weights.data,
                    shape: layer.weights.shape
                };
            }
            
            if (layer.bias) {
                layerWeights.bias = {
                    data: layer.bias.data,
                    shape: layer.bias.shape
                };
            }
            
            weights.push(layerWeights);
        }
        
        return weights;
    }

    // Serialize optimizer
    serializeOptimizer(optimizer) {
        if (!optimizer) return null;
        
        const optimizerData = {
            type: optimizer.constructor ? optimizer.constructor.name : 'SGD'
        };
        
        if (optimizer.learningRate !== undefined) {
            optimizerData.learningRate = optimizer.learningRate;
        }
        
        if (optimizer.beta1 !== undefined) {
            optimizerData.beta1 = optimizer.beta1;
        }
        
        if (optimizer.beta2 !== undefined) {
            optimizerData.beta2 = optimizer.beta2;
        }
        
        if (optimizer.epsilon !== undefined) {
            optimizerData.epsilon = optimizer.epsilon;
        }
        
        return optimizerData;
    }

    // Deserialize model from data
    deserializeModel(modelData) {
        const { NeuralNetwork } = require('./training-loop');
        const { Optimizers } = require('./neural-layers');
        
        const model = new NeuralNetwork();
        
        // Recreate architecture
        for (const layerData of modelData.architecture) {
            let layer;
            
            switch (layerData.type) {
                case 'DenseLayer':
                    layer = new DenseLayer(
                        layerData.config.inputSize,
                        layerData.config.outputSize,
                        layerData.config.activation
                    );
                    break;
                case 'DropoutLayer':
                    layer = new DropoutLayer(layerData.config.dropoutRate);
                    break;
                default:
                    console.warn(`[MODEL SERIALIZER] Unknown layer type: ${layerData.type}`);
                    continue;
            }
            
            model.addLayer(layer);
        }
        
        // Restore weights
        for (let i = 0; i < model.layers.length && i < modelData.weights.length; i++) {
            const layer = model.layers[i];
            const layerWeights = modelData.weights[i];
            
            if (layerWeights.weights) {
                layer.weights = new Tensor(
                    layerWeights.weights.data,
                    layerWeights.weights.shape
                );
            }
            
            if (layerWeights.bias) {
                layer.bias = new Tensor(
                    layerWeights.bias.data,
                    layerWeights.bias.shape
                );
            }
        }
        
        // Restore configuration
        model.setLossFunction(modelData.config.lossFunction);
        
        if (modelData.config.optimizer) {
            const optimizerConfig = modelData.config.optimizer;
            let optimizer;
            
            switch (optimizerConfig.type) {
                case 'SGD':
                    optimizer = Optimizers.sgd(optimizerConfig.learningRate);
                    break;
                case 'Adam':
                    optimizer = Optimizers.adam(
                        optimizerConfig.learningRate,
                        optimizerConfig.beta1,
                        optimizerConfig.beta2,
                        optimizerConfig.epsilon
                    );
                    break;
                default:
                    console.warn(`[MODEL SERIALIZER] Unknown optimizer type: ${optimizerConfig.type}`);
                    optimizer = Optimizers.sgd(0.01);
            }
            
            model.setOptimizer(optimizer);
        }
        
        // Restore training history
        model.trainingHistory = modelData.trainingHistory;
        
        return model;
    }

    // List available models
    listModels() {
        try {
            const files = fs.readdirSync(this.modelDirectory);
            const models = files
                .filter(file => file.endsWith('.json'))
                .map(file => {
                    const modelPath = path.join(this.modelDirectory, file);
                    try {
                        const modelData = JSON.parse(fs.readFileSync(modelPath, 'utf8'));
                        return {
                            name: path.basename(file, '.json'),
                            path: modelPath,
                            metadata: modelData.metadata,
                            size: fs.statSync(modelPath).size
                        };
                    } catch (error) {
                        console.warn(`[MODEL SERIALIZER] Error reading model ${file}: ${error.message}`);
                        return null;
                    }
                })
                .filter(model => model !== null);
            
            return models;
        } catch (error) {
            console.error(`[MODEL SERIALIZER] Error listing models: ${error.message}`);
            return [];
        }
    }

    // Delete model
    deleteModel(modelName) {
        const modelPath = path.join(this.modelDirectory, `${modelName}.json`);
        
        if (!fs.existsSync(modelPath)) {
            throw new Error(`Model file not found: ${modelPath}`);
        }
        
        try {
            fs.unlinkSync(modelPath);
            console.log(`[MODEL SERIALIZER] Model deleted: ${modelName}`);
            return true;
        } catch (error) {
            console.error(`[MODEL SERIALIZER] Error deleting model: ${error.message}`);
            throw error;
        }
    }

    // Get model info
    getModelInfo(modelName) {
        const modelPath = path.join(this.modelDirectory, `${modelName}.json`);
        
        if (!fs.existsSync(modelPath)) {
            throw new Error(`Model file not found: ${modelPath}`);
        }
        
        try {
            const modelData = JSON.parse(fs.readFileSync(modelPath, 'utf8'));
            const stats = fs.statSync(modelPath);
            
            return {
                name: modelName,
                path: modelPath,
                metadata: modelData.metadata,
                architecture: modelData.architecture,
                config: modelData.config,
                size: stats.size,
                created: stats.birthtime,
                modified: stats.mtime,
                trainingHistory: modelData.trainingHistory
            };
        } catch (error) {
            console.error(`[MODEL SERIALIZER] Error getting model info: ${error.message}`);
            throw error;
        }
    }

    // Export model to different formats
    exportModel(modelName, format = 'json') {
        const modelPath = path.join(this.modelDirectory, `${modelName}.json`);
        
        if (!fs.existsSync(modelPath)) {
            throw new Error(`Model file not found: ${modelPath}`);
        }
        
        try {
            const modelData = JSON.parse(fs.readFileSync(modelPath, 'utf8'));
            
            switch (format.toLowerCase()) {
                case 'json':
                    return modelData;
                case 'weights':
                    return modelData.weights;
                case 'architecture':
                    return modelData.architecture;
                case 'config':
                    return modelData.config;
                default:
                    throw new Error(`Unsupported export format: ${format}`);
            }
        } catch (error) {
            console.error(`[MODEL SERIALIZER] Error exporting model: ${error.message}`);
            throw error;
        }
    }

    // Import model from external source
    importModel(modelData, modelName, overwrite = false) {
        const modelPath = path.join(this.modelDirectory, `${modelName}.json`);
        
        if (fs.existsSync(modelPath) && !overwrite) {
            throw new Error(`Model already exists: ${modelName}. Use overwrite=true to replace.`);
        }
        
        try {
            // Validate model data structure
            if (!modelData.architecture || !modelData.weights) {
                throw new Error('Invalid model data: missing architecture or weights');
            }
            
            // Add metadata if not present
            if (!modelData.metadata) {
                modelData.metadata = {
                    name: modelName,
                    timestamp: new Date().toISOString(),
                    version: '1.0.0',
                    framework: 'MyCopilot-IDE-ML'
                };
            }
            
            fs.writeFileSync(modelPath, JSON.stringify(modelData, null, 2));
            console.log(`[MODEL SERIALIZER] Model imported: ${modelName}`);
            return modelPath;
        } catch (error) {
            console.error(`[MODEL SERIALIZER] Error importing model: ${error.message}`);
            throw error;
        }
    }

    // Backup all models
    backupModels(backupPath = null) {
        if (!backupPath) {
            backupPath = path.join(this.modelDirectory, 'backup', `models_backup_${Date.now()}.zip`);
        }
        
        try {
            const models = this.listModels();
            const backupData = {
                timestamp: new Date().toISOString(),
                models: models.map(model => ({
                    name: model.name,
                    data: this.exportModel(model.name)
                }))
            };
            
            const backupDir = path.dirname(backupPath);
            if (!fs.existsSync(backupDir)) {
                fs.mkdirSync(backupDir, { recursive: true });
            }
            
            fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2));
            console.log(`[MODEL SERIALIZER] Models backed up to: ${backupPath}`);
            return backupPath;
        } catch (error) {
            console.error(`[MODEL SERIALIZER] Error backing up models: ${error.message}`);
            throw error;
        }
    }

    // Restore models from backup
    restoreModels(backupPath) {
        if (!fs.existsSync(backupPath)) {
            throw new Error(`Backup file not found: ${backupPath}`);
        }
        
        try {
            const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
            
            for (const modelInfo of backupData.models) {
                this.importModel(modelInfo.data, modelInfo.name, true);
            }
            
            console.log(`[MODEL SERIALIZER] Restored ${backupData.models.length} models from backup`);
            return backupData.models.length;
        } catch (error) {
            console.error(`[MODEL SERIALIZER] Error restoring models: ${error.message}`);
            throw error;
        }
    }
}

module.exports = { ModelSerializer };
