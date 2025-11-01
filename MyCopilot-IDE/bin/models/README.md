# Custom AI Models Directory

This directory is where you can place your custom trained AI models for use with the embedded AI system.

## Supported Model Formats

The embedded AI system supports the following model formats:

### 1. GGUF Format (.gguf)
- **Best for**: Llama-based models, CodeLlama, etc.
- **Example**: `custom-coding-model.gguf`
- **Usage**: Place your GGUF model files here

### 2. Binary Format (.bin)
- **Best for**: Llama models in binary format
- **Example**: `my-agentic-model.bin`
- **Usage**: Place your binary model files here

### 3. SafeTensors Format (.safetensors)
- **Best for**: Hugging Face Transformers models
- **Example**: `specialized-coder.safetensors`
- **Usage**: Place your SafeTensors model files here

### 4. PyTorch Format (.pt, .pth)
- **Best for**: Custom PyTorch models
- **Example**: `my-pytorch-model.pt`
- **Usage**: Place your PyTorch model files here

### 5. ONNX Format (.onnx)
- **Best for**: Optimized inference models
- **Example**: `lightweight-coder.onnx`
- **Usage**: Place your ONNX model files here

## How to Use Your Custom Models

1. **Place your model files** in this `models/` directory
2. **Launch the IDE** using `Launch-Embedded-AI-IDE.bat`
3. **The system will automatically detect** your models on startup
4. **The AI assistant will use your custom model** for responses

## Model Naming Convention

Use descriptive names for your models:
- `custom-coding-model.gguf` - Your custom coding assistant
- `my-agentic-model.bin` - Your agentic AI model
- `specialized-coder.safetensors` - Specialized coding model
- `lightweight-coder.onnx` - Lightweight, fast model

## Features

- **No External Dependencies**: Models run entirely within the IDE
- **Automatic Detection**: System finds and loads your models automatically
- **Fallback Support**: Built-in AI if custom models fail to load
- **Multiple Formats**: Support for all major model formats
- **Real-time Inference**: Fast responses using your custom models

## Example Model Files

The system will look for these example models (you can replace with your own):
- `custom-coding-model.gguf` (7B parameters)
- `my-agentic-model.bin` (13B parameters)
- `lightweight-coder.onnx` (3B parameters)
- `specialized-coder.safetensors` (7B parameters)

## Troubleshooting

If your models don't load:
1. Check the file format is supported
2. Ensure the model file is not corrupted
3. Check the console for error messages
4. The system will fall back to built-in AI if needed

## Performance Notes

- Larger models (13B+) may take longer to load
- ONNX models typically load fastest
- GGUF models offer good balance of size and performance
- The system caches loaded models for faster subsequent use

---

**Ready to use your custom models!** Just place them in this directory and launch the IDE.
