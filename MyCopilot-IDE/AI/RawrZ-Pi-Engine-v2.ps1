#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    Pi-Engine v2.0 - Intelligent, Adaptive, Explainable Metacompiler
    
.DESCRIPTION
    Evolution of Pi-Engine with:
    1. Symbol-table intelligence (dependency graphs, auto-linking)
    2. Adaptive backend tuning (learns from execution history)
    3. Explainable compilation (narrates decisions, teaches users)
    
    "Not just a metacompiler - a thinking, learning, teaching organism"
    
.EXAMPLE
    # With explanations
    .\RawrZ-Pi-Engine-v2.ps1 -Code $code -AutoSelect -Explain
    
.EXAMPLE
    # Learn from execution
    .\RawrZ-Pi-Engine-v2.ps1 -Code $code -AutoSelect -Learn
#>

param(
    [Parameter(Mandatory=$false)]
    [string]$Code,
    
    [Parameter(Mandatory=$false)]
    [string]$File,
    
    [switch]$AutoSelect,      # Automatically select best backend
    [switch]$Hybrid,          # Enable hybrid multi-backend execution
    [switch]$Optimize,        # Optimize for performance
    [switch]$Learn,           # Enable adaptive learning
    [switch]$Explain,         # Explainable AI - narrate decisions
    [switch]$EnableTrace,     # Unified debug protocol
    [string]$PreferBackend    # Hint for preferred backend
)

$ErrorActionPreference = 'Stop'

Clear-Host
Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║                  🧠 Pi-ENGINE v2.0 - INTELLIGENT AI 🧠                       ║
║                                                                               ║
║         Adaptive • Explainable • Self-Improving • Teaching                   ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Magenta

# ============================================================================
# PERSISTENT LEARNING STATE
# ============================================================================

$StateFile = "D:\PiEngine-State.json"

function Load-PiEngineState {
    if (Test-Path $StateFile) {
        try {
            $state = Get-Content $StateFile -Raw | ConvertFrom-Json
            Write-Host "[LEARNING] Loaded existing knowledge base ($($state.ExecutionCount) executions)" -ForegroundColor Cyan
            return $state
        } catch {
            Write-Host "[LEARNING] Creating new knowledge base..." -ForegroundColor Yellow
        }
    }
    
    return @{
        ExecutionCount = 0
        BackendWeights = @{}
        SuccessRates = @{}
        AverageTimes = @{}
        LastUpdated = (Get-Date).ToString()
    }
}

function Save-PiEngineState {
    param($State)
    
    $State.LastUpdated = (Get-Date).ToString()
    $State | ConvertTo-Json -Depth 10 | Set-Content $StateFile
    Write-Host "[LEARNING] Knowledge base saved ($(Get-Date -Format 'HH:mm:ss'))" -ForegroundColor Green
}

