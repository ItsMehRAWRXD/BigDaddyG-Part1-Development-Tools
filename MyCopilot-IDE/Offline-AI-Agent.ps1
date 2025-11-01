# Offline AI Agent with Reverse Stemmer Integration
# Combines BigDaddyG AI ecosystem with reverse stemming capabilities

param(
    [string]$Input = "",
    [string]$Mode = "chat",  # chat, analyze, reverse, stem, train
    [string]$Model = "custom-agentic-coder",
    [switch]$Interactive = $false
)

# AI Agent Configuration
$AgentConfig = @{
    Name = "Offline AI Agent"
    Version = "1.0.0"
    Model = $Model
    ReverseStemmerEnabled = $true
    BigDaddyGIntegration = $true
    StartTime = Get-Date
}

# Intent patterns (similar to intents.json structure)
$Intents = @{
    "greeting" = @{
        patterns = @("hi", "hello", "hey", "good morning", "good afternoon", "good evening")
        responses = @("Hello! How can I help you today?", "Hi there! What would you like to know?", "Hey! Ready to work on some code?")
    }
    "goodbye" = @{
        patterns = @("bye", "goodbye", "see you later", "exit", "quit")
        responses = @("Goodbye! Happy coding!", "See you later!", "Take care!")
    }
    "code_generation" = @{
        patterns = @("generate", "create", "write", "make", "build", "code")
        responses = @("I'll help you generate that code!", "Let me create that for you.", "Building your code now...")
    }
    "explain" = @{
        patterns = @("explain", "what does", "how does", "tell me about", "describe")
        responses = @("I'll explain that for you!", "Let me break that down.", "Here's how that works...")
    }
    "reverse" = @{
        patterns = @("reverse", "undo", "unstem", "original", "before")
        responses = @("I'll reverse that for you!", "Let me unstem that text.", "Finding the original forms...")
    }
    "stem" = @{
        patterns = @("stem", "reduce", "simplify", "base form")
        responses = @("I'll stem that for you!", "Reducing to base forms...", "Finding the stems...")
    }
}

function Get-Intent {
    param([string]$UserInput)
    
    $inputWords = $UserInput.ToLower() -split '\s+'
    $bestMatch = ""
    $maxScore = 0
    
    foreach ($intentName in $Intents.Keys) {
        $intent = $Intents[$intentName]
        $score = 0
        
        foreach ($pattern in $intent.patterns) {
            $patternWords = $pattern -split '\s+'
            $matches = 0
            
            foreach ($patternWord in $patternWords) {
                if ($inputWords -contains $patternWord) {
                    $matches++
                }
            }
            
            $patternScore = $matches / $patternWords.Count
            if ($patternScore > $score) {
                $score = $patternScore
            }
        }
        
        if ($score > $maxScore) {
            $maxScore = $score
            $bestMatch = $intentName
        }
    }
    
    return @{
        Intent = $bestMatch
        Confidence = $maxScore
    }
}

function Get-Response {
    param([string]$Intent)
    
    if ($Intents.ContainsKey($Intent)) {
        $responses = $Intents[$Intent].responses
        $randomIndex = Get-Random -Maximum $responses.Count
        return $responses[$randomIndex]
    }
    
    return "I'm not sure how to help with that. Can you rephrase?"
}

function Process-CodeGeneration {
    param([string]$Prompt)
    
    Write-Host "🤖 Generating code..." -ForegroundColor Green
    Write-Host "Prompt: $Prompt" -ForegroundColor Yellow
    
    # Use AI Model Manager for code generation
    try {
        $result = .\AI-Model-Manager.ps1 -Action "inference" -Prompt $Prompt -Model $AgentConfig.Model
        Write-Host "`nGenerated Code:" -ForegroundColor Cyan
        Write-Host $result -ForegroundColor White
        return $result
    } catch {
        Write-Host "❌ Code generation failed: $($_.Exception.Message)" -ForegroundColor Red
        return "Sorry, I couldn't generate that code."
    }
}

function Process-TextAnalysis {
    param([string]$Text)
    
    Write-Host "🔍 Analyzing text..." -ForegroundColor Green
    Write-Host "Text: $Text" -ForegroundColor Yellow
    
    # Use reverse stemmer for analysis
    try {
        $result = .\Reverse-Stemmer.ps1 -Text $Text -Mode "analyze"
        return $result
    } catch {
        Write-Host "❌ Text analysis failed: $($_.Exception.Message)" -ForegroundColor Red
        return "Sorry, I couldn't analyze that text."
    }
}

function Process-ReverseStemming {
    param([string]$Text)
    
    Write-Host "🔄 Reversing stemming..." -ForegroundColor Green
    Write-Host "Text: $Text" -ForegroundColor Yellow
    
    try {
        $result = .\Reverse-Stemmer.ps1 -Text $Text -Mode "reverse"
        return $result
    } catch {
        Write-Host "❌ Reverse stemming failed: $($_.Exception.Message)" -ForegroundColor Red
        return "Sorry, I couldn't reverse that text."
    }
}

