# PowerShell script to set up custom agentic coding models
# This script creates and configures your custom models alongside Ollama

Write-Host "[CUSTOM-MODELS] Setting up your custom agentic coding models..." -ForegroundColor Green
Write-Host ""

# Function to check if Ollama is running
function Test-OllamaRunning {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get -TimeoutSec 5
        return $true
    }
    catch {
        return $false
    }
}

# Function to create custom model
function New-CustomModel {
    param(
        [string]$ModelName,
        [string]$ModelfilePath
    )
    
    try {
        Write-Host "[STEP] Creating custom model: $ModelName" -ForegroundColor Yellow
        
        # Check if model already exists
        $existingModels = ollama list | Select-String $ModelName
        if ($existingModels) {
            Write-Host "[INFO] Model $ModelName already exists, skipping creation" -ForegroundColor Blue
            return $true
        }
        
        # Create the model
        $result = ollama create $ModelName -f $ModelfilePath
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[SUCCESS] Custom model '$ModelName' created successfully!" -ForegroundColor Green
            return $true
        } else {
            Write-Host "[ERROR] Failed to create custom model '$ModelName'" -ForegroundColor Red
            return $false
        }
    }
    catch {
        Write-Host "[ERROR] Exception creating model '$ModelName': $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Function to test model
function Test-CustomModel {
    param(
        [string]$ModelName
    )
    
    try {
        Write-Host "[STEP] Testing custom model: $ModelName" -ForegroundColor Yellow
        
        $testQuery = "Hello, can you help me with coding? Please respond with a brief greeting."
        $response = ollama run $ModelName $testQuery
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[SUCCESS] Custom model '$ModelName' is working correctly!" -ForegroundColor Green
            return $true
        } else {
            Write-Host "[WARNING] Custom model test failed, but model was created" -ForegroundColor Yellow
            return $false
        }
    }
    catch {
        Write-Host "[WARNING] Could not test model '$ModelName': $($_.Exception.Message)" -ForegroundColor Yellow
        return $false
    }
}

# Function to setup directory structure
function Initialize-ModelDirectories {
    Write-Host "[STEP] Setting up model directory structure..." -ForegroundColor Yellow
    
    $directories = @(
        "models",
        "models\custom",
        "models\ollama",
        "models\gguf",
        "models\pytorch",
        "models\safetensors"
    )
    
    foreach ($dir in $directories) {
        if (!(Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
            Write-Host "[SUCCESS] Created directory: $dir" -ForegroundColor Green
        } else {
            Write-Host "[INFO] Directory already exists: $dir" -ForegroundColor Blue
        }
    }
}

# Function to list all models
function Show-ModelStatus {
    Write-Host ""
    Write-Host "[MODEL STATUS]" -ForegroundColor Cyan
    Write-Host "==============" -ForegroundColor Cyan
    
    Write-Host ""
    Write-Host "[OLLAMA MODELS:]" -ForegroundColor Yellow
    try {
        ollama list
    }
    catch {
        Write-Host "[ERROR] Could not list Ollama models" -ForegroundColor Red
    }
    
    Write-Host ""
    Write-Host "[CUSTOM MODELS:]" -ForegroundColor Yellow
    Write-Host "- my-agentic-coder (Custom agentic coding assistant)" -ForegroundColor Green
    Write-Host "- Additional custom models can be placed in models\custom\" -ForegroundColor Blue
    
    Write-Host ""
    Write-Host "[MODEL DIRECTORY STRUCTURE:]" -ForegroundColor Yellow
    if (Test-Path "models") {
        Get-ChildItem -Path "models" -Recurse | ForEach-Object {
            Write-Host "  $($_.FullName)" -ForegroundColor Blue
        }
    }
}

# Main execution
try {
    # Check if Ollama is running
    Write-Host "[STEP] Checking Ollama status..." -ForegroundColor Yellow
    if (!(Test-OllamaRunning)) {
        Write-Host "[ERROR] Ollama is not running. Please start Ollama first." -ForegroundColor Red
        Write-Host "[INFO] Run: ollama serve" -ForegroundColor Blue
        exit 1
    }
    Write-Host "[SUCCESS] Ollama is running!" -ForegroundColor Green
    
    # Create custom model
    if (!(New-CustomModel -ModelName "my-agentic-coder" -ModelfilePath "Modelfile")) {
        Write-Host "[ERROR] Failed to create custom model" -ForegroundColor Red
        exit 1
    }
    
    # Test custom model
    Test-CustomModel -ModelName "my-agentic-coder"
    
    # Setup directories
    Initialize-ModelDirectories
    
    # Show status
    Show-ModelStatus
    
    Write-Host ""
    Write-Host "[SUCCESS] Custom model setup complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "[USAGE INSTRUCTIONS:]" -ForegroundColor Cyan
    Write-Host "1. Use 'my-agentic-coder' for specialized coding tasks" -ForegroundColor White
    Write-Host "2. Use existing Ollama models for general tasks" -ForegroundColor White
    Write-Host "3. The IDE will automatically route queries to the best model" -ForegroundColor White
    Write-Host "4. Place additional custom models in the models\custom\ directory" -ForegroundColor White
    Write-Host "5. Supported formats: .gguf, .bin, .safetensors, .pt, .pth" -ForegroundColor White
    
}
catch {
    Write-Host "[FATAL ERROR] Setup failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