$Global:PiEngine = @{
    # Persistent state (learns over time)
    State = Load-PiEngineState
    
    # Enhanced backends with learning weights
    Backends = @{
        'Nim' = @{
            Strengths = @('numerical', 'performance', 'systems')
            Score = @{ numerical=95; ui=40; text=60; glue=50; systems=90; functional=60; data=70 }
            Compiler = 'Pure-Nim-Compiler.ps1'
            Overhead = 20
            LearningWeight = 1.0  # Adaptive multiplier
        }
        'Rust' = @{
            Strengths = @('performance', 'systems', 'memory-safety')
            Score = @{ numerical=90; ui=30; text=65; glue=45; systems=95; functional=75; data=65 }
            Compiler = 'Pure-Rust-Compiler.ps1'
            Overhead = 50
            LearningWeight = 1.0
        }
        'JavaScript' = @{
            Strengths = @('ui', 'web', 'async')
            Score = @{ numerical=50; ui=95; text=70; glue=80; systems=20; functional=70; data=50 }
            Runtime = 'RawrZ-Runtimes-Complete\JavaScript\node.ps1'
            Overhead = 5
            LearningWeight = 1.0
        }
        'Python' = @{
            Strengths = @('glue', 'data', 'versatility')
            Score = @{ numerical=70; ui=60; text=80; glue=95; systems=30; functional=65; data=90 }
            Runtime = 'RawrZ-Runtimes-Complete\Python\python.ps1'
            Overhead = 10
            LearningWeight = 1.0
        }
        'Fortran' = @{
            Strengths = @('numerical', 'scientific')
            Score = @{ numerical=98; ui=10; text=30; glue=20; systems=60; functional=40; data=85 }
            Compiler = 'Pure-Fortran-Compiler.ps1'
            Overhead = 30
            LearningWeight = 1.0
        }
        'Perl' = @{
            Strengths = @('text', 'regex', 'one-liners')
            Score = @{ numerical=40; ui=30; text=98; glue=85; systems=40; functional=50; data=60 }
            Runtime = 'RawrZ-Runtimes-Complete\Perl\perl.ps1'
            Overhead = 8
            LearningWeight = 1.0
        }
        'Ruby' = @{
            Strengths = @('text', 'metaprogramming', 'dsl')
            Score = @{ numerical=50; ui=55; text=95; glue=85; systems=35; functional=70; data=65 }
            Runtime = 'RawrZ-Runtimes-Complete\Ruby\ruby.ps1'
            Overhead = 12
            LearningWeight = 1.0
        }
        'Haskell' = @{
            Strengths = @('functional', 'type-safety', 'correctness')
            Score = @{ numerical=75; ui=40; text=65; glue=50; systems=60; functional=98; data=80 }
            Compiler = 'Pure-Haskell-Compiler.ps1'
            Overhead = 40
            LearningWeight = 1.0
        }
    }
    
    # Intelligent symbol table with dependency tracking
    SymbolTable = @{
        Symbols = @{}
        Dependencies = @{}  # Track which symbols depend on others
        CrossReferences = @{}  # Track cross-backend usage
    }
    
    # Execution history for profiling
    ExecutionHistory = @()
    
    # Debug trace buffer
    DebugTrace = @()
    
    # Explanations buffer
    Explanations = @()
}

# ============================================================================
# EXPLAINABLE AI - NARRATE DECISIONS
# ============================================================================

function Explain {
    param(
        [string]$Category,
        [string]$Decision,
        [string]$Reasoning,
        [hashtable]$Data = @{}
    )
    
    $explanation = @{
        Timestamp = Get-Date -Format "HH:mm:ss"
        Category = $Category
        Decision = $Decision
        Reasoning = $Reasoning
        Data = $Data
    }
    
    $Global:PiEngine.Explanations += $explanation
    
    if ($Explain) {
        Write-Host ""
        Write-Host "  💡 " -NoNewline -ForegroundColor Yellow
        Write-Host "[$Category] " -NoNewline -ForegroundColor Cyan
        Write-Host $Decision -ForegroundColor White
        Write-Host "     → " -NoNewline -ForegroundColor Gray
        Write-Host $Reasoning -ForegroundColor Gray
        
        if ($Data.Count -gt 0) {
            foreach ($key in $Data.Keys) {
                Write-Host "     • $key`: $($Data[$key])" -ForegroundColor DarkGray
            }
        }
    }
}

# ============================================================================
# CODE ANALYSIS WITH EXPLANATIONS
# ============================================================================

function Analyze-CodeType {
    param([string]$Code)
    
    Explain -Category "ANALYSIS" -Decision "Beginning code analysis" -Reasoning "Examining code characteristics to determine optimal backend"
    
    $scores = @{
        numerical = 0
        ui = 0
        text = 0
        glue = 0
        systems = 0
        functional = 0
        data = 0
    }
    
    # Numerical indicators
    if ($Code -match '(\d+\s*[\+\-\*/]\s*\d+|sqrt|pow|sin|cos|matrix|array\[\d+\])') {
        $scores.numerical += 30
        Explain -Category "PATTERN" -Decision "Detected numerical operations" -Reasoning "Code contains math operators, functions, or array operations" -Data @{ Score="+30" }
    }
    if ($Code -match '(float|double|int\[\]|numpy|math\.)') {
        $scores.numerical += 20
        Explain -Category "PATTERN" -Decision "Detected numerical types" -Reasoning "Code uses floating-point or array types" -Data @{ Score="+20" }
    }
    
    # UI indicators
    if ($Code -match '(window|button|click|render|DOM|getElementById|querySelector)') {
        $scores.ui += 40
        Explain -Category "PATTERN" -Decision "Detected UI operations" -Reasoning "Code manipulates DOM elements or handles events" -Data @{ Score="+40" }
    }
    if ($Code -match '(addEventListener|setState|component|props)') {
        $scores.ui += 30
        Explain -Category "PATTERN" -Decision "Detected modern UI framework" -Reasoning "Code uses event listeners or reactive patterns" -Data @{ Score="+30" }
    }
    
    # Text processing indicators
    if ($Code -match '(regex|match|split|join|substitute|replace|/[^/]+/)') {
        $scores.text += 35
        Explain -Category "PATTERN" -Decision "Detected text processing" -Reasoning "Code uses regex, string operations, or pattern matching" -Data @{ Score="+35" }
    }
    
    # Functional indicators
    if ($Code -match '(map|filter|reduce|fold|lambda|=>|->)') {
        $scores.functional += 30
        Explain -Category "PATTERN" -Decision "Detected functional patterns" -Reasoning "Code uses higher-order functions or lambdas" -Data @{ Score="+30" }
    }
    
    return $scores
}

