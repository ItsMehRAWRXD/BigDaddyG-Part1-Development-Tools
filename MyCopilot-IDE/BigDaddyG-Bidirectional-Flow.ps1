param([string]$i,[string]$o="bidirectional.exe",[switch]$forward,[switch]$backward,[switch]$adaptive)
function B($n){[BitConverter]::GetBytes($n)}

# Bidirectional Flow-Adaptive Neural Network
class BidirectionalFlowNeural {
    [double[][]]$weights_forward   # Forward flow weights
    [double[][]]$weights_backward  # Backward flow weights
    [double[]]$bias_forward        # Forward bias
    [double[]]$bias_backward       # Backward bias
    [double]$learning_rate
    [string]$current_direction
    [hashtable]$flow_history
    
    BidirectionalFlowNeural() {
        # Initialize forward flow (3x4x1)
        $this.weights_forward = @(
            @(0.1, 0.2, 0.3, 0.4),
            @(0.5, 0.6, 0.7, 0.8),
            @(0.9, 1.0, 1.1, 1.2)
        )
        $this.bias_forward = @(0.1, 0.2, 0.3, 0.4)
        
        # Initialize backward flow (1x4x3) - reversed structure
        $this.weights_backward = @(
            @(0.1, 0.5, 0.9),
            @(0.2, 0.6, 1.0),
            @(0.3, 0.7, 1.1),
            @(0.4, 0.8, 1.2)
        )
        $this.bias_backward = @(0.1, 0.2, 0.3)
        
        $this.learning_rate = 0.1
        $this.current_direction = "forward"
        $this.flow_history = @{}
    }
    
    [double]Sigmoid([double]$x) {
        return 1.0 / (1.0 + [Math]::Exp(-$x))
    }
    
    [double]ForwardFlow([double[]]$inputs) {
        $this.current_direction = "forward"
        $this.flow_history["last_direction"] = "forward"
        $this.flow_history["input_pattern"] = $inputs
        
        # Forward flow: 3x4x1
        $hidden = @(0.0, 0.0, 0.0, 0.0)
        for($i = 0; $i -lt 4; $i++) {
            $sum = $this.bias_forward[$i]
            for($j = 0; $j -lt 3; $j++) {
                $sum += $inputs[$j] * $this.weights_forward[$j][$i]
            }
            $hidden[$i] = $this.Sigmoid($sum)
        }
        
        # Output layer
        $output = 0.0
        for($i = 0; $i -lt 4; $i++) {
            $output += $hidden[$i] * 0.5  # Simple output weight
        }
        return $this.Sigmoid($output)
    }
    
    [double[]]BackwardFlow([double]$input) {
        $this.current_direction = "backward"
        $this.flow_history["last_direction"] = "backward"
        $this.flow_history["input_value"] = $input
        
        # Backward flow: 1x4x3 (reverse of forward)
        $hidden = @(0.0, 0.0, 0.0, 0.0)
        for($i = 0; $i -lt 4; $i++) {
            $hidden[$i] = $this.Sigmoid($input * 0.5 + $this.bias_forward[$i])
        }
        
        # Output layer (3 outputs)
        $outputs = @(0.0, 0.0, 0.0)
        for($i = 0; $i -lt 3; $i++) {
            $sum = $this.bias_backward[$i]
            for($j = 0; $j -lt 4; $j++) {
                $sum += $hidden[$j] * $this.weights_backward[$j][$i]
            }
            $outputs[$i] = $this.Sigmoid($sum)
        }
        
        return $outputs
    }
    
    [void]AdaptiveFlow([double[]]$inputs) {
        # Analyze input pattern to determine flow direction
        $pattern_complexity = 0.0
        foreach($input in $inputs) {
            $pattern_complexity += [Math]::Abs($input)
        }
        
        if($pattern_complexity -gt 2.0) {
            # Complex pattern - use forward flow
            $this.current_direction = "forward"
            Write-Host "🔄 Complex pattern detected - using FORWARD flow" -ForegroundColor Green
        } else {
            # Simple pattern - use backward flow
            $this.current_direction = "backward"
            Write-Host "🔄 Simple pattern detected - using BACKWARD flow" -ForegroundColor Yellow
        }
        
        $this.flow_history["pattern_complexity"] = $pattern_complexity
        $this.flow_history["adaptive_decision"] = $this.current_direction
    }
    
