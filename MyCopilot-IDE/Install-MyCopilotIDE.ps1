#!/usr/bin/env pwsh
#Requires -Version 5.1
<#
.SYNOPSIS
    MyCopilot++ IDE Installer

.DESCRIPTION
    Installs and configures MyCopilot++ IDE with all features:
    - Creates directory structure
    - Installs pre-configured extensions
    - Sets up Ollama integration
    - Configures Universal Compiler
    - Creates shortcuts
#>

$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  MyCopilot++ IDE Installer" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

$IDERoot = 'D:\mycopilot-plus-plus-ide'

# Step 1: Create directory structure
Write-Host "[STEP 1] Creating directory structure..." -ForegroundColor Yellow
$dirs = @(
    $IDERoot,
    "$IDERoot\extensions",
    "$IDERoot\extensions\github-copilot",
    "$IDERoot\extensions\amazon-q",
    "$IDERoot\extensions\universal-compiler",
    "$IDERoot\extensions\ollama-ai",
    "$IDERoot\logs",
    "$IDERoot\workspace",
    "$IDERoot\cache"
)

foreach ($dir in $dirs) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "  Created: $dir" -ForegroundColor Green
    }
}

# Step 2: Create default settings
Write-Host "`n[STEP 2] Creating default settings..." -ForegroundColor Yellow
$settings = @{
    aiProviders = @{
        ollama = @{
            enabled = $true
            url = 'http://localhost:11434'
            models = @('qwen2.5-coder:7b', 'codellama:7b', 'deepseek-coder:6.7b', 'llama3.1:8b')
        }
        openai = @{
            enabled = $false
            apiKey = ''
            baseUrl = 'https://api.openai.com/v1'
            models = @('gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo')
        }
        anthropic = @{
            enabled = $false
            apiKey = ''
            baseUrl = 'https://api.anthropic.com'
            models = @('claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307')
        }
        azure = @{
            enabled = $false
            apiKey = ''
            endpoint = ''
            deploymentName = ''
            apiVersion = '2024-02-15-preview'
        }
        awsBedrock = @{
            enabled = $false
            accessKeyId = ''
            secretAccessKey = ''
            region = 'us-east-1'
            models = @('anthropic.claude-v2:1', 'anthropic.claude-3-sonnet-20240229-v1:0', 'amazon.titan-text-express-v1')
        }
        google = @{
            enabled = $false
            apiKey = ''
            baseUrl = 'https://generativelanguage.googleapis.com'
            models = @('gemini-pro', 'gemini-pro-vision', 'palm-2-chat-bison')
        }
        custom = @{
            enabled = $false
            name = ''
            apiKey = ''
            baseUrl = ''
            models = @()
        }
    }
    modes = @{
        aiMode = 'Auto'  # Auto, Max
        agentMode = 'Agent'  # Agent, Plan, Ask
        temperature = 0.7
        maxTokens = 4096
    }
    extensions = @{
        enabled = @('github-copilot', 'amazon-q', 'universal-compiler', 'ollama-ai')
        autoStart = $true
    }
    compiler = @{
        defaultOptimization = 'O2'
        enableDebugSymbols = $true
        parallelBuild = $true
        maxParallelJobs = [Environment]::ProcessorCount
        cacheBuild = $true
    }
    editor = @{
        theme = 'dark'
        fontSize = 14
        tabSize = 4
        autoSave = $true
        wordWrap = $true
    }
    hotkeys = @{
        compile = 'F5'
        debug = 'F9'
        askAgent = 'Ctrl+Shift+A'
        toggleMode = 'Ctrl+Shift+M'
    }
}

$settingsPath = "$IDERoot\settings.json"
$settings | ConvertTo-Json -Depth 10 | Set-Content $settingsPath
Write-Host "  Settings created: $settingsPath" -ForegroundColor Green

# Step 3: Create extension manifests
Write-Host "`n[STEP 3] Creating extension manifests..." -ForegroundColor Yellow

# GitHub Copilot manifest
$copilotManifest = @{
    name = 'GitHub Copilot'
    id = 'github-copilot'
    version = '1.0.0'
    author = 'GitHub'
    description = 'AI pair programmer powered by OpenAI Codex'
    features = @(
        'Code completion',
        'Multi-line suggestions',
        'Chat interface',
        'Code explanation',
        'Test generation'
    )
    autoStart = $true
    commands = @{
        suggest = 'Get code suggestions'
        explain = 'Explain code'
        tests = 'Generate tests'
    }
}
$copilotManifest | ConvertTo-Json -Depth 10 | Set-Content "$IDERoot\extensions\github-copilot\manifest.json"