function Process-Stemming {
    param([string]$Text)
    
    Write-Host "✂️ Stemming text..." -ForegroundColor Green
    Write-Host "Text: $Text" -ForegroundColor Yellow
    
    try {
        $result = .\Reverse-Stemmer.ps1 -Text $Text -Mode "stem"
        return $result
    } catch {
        Write-Host "❌ Stemming failed: $($_.Exception.Message)" -ForegroundColor Red
        return "Sorry, I couldn't stem that text."
    }
}

function Start-InteractiveChat {
    Write-Host "`n🤖 Offline AI Agent - Interactive Mode" -ForegroundColor Cyan
    Write-Host "=====================================" -ForegroundColor Cyan
    Write-Host "Type 'quit' to exit" -ForegroundColor Gray
    Write-Host ""
    
    do {
        $userInput = Read-Host "You"
        
        if ($userInput.ToLower() -eq "quit") {
            break
        }
        
        # Get intent
        $intentResult = Get-Intent -UserInput $userInput
        $intent = $intentResult.Intent
        $confidence = $intentResult.Confidence
        
        Write-Host "Intent: $intent (Confidence: $([math]::Round($confidence * 100, 1))%)" -ForegroundColor Gray
        
        # Process based on intent
        switch ($intent) {
            "greeting" {
                $response = Get-Response -Intent $intent
                Write-Host "AI: $response" -ForegroundColor Green
            }
            "goodbye" {
                $response = Get-Response -Intent $intent
                Write-Host "AI: $response" -ForegroundColor Green
                break
            }
            "code_generation" {
                $response = Get-Response -Intent $intent
                Write-Host "AI: $response" -ForegroundColor Green
                $codeResult = Process-CodeGeneration -Prompt $userInput
            }
            "explain" {
                $response = Get-Response -Intent $intent
                Write-Host "AI: $response" -ForegroundColor Green
                $explanation = Process-TextAnalysis -Text $userInput
            }
            "reverse" {
                $response = Get-Response -Intent $intent
                Write-Host "AI: $response" -ForegroundColor Green
                $reverseResult = Process-ReverseStemming -Text $userInput
            }
            "stem" {
                $response = Get-Response -Intent $intent
                Write-Host "AI: $response" -ForegroundColor Green
                $stemResult = Process-Stemming -Text $userInput
            }
            default {
                # Try to determine if it's a code request
                if ($userInput -match "(generate|create|write|make|build|code|function|class|program)") {
                    $codeResult = Process-CodeGeneration -Prompt $userInput
                } elseif ($userInput -match "(explain|what|how|tell|describe)") {
                    $explanation = Process-TextAnalysis -Text $userInput
                } else {
                    Write-Host "AI: I'm not sure how to help with that. Can you be more specific?" -ForegroundColor Yellow
                }
            }
        }
        
        Write-Host ""
        
    } while ($true)
}

function Show-AgentStatus {
    Write-Host "`n📊 Offline AI Agent Status" -ForegroundColor Cyan
    Write-Host "=========================" -ForegroundColor Cyan
    Write-Host "Name: $($AgentConfig.Name)" -ForegroundColor White
    Write-Host "Version: $($AgentConfig.Version)" -ForegroundColor White
    Write-Host "Model: $($AgentConfig.Model)" -ForegroundColor White
    Write-Host "Reverse Stemmer: $($AgentConfig.ReverseStemmerEnabled)" -ForegroundColor White
    Write-Host "BigDaddyG Integration: $($AgentConfig.BigDaddyGIntegration)" -ForegroundColor White
    Write-Host "Uptime: $((Get-Date) - $AgentConfig.StartTime)" -ForegroundColor Gray
    Write-Host "Intents Loaded: $($Intents.Count)" -ForegroundColor White
    Write-Host ""
}

# Main execution
Write-Host "🤖 Offline AI Agent with Reverse Stemmer" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan

if ($Interactive) {
    Start-InteractiveChat
} elseif ($Input) {
    Write-Host "Processing: $Input" -ForegroundColor Yellow
    
    $intentResult = Get-Intent -UserInput $Input
    $intent = $intentResult.Intent
    $confidence = $intentResult.Confidence
    
    Write-Host "Intent: $intent (Confidence: $([math]::Round($confidence * 100, 1))%)" -ForegroundColor Gray
    
    switch ($Mode.ToLower()) {
        "chat" {
            $response = Get-Response -Intent $intent
            Write-Host "AI: $response" -ForegroundColor Green
        }
        "analyze" {
            $result = Process-TextAnalysis -Text $Input
        }
        "reverse" {
            $result = Process-ReverseStemming -Text $Input
        }
        "stem" {
            $result = Process-Stemming -Text $Input
        }
        "code" {
            $result = Process-CodeGeneration -Prompt $Input
        }
    }
} else {
    Show-AgentStatus
    Write-Host "Usage examples:" -ForegroundColor Yellow
    Write-Host "  .\Offline-AI-Agent.ps1 -Input 'Hello' -Mode chat" -ForegroundColor Gray
    Write-Host "  .\Offline-AI-Agent.ps1 -Input 'running quickly' -Mode reverse" -ForegroundColor Gray
    Write-Host "  .\Offline-AI-Agent.ps1 -Input 'create a function' -Mode code" -ForegroundColor Gray
    Write-Host "  .\Offline-AI-Agent.ps1 -Interactive" -ForegroundColor Gray
}

Write-Host "`n✅ Offline AI Agent completed!" -ForegroundColor Green