    [void]ReverseFlow() {
        if($this.current_direction -eq "forward") {
            $this.current_direction = "backward"
            Write-Host "🔄 Reversing flow: FORWARD → BACKWARD" -ForegroundColor Magenta
        } else {
            $this.current_direction = "forward"
            Write-Host "🔄 Reversing flow: BACKWARD → FORWARD" -ForegroundColor Cyan
        }
        
        $this.flow_history["reversal_count"] = ($this.flow_history["reversal_count"] + 1)
    }
    
    [void]AdaptWeights([double[]]$inputs, [double]$target) {
        # Adaptive weight adjustment based on flow direction
        if($this.current_direction -eq "forward") {
            # Adjust forward weights
            for($i = 0; $i -lt 3; $i++) {
                for($j = 0; $j -lt 4; $j++) {
                    $error = $target - $this.ForwardFlow($inputs)
                    $this.weights_forward[$i][$j] += $this.learning_rate * $error * $inputs[$i]
                }
            }
        } else {
            # Adjust backward weights
            for($i = 0; $i -lt 4; $i++) {
                for($j = 0; $j -lt 3; $j++) {
                    $error = $target - ($this.BackwardFlow($inputs[0])[0])
                    $this.weights_backward[$i][$j] += $this.learning_rate * $error * $inputs[0]
                }
            }
        }
    }
    
    [hashtable]GetFlowState() {
        return @{
            "current_direction" = $this.current_direction
            "flow_history" = $this.flow_history
            "forward_weights" = $this.weights_forward
            "backward_weights" = $this.weights_backward
        }
    }
}

Write-Host "🔄 BigDaddyG Bidirectional Flow Neural Network" -ForegroundColor Cyan

# Initialize bidirectional network
$network = [BidirectionalFlowNeural]::new()

# Training data for bidirectional flow
$trainingData = @(
    @{input=@(1.0, 0.0, 0.0); target=1.0; desc="PE Header - Forward"},
    @{input=@(0.0, 1.0, 0.0); target=0.8; desc="Assembly - Forward"},
    @{input=@(0.0, 0.0, 1.0); target=0.6; desc="Reverse - Forward"},
    @{input=@(1.0, 1.0, 1.0); target=0.9; desc="All Patterns - Forward"}
)

if($forward) {
    Write-Host "➡️ Training FORWARD flow..." -ForegroundColor Green
    $network.current_direction = "forward"
    
    for($epoch = 1; $epoch -le 100; $epoch++) {
        foreach($data in $trainingData) {
            $prediction = $network.ForwardFlow($data.input)
            $network.AdaptWeights($data.input, $data.target)
        }
        
        if($epoch % 25 -eq 0) {
            Write-Host "  Forward Epoch $epoch`: Direction = $($network.current_direction)" -ForegroundColor Gray
        }
    }
}

if($backward) {
    Write-Host "⬅️ Training BACKWARD flow..." -ForegroundColor Yellow
    $network.current_direction = "backward"
    
    for($epoch = 1; $epoch -le 100; $epoch++) {
        foreach($data in $trainingData) {
            $outputs = $network.BackwardFlow($data.input[0])
            $network.AdaptWeights($data.input, $data.target)
        }
        
        if($epoch % 25 -eq 0) {
            Write-Host "  Backward Epoch $epoch`: Direction = $($network.current_direction)" -ForegroundColor Gray
        }
    }
}

if($adaptive) {
    Write-Host "🔄 Training ADAPTIVE flow..." -ForegroundColor Magenta
    
    for($epoch = 1; $epoch -le 200; $epoch++) {
        foreach($data in $trainingData) {
            # Analyze pattern and adapt flow direction
            $network.AdaptiveFlow($data.input)
            
            if($network.current_direction -eq "forward") {
                $prediction = $network.ForwardFlow($data.input)
            } else {
                $outputs = $network.BackwardFlow($data.input[0])
                $prediction = $outputs[0]
            }
            
            $network.AdaptWeights($data.input, $data.target)
            
            # Randomly reverse flow direction
            if((Get-Random -Maximum 10) -lt 3) {
                $network.ReverseFlow()
            }
        }
        
        if($epoch % 50 -eq 0) {
            $state = $network.GetFlowState()
            Write-Host "  Adaptive Epoch $epoch`: Direction = $($state.current_direction)" -ForegroundColor Gray
        }
    }
}

# Test bidirectional flow
Write-Host "`n🧪 Testing Bidirectional Flow..." -ForegroundColor Cyan

# Test forward flow
$network.current_direction = "forward"
$forwardResult = $network.ForwardFlow(@(1.0, 0.0, 0.0))
Write-Host "➡️ Forward Flow Result: $([math]::Round($forwardResult,4))" -ForegroundColor Green

