# Offline AI Agent - Complete Self-Contained AI System
# TTL: 120s, One-shot, Full source, No edits, No persistence

param(
    [string]$Input = "",
    [string]$Mode = "chat",  # chat, analyze, generate, reverse
    [switch]$Verbose = $false
)

# AI Agent Configuration
$AgentConfig = @{
    Name = "OfflineAI"
    Version = "1.0.0"
    TTL = 120
    StartTime = Get-Date
    Capabilities = @("chat", "analyze", "generate", "reverse", "stem", "unstem")
    Memory = @{}
    Context = @{}
}

# Knowledge Base - Self-contained intelligence
$KnowledgeBase = @{
    Programming = @{
        Languages = @("PowerShell", "Python", "JavaScript", "C++", "C#", "Java", "Rust", "Go")
        Patterns = @{
            "class" = "Object-oriented programming structure"
            "function" = "Reusable code block"
            "variable" = "Data storage container"
            "loop" = "Iterative execution"
            "condition" = "Decision making structure"
        }
        BestPractices = @{
            "naming" = "Use descriptive, clear names"
            "comments" = "Document complex logic"
            "modularity" = "Break code into small functions"
            "testing" = "Write tests for all functions"
            "security" = "Validate all inputs"
        }
    }
    
    AI = @{
        Concepts = @{
            "neural_network" = "Computational model inspired by biological neural networks"
            "machine_learning" = "Algorithm that improves through experience"
            "deep_learning" = "ML using neural networks with multiple layers"
            "natural_language" = "AI processing of human language"
            "computer_vision" = "AI interpretation of visual information"
        }
        Techniques = @{
            "supervised_learning" = "Learning with labeled training data"
            "unsupervised_learning" = "Finding patterns in unlabeled data"
            "reinforcement_learning" = "Learning through trial and error"
            "transfer_learning" = "Applying knowledge from one task to another"
        }
    }
    
    General = @{
        Facts = @{
            "earth_circumference" = "40,075 km"
            "speed_of_light" = "299,792,458 m/s"
            "pi" = "3.14159265359"
            "golden_ratio" = "1.61803398875"
        }
        Concepts = @{
            "logic" = "Systematic reasoning"
            "creativity" = "Original thought and expression"
            "problem_solving" = "Systematic approach to challenges"
            "communication" = "Exchange of information"
        }
    }
}

# Reverse Stemmer Integration
function Get-ReverseStem {
    param([string]$Word)
    $patterns = @{
        "ing" = @("ing", "ings", "ingly")
        "ed" = @("ed", "edly", "edness")
        "er" = @("er", "ers", "ery")
        "est" = @("est", "estly")
        "ly" = @("ly", "lily")
        "tion" = @("tion", "tional", "tionally")
        "ness" = @("ness", "nesses")
        "ment" = @("ment", "mental")
        "ful" = @("ful", "fully", "fulness")
        "less" = @("less", "lessly")
        "able" = @("able", "ably", "ableness")
        "ive" = @("ive", "ively", "iveness")
        "ous" = @("ous", "ously", "ousness")
        "al" = @("al", "ally", "alness")
        "ic" = @("ic", "ically", "icness")
        "ize" = @("ize", "ization", "izational")
        "ise" = @("ise", "isation", "isational")
        "fy" = @("fy", "fication", "fically")
        "ate" = @("ate", "ation", "ational")
        "en" = @("en", "ening", "enment")
        "ify" = @("ify", "ification", "ifical")
    }
    
    $results = @($Word)
    foreach ($ending in $patterns.Keys) {
        if ($Word.ToLower().EndsWith($ending)) {
            $base = $Word.Substring(0, $Word.Length - $ending.Length)
            foreach ($replacement in $patterns[$ending]) {
                $results += $base + $replacement
            }
        }
    }
    return $results | Sort-Object | Get-Unique
}