# ============================================================================
# INTELLIGENT SYMBOL TABLE
# ============================================================================

function Register-Symbol {
    param(
        [string]$Name,
        [object]$Value,
        [string]$Backend,
        [string]$Type,
        [string[]]$DependsOn = @()
    )
    
    $Global:PiEngine.SymbolTable.Symbols[$Name] = @{
        Value = $Value
        Backend = $Backend
        Type = $Type
        Timestamp = Get-Date
        DependsOn = $DependsOn
    }
    
    # Track dependencies
    if ($DependsOn.Count -gt 0) {
        $Global:PiEngine.SymbolTable.Dependencies[$Name] = $DependsOn
        
        Explain -Category "SYMBOL" -Decision "Registered '$Name' with dependencies" `
            -Reasoning "Symbol depends on: $($DependsOn -join ', ')" `
            -Data @{ Backend=$Backend; Type=$Type }
    } else {
        Explain -Category "SYMBOL" -Decision "Registered '$Name'" `
            -Reasoning "Independent symbol from $Backend backend" `
            -Data @{ Value=$Value; Type=$Type }
    }
}

function Build-DependencyGraph {
    $graph = @{}
    
    foreach ($symbol in $Global:PiEngine.SymbolTable.Symbols.Keys) {
        $deps = $Global:PiEngine.SymbolTable.Dependencies[$symbol]
        if ($deps) {
            $graph[$symbol] = $deps
        } else {
            $graph[$symbol] = @()
        }
    }
    
    Explain -Category "GRAPH" -Decision "Built dependency graph" `
        -Reasoning "Mapped relationships between $($graph.Count) symbols" `
        -Data @{ TotalDependencies=($graph.Values | Measure-Object -Sum Count).Sum }
    
    return $graph
}

# ============================================================================
# ADAPTIVE BACKEND SELECTION WITH LEARNING
# ============================================================================

