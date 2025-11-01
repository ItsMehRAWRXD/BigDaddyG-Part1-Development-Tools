# LLM Model Sizes - Actual Storage Requirements

## Models to Download (Total: ~150GB)

| Model | Size | Purpose |
|-------|------|---------|
| codellama:34b | ~19GB | Code generation, debugging |
| deepseek-coder:33b | ~18GB | Advanced code completion |
| wizardcoder:34b | ~19GB | Code explanation, refactoring |
| phind-codellama:34b | ~19GB | Code search, documentation |
| starcoder2:15b | ~9GB | Fast code suggestions |
| mistral:7b | ~4GB | General purpose, quick responses |
| llama3:70b | ~40GB | Advanced reasoning (optional) |

**Total: ~128GB** (or ~88GB without llama3:70b)

## Storage Breakdown on 2x 4TB SSDs

### SSD 1 (4TB) - Development Environment
- Portable toolchains (22 languages): ~15GB
- Amazon Q IDE: ~500MB
- Beaconism compiler: ~100MB
- Node.js portable: ~200MB
- Workspace: ~1GB (grows with projects)
- **Total Used: ~17GB**
- **Available: 3.98TB for projects**

### SSD 2 (4TB) - Models + Cache
- LLM Models (7): ~128GB
- Ollama runtime: ~200MB
- LLM Toolchain Compiler: ~100MB
- Compiled binary cache: Starts at 0, grows over time
- Bytecode library: ~5GB (pre-compiled common libraries)
- **Total Used: ~133GB**
- **Available: 3.87TB for compiled cache**

## Cache Growth Over Time

The compiled cache grows as you compile:
- Average binary: 1-10MB
- With 3.87TB available: Can store **387,000 to 3,870,000 binaries**
- Byte-for-byte identical = instant retrieval from cache

## Recommended Model Selection

### Minimal Setup (~50GB):
```bash
ollama pull codellama:13b      # 7GB - Fast, good quality
ollama pull deepseek-coder:6.7b # 4GB - Lightweight
ollama pull mistral:7b          # 4GB - General purpose
```

### Balanced Setup (~90GB):
```bash
ollama pull codellama:34b       # 19GB - Best code quality
ollama pull deepseek-coder:33b  # 18GB - Advanced features
ollama pull starcoder2:15b      # 9GB - Fast suggestions
ollama pull mistral:7b          # 4GB - Quick responses
```

### Maximum Setup (~150GB):
```bash
# All 7 models for maximum capability
# Best offline experience
```

## Download Time Estimates

With 100 Mbps internet:
- Minimal (50GB): ~1.5 hours
- Balanced (90GB): ~2.5 hours
- Maximum (150GB): ~4 hours

With 1 Gbps internet:
- Minimal (50GB): ~10 minutes
- Balanced (90GB): ~15 minutes
- Maximum (150GB): ~25 minutes

## Space After 1 Year of Heavy Use

Assuming you compile 100 unique programs per day:
- 100 programs/day × 365 days = 36,500 programs
- Average 5MB per binary = 182GB used
- **Still have 3.69TB free on SSD 2**

## Conclusion

- Models: ~150GB (one-time download)
- Cache: Grows slowly, 3.87TB available
- You'll likely never fill the cache
- Byte-for-byte reproducibility means same code = cached result
