# Multi-AI Aggregator

A Node.js application that aggregates responses from multiple AI services to provide comprehensive answers to your queries.

## Features

- **Multi-Service Support**: OpenAI, Anthropic Claude, Google Gemini, and Local AI
- **Parallel Processing**: Query multiple services simultaneously
- **Response Comparison**: Compare answers from different AI models
- **Error Handling**: Graceful handling of service unavailability
- **Configurable**: Customizable settings via JSON configuration

## Prerequisites

- Node.js (v14 or higher)
- API keys for the AI services you want to use

## Setup

1. **Install Dependencies** (if needed):
   ```bash
   npm init -y
   npm install
   ```

2. **Set Environment Variables**:
   ```bash
   # For OpenAI
   set OPENAI_API_KEY=your_openai_api_key_here
   
   # For Anthropic
   set ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```

3. **For Local AI (Ollama)**:
   - Install Ollama from https://ollama.ai
   - Pull a model: `ollama pull llama2`
   - Start Ollama service

## Usage

### Basic Usage
```bash
node multi-ai-aggregator.js "Your question here"
```

### Examples
```bash
# Technical question
node multi-ai-aggregator.js "Explain the difference between REST and GraphQL APIs"

# Creative writing
node multi-ai-aggregator.js "Write a short story about a robot learning to paint"

# Code help
node multi-ai-aggregator.js "How do I implement a binary search tree in JavaScript?"
```

## Configuration

Edit `ai-config.json` to customize:
- Service availability
- Model selection
- Timeout settings
- Retry behavior

## Output

The aggregator will:
1. Check service availability
2. Query available services in parallel
3. Display all responses
4. Provide a summary comparison
5. Show success/failure statistics

## Troubleshooting

### Common Issues

1. **"No AI services available"**
   - Check your API keys are set correctly
   - Verify internet connection
   - For local AI, ensure Ollama is running

2. **Service-specific errors**
   - Check API key validity
   - Verify service endpoints are accessible
   - Check rate limits

3. **Timeout errors**
   - Increase timeout in `ai-config.json`
   - Check network connectivity

### Service Status
- ✅ Available: Service is reachable and configured
- ❌ Unavailable: Service is down or not configured
- ⚠️ Error: Service encountered an error

## Development

To extend the aggregator:
1. Add new services in the `services` object
2. Implement query methods following the existing pattern
3. Update the configuration schema
4. Test with various prompts

## License

This project is open source and available under the MIT License.