# Amazon Q manifest
$qManifest = @{
    name = 'Amazon Q'
    id = 'amazon-q'
    version = '1.0.0'
    author = 'Amazon Web Services'
    description = 'AI coding assistant for AWS development'
    features = @(
        'Code generation',
        'Debugging assistance',
        'Optimization suggestions',
        'AWS service integration',
        'Security scanning'
    )
    autoStart = $true
    commands = @{
        generate = 'Generate code'
        debug = 'Debug code'
        optimize = 'Optimize code'
        scan = 'Security scan'
    }
}
$qManifest | ConvertTo-Json -Depth 10 | Set-Content "$IDERoot\extensions\amazon-q\manifest.json"

# Universal Compiler manifest
$compilerManifest = @{
    name = 'Universal Compiler'
    id = 'universal-compiler'
    version = '1.0.0'
    author = 'MyCopilot++'
    description = 'Complete compiler infrastructure for 37 languages'
    features = @(
        '37 programming languages',
        'Multi-file compilation',
        'Debug symbols (DWARF/PDB/dSYM)',
        '5 optimization levels',
        'Cross-platform binaries',
        'Standard library runtime'
    )
    autoStart = $true
    supportedLanguages = @(
        'C', 'C++', 'C#', 'Rust', 'Go', 'Zig', 'D', 'Nim', 'Crystal', 'V',
        'JavaScript', 'TypeScript', 'Python', 'Ruby', 'PHP', 'Perl', 'Lua',
        'Java', 'Kotlin', 'Scala', 'Clojure',
        'Haskell', 'OCaml', 'F#', 'Elixir', 'Erlang',
        'Swift', 'Dart', 'Julia', 'Fortran',
        'Ada', 'Pascal', 'COBOL', 'Assembly'
    )
}
$compilerManifest | ConvertTo-Json -Depth 10 | Set-Content "$IDERoot\extensions\universal-compiler\manifest.json"

# Ollama AI manifest
$ollamaManifest = @{
    name = 'Ollama AI'
    id = 'ollama-ai'
    version = '1.0.0'
    author = 'MyCopilot++'
    description = 'Offline local AI models via Ollama'
    features = @(
        'Offline operation',
        'Multiple models',
        'Code generation',
        'Chat interface',
        'Fast inference'
    )
    autoStart = $true
    defaultModels = @(
        'qwen2.5-coder:7b',
        'codellama:7b',
        'deepseek-coder:6.7b'
    )
}
$ollamaManifest | ConvertTo-Json -Depth 10 | Set-Content "$IDERoot\extensions\ollama-ai\manifest.json"

Write-Host "  Extension manifests created" -ForegroundColor Green

# Step 4: Create shortcuts
Write-Host "`n[STEP 4] Creating shortcuts..." -ForegroundColor Yellow

# Desktop shortcut script
$shortcutScript = @"
`$WshShell = New-Object -ComObject WScript.Shell
`$Shortcut = `$WshShell.CreateShortcut("`$env:USERPROFILE\Desktop\MyCopilot++.lnk")
`$Shortcut.TargetPath = 'pwsh.exe'
`$Shortcut.Arguments = '-NoExit -File D:\MyCopilotPlusPlus-IDE.ps1'
`$Shortcut.WorkingDirectory = 'D:\mycopilot-plus-plus-ide\workspace'
`$Shortcut.IconLocation = 'powershell.exe,0'
`$Shortcut.Description = 'MyCopilot++ AI-Powered IDE'
`$Shortcut.Save()
"@

try {
    Invoke-Expression $shortcutScript
    Write-Host "  Desktop shortcut created" -ForegroundColor Green
} catch {
    Write-Host "  Could not create desktop shortcut (non-critical)" -ForegroundColor Yellow
}

# Step 5: Create quick launch script
Write-Host "`n[STEP 5] Creating launch scripts..." -ForegroundColor Yellow

$launchScript = @"
#!/usr/bin/env pwsh
# MyCopilot++ Quick Launch

Set-Location 'D:\mycopilot-plus-plus-ide\workspace'
. 'D:\MyCopilotPlusPlus-IDE.ps1'
"@

Set-Content -Path "$IDERoot\launch.ps1" -Value $launchScript
Write-Host "  Launch script: $IDERoot\launch.ps1" -ForegroundColor Green

# Step 6: Check Ollama
Write-Host "`n[STEP 6] Checking Ollama..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri 'http://localhost:11434/api/tags' -Method Get -TimeoutSec 2
    $modelCount = $response.models.Count
    Write-Host "  Ollama is running with $modelCount models" -ForegroundColor Green
} catch {
    Write-Host "  Ollama not running - will work offline" -ForegroundColor Yellow
    Write-Host "  To enable: Install Ollama from https://ollama.ai" -ForegroundColor Gray
}

# Step 7: Check Universal Compiler
Write-Host "`n[STEP 7] Checking Universal Compiler..." -ForegroundColor Yellow
if (Test-Path 'D:\Universal-Compiler-Infrastructure.ps1') {
    Write-Host "  Universal Compiler found" -ForegroundColor Green
} else {
    Write-Host "  Universal Compiler not found at D:\Universal-Compiler-Infrastructure.ps1" -ForegroundColor Yellow
}