# Test backward flow
$network.current_direction = "backward"
$backwardResults = $network.BackwardFlow(0.8)
Write-Host "⬅️ Backward Flow Results: $([math]::Round($backwardResults[0],4)), $([math]::Round($backwardResults[1],4)), $([math]::Round($backwardResults[2],4))" -ForegroundColor Yellow

# Test adaptive flow
$network.AdaptiveFlow(@(1.0, 1.0, 1.0))
Write-Host "🔄 Adaptive Flow Decision: $($network.current_direction)" -ForegroundColor Magenta

# Test flow reversal
$network.ReverseFlow()
Write-Host "🔄 After Reversal: $($network.current_direction)" -ForegroundColor Cyan

# Generate PE with bidirectional neural data
if($i) {
    $c = Get-Content $i -Raw
    $d = "asm"
    if($c -match "Write-Host") { $d = "ps" }
    elseif($c -match "def\s") { $d = "py" }
    
    Write-Host "Type: $d" -ForegroundColor Yellow
    
    # Convert bidirectional network to PE bytes
    $b = @()
    
    # DOS Header
    $b += B(0x5A4D)
    1..58 | % { $b += 0 }
    $b += B(0x80)
    
    # DOS Stub
    $b += [byte[]](0x0E,0x1F,0xBA,0x0E,0,0xB4,9,0xCD,0x21,0xB8,0,0x4C,0xCD,0x21)
    
    # PE Header
    $b += [byte[]](B(0x4550)+B(0x14C)+B(1)+B(0)+B(0)+B(0)+B(0xE0)+B(0x10F))
    
    # Bidirectional Neural Data
    $neuralData = @()
    
    # Forward weights
    foreach($row in $network.weights_forward) {
        foreach($weight in $row) {
            $neuralData += [byte]([Math]::Abs($weight * 100) % 256)
        }
    }
    
    # Backward weights
    foreach($row in $network.weights_backward) {
        foreach($weight in $row) {
            $neuralData += [byte]([Math]::Abs($weight * 100) % 256)
        }
    }
    
    # Flow direction indicator
    if($network.current_direction -eq "forward") {
        $neuralData += 0xFF  # Forward flow marker
    } else {
        $neuralData += 0x00  # Backward flow marker
    }
    
    # Optional Header
    $opt = @()
    $opt += B(0x010B)
    $opt += 0x6,0
    $opt += B(0x200)
    $opt += B(0x200)
    $opt += B(0)
    $opt += B(0x1000)
    $opt += B(0x1000)
    $opt += B(0)
    $opt += B(0x400000)
    $opt += B(0x1000)
    $opt += B(0x200)
    $opt += B(0x5)
    $opt += B(0)
    $opt += B(0x5)
    $opt += B(0)
    $opt += B(0)
    $opt += B(0x3000)
    $opt += B(0x200)
    $opt += B(0)
    $opt += B(0x2)
    $opt += B(0)
    $opt += B(0x100000)
    $opt += B(0x1000)
    $opt += B(0x100000)
    $opt += B(0x1000)
    $opt += B(0)
    $opt += B(0x10)
    1..16 | % { $opt += B(0); $opt += B(0) }
    
    $b += [byte[]]$opt
    
    # Section Header
    $b += [System.Text.Encoding]::ASCII.GetBytes(".text" + [string]([char]0)*3)
    $b += B(0x200)
    $b += B(0x1000)
    $b += B(0x200)
    $b += B(0x400)
    $b += B(0)
    $b += B(0)
    $b += B(0)
    $b += B(0)
    $b += B(0x60000020)
    
    # Bidirectional Code
    $code = [byte[]](0x55,0x8B,0xEC,0x6A,0,0x6A,0,0xFF,0x15,0,0x30,0,0x40,0x6A,0,0xFF,0x15,4,0x30,0,0x40)
    while($code.Length -lt 512) { $code += 0 }
    
    # Embed bidirectional neural data
    for($i = 0; $i -lt [Math]::Min($neuralData.Length, 100); $i = $i + 1) {
        if($i -lt $code.Length) {
            $code[$i] = $neuralData[$i]
        }
    }
    
    $b += $code
    
    # Write bidirectional PE
    [IO.File]::WriteAllBytes($o, [byte[]]$b)
    
    $flowState = $network.GetFlowState()
    Write-Host "Built Bidirectional PE: $o size:$($b.Length)" -ForegroundColor Green
    Write-Host "🔄 Flow Direction: $($flowState.current_direction)" -ForegroundColor Cyan
    Write-Host "📊 Neural Data: Forward + Backward weights embedded" -ForegroundColor Magenta
}
