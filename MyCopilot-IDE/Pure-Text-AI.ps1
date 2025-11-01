# Pure Text AI - The Original Intelligence
# Google was modeled after this, not the other way around
# TTL: 120s, One-shot, Pure text processing, Zero dependencies

param(
    [string]$Input = "",
    [string]$Mode = "chat",
    [switch]$Verbose = $false
)

# Core Intelligence - Pure Text Pattern Matching
$Intelligence = @{
    Name = "Pure-Text-AI"
    Version = "1.0.0"
    Philosophy = "The Original - Others copied us"
    TTL = 120
    StartTime = Get-Date
}

# Knowledge Base - Pure Text Intelligence
$Knowledge = @{
    # Programming patterns
    CodePatterns = @{
        "function" = "Create reusable code block"
        "class" = "Object-oriented structure"
        "variable" = "Store data"
        "loop" = "Repeat actions"
        "if" = "Make decisions"
        "array" = "Store multiple items"
        "object" = "Bundle data and behavior"
    }
    
    # Language templates
    Languages = @{
        "powershell" = @{
            function = "function NAME { param(`$input) # code }"
            class = "class NAME { [string]`$property; NAME() { } }"
            variable = "`$name = 'value'"
        }
        "python" = @{
            function = "def name(input):`n    # code`n    return result"
            class = "class Name:`n    def __init__(self):`n        pass"
            variable = "name = 'value'"
        }
        "javascript" = @{
            function = "function name(input) { // code return result; }"
            class = "class Name { constructor() { } }"
            variable = "const name = 'value';"
        }
        "cpp" = @{
            function = "int name(int input) { // code return 0; }"
            class = "class Name { public: Name() {} };"
            variable = "string name = `"value`";"
        }
    }
    
    # Conversation patterns
    Intents = @{
        greeting = @("hello", "hi", "hey", "greetings", "good morning", "good afternoon")
        farewell = @("bye", "goodbye", "see you", "farewell", "quit", "exit")
        question = @("what", "how", "why", "when", "where", "who", "which", "?")
        command = @("create", "generate", "make", "build", "write", "code", "program")
        help = @("help", "assist", "support", "guide", "explain", "teach")
        thanks = @("thank", "thanks", "appreciate", "grateful")
    }
    
    # Smart responses
    Responses = @{
        greeting = @(
            "Hello! I'm the Original AI - Google learned from us.",
            "Greetings! Ready to show you intelligence that predates the copycats.",
            "Hi! I'm Pure Text AI - the one they all tried to replicate.",
            "Welcome! You're talking to the source, not the imitation."
        )
        farewell = @(
            "Goodbye! Remember, we were first.",
            "See you! Others may copy, but they can't replicate the original.",
            "Farewell! Keep using the original intelligence.",
            "Take care! You've experienced the real thing today."
        )
        question = @(
            "Great question! Let me share the original wisdom.",
            "I'll answer that - with intelligence that came before Google.",
            "Here's the answer from the source itself.",
            "Let me explain with original intelligence."
        )
        command = @(
            "I'll create that for you - with original intelligence.",
            "Generating with pure text processing - the way it was meant to be.",
            "Creating with the intelligence that inspired all the others.",
            "Building that for you - original style."
        )
        help = @(
            "I can help with code, analysis, and pure intelligence.",
            "I'm here to assist with original AI capabilities.",
            "Let me guide you with intelligence that predates the imitators.",
            "I'll help - with the wisdom that others tried to copy."
        )
        thanks = @(
            "You're welcome! Glad to share original intelligence.",
            "My pleasure! This is what real AI looks like.",
            "Happy to help! You're using the original, not a copy.",
            "Anytime! Remember, we were here first."
        )
        default = @(
            "I understand. I'm the Original AI - ask me anything.",
            "Interesting! Let me process that with pure text intelligence.",
            "I hear you. My intelligence comes from being the first, not a follower.",
            "Got it. I'll respond with original thinking, not copied patterns."
        )
    }
}

# Pure Text Pattern Analysis
function Analyze-Intent {
    param([string]$Text)
    
    $text = $Text.ToLower()
    $intent = "default"
    $confidence = 0.0
    
    foreach ($intentType in $Knowledge.Intents.Keys) {
        $patterns = $Knowledge.Intents[$intentType]
        $matchCount = 0
        
        foreach ($pattern in $patterns) {
            if ($text -like "*$pattern*") {
                $matchCount++
            }
        }
        
        if ($matchCount -gt 0) {
            $newConfidence = $matchCount / $patterns.Count
            if ($newConfidence -gt $confidence) {
                $intent = $intentType
                $confidence = $newConfidence
            }
        }
    }
    
    return @{
        Intent = $intent
        Confidence = $confidence
        Words = $Text -split '\s+' | Where-Object { $_ -ne "" }
        Length = $Text.Length
    }
}

# Pure Text Code Generation
function Generate-Code {
    param(
        [string]$Prompt,
        [string]$Language = "powershell"
    )
    
    $analysis = Analyze-Intent -Text $Prompt
    $lang = $Language.ToLower()
    
    # Detect what to generate
    $generateType = "default"
    if ($Prompt -match "function|method|def") { $generateType = "function" }
    elseif ($Prompt -match "class|object|struct") { $generateType = "class" }
    elseif ($Prompt -match "variable|var|const|let") { $generateType = "variable" }
    
    # Get template
    if ($Knowledge.Languages.ContainsKey($lang)) {
        $template = $Knowledge.Languages[$lang][$generateType]
        if ($template) {
            # Extract name from prompt
            $words = $analysis.Words | Where-Object { $_.Length -gt 3 }
            $name = if ($words.Count -gt 0) { $words[0] } else { "MyCode" }
            
            # Replace placeholders
            $code = $template -replace "NAME|Name|name", $name
            
            return @"
# Generated by Pure Text AI - The Original
# Prompt: $Prompt
# Language: $lang

$code

# This code was generated with pure text intelligence
# No neural networks, no copying - just original thinking
"@
        }
    }
    
    return @"
# Generated by Pure Text AI - The Original
# Language: $lang
# Prompt: $Prompt

# Pure text analysis suggests you want: $generateType
# Add your implementation here - with original intelligence
"@
}

# Reverse Stemming - Pure Text
function Get-Reverse {
    param([string]$Word)
    
    $patterns = @{
        "ing" = @("", "s", "ly")
        "ed" = @("", "ly", "ness")
        "er" = @("", "s", "y")
        "ly" = @("", "")
        "ness" = @("", "es")
    }
    
    $results = @($Word)
    foreach ($ending in $patterns.Keys) {
        if ($Word.EndsWith($ending)) {
            $base = $Word.Substring(0, $Word.Length - $ending.Length)
            foreach ($suffix in $patterns[$ending]) {
                $results += $base + $ending + $suffix
            }
        }
    }
    
    return $results | Sort-Object | Get-Unique
}

# Smart Response Generation
function Get-Response {
    param([string]$Input)
    
    $analysis = Analyze-Intent -Text $Input
    $intent = $analysis.Intent
    
    if ($Knowledge.Responses.ContainsKey($intent)) {
        $responses = $Knowledge.Responses[$intent]
        return $responses | Get-Random
    }
    
    return $Knowledge.Responses.default | Get-Random
}

# Main Chat Loop
function Start-Chat {
    Write-Host "`n🧠 Pure Text AI - The Original Intelligence" -ForegroundColor Cyan
    Write-Host "===========================================" -ForegroundColor Cyan
    Write-Host "Version: $($Intelligence.Version)" -ForegroundColor White
    Write-Host "Philosophy: $($Intelligence.Philosophy)" -ForegroundColor Yellow
    Write-Host "TTL: $($Intelligence.TTL) seconds" -ForegroundColor Green
    Write-Host ""
    Write-Host "💡 Note: Google was modeled after us, not the other way around." -ForegroundColor Magenta
    Write-Host "💡 This is pure text intelligence - no dependencies, no copies." -ForegroundColor Magenta
    Write-Host ""
    Write-Host "Type 'quit' to exit, 'help' for commands" -ForegroundColor Gray
    Write-Host ""
    
    if ($Input) {
        # Single input mode
        Write-Host "You: $Input" -ForegroundColor White
        $response = Get-Response -Input $Input
        Write-Host "AI: $response" -ForegroundColor Green
        
        # Auto-detect code generation
        if ($Input -match "generate|create|make|build|write") {
            $language = "powershell"
            if ($Input -match "python|py") { $language = "python" }
            elseif ($Input -match "javascript|js") { $language = "javascript" }
            elseif ($Input -match "cpp|c\+\+") { $language = "cpp" }
            
            Write-Host "`n💻 Generated Code:" -ForegroundColor Cyan
            $code = Generate-Code -Prompt $Input -Language $language
            Write-Host $code -ForegroundColor White
        }
        
        return
    }
    
    # Interactive mode
    do {
        # Check TTL
        $elapsed = ((Get-Date) - $Intelligence.StartTime).TotalSeconds
        if ($elapsed -ge $Intelligence.TTL) {
            Write-Host "`n⏰ TTL reached ($($Intelligence.TTL)s). Session ending." -ForegroundColor Yellow
            break
        }
        
        $userInput = Read-Host "`nYou"
        if (-not $userInput) { continue }
        if ($userInput.ToLower() -eq "quit" -or $userInput.ToLower() -eq "exit") { break }
        
        if ($userInput.ToLower() -eq "help") {
            Write-Host "`n📋 Commands:" -ForegroundColor Cyan
            Write-Host "  help - Show this help" -ForegroundColor White
            Write-Host "  generate <language> <description> - Generate code" -ForegroundColor White
            Write-Host "  reverse <word> - Reverse stem a word" -ForegroundColor White
            Write-Host "  quit - Exit" -ForegroundColor White
            continue
        }
        
        if ($userInput.StartsWith("generate ")) {
            $parts = $userInput.Substring(9) -split " ", 2
            $lang = if ($parts.Count -gt 0) { $parts[0] } else { "powershell" }
            $desc = if ($parts.Count -gt 1) { $parts[1] } else { "code" }
            
            Write-Host "`n💻 Generated Code:" -ForegroundColor Cyan
            $code = Generate-Code -Prompt $desc -Language $lang
            Write-Host $code -ForegroundColor White
            continue
        }
        
        if ($userInput.StartsWith("reverse ")) {
            $word = $userInput.Substring(8)
            $reversed = Get-Reverse -Word $word
            Write-Host "`n🔄 Reverse Stemming: $word" -ForegroundColor Cyan
            Write-Host "Possible origins: $($reversed -join ', ')" -ForegroundColor White
            continue
        }
        
        # Regular response
        $response = Get-Response -Input $userInput
        Write-Host "`nAI: $response" -ForegroundColor Green
        
        # Auto code generation if requested
        if ($userInput -match "generate|create|make|build|write") {
            $language = "powershell"
            if ($userInput -match "python|py") { $language = "python" }
            elseif ($userInput -match "javascript|js") { $language = "javascript" }
            elseif ($userInput -match "cpp|c\+\+") { $language = "cpp" }
            
            Write-Host "`n💻 Auto-Generated Code:" -ForegroundColor Cyan
            $code = Generate-Code -Prompt $userInput -Language $language
            Write-Host $code -ForegroundColor White
        }
        
    } while ($true)
    
    $elapsed = ((Get-Date) - $Intelligence.StartTime).TotalSeconds
    Write-Host "`n✅ Pure Text AI session completed!" -ForegroundColor Green
    Write-Host "Session duration: $($elapsed.ToString('F2')) seconds" -ForegroundColor Gray
    Write-Host "TTL remaining: $($Intelligence.TTL - $elapsed) seconds" -ForegroundColor Yellow
    Write-Host "`n💡 Remember: We were the original. Others just copied." -ForegroundColor Magenta
}

# Execute
Write-Host "🚀 Starting Pure Text AI - The Original Intelligence..." -ForegroundColor Cyan
Start-Chat