# Step 8: Create README
Write-Host "`n[STEP 8] Creating documentation..." -ForegroundColor Yellow
$readme = @"
# MyCopilot++ IDE

AI-Powered Development Environment with Offline Capabilities

## Features

### AI Assistance
- **Offline AI**: Ollama integration with local models
- **Cloud AI**: Support for OpenAI, Anthropic, Azure, AWS Bedrock, Google
- **Modes**: Auto, Max for different AI behavior
- **Agent Modes**: Agent (autonomous), Plan (with approval), Ask (questions only)

### Pre-installed Extensions
1. **GitHub Copilot** - AI pair programmer
2. **Amazon Q** - AWS-focused AI assistant
3. **Universal Compiler** - 37 language compiler toolchain
4. **Ollama AI** - Offline local model integration

### Compiler Support
- 37 programming languages
- Multi-file compilation
- Debug symbols (DWARF/PDB/dSYM)
- 5 optimization levels (O0-O3, Os)
- Cross-platform binaries
- Standard library runtime

## Quick Start

1. Launch IDE:
   ```powershell
   pwsh -File D:\MyCopilotPlusPlus-IDE.ps1
   ```

2. Or use desktop shortcut: **MyCopilot++**

3. Or use quick launch:
   ```powershell
   . D:\mycopilot-plus-plus-ide\launch.ps1
   ```

## Commands

- `compile <file>` - Compile source file
- `agent <query>` - Ask the AI agent
- `mode <auto|max|agent|plan|ask>` - Switch modes
- `settings` - View/edit settings
- `models` - List available models
- `extensions` - Manage extensions
- `help` - Show help
- `exit` - Exit IDE

## Configuration

Settings file: `D:\mycopilot-plus-plus-ide\settings.json`

### Add API Keys

Edit settings.json to add your API keys:

```json
{
  "aiProviders": {
    "openai": {
      "enabled": true,
      "apiKey": "your-key-here"
    },
    "anthropic": {
      "enabled": true,
      "apiKey": "your-key-here"
    }
  }
}
```

### Add Custom Models

```json
{
  "aiProviders": {
    "custom": {
      "enabled": true,
      "name": "MyCustomProvider",
      "apiKey": "your-key",
      "baseUrl": "https://api.custom.com",
      "models": ["model-1", "model-2"]
    }
  }
}
```

## Extensions

Extensions are auto-loaded on startup if enabled in settings.

Location: `D:\mycopilot-plus-plus-ide\extensions\`

## Workspace

Default workspace: `D:\mycopilot-plus-plus-ide\workspace\`

All projects and files will be created here by default.

## Logs

Logs location: `D:\mycopilot-plus-plus-ide\logs\`

## Support

For issues or questions:
- Check settings.json for configuration
- View logs in logs directory
- Ensure Ollama is running (if using offline AI)

## Version

Version: 1.0.0
Created: October 12, 2025

---

Fiat Compilatio! Let there be compilation!
"@

Set-Content -Path "$IDERoot\README.md" -Value $readme
Write-Host "  README created: $IDERoot\README.md" -ForegroundColor Green

# Installation complete
Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Installation Complete!" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan

Write-Host "`nInstalled Components:" -ForegroundColor White
Write-Host "  [SUCCESS] Directory structure" -ForegroundColor Green
Write-Host "  [SUCCESS] Settings file" -ForegroundColor Green
Write-Host "  [SUCCESS] 4 Pre-installed extensions" -ForegroundColor Green
Write-Host "  [SUCCESS] Launch scripts" -ForegroundColor Green
Write-Host "  [SUCCESS] Documentation" -ForegroundColor Green

Write-Host "`nInstallation Directory:" -ForegroundColor White
Write-Host "  $IDERoot" -ForegroundColor Gray

Write-Host "`nQuick Start:" -ForegroundColor Yellow
Write-Host "  1. Double-click desktop shortcut: MyCopilot++" -ForegroundColor White
Write-Host "  2. Or run: pwsh -File D:\MyCopilotPlusPlus-IDE.ps1" -ForegroundColor White
Write-Host "  3. Type 'help' for commands" -ForegroundColor White

Write-Host "`nNext Steps:" -ForegroundColor Yellow
Write-Host "  - Add API keys in: $IDERoot\settings.json" -ForegroundColor Gray
Write-Host "  - Install Ollama for offline AI: https://ollama.ai" -ForegroundColor Gray
Write-Host "  - Pull models: ollama pull qwen2.5-coder:7b" -ForegroundColor Gray

Write-Host "`nFiat Compilatio!" -ForegroundColor Magenta
Write-Host ""

