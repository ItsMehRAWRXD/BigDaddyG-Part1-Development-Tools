#!/usr/bin/env pwsh
<#
.SYNOPSIS
  Model Usage Examples for MyCopilot++ Agentic Coder
  
.DESCRIPTION
  Comprehensive examples showing how to use the custom model with 256k context and 100 TPS
  Demonstrates CPU-only inference with lambda functions
  
.EXAMPLE
  .\model-usage-examples.ps1 -Example "code-generation"
  .\model-usage-examples.ps1 -Example "all" -Interactive
#>

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("code-generation", "code-completion", "debugging", "refactoring", "documentation", "autonomous", "all")]
    [string]$Example,
    
    [switch]$Interactive,
    [switch]$Verbose
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Import the CPU-only inference system
. "$PSScriptRoot\CPU-Only-Model-Inference.ps1"

# Model Usage Examples Class
class ModelUsageExamples {
    [CPUOnlyModelInference]$Inference
    
    ModelUsageExamples() {
        $this.Inference = [CPUOnlyModelInference]::new()
        $this.Inference.OptimizeForCPU()
    }
    
    [void] ShowCodeGenerationExample() {
        Write-Host "`n=== CODE GENERATION EXAMPLE ===" -ForegroundColor Green
        Write-Host "Demonstrating 256k context code generation with 100 TPS" -ForegroundColor Yellow
        
        $prompt = "Create a comprehensive C++ class for a neural network with backpropagation"
        $context = @"
// Large codebase context (simulating 256k context)
// This is a machine learning project with the following structure:
// - src/neural_network.cpp (main implementation)
// - include/neural_network.h (header file)
// - tests/test_neural_network.cpp (unit tests)
// - examples/training_example.cpp (usage example)
// - docs/architecture.md (documentation)
// - config/training_config.json (configuration)

// Existing code patterns in the project:
class Matrix {
    // Matrix operations for neural network computations
};

class ActivationFunction {
    // Various activation functions (ReLU, Sigmoid, Tanh)
};

class Optimizer {
    // Optimization algorithms (SGD, Adam, RMSprop)
};

// The neural network should integrate with these existing classes
"@
        
        Write-Host "`nPrompt: $prompt" -ForegroundColor Cyan
        Write-Host "`nContext: [256k context - large codebase]" -ForegroundColor Gray
        
        $result = $this.Inference.GenerateCode($prompt, "cpp", $context)
        
        Write-Host "`nGenerated Code:" -ForegroundColor Green
        Write-Host $result -ForegroundColor White
        
        $metrics = $this.Inference.GetPerformanceMetrics()
        Write-Host "`nPerformance: $([math]::Round($metrics.AverageTPS, 1)) TPS" -ForegroundColor Yellow
    }
    
