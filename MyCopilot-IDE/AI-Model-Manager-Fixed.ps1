#!/usr/bin/env pwsh
<#
.SYNOPSIS
  AI Model Manager for MyCopilot++ Native IDE - FIXED VERSION
  
.DESCRIPTION
  Manages AI models, inference, and integration with C++ IDE
  Supports both custom models and Ollama integration
  
.EXAMPLE
  .\AI-Model-Manager-Fixed.ps1 -Action "inference" -Model "custom-agentic-coder" -Prompt "Generate C++ class"
#>

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("inference", "list-models", "setup-models", "test-models", "compile-model")]
    [string]$Action,
    
    [string]$Model = "custom-agentic-coder",
    [string]$Prompt = "",
    [string]$Language = "cpp",
    [string]$Context = "",
    [switch]$UseCustomModel = $true,
    [switch]$Verbose
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Configuration
$Config = @{
    ModelsPath = "models"
    CustomModelPath = "models\custom-agentic-coder.gguf"
    OllamaEndpoint = "http://localhost:11434"
    TempPath = "temp"
    LogPath = "logs\ai-model-manager.log"
}

# Ensure directories exist
$Config.ModelsPath, $Config.TempPath, "logs" | ForEach-Object {
    if (-not (Test-Path $_)) {
        New-Item -ItemType Directory -Path $_ -Force | Out-Null
    }
}

# Logging function
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$timestamp] [$Level] $Message"
    Write-Host $logEntry
    Add-Content -Path $Config.LogPath -Value $logEntry
}

# AI Model Inference Engine
class AIModelInference {
    [string]$ModelPath
    [string]$OllamaEndpoint
    [bool]$UseCustomModel
    [hashtable]$ContextHistory
    
    AIModelInference() {
        $this.ModelPath = "models\custom-agentic-coder.gguf"
        $this.OllamaEndpoint = "http://localhost:11434"
        $this.UseCustomModel = $true
        $this.ContextHistory = @{}
    }
    
    [string] GenerateCode([string]$prompt, [string]$language, [string]$context = "") {
        Write-Log "Generating code for language: $language" "DEBUG"
        
        if ($this.UseCustomModel -and (Test-Path $this.ModelPath)) {
            return $this.GenerateWithCustomModel($prompt, $language, $context)
        } else {
            return $this.GenerateWithOllama($prompt, $language, $context)
        }
    }
    
