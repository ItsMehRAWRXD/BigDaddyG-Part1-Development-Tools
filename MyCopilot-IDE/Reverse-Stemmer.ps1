# Reverse Stemmer - Undoes Lancaster Stemming
# Integrates with BigDaddyG AI ecosystem for reverse engineering text processing

param(
    [string]$Text = "",
    [string]$Mode = "reverse",  # reverse, stem, both, analyze
    [switch]$Verbose = $false
)

# Lancaster Stemmer Rules (Reversed)
$LancasterRules = @{
    # Common Lancaster endings and their possible original forms
    "ing" = @("ing", "ings", "ingly")
    "ed" = @("ed", "edly", "edness")
    "er" = @("er", "ers", "ery", "erly")
    "est" = @("est", "estly", "estness")
    "ly" = @("ly", "lily", "lily")
    "tion" = @("tion", "tional", "tionally")
    "sion" = @("sion", "sional", "sionally")
    "ness" = @("ness", "nesses")
    "ment" = @("ment", "mental", "mentally")
    "ful" = @("ful", "fully", "fulness")
    "less" = @("less", "lessly", "lessness")
    "able" = @("able", "ably", "ableness")
    "ible" = @("ible", "ibly", "ibleness")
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

# Common word patterns for reverse stemming
$WordPatterns = @{
    # Verb patterns
    "run" = @("run", "running", "runner", "runs")
    "walk" = @("walk", "walking", "walker", "walks", "walked")
    "talk" = @("talk", "talking", "talker", "talks", "talked")
    "work" = @("work", "working", "worker", "works", "worked")
    "play" = @("play", "playing", "player", "plays", "played")
    "read" = @("read", "reading", "reader", "reads")
    "write" = @("write", "writing", "writer", "writes", "written")
    "think" = @("think", "thinking", "thinker", "thinks", "thought")
    "know" = @("know", "knowing", "knower", "knows", "known")
    "see" = @("see", "seeing", "seer", "sees", "seen")
    
    # Noun patterns
    "book" = @("book", "books", "booking", "booked")
    "house" = @("house", "houses", "housing", "housed")
    "car" = @("car", "cars", "caring", "cared")
    "dog" = @("dog", "dogs", "dogging", "dogged")
    "cat" = @("cat", "cats", "catting", "catted")
    "tree" = @("tree", "trees", "treeing", "treed")
    "water" = @("water", "waters", "watering", "watered")
    "fire" = @("fire", "fires", "firing", "fired")
    "earth" = @("earth", "earths", "earthing", "earthed")
    "sky" = @("sky", "skies", "skying", "skied")
    
    # Adjective patterns
    "good" = @("good", "goodly", "goodness", "gooder", "goodest")
    "bad" = @("bad", "badly", "badness", "badder", "baddest")
    "big" = @("big", "bigly", "bigness", "bigger", "biggest")
    "small" = @("small", "smallly", "smallness", "smaller", "smallest")
    "fast" = @("fast", "fastly", "fastness", "faster", "fastest")
    "slow" = @("slow", "slowly", "slowness", "slower", "slowest")
    "hot" = @("hot", "hotly", "hotness", "hotter", "hottest")
    "cold" = @("cold", "coldly", "coldness", "colder", "coldest")
    "new" = @("new", "newly", "newness", "newer", "newest")
    "old" = @("old", "oldly", "oldness", "older", "oldest")
}

function Get-ReverseStem {
    param([string]$StemmedWord)
    
    $originalWords = @()
    
    # Check if it's already a complete word
    if ($WordPatterns.ContainsKey($StemmedWord.ToLower())) {
        $originalWords += $WordPatterns[$StemmedWord.ToLower()]
    }
    
    # Try to reverse common Lancaster endings
    foreach ($ending in $LancasterRules.Keys) {
        if ($StemmedWord.ToLower().EndsWith($ending)) {
            $base = $StemmedWord.Substring(0, $StemmedWord.Length - $ending.Length)
            foreach ($replacement in $LancasterRules[$ending]) {
                $originalWords += $base + $replacement
            }
        }
    }
    
    # Add the original stemmed word
    $originalWords += $StemmedWord
    
    # Remove duplicates and return
    return $originalWords | Sort-Object | Get-Unique
}

function Get-LancasterStem {
    param([string]$Word)
    
    $word = $Word.ToLower()
    
    # Apply common Lancaster stemming rules
    $patterns = @(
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
    
    foreach ($rule in $patterns) {
        if ($word -match $rule.pattern) {
            $word = $word -replace $rule.pattern, $rule.replacement
            break
        }
    }
    
    return $word
}

function Process-Text {
    param(
        [string]$InputText,
        [string]$ProcessMode
    )
    
    $words = $InputText -split '\s+' | Where-Object { $_ -ne "" }
    $results = @()
    
    foreach ($word in $words) {
        # Clean word (remove punctuation)
        $cleanWord = $word -replace '[^\w]', ''
        
        if ($cleanWord -ne "") {
            switch ($ProcessMode.ToLower()) {
                "reverse" {
                    $reversed = Get-ReverseStem -StemmedWord $cleanWord
                    $results += @{
                        Original = $word
                        Clean = $cleanWord
                        Reversed = $reversed
                        Type = "Reverse Stemming"
                    }
                }
                "stem" {
                    $stemmed = Get-LancasterStem -Word $cleanWord
                    $results += @{
                        Original = $word
                        Clean = $cleanWord
                        Stemmed = $stemmed
                        Type = "Lancaster Stemming"
                    }
                }
                "both" {
                    $stemmed = Get-LancasterStem -Word $cleanWord
                    $reversed = Get-ReverseStem -StemmedWord $stemmed
                    $results += @{
                        Original = $word
                        Clean = $cleanWord
                        Stemmed = $stemmed
                        Reversed = $reversed
                        Type = "Stem + Reverse"
                    }
                }
                "analyze" {
                    $stemmed = Get-LancasterStem -Word $cleanWord
                    $reversed = Get-ReverseStem -StemmedWord $stemmed
                    $originalReversed = Get-ReverseStem -StemmedWord $cleanWord
                    
                    $results += @{
                        Original = $word
                        Clean = $cleanWord
                        Stemmed = $stemmed
                        ReversedFromStem = $reversed
                        ReversedFromOriginal = $originalReversed
                        Type = "Full Analysis"
                    }
                }
            }
        }
    }
    
    return $results
}

function Show-Results {
    param([array]$Results, [string]$Mode)
    
    Write-Host "`n🔍 Reverse Stemmer Results" -ForegroundColor Cyan
    Write-Host "=========================" -ForegroundColor Cyan
    Write-Host "Mode: $Mode" -ForegroundColor Yellow
    Write-Host "Words Processed: $($Results.Count)" -ForegroundColor White
    Write-Host ""
    
    foreach ($result in $Results) {
        Write-Host "Word: $($result.Original)" -ForegroundColor White
        Write-Host "Clean: $($result.Clean)" -ForegroundColor Gray
        
        switch ($Mode.ToLower()) {
            "reverse" {
                Write-Host "Possible Origins: $($result.Reversed -join ', ')" -ForegroundColor Green
            }
            "stem" {
                Write-Host "Stemmed: $($result.Stemmed)" -ForegroundColor Yellow
            }
            "both" {
                Write-Host "Stemmed: $($result.Stemmed)" -ForegroundColor Yellow
                Write-Host "Reversed: $($result.Reversed -join ', ')" -ForegroundColor Green
            }
            "analyze" {
                Write-Host "Stemmed: $($result.Stemmed)" -ForegroundColor Yellow
                Write-Host "Reversed from Stem: $($result.ReversedFromStem -join ', ')" -ForegroundColor Green
                Write-Host "Reversed from Original: $($result.ReversedFromOriginal -join ', ')" -ForegroundColor Magenta
            }
        }
        Write-Host "---" -ForegroundColor DarkGray
    }
}

function Test-ReverseStemmer {
    Write-Host "`n🧪 Testing Reverse Stemmer..." -ForegroundColor Cyan
    
    $testCases = @(
        "running quickly through the forest",
        "beautiful flowers are blooming",
        "the students are studying hard",
        "amazing discoveries were made",
        "computers are processing data"
    )
    
    foreach ($testCase in $testCases) {
        Write-Host "`nTest: $testCase" -ForegroundColor Yellow
        $results = Process-Text -InputText $testCase -ProcessMode "analyze"
        Show-Results -Results $results -Mode "analyze"
    }
}

# Main execution
Write-Host "🔄 Reverse Stemmer - BigDaddyG AI Integration" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

if ($Text) {
    Write-Host "Processing: $Text" -ForegroundColor Yellow
    $results = Process-Text -InputText $Text -ProcessMode $Mode
    Show-Results -Results $results -Mode $Mode
} else {
    Write-Host "No text provided. Running test cases..." -ForegroundColor Yellow
    Test-ReverseStemmer
}

Write-Host "`n✅ Reverse Stemmer completed!" -ForegroundColor Green