    [void] ShowCodeCompletionExample() {
        Write-Host "`n=== CODE COMPLETION EXAMPLE ===" -ForegroundColor Green
        Write-Host "Demonstrating real-time code completion" -ForegroundColor Yellow
        
        $incompleteCode = @"
class DatabaseManager {
    private:
        std::string connectionString;
        std::vector<Record> records;
        
    public:
        DatabaseManager(const std::string& connStr) : connectionString(connStr) {}
        
        // Complete this method
        void addRecord(const Record& record) {
"@
        
        $prompt = "Complete the addRecord method implementation"
        $context = $incompleteCode
        
        Write-Host "`nIncomplete Code:" -ForegroundColor Cyan
        Write-Host $incompleteCode -ForegroundColor White
        
        $result = $this.Inference.GenerateCode($prompt, "cpp", $context)
        
        Write-Host "`nCompleted Code:" -ForegroundColor Green
        Write-Host $result -ForegroundColor White
    }
    
    [void] ShowDebuggingExample() {
        Write-Host "`n=== DEBUGGING ASSISTANCE EXAMPLE ===" -ForegroundColor Green
        Write-Host "Demonstrating AI-powered debugging with large context" -ForegroundColor Yellow
        
        $buggyCode = @"
// Buggy C++ code with memory leak and logic error
#include <iostream>
#include <vector>
#include <memory>

class DataProcessor {
private:
    std::vector<int>* data;
    
public:
    DataProcessor() {
        data = new std::vector<int>();  // Memory leak potential
    }
    
    void processData() {
        for (int i = 0; i < 1000; i++) {
            data->push_back(i * 2);
        }
        
        // Logic error: accessing out of bounds
        std::cout << "Last element: " << data->at(1000) << std::endl;
    }
    
    ~DataProcessor() {
        // Missing delete - memory leak
    }
};

int main() {
    DataProcessor processor;
    processor.processData();
    return 0;
}
"@
        
        $prompt = "Find and fix the bugs in this C++ code"
        $context = $buggyCode
        
        Write-Host "`nBuggy Code:" -ForegroundColor Red
        Write-Host $buggyCode -ForegroundColor White
        
        $result = $this.Inference.GenerateCode($prompt, "cpp", $context)
        
        Write-Host "`nFixed Code:" -ForegroundColor Green
        Write-Host $result -ForegroundColor White
    }
    
    [void] ShowRefactoringExample() {
        Write-Host "`n=== REFACTORING EXAMPLE ===" -ForegroundColor Green
        Write-Host "Demonstrating intelligent code refactoring" -ForegroundColor Yellow
        
        $oldCode = @"
// Old procedural code that needs refactoring
#include <iostream>
#include <string>

void processUserData(std::string name, int age, std::string email) {
    if (name.empty()) {
        std::cout << "Error: Name is empty" << std::endl;
        return;
    }
    
    if (age < 0 || age > 150) {
        std::cout << "Error: Invalid age" << std::endl;
        return;
    }
    
    if (email.find("@") == std::string::npos) {
        std::cout << "Error: Invalid email" << std::endl;
        return;
    }
    
    std::cout << "Processing user: " << name << ", Age: " << age << ", Email: " << email << std::endl;
    
    // Business logic here
    std::cout << "User processed successfully" << std::endl;
}

int main() {
    processUserData("John Doe", 25, "john@example.com");
    return 0;
}
"@
        
        $prompt = "Refactor this code to use modern C++ practices with classes and proper error handling"
        $context = $oldCode
        
        Write-Host "`nOriginal Code:" -ForegroundColor Cyan
        Write-Host $oldCode -ForegroundColor White
        
        $result = $this.Inference.GenerateCode($prompt, "cpp", $context)
        
        Write-Host "`nRefactored Code:" -ForegroundColor Green
        Write-Host $result -ForegroundColor White
    }
    
    [void] ShowDocumentationExample() {
        Write-Host "`n=== DOCUMENTATION GENERATION EXAMPLE ===" -ForegroundColor Green
        Write-Host "Demonstrating comprehensive documentation generation" -ForegroundColor Yellow
        
        $codeToDocument = @"
class NeuralNetwork {
private:
    std::vector<Layer> layers;
    double learningRate;
    ActivationFunction activation;
    
public:
    NeuralNetwork(const std::vector<int>& layerSizes, double lr = 0.01);
    void train(const std::vector<DataPoint>& trainingData, int epochs);
    std::vector<double> predict(const std::vector<double>& input);
    double calculateLoss(const std::vector<DataPoint>& testData);
    void saveModel(const std::string& filename);
    void loadModel(const std::string& filename);
};
"@
        
        $prompt = "Generate comprehensive documentation for this neural network class including usage examples"
        $context = $codeToDocument
        
        Write-Host "`nCode to Document:" -ForegroundColor Cyan
        Write-Host $codeToDocument -ForegroundColor White
        
        $result = $this.Inference.GenerateCode($prompt, "cpp", $context)
        
        Write-Host "`nGenerated Documentation:" -ForegroundColor Green
        Write-Host $result -ForegroundColor White
    }
    
    [void] ShowAutonomousCodingExample() {
        Write-Host "`n=== AUTONOMOUS CODING EXAMPLE ===" -ForegroundColor Green
        Write-Host "Demonstrating agentic autonomous coding capabilities" -ForegroundColor Yellow
        
        $projectContext = @"
// Project: E-commerce Web Application
// Current structure:
// - src/controllers/ProductController.cpp
// - src/models/Product.cpp
// - src/views/ProductView.cpp
// - tests/ProductTest.cpp

// Existing Product class:
class Product {
    int id;
    std::string name;
    double price;
    int stock;
};

// Task: Implement a complete shopping cart system with the following requirements:
// 1. Add/remove products from cart
// 2. Calculate total price with tax
// 3. Apply discounts
// 4. Persist cart data
// 5. Handle inventory management
"@
        
        $prompt = "Implement a complete shopping cart system that integrates with the existing Product class"
        $context = $projectContext
        
        Write-Host "`nProject Context:" -ForegroundColor Cyan
        Write-Host $projectContext -ForegroundColor White
        
        $result = $this.Inference.GenerateCode($prompt, "cpp", $context)
        
        Write-Host "`nAutonomous Implementation:" -ForegroundColor Green
        Write-Host $result -ForegroundColor White
    }
    
    [void] ShowInteractiveExample() {
        Write-Host "`n=== INTERACTIVE MODEL USAGE ===" -ForegroundColor Green
        Write-Host "Interactive session with the MyCopilot++ Agentic Coder" -ForegroundColor Yellow
        
        do {
            Write-Host "`nEnter your coding request (or 'quit' to exit):" -ForegroundColor Cyan
            $userPrompt = Read-Host
            
            if ($userPrompt -eq "quit") {
                break
            }
            
            Write-Host "`nEnter programming language (cpp, python, javascript, etc.):" -ForegroundColor Cyan
            $language = Read-Host
            
            Write-Host "`nEnter any additional context (optional):" -ForegroundColor Cyan
            $context = Read-Host
            
            Write-Host "`nGenerating code..." -ForegroundColor Yellow
            
            $result = $this.Inference.GenerateCode($userPrompt, $language, $context)
            
            Write-Host "`nGenerated Code:" -ForegroundColor Green
            Write-Host $result -ForegroundColor White
            
            $metrics = $this.Inference.GetPerformanceMetrics()
            Write-Host "`nPerformance: $([math]::Round($metrics.AverageTPS, 1)) TPS" -ForegroundColor Yellow
            
        } while ($true)
    }
    
    [void] RunAllExamples() {
        Write-Host "`n🚀 RUNNING ALL MODEL USAGE EXAMPLES" -ForegroundColor Magenta
        Write-Host "MyCopilot++ Agentic Coder - 256k Context, 100 TPS, CPU-Only" -ForegroundColor Yellow
        
        $this.ShowCodeGenerationExample()
        $this.ShowCodeCompletionExample()
        $this.ShowDebuggingExample()
        $this.ShowRefactoringExample()
        $this.ShowDocumentationExample()
        $this.ShowAutonomousCodingExample()
        
        Write-Host "`n✅ ALL EXAMPLES COMPLETED" -ForegroundColor Green
        
        $metrics = $this.Inference.GetPerformanceMetrics()
        Write-Host "`n=== FINAL PERFORMANCE SUMMARY ===" -ForegroundColor Magenta
        Write-Host "Total Tokens Generated: $([math]::Round($metrics.TotalTokens))" -ForegroundColor White
        Write-Host "Total Time: $([math]::Round($metrics.TotalTime, 2))s" -ForegroundColor White
        Write-Host "Average TPS: $([math]::Round($metrics.AverageTPS, 1))" -ForegroundColor White
        Write-Host "Target TPS: 100" -ForegroundColor White
        Write-Host "Performance vs Target: $([math]::Round(($metrics.AverageTPS / 100) * 100, 1))%" -ForegroundColor White
    }
}

# Main execution
function Main {
    Write-Host "`n🎯 MyCopilot++ Agentic Coder - Usage Examples" -ForegroundColor Magenta
    Write-Host "256k Context | 100 TPS | CPU-Only | Lambda Functions" -ForegroundColor Yellow
    
    $examples = [ModelUsageExamples]::new()
    
    switch ($Example) {
        "code-generation" { $examples.ShowCodeGenerationExample() }
        "code-completion" { $examples.ShowCodeCompletionExample() }
        "debugging" { $examples.ShowDebuggingExample() }
        "refactoring" { $examples.ShowRefactoringExample() }
        "documentation" { $examples.ShowDocumentationExample() }
        "autonomous" { $examples.ShowAutonomousCodingExample() }
        "all" { $examples.RunAllExamples() }
    }
    
    if ($Interactive) {
        $examples.ShowInteractiveExample()
    }
    
    Write-Host "`n🎉 Model usage examples completed!" -ForegroundColor Green
}

# Run main function
Main