# Lancaster Stemmer
function Get-LancasterStem {
    param([string]$Word)
    $word = $Word.ToLower()
    $rules = @(
        @{pattern = "ies$"; replacement = "y"},
        @{pattern = "ied$"; replacement = "y"},
        @{pattern = "ing$"; replacement = ""},
        @{pattern = "ed$"; replacement = ""},
        @{pattern = "er$"; replacement = ""},
        @{pattern = "est$"; replacement = ""},
        @{pattern = "ly$"; replacement = ""},
        @{pattern = "tion$"; replacement = "t"},
        @{pattern = "sion$"; replacement = "s"},
        @{pattern = "ness$"; replacement = ""},
        @{pattern = "ment$"; replacement = ""},
        @{pattern = "ful$"; replacement = ""},
        @{pattern = "less$"; replacement = ""},
        @{pattern = "able$"; replacement = ""},
        @{pattern = "ible$"; replacement = ""},
        @{pattern = "ive$"; replacement = ""},
        @{pattern = "ous$"; replacement = ""},
        @{pattern = "al$"; replacement = ""},
        @{pattern = "ic$"; replacement = ""},
        @{pattern = "ize$"; replacement = ""},
        @{pattern = "ise$"; replacement = ""},
        @{pattern = "fy$"; replacement = ""},
        @{pattern = "ate$"; replacement = ""},
        @{pattern = "en$"; replacement = ""},
        @{pattern = "ify$"; replacement = ""}
    )
    
    foreach ($rule in $rules) {
        if ($word -match $rule.pattern) {
            $word = $word -replace $rule.pattern, $rule.replacement
            break
        }
    }
    return $word
}

# Natural Language Processing
function Analyze-Input {
    param([string]$Text)
    
    $analysis = @{
        Words = $Text -split '\s+' | Where-Object { $_ -ne "" }
        Length = $Text.Length
        WordCount = ($Text -split '\s+' | Where-Object { $_ -ne "" }).Count
        Sentiment = "neutral"
        Intent = "unknown"
        Entities = @()
        Keywords = @()
    }
    
    # Basic sentiment analysis
    $positiveWords = @("good", "great", "excellent", "amazing", "wonderful", "fantastic", "awesome", "love", "like", "happy", "joy", "success")
    $negativeWords = @("bad", "terrible", "awful", "horrible", "hate", "dislike", "sad", "angry", "frustrated", "problem", "error", "fail")
    
    $positiveCount = 0
    $negativeCount = 0
    
    foreach ($word in $analysis.Words) {
        $cleanWord = $word.ToLower() -replace '[^\w]', ''
        if ($positiveWords -contains $cleanWord) { $positiveCount++ }
        if ($negativeWords -contains $cleanWord) { $negativeCount++ }
    }
    
    if ($positiveCount -gt $negativeCount) { $analysis.Sentiment = "positive" }
    elseif ($negativeCount -gt $positiveCount) { $analysis.Sentiment = "negative" }
    
    # Intent detection
    $greetingPatterns = @("hello", "hi", "hey", "greetings", "good morning", "good afternoon", "good evening")
    $questionPatterns = @("what", "how", "why", "when", "where", "who", "which", "?")
    $commandPatterns = @("create", "generate", "make", "build", "write", "code", "program")
    
    $textLower = $Text.ToLower()
    if ($greetingPatterns | Where-Object { $textLower -like "*$_*" }) { $analysis.Intent = "greeting" }
    elseif ($questionPatterns | Where-Object { $textLower -like "*$_*" }) { $analysis.Intent = "question" }
    elseif ($commandPatterns | Where-Object { $textLower -like "*$_*" }) { $analysis.Intent = "command" }
    
    # Extract keywords
    $stopWords = @("the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by", "is", "are", "was", "were", "be", "been", "have", "has", "had", "do", "does", "did", "will", "would", "could", "should")
    $analysis.Keywords = $analysis.Words | Where-Object { $_.ToLower() -notin $stopWords -and $_.Length -gt 2 } | Select-Object -First 10
    
    return $analysis
}