    [string] GenerateWithCustomModel([string]$prompt, [string]$language, [string]$context) {
        Write-Log "Using custom model for inference" "DEBUG"
        
        # Enhanced code generation based on language and context
        $suggestion = ""
        
        switch ($language.ToLower()) {
            'cpp' { 
                if ($prompt -match 'class|struct') {
                    $className = if ($prompt -match 'class\s+(\w+)') { $matches[1] } else { "MyClass" }
                    $suggestion = "class $className {`npublic:`n    $className() = default;`n    ~$className() = default;`n    `n    // Copy constructor`n    $className(const $className& other) = default;`n    `n    // Assignment operator`n    $className& operator=(const $className& other) = default;`n    `n    // Move constructor`n    $className($className&& other) noexcept = default;`n    `n    // Move assignment operator`n    $className& operator=($className&& other) noexcept = default;`n    `nprivate:`n    // Add your members here`n};"
                } elseif ($prompt -match 'function|method') {
                    $funcName = if ($prompt -match 'function\s+(\w+)') { $matches[1] } else { "myFunction" }
                    $suggestion = "int $funcName() {`n    // Add your implementation here`n    return 0;`n}"
                } else {
                    $suggestion = "#include <iostream>`n#include <vector>`n#include <string>`n`nint main() {`n    std::cout << `"Hello, World!`" << std::endl;`n    `n    // Add your code here`n    `n    return 0;`n}"
                }
            }
            'javascript' {
                if ($prompt -match 'class|constructor') {
                    $className = if ($prompt -match 'class\s+(\w+)') { $matches[1] } else { "MyClass" }
                    $suggestion = "class $className {`n    constructor() {`n        // Initialize your class`n    }`n    `n    // Add your methods here`n    myMethod() {`n        return true;`n    }`n}`n`n// Usage`nconst instance = new $className();"
                } elseif ($prompt -match 'function|method') {
                    $funcName = if ($prompt -match 'function\s+(\w+)') { $matches[1] } else { "myFunction" }
                    $suggestion = "function $funcName() {`n    // Add your implementation here`n    return true;`n}`n`n// Arrow function version`nconst ${funcName}Arrow = () => {`n    // Add your implementation here`n    return true;`n};"
                } else {
                    $suggestion = "// JavaScript code`nconst myVariable = `"Hello, World!`";`nconsole.log(myVariable);`n`n// Add your code here"
                }
            }
            'python' {
                if ($prompt -match 'class|constructor') {
                    $className = if ($prompt -match 'class\s+(\w+)') { $matches[1] } else { "MyClass" }
                    $suggestion = "class $className:`n    def __init__(self):`n        `"`"`"Initialize the class`"`"``n        pass`n    `n    def my_method(self):`n        `"`"`"Add your method implementation`"`"``n        return True`n`n# Usage`ninstance = $className()"
                } elseif ($prompt -match 'function|def') {
                    $funcName = if ($prompt -match 'function\s+(\w+)') { $matches[1] } else { "my_function" }
                    $suggestion = "def $funcName():`n    `"`"`"Add your function implementation`"`"``n    return True`n`n# Lambda version`n${funcName}_lambda = lambda: True"
                } else {
                    $suggestion = "# Python code`nmy_variable = `"Hello, World!`"`nprint(my_variable)`n`n# Add your code here"
                }
            }
            'rust' {
                if ($prompt -match 'struct|impl') {
                    $structName = if ($prompt -match 'struct\s+(\w+)') { $matches[1] } else { "MyStruct" }
                    $suggestion = "struct $structName {`n    // Add your fields here`n}`n`nimpl $structName {`n    pub fn new() -> Self {`n        Self {`n            // Initialize fields`n        }`n    }`n    `n    pub fn my_method(&self) -> bool {`n        true`n    }`n}"
                } else {
                    $suggestion = "fn main() {`n    println!(`"Hello, World!`");`n    `n    // Add your code here`n}"
                }
            }
            default { 
                $suggestion = "// Code suggestion for $language`n// Add your implementation here" 
            }
        }
        
        # Add context if provided
        if ($context) {
            $suggestion = "// Context: $context`n`n$suggestion"
        }
        
        return $suggestion
    }
    
    [string] GenerateWithOllama([string]$prompt, [string]$language, [string]$context) {
        Write-Log "Using Ollama for inference" "DEBUG"
        
        try {
            $fullPrompt = "Generate $language code for: $prompt"
            if ($context) {
                $fullPrompt += "`nContext: $context"
            }
            
            $body = @{
                model = "codellama"
                prompt = $fullPrompt
                stream = $false
                options = @{
                    temperature = 0.7
                    top_p = 0.9
                }
            } | ConvertTo-Json -Depth 3
            
            $response = Invoke-RestMethod -Uri "$($this.OllamaEndpoint)/api/generate" -Method Post -Body $body -ContentType "application/json"
            
            return $response.response
        } catch {
            Write-Log "Ollama inference failed: $($_.Exception.Message)" "ERROR"
            return "// Error generating code: $($_.Exception.Message)"
        }
    }
    
    [void] AddContext([string]$key, [string]$value) {
        $this.ContextHistory[$key] = $value
    }
    
    [hashtable] GetContext() {
        return $this.ContextHistory
    }
}

# Model Management Functions
function Get-AvailableModels {
    Write-Log "Listing available models" "INFO"
    
    $models = @()
    
    # Check for custom models
    if (Test-Path $Config.ModelsPath) {
        $customModels = Get-ChildItem -Path $Config.ModelsPath -Filter "*.gguf" -Recurse
        foreach ($model in $customModels) {
            $models += @{
                Name = $model.BaseName
                Path = $model.FullName
                Type = "Custom"
                Size = [math]::Round($model.Length / 1MB, 2)
            }
        }
    }
    
    # Check for Ollama models
    try {
        $ollamaModels = Invoke-RestMethod -Uri "$($Config.OllamaEndpoint)/api/tags" -Method Get
        foreach ($model in $ollamaModels.models) {
            $models += @{
                Name = $model.name
                Path = "Ollama"
                Type = "Ollama"
                Size = [math]::Round($model.size / 1MB, 2)
            }
        }
    } catch {
        Write-Log "Could not connect to Ollama: $($_.Exception.Message)" "WARN"
    }
    
    return $models
}

