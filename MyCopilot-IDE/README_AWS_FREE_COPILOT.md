# AWS-Free Copilot System

A comprehensive copilot system that works without AWS authentication, supporting multiple AI modes and providing intelligent code assistance.

## Features

### 🚀 Multiple AI Modes
- **Simulated Mode**: Rule-based responses (always works, no external dependencies)
- **Local AI**: Ollama, LM Studio, or other local models
- **OpenAI API**: GPT models via API key
- **Anthropic API**: Claude models via API key
- **Multi-Service**: Aggregates responses from available services

### 💡 Capabilities
- Code generation and completion
- Code analysis and explanation
- Debugging and error fixing
- Performance optimization
- Documentation generation
- Unit test creation
- Best practices guidance

### 🎯 No AWS Required
- Works completely offline with simulated mode
- No AWS authentication needed
- No AWS services required
- Local-first approach

## Installation

### Prerequisites
- Python 3.7+
- Optional: Node.js for local AI models
- Optional: API keys for external services

### Setup
1. Clone or download the files
2. Install Python dependencies:
```bash
pip install requests pyperclip psutil
```

3. For GUI support (optional):
```bash
pip install tkinter
```

## Usage

### 1. GUI Application
```bash
python aws_free_copilot.py
```

**Features:**
- Visual interface with input/output panels
- Mode selection dropdown
- API key configuration
- File loading and clipboard support
- Real-time processing

### 2. Standalone HTML Version
Open `aws_free_copilot_standalone.html` in your browser.

**Features:**
- Works in any modern browser
- No Python installation required
- Local storage for API keys
- Responsive design
- Offline simulated mode

### 3. Command Line Interface
```bash
python aws_free_copilot_cli.py "Generate a Python calculator"
python aws_free_copilot_cli.py "Explain this code" --context "def hello(): print('world')"
python aws_free_copilot_cli.py "Optimize this function" --mode openai --context "your code here"
```

**Options:**
- `--mode`: AI mode (simulated, local, openai, anthropic, multi)
- `--context`: Code context for better responses
- `--language`: Programming language
- `--output`: Save response to file
- `--verbose`: Detailed output

## Configuration

### API Keys
Configure API keys in the GUI or set environment variables:
```bash
export OPENAI_API_KEY="your-openai-key"
export ANTHROPIC_API_KEY="your-anthropic-key"
```

### Local AI Setup
For local AI models (Ollama):
```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull a model
ollama pull llama2

# Start Ollama service
ollama serve
```

## Examples

### Code Generation
```python
# Query: "Generate a Python function to calculate fibonacci numbers"
# Response: Complete Python implementation with documentation
```

### Code Analysis
```python
# Query: "Analyze this code for potential issues"
# Context: "def divide(a, b): return a/b"
# Response: Detailed analysis with error handling suggestions
```

### Debugging
```python
# Query: "Debug this JavaScript function"
# Context: "function process(data) { return data.map(x => x.value); }"
# Response: Debugging suggestions and fixes
```

### Optimization
```python
# Query: "Optimize this algorithm for better performance"
# Context: "Your code here"
# Response: Performance improvements and optimizations
```

## Modes Comparison

| Mode | Pros | Cons | Use Case |
|------|------|------|----------|
| **Simulated** | Always works, fast, offline | Limited creativity | Quick responses, offline work |
| **Local AI** | Private, no API costs | Requires setup, hardware | Privacy-focused development |
| **OpenAI** | High quality, creative | API costs, internet required | Production code assistance |
| **Anthropic** | Excellent reasoning | API costs, internet required | Complex problem solving |
| **Multi** | Best of all services | Slower, more complex | Comprehensive assistance |

## File Structure

```
aws_free_copilot.py              # Main GUI application
aws_free_copilot_cli.py          # Command-line interface
aws_free_copilot_standalone.html # Browser-based version
README_AWS_FREE_COPILOT.md       # This documentation
```

## Advanced Usage

### Custom Prompts
The system supports various task types:
- `code_generation`: Generate new code
- `code_analysis`: Analyze existing code
- `code_debugging`: Debug and fix issues
- `code_optimization`: Optimize performance
- `documentation`: Generate documentation
- `testing`: Create unit tests

### Integration
Integrate with your existing workflow:
```python
from aws_free_copilot import AWSFreeCopilot, CopilotRequest, CopilotMode

copilot = AWSFreeCopilot()
request = CopilotRequest(
    query="Generate a REST API endpoint",
    mode=CopilotMode.SIMULATED
)
response = copilot.process_request(request)
print(response.content)
```

### Batch Processing
Process multiple queries:
```bash
# Process multiple files
for file in *.py; do
    python aws_free_copilot_cli.py "Analyze this code" --context "$(cat $file)" --output "analysis_$file"
done
```

## Troubleshooting

### Common Issues

1. **"No AI services available"**
   - Check API keys are configured
   - Verify internet connection for external APIs
   - Use simulated mode for offline work

2. **Local AI not responding**
   - Ensure Ollama is running: `ollama serve`
   - Check model is installed: `ollama list`
   - Verify URL in configuration

3. **GUI not starting**
   - Install tkinter: `pip install tkinter`
   - Use HTML version as alternative
   - Check Python version compatibility

### Performance Tips

1. **Use simulated mode** for quick responses
2. **Cache API responses** for repeated queries
3. **Use local AI** for privacy-sensitive code
4. **Batch similar queries** to reduce API calls

## Contributing

This is a standalone system that can be extended with:
- Additional AI providers
- New response templates
- Enhanced code analysis
- Custom integrations

## License

This project is provided as-is for educational and development purposes.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the examples
3. Test with simulated mode first
4. Verify your configuration

---

**AWS-Free Copilot** - Intelligent code assistance without AWS dependencies.