# Code Generation Engine
function Generate-Code {
    param(
        [string]$Prompt,
        [string]$Language = "PowerShell"
    )
    
    $analysis = Analyze-Input -Text $Prompt
    $code = ""
    
    switch ($Language.ToLower()) {
        "powershell" {
            if ($analysis.Intent -eq "command" -and $analysis.Keywords -contains "function") {
                $funcName = if ($analysis.Keywords -contains "function") { $analysis.Keywords[1] } else { "NewFunction" }
                $code = @"
function $funcName {
    param(
        [string]`$Input
    )
    
    # Generated function based on: $Prompt
    Write-Host "Executing $funcName" -ForegroundColor Green
    
    # Add your logic here
    return `$Input
}
"@
            } elseif ($analysis.Keywords -contains "class") {
                $className = if ($analysis.Keywords -contains "class") { $analysis.Keywords[1] } else { "NewClass" }
                $code = @"
class $className {
    [string]`$Name
    [string]`$Description
    
    $className([string]`$name, [string]`$description) {
        `$this.Name = `$name
        `$this.Description = `$description
    }
    
    [string] GetInfo() {
        return "`$(`$this.Name): `$(`$this.Description)"
    }
}
"@
            } else {
                $code = @"
# Generated PowerShell code based on: $Prompt
Write-Host "Processing request..." -ForegroundColor Green

# Add your implementation here
`$result = "Hello from generated code!"
Write-Host `$result -ForegroundColor Yellow
"@
            }
        }
        
        "python" {
            if ($analysis.Keywords -contains "function") {
                $funcName = if ($analysis.Keywords -contains "function") { $analysis.Keywords[1] } else { "new_function" }
                $code = @"
def $funcName(input_data):
    \"\"\"
    Generated function based on: $Prompt
    \"\"\"
    print(f"Executing {`$funcName}")
    
    # Add your logic here
    return input_data

# Example usage
if __name__ == "__main__":
    result = $funcName("test")
    print(result)
"@
            } elseif ($analysis.Keywords -contains "class") {
                $className = if ($analysis.Keywords -contains "class") { $analysis.Keywords[1] } else { "NewClass" }
                $code = @"
class ${className}:
    def __init__(self, name, description):
        self.name = name
        self.description = description
    
    def get_info(self):
        return f"{self.name}: {self.description}"

# Example usage
if __name__ == "__main__":
    obj = ${className}("Test", "Generated class")
    print(obj.get_info())
"@
            } else {
                $code = @"
# Generated Python code based on: $Prompt
print("Processing request...")

# Add your implementation here
result = "Hello from generated code!"
print(result)
"@
            }
        }
        
        "javascript" {
            if ($analysis.Keywords -contains "function") {
                $funcName = if ($analysis.Keywords -contains "function") { $analysis.Keywords[1] } else { "newFunction" }
                $code = @"
function $funcName(inputData) {
    // Generated function based on: $Prompt
    console.log(`Executing ${`$funcName}`);
    
    // Add your logic here
    return inputData;
}

// Example usage
const result = $funcName("test");
console.log(result);
"@
            } elseif ($analysis.Keywords -contains "class") {
                $className = if ($analysis.Keywords -contains "class") { $analysis.Keywords[1] } else { "NewClass" }
                $code = @"
class ${className} {
    constructor(name, description) {
        this.name = name;
        this.description = description;
    }
    
    getInfo() {
        return `${this.name}: ${this.description}`;
    }
}

// Example usage
const obj = new ${className}("Test", "Generated class");
console.log(obj.getInfo());
"@
            } else {
                $code = @"
// Generated JavaScript code based on: $Prompt
console.log("Processing request...");

// Add your implementation here
const result = "Hello from generated code!";
console.log(result);
"@
            }
        }
        
        "cpp" {
            if ($analysis.Keywords -contains "class") {
                $className = if ($analysis.Keywords -contains "class") { $analysis.Keywords[1] } else { "NewClass" }
                $code = @"
#include <iostream>
#include <string>

class ${className} {
private:
    std::string name;
    std::string description;
    
public:
    ${className}(const std::string& name, const std::string& description) 
        : name(name), description(description) {}
    
    std::string getInfo() const {
        return name + ": " + description;
    }
};

int main() {
    ${className} obj("Test", "Generated class");
    std::cout << obj.getInfo() << std::endl;
    return 0;
}
"@
            } else {
                $code = @"
#include <iostream>
#include <string>

// Generated C++ code based on: $Prompt
int main() {
    std::cout << "Processing request..." << std::endl;
    
    // Add your implementation here
    std::string result = "Hello from generated code!";
    std::cout << result << std::endl;
    
    return 0;
}
"@
            }
        }
    }
    
    return $code
}

# Response Generation Engine
function Generate-Response {
    param(
        [string]$Input,
        [string]$Mode = "chat"
    )
    
    $analysis = Analyze-Input -Text $Input
    $response = ""
    
    switch ($Mode.ToLower()) {
        "chat" {
            switch ($analysis.Intent) {
                "greeting" {
                    $greetings = @(
                        "Hello! I'm your offline AI agent. How can I help you today?",
                        "Hi there! I'm ready to assist you with any questions or tasks.",
                        "Greetings! I'm an offline AI agent with full capabilities. What would you like to know?",
                        "Hello! I can help with code generation, analysis, reverse engineering, and more. What's on your mind?"
                    )
                    $response = $greetings | Get-Random
                }
                "question" {
                    if ($analysis.Keywords -contains "code" -or $analysis.Keywords -contains "programming") {
                        $response = "I can help with programming questions! I support multiple languages including PowerShell, Python, JavaScript, and C++. What specific programming topic would you like to explore?"
                    } elseif ($analysis.Keywords -contains "ai" -or $analysis.Keywords -contains "artificial") {
                        $response = "I'm an offline AI agent with capabilities in natural language processing, code generation, reverse engineering, and pattern analysis. I can help with AI concepts, machine learning, and neural networks. What would you like to know about AI?"
                    } else {
                        $response = "That's an interesting question! I can help with programming, AI concepts, general knowledge, and technical analysis. Could you provide more details about what you'd like to know?"
                    }
                }
                "command" {
                    if ($analysis.Keywords -contains "generate" -or $analysis.Keywords -contains "create") {
                        $response = "I can generate code in multiple languages! Just specify the language and what you want to create. For example: 'Generate a Python function for data processing' or 'Create a C++ class for a game object'."
                    } else {
                        $response = "I'm ready to help with your request! I can generate code, analyze text, perform reverse stemming, and provide technical assistance. What specific task would you like me to perform?"
                    }
                }
                default {
                    $responses = @(
                        "I understand. Could you provide more details about what you'd like me to help with?",
                        "That's interesting! I can help with code generation, analysis, reverse engineering, and technical questions. What would you like to explore?",
                        "I'm here to help! I have capabilities in programming, AI, natural language processing, and more. What can I assist you with?",
                        "I'm ready to assist! I can generate code, analyze patterns, perform reverse operations, and answer technical questions. What's your request?"
                    )
                    $response = $responses | Get-Random
                }
            }
        }
        
        "analyze" {
            $response = "Analysis Results:`n"
            $response += "Words: $($analysis.WordCount)`n"
            $response += "Sentiment: $($analysis.Sentiment)`n"
            $response += "Intent: $($analysis.Intent)`n"
            $response += "Keywords: $($analysis.Keywords -join ', ')`n"
            $response += "Length: $($analysis.Length) characters"
        }
        
        "reverse" {
            $words = $analysis.Words | Where-Object { $_.Length -gt 3 }
            $response = "Reverse Stemming Results:`n"
            foreach ($word in $words) {
                $reversed = Get-ReverseStem -Word $word
                $response += "$word -> $($reversed -join ', ')`n"
            }
        }
    }
    
    return $response
}

# Main AI Agent Loop
function Start-AIAgent {
    Write-Host "`n🤖 Offline AI Agent - Complete Self-Contained System" -ForegroundColor Cyan
    Write-Host "===================================================" -ForegroundColor Cyan
    Write-Host "Version: $($AgentConfig.Version)" -ForegroundColor White
    Write-Host "TTL: $($AgentConfig.TTL) seconds" -ForegroundColor Yellow
    Write-Host "Capabilities: $($AgentConfig.Capabilities -join ', ')" -ForegroundColor Green
    Write-Host "Start Time: $($AgentConfig.StartTime)" -ForegroundColor Gray
    Write-Host ""
    
    if ($Input) {
        Write-Host "Processing: $Input" -ForegroundColor Yellow
        $response = Generate-Response -Input $Input -Mode $Mode
        Write-Host "`nResponse:" -ForegroundColor Green
        Write-Host $response -ForegroundColor White
        
        if ($Mode -eq "generate" -and $Input -like "*code*") {
            $language = "PowerShell"
            if ($Input -like "*python*") { $language = "Python" }
            elseif ($Input -like "*javascript*") { $language = "JavaScript" }
            elseif ($Input -like "*cpp*" -or $Input -like "*c++*") { $language = "C++" }
            
            Write-Host "`nGenerated Code ($language):" -ForegroundColor Cyan
            $code = Generate-Code -Prompt $Input -Language $language
            Write-Host $code -ForegroundColor White
        }
    } else {
        Write-Host "Starting interactive mode..." -ForegroundColor Green
        Write-Host "Type 'quit' to exit, 'help' for commands" -ForegroundColor Gray
        Write-Host ""
        
        do {
            $userInput = Read-Host "You"
            if ($userInput.ToLower() -eq "quit") { break }
            if ($userInput.ToLower() -eq "help") {
                Write-Host "`nAvailable commands:" -ForegroundColor Cyan
                Write-Host "  help - Show this help" -ForegroundColor White
                Write-Host "  analyze <text> - Analyze text" -ForegroundColor White
                Write-Host "  reverse <text> - Reverse stem words" -ForegroundColor White
                Write-Host "  generate <language> <description> - Generate code" -ForegroundColor White
                Write-Host "  quit - Exit agent" -ForegroundColor White
                continue
            }
            
            $response = Generate-Response -Input $userInput -Mode "chat"
            Write-Host "`nAI: $response" -ForegroundColor Green
            
            # Auto-detect code generation requests
            if ($userInput -like "*generate*" -or $userInput -like "*create*" -or $userInput -like "*write*") {
                $language = "PowerShell"
                if ($userInput -like "*python*") { $language = "Python" }
                elseif ($userInput -like "*javascript*") { $language = "JavaScript" }
                elseif ($userInput -like "*cpp*" -or $userInput -like "*c++*") { $language = "C++" }
                
                Write-Host "`nGenerated Code ($language):" -ForegroundColor Cyan
                $code = Generate-Code -Prompt $userInput -Language $language
                Write-Host $code -ForegroundColor White
            }
            
        } while ($true)
    }
    
    $elapsed = (Get-Date) - $AgentConfig.StartTime
    Write-Host "`n✅ AI Agent session completed!" -ForegroundColor Green
    Write-Host "Session duration: $($elapsed.TotalSeconds.ToString('F2')) seconds" -ForegroundColor Gray
    Write-Host "TTL remaining: $($AgentConfig.TTL - $elapsed.TotalSeconds) seconds" -ForegroundColor Yellow
}

# Execute AI Agent
Start-AIAgent