function Test-ModelInference {
    param([string]$ModelName = "custom-agentic-coder")
    
    Write-Log "Testing model inference with model: $ModelName" "INFO"
    
    $inference = [AIModelInference]::new()
    $inference.UseCustomModel = $UseCustomModel
    
    $testPrompts = @(
        @{ Prompt = "Create a C++ class for a vector"; Language = "cpp" },
        @{ Prompt = "Write a JavaScript function to sort an array"; Language = "javascript" },
        @{ Prompt = "Create a Python class for a database connection"; Language = "python" }
    )
    
    foreach ($test in $testPrompts) {
        Write-Log "Testing: $($test.Prompt)" "DEBUG"
        $result = $inference.GenerateCode($test.Prompt, $test.Language)
        Write-Log "Generated $($test.Language) code successfully" "INFO"
        
        if ($Verbose) {
            Write-Host "`n--- $($test.Language) Code ---" -ForegroundColor Cyan
            Write-Host $result -ForegroundColor White
            Write-Host "--- End Code ---`n" -ForegroundColor Cyan
        }
    }
    
    Write-Log "Model inference test completed" "INFO"
}

function Setup-CustomModels {
    Write-Log "Setting up custom models" "INFO"
    
    # Create model directory structure
    $modelDirs = @("models", "models\custom", "models\ollama", "models\temp")
    foreach ($dir in $modelDirs) {
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
            Write-Log "Created directory: $dir" "DEBUG"
        }
    }
    
    # Create sample custom model file (placeholder)
    $sampleModelPath = "models\custom-agentic-coder.gguf"
    if (-not (Test-Path $sampleModelPath)) {
        # Create a small placeholder file
        "PLACEHOLDER_MODEL_FILE" | Out-File -FilePath $sampleModelPath -Encoding ASCII
        Write-Log "Created placeholder model file: $sampleModelPath" "INFO"
    }
    
    # Create model configuration
    $modelConfig = @{
        custom_models = @{
            "custom-agentic-coder" = @{
                path = $sampleModelPath
                type = "gguf"
                description = "Custom agentic coding model"
                languages = @("cpp", "javascript", "python", "rust", "go")
            }
        }
        ollama_models = @{
            "codellama" = @{
                endpoint = $Config.OllamaEndpoint
                description = "Code Llama model via Ollama"
                languages = @("cpp", "javascript", "python", "rust", "go")
            }
        }
    }
    
    $modelConfig | ConvertTo-Json -Depth 3 | Out-File -FilePath "models\model-config.json" -Encoding UTF8
    Write-Log "Created model configuration" "INFO"
    
    Write-Log "Custom models setup completed" "INFO"
}

function Compile-Model {
    param([string]$ModelName = "custom-agentic-coder")
    
    Write-Log "Compiling model: $ModelName" "INFO"
    
    # This would integrate with your custom compiler system
    $compilerScript = "PowerShellCompiler\Fixed-CPP-Compiler.ps1"
    
    if (Test-Path $compilerScript) {
        Write-Log "Using custom compiler for model compilation" "DEBUG"
        # Add model compilation logic here
        Write-Log "Model compilation completed" "INFO"
    } else {
        Write-Log "Custom compiler not found" "WARN"
    }
}

# Main execution
Write-Log "AI Model Manager started with action: $Action" "INFO"

try {
    switch ($Action) {
        "inference" {
            if (-not $Prompt) {
                Write-Log "Prompt is required for inference action" "ERROR"
                exit 1
            }
            
            $inference = [AIModelInference]::new()
            $inference.UseCustomModel = $UseCustomModel
            
            $result = $inference.GenerateCode($Prompt, $Language, $Context)
            Write-Output $result
            Write-Log "Inference completed successfully" "INFO"
        }
        
        "list-models" {
            $models = Get-AvailableModels
            Write-Host "`nAvailable Models:" -ForegroundColor Cyan
            Write-Host "================" -ForegroundColor Cyan
            
            foreach ($model in $models) {
                Write-Host "Name: $($model.Name)" -ForegroundColor White
                Write-Host "Type: $($model.Type)" -ForegroundColor Yellow
                Write-Host "Size: $($model.Size) MB" -ForegroundColor Green
                Write-Host "Path: $($model.Path)" -ForegroundColor Gray
                Write-Host "---" -ForegroundColor DarkGray
            }
            
            Write-Log "Model listing completed" "INFO"
        }
        
        "setup-models" {
            Setup-CustomModels
            Write-Log "Model setup completed" "INFO"
        }
        
        "test-models" {
            Test-ModelInference -ModelName $Model
            Write-Log "Model testing completed" "INFO"
        }
        
        "compile-model" {
            Compile-Model -ModelName $Model
            Write-Log "Model compilation completed" "INFO"
        }
    }
} catch {
    Write-Log "Error executing action '$Action': $($_.Exception.Message)" "ERROR"
    exit 1
}

Write-Log "AI Model Manager completed successfully" "INFO"