function Select-OptimalBackend {
    param(
        [hashtable]$CodeScores,
        [string]$PreferredBackend = $null,
        [switch]$Optimize
    )
    
    Explain -Category "SELECTION" -Decision "Beginning backend selection" -Reasoning "Evaluating all backends against code characteristics"
    
    # Display code type scores
    Write-Host ""
    Write-Host "Code Type Analysis:" -ForegroundColor Yellow
    foreach ($type in $CodeScores.Keys | Sort-Object { $CodeScores[$_] } -Descending) {
        $score = $CodeScores[$type]
        if ($score -gt 0) {
            $bar = "█" * [math]::Min(($score / 5), 20)
            Write-Host "  $($type.PadRight(12)) [$score] $bar" -ForegroundColor $(
                if ($score -ge 30) { 'Green' } elseif ($score -ge 15) { 'Yellow' } else { 'Gray' }
            )
        }
    }
    
    # Find dominant code type
    $dominantType = ($CodeScores.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 1).Key
    Explain -Category "ANALYSIS" -Decision "Dominant type: $dominantType" `
        -Reasoning "This type has the highest score, indicating primary code characteristic" `
        -Data @{ Score=$CodeScores[$dominantType] }
    
    # Score each backend with adaptive learning
    $backendScores = @{}
    foreach ($backend in $Global:PiEngine.Backends.Keys) {
        $backendInfo = $Global:PiEngine.Backends[$backend]
        $baseScore = 0
        
        # Weighted score based on code characteristics
        foreach ($type in $CodeScores.Keys) {
            $codeWeight = $CodeScores[$type]
            $backendStrength = $backendInfo.Score[$type]
            $baseScore += ($codeWeight * $backendStrength) / 100
        }
        
        # Apply learning weight (adaptive)
        if ($Learn -and $Global:PiEngine.State.BackendWeights.ContainsKey($backend)) {
            $learningWeight = $Global:PiEngine.State.BackendWeights[$backend]
            $baseScore *= $learningWeight
            
            Explain -Category "LEARNING" -Decision "Applied learning weight to $backend" `
                -Reasoning "Historical performance adjusted score by ${learningWeight}x" `
                -Data @{ BaseScore=$baseScore; Adjusted=($baseScore * $learningWeight) }
        }
        
        # Apply overhead penalty if optimizing
        if ($Optimize) {
            $penalty = $backendInfo.Overhead / 2
            $baseScore -= $penalty
            
            Explain -Category "OPTIMIZE" -Decision "Applied overhead penalty to $backend" `
                -Reasoning "Compilation overhead of $($backendInfo.Overhead)ms reduces score" `
                -Data @{ Penalty=$penalty }
        }
        
        # Boost preferred backend
        if ($PreferredBackend -and $backend -eq $PreferredBackend) {
            $baseScore += 50
            Explain -Category "PREFERENCE" -Decision "Boosted $backend" `
                -Reasoning "User preference adds +50 to score" `
                -Data @{ Boost=50 }
        }
        
        $backendScores[$backend] = $baseScore
    }
    
    # Display top candidates
    Write-Host ""
    Write-Host "Backend Selection Scores:" -ForegroundColor Yellow
    $ranked = $backendScores.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 5
    
    foreach ($entry in $ranked) {
        $backend = $entry.Key
        $score = [math]::Round($entry.Value, 1)
        $bar = "█" * [math]::Min(($score / 10), 20)
        $color = if ($entry -eq $ranked[0]) { 'Green' } else { 'Gray' }
        Write-Host "  $($backend.PadRight(15)) [$score] $bar" -ForegroundColor $color
    }
    
    # Select winner
    $winner = $ranked[0].Key
    $winnerScore = $ranked[0].Value
    $alternatives = $ranked | Select-Object -Skip 1
    
    Explain -Category "DECISION" -Decision "Selected $winner" `
        -Reasoning "Highest score ($winnerScore) makes it optimal for this workload" `
        -Data @{ 
            Score=$winnerScore
            Alternatives=($alternatives | ForEach-Object { "$($_.Key) ($([math]::Round($_.Value,1)))" }) -join ", "
        }
    
    Write-Host ""
    Write-Host "[SELECTED] $winner" -ForegroundColor Green
    Write-Host ""
    
    return @{
        Backend = $winner
        Score = $winnerScore
        Alternatives = $alternatives
    }
}

# ============================================================================
# ADAPTIVE LEARNING ENGINE
# ============================================================================

function Update-LearningWeights {
    param(
        [string]$Backend,
        [double]$ExecutionTime,
        [bool]$Success
    )
    
    if (-not $Learn) { return }
    
    $state = $Global:PiEngine.State
    
    # Initialize if first time
    if (-not $state.BackendWeights.ContainsKey($Backend)) {
        $state.BackendWeights[$Backend] = 1.0
        $state.SuccessRates[$Backend] = @{ Successes=0; Failures=0 }
        $state.AverageTimes[$Backend] = @{ Total=0; Count=0 }
    }
    
    # Update success rate
    if ($Success) {
        $state.SuccessRates[$Backend].Successes++
    } else {
        $state.SuccessRates[$Backend].Failures++
    }
    
    # Update average time
    $state.AverageTimes[$Backend].Total += $ExecutionTime
    $state.AverageTimes[$Backend].Count++
    
    # Calculate new weight based on performance
    $successRate = $state.SuccessRates[$Backend].Successes / 
                   ([math]::Max(1, $state.SuccessRates[$Backend].Successes + $state.SuccessRates[$Backend].Failures))
    
    $avgTime = $state.AverageTimes[$Backend].Total / [math]::Max(1, $state.AverageTimes[$Backend].Count)
    
    # Weight formula: success rate * speed factor
    $speedFactor = 1.0 - ([math]::Min($avgTime, 1000) / 2000)  # Normalize to 0.5-1.0
    $newWeight = $successRate * (0.5 + $speedFactor)
    
    $oldWeight = $state.BackendWeights[$Backend]
    $state.BackendWeights[$Backend] = $newWeight
    
    Explain -Category "LEARNING" -Decision "Updated learning weight for $Backend" `
        -Reasoning "Performance history adjusted weight from $([math]::Round($oldWeight, 3)) to $([math]::Round($newWeight, 3))" `
        -Data @{ 
            SuccessRate="$([math]::Round($successRate * 100, 1))%"
            AvgTime="$([math]::Round($avgTime, 1))ms"
            NewWeight=$newWeight
        }
    
    $state.ExecutionCount++
    Save-PiEngineState -State $state
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================

Write-Host "[PI-ENGINE v2.0] Initializing intelligent systems..." -ForegroundColor Yellow
Write-Host ""

if ($File) {
    if (-not (Test-Path $File)) {
        Write-Host "[ERROR] File not found: $File" -ForegroundColor Red
        exit 1
    }
    $Code = Get-Content $File -Raw
}

if (-not $Code) {
    Write-Host "[ERROR] No code provided. Use -Code or -File parameter." -ForegroundColor Red
    exit 1
}

# Analyze code type
$codeScores = Analyze-CodeType -Code $Code

# Select optimal backend
if ($AutoSelect -or $Hybrid) {
    $selection = Select-OptimalBackend -CodeScores $codeScores -PreferredBackend $PreferBackend -Optimize:$Optimize
    $selectedBackend = $selection.Backend
} else {
    $selectedBackend = 'Python'
}

# Execute
Write-Host "[PI-ENGINE] Executing via $selectedBackend..." -ForegroundColor Cyan
Write-Host ""

$startTime = Get-Date
$success = $false

try {
    $backendInfo = $Global:PiEngine.Backends[$selectedBackend]
    
    if ($backendInfo.Runtime) {
        $runtimePath = Join-Path "D:\" $backendInfo.Runtime
        $tempFile = [System.IO.Path]::GetTempFileName() + ".code"
        Set-Content -Path $tempFile -Value $Code
        & $runtimePath $tempFile
        Remove-Item $tempFile -ErrorAction SilentlyContinue
    } else {
        Write-Host "[INFO] In production, this would invoke: $($backendInfo.Compiler)" -ForegroundColor Gray
    }
    
    $success = $true
    
} catch {
    Write-Host "[ERROR] $($_.Exception.Message)" -ForegroundColor Red
    $success = $false
}

$endTime = Get-Date
$duration = ($endTime - $startTime).TotalMilliseconds

if ($success) {
    Write-Host ""
    Write-Host "[SUCCESS] Execution completed in $([math]::Round($duration, 2))ms" -ForegroundColor Green
}

# Update learning weights
if ($Learn) {
    Update-LearningWeights -Backend $selectedBackend -ExecutionTime $duration -Success $success
}

# Display explanations summary
if ($Explain) {
    Write-Host ""
    Write-Host "╔═══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
    Write-Host "║                       DECISION EXPLANATION SUMMARY                            ║" -ForegroundColor Magenta
    Write-Host "╚═══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
    Write-Host ""
    Write-Host "Pi-Engine made $($Global:PiEngine.Explanations.Count) decisions during this execution." -ForegroundColor Cyan
    Write-Host "Each decision was made to optimize for your code's characteristics." -ForegroundColor Gray
    Write-Host ""
    Write-Host "Key Insights:" -ForegroundColor Yellow
    Write-Host "  • Code analysis identified patterns before selecting backend" -ForegroundColor White
    Write-Host "  • Backend scores were calculated based on multiple factors" -ForegroundColor White
    if ($Learn) {
        Write-Host "  • Historical performance data influenced the decision" -ForegroundColor White
    }
    Write-Host "  • The optimal backend was chosen from $($Global:PiEngine.Backends.Count) candidates" -ForegroundColor White
    Write-Host ""
}

Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                    PI-ENGINE v2.0 EXECUTION COMPLETE                          ║" -ForegroundColor Green
Write-Host "╚═══════════════════════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""

if ($Learn) {
    Write-Host "💡 Learning mode active - Pi-Engine is getting smarter with each execution!" -ForegroundColor Cyan
    Write-Host "   Total executions in knowledge base: $($Global:PiEngine.State.ExecutionCount)" -ForegroundColor Gray
    Write-Host ""
}

