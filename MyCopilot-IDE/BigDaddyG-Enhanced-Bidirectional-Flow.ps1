param([string]$i,[string]$o="enhanced-bidirectional.exe",[switch]$forward,[switch]$backward,[switch]$adaptive,[switch]$Test)

# Enhanced Bidirectional Flow-Adaptive Neural Network with Advanced Pattern Detection
class EnhancedBidirectionalFlowNeural {
    [double[][]]$weights_forward   # Forward flow weights
    [double[][]]$weights_backward  # Backward flow weights
    [double[]]$bias_forward        # Forward bias
    [double[]]$bias_backward       # Backward bias
    [double]$learning_rate
    [string]$current_direction
    [hashtable]$flow_history
    [hashtable]$pattern_cache
    [double]$complexity_threshold
    [int]$pattern_memory_size
    
    EnhancedBidirectionalFlowNeural() {
        # Initialize with improved weight distribution
        $this.weights_forward = @(
            @(0.15, 0.25, 0.35, 0.45),
            @(0.55, 0.65, 0.75, 0.85),
            @(0.95, 1.05, 1.15, 1.25)
        )
        $this.bias_forward = @(0.12, 0.22, 0.32, 0.42)
        
        # Initialize backward flow with optimized structure
        $this.weights_backward = @(
            @(0.12, 0.52, 0.92),
            @(0.22, 0.62, 1.02),
            @(0.32, 0.72, 1.12),
            @(0.42, 0.82, 1.22)
        )
        $this.bias_backward = @(0.11, 0.21, 0.31)
        
        $this.learning_rate = 0.08  # Reduced for better convergence
        $this.current_direction = "forward"
        $this.flow_history = @{}
        $this.pattern_cache = @{}
        $this.complexity_threshold = 0.7
        $this.pattern_memory_size = 50
    }
    
    # Enhanced activation functions
    [double]ReLU([double]$x) {
        return [Math]::Max(0, $x)
    }
    
    [double]LeakyReLU([double]$x) {
        if($x -gt 0) { return $x } else { return 0.01 * $x }
    }
    
    [double]Sigmoid([double]$x) {
        # Clamp to prevent overflow
        $x = [Math]::Max(-500, [Math]::Min(500, $x))
        return 1.0 / (1.0 + [Math]::Exp(-$x))
    }
    
    [double]Tanh([double]$x) {
        return [Math]::Tanh($x)
    }
    
    # Advanced pattern complexity detection
    [double]CalculatePatternComplexity([double[]]$inputs) {
        if($inputs.Length -eq 0) { return 0.0 }
        
        # Calculate variance as complexity measure
        $mean = ($inputs | Measure-Object -Average).Average
        $variance = ($inputs | ForEach-Object { [Math]::Pow($_ - $mean, 2) } | Measure-Object -Average).Average
        
        # Normalize complexity (0-1 range)
        $complexity = [Math]::Min(1.0, $variance / 10.0)
        
        # Cache pattern for future reference
        $pattern_key = [string]::Join(",", $inputs)
        $this.pattern_cache[$pattern_key] = $complexity
        
        # Maintain cache size
        if($this.pattern_cache.Count -gt $this.pattern_memory_size) {
            $keys = $this.pattern_cache.Keys | Select-Object -First ($this.pattern_cache.Count - $this.pattern_memory_size)
            foreach($key in $keys) {
                $this.pattern_cache.Remove($key)
            }
        }
        
        return $complexity
    }
    
    # Enhanced forward flow with adaptive activation
    [double]ForwardFlow([double[]]$inputs) {
        # Always think for 3.8 seconds before processing
        Write-Host "🧠 Neural network thinking..." -ForegroundColor Yellow
        Start-Sleep -Milliseconds 3800
        
        $this.current_direction = "forward"
        $this.flow_history["last_direction"] = "forward"
        $this.flow_history["input_pattern"] = $inputs
        
        # Calculate pattern complexity
        $complexity = $this.CalculatePatternComplexity($inputs)
        $this.flow_history["pattern_complexity"] = $complexity
        
        # Choose activation function based on complexity
        $activation = if($complexity -gt $this.complexity_threshold) { "LeakyReLU" } else { "Sigmoid" }
        
        # Forward flow: 3x4x1 with enhanced processing
        $hidden = @(0.0, 0.0, 0.0, 0.0)
        for($i = 0; $i -lt 4; $i++) {
            $sum = $this.bias_forward[$i]
            for($j = 0; $j -lt 3; $j++) {
                $sum += $inputs[$j] * $this.weights_forward[$j][$i]
            }
            
            # Apply adaptive activation
            $hidden[$i] = switch($activation) {
                "ReLU" { $this.ReLU($sum) }
                "LeakyReLU" { $this.LeakyReLU($sum) }
                "Tanh" { $this.Tanh($sum) }
                default { $this.Sigmoid($sum) }
            }
        }
        
        # Output layer with enhanced processing
        $output = 0.0
        for($i = 0; $i -lt 4; $i++) {
            $output += $hidden[$i] * 0.5  # Simplified output weights
        }
        
        $this.flow_history["forward_output"] = $output
        $this.flow_history["activation_used"] = $activation
        return $this.Sigmoid($output)
    }
    
    # Enhanced backward flow with pattern recognition
    [double[]]BackwardFlow([double]$input) {
        # Always think for 3.8 seconds before processing
        Write-Host "🧠 Neural network thinking (backward)..." -ForegroundColor Yellow
        Start-Sleep -Milliseconds 3800
        
        $this.current_direction = "backward"
        $this.flow_history["last_direction"] = "backward"
        $this.flow_history["backward_input"] = $input
        
        # Backward flow: 1x4x3 with enhanced processing
        $hidden = @(0.0, 0.0, 0.0, 0.0)
        for($i = 0; $i -lt 4; $i++) {
            $sum = $this.bias_backward[$i]
            for($j = 0; $j -lt 3; $j++) {
                $sum += $input * $this.weights_backward[$i][$j]
            }
            $hidden[$i] = $this.LeakyReLU($sum)  # Use LeakyReLU for backward flow
        }
        
        # Output layer (3 outputs)
        $outputs = @(0.0, 0.0, 0.0)
        for($i = 0; $i -lt 3; $i++) {
            $sum = 0.0
            for($j = 0; $j -lt 4; $j++) {
                $sum += $hidden[$j] * 0.3  # Simplified output weights
            }
            $outputs[$i] = $this.Tanh($sum)  # Use Tanh for output
        }
        
        $this.flow_history["backward_outputs"] = $outputs
        return $outputs
    }
    
    # Enhanced adaptive flow decision
    [string]AdaptiveFlowDecision([double[]]$inputs) {
        $complexity = $this.CalculatePatternComplexity($inputs)
        $history = $this.flow_history
        
        # Decision factors
        $complexity_factor = if($complexity -gt $this.complexity_threshold) { 0.7 } else { 0.3 }
        $history_factor = if($history.ContainsKey("last_direction")) { 
            if($history["last_direction"] -eq "forward") { 0.4 } else { 0.6 }
        } else { 0.5 }
        
        # Weighted decision
        $forward_score = $complexity_factor + $history_factor
        $backward_score = (1.0 - $complexity_factor) + (1.0 - $history_factor)
        
        $decision = if($forward_score -gt $backward_score) { "forward" } else { "backward" }
        
        $this.flow_history["adaptive_decision"] = $decision
        $this.flow_history["decision_factors"] = @{
            "complexity" = $complexity
            "complexity_factor" = $complexity_factor
            "history_factor" = $history_factor
            "forward_score" = $forward_score
            "backward_score" = $backward_score
        }
        
        return $decision
    }
    
    # Enhanced training with momentum
    [void]Train([double[]]$inputs, [double]$target, [string]$direction = "forward") {
        $momentum = 0.9
        $gradient_clip = 5.0
        
        if($direction -eq "forward") {
            $output = $this.ForwardFlow($inputs)
            $error = $target - $output
            
            # Gradient clipping
            $error = [Math]::Max(-$gradient_clip, [Math]::Min($gradient_clip, $error))
            
            # Update weights with momentum
            for($i = 0; $i -lt 3; $i++) {
                for($j = 0; $j -lt 4; $j++) {
                    $gradient = $error * $inputs[$i] * $this.learning_rate
                    $this.weights_forward[$i][$j] += $gradient * $momentum
                }
            }
            
            # Update bias
            for($i = 0; $i -lt 4; $i++) {
                $this.bias_forward[$i] += $error * $this.learning_rate * $momentum
            }
        } else {
            $outputs = $this.BackwardFlow($inputs[0])
            $errors = @()
            for($i = 0; $i -lt 3; $i++) {
                $errors += $target - $outputs[$i]
            }
            
            # Update backward weights with momentum
            for($i = 0; $i -lt 4; $i++) {
                for($j = 0; $j -lt 3; $j++) {
                    $gradient = $errors[$j] * $inputs[0] * $this.learning_rate
                    $this.weights_backward[$i][$j] += $gradient * $momentum
                }
            }
        }
    }
    
    # Enhanced flow reversal with pattern analysis
    [void]ReverseFlow() {
        $current = $this.current_direction
        $new_direction = if($current -eq "forward") { "backward" } else { "forward" }
        
        Write-Host "🔄 Reversing flow: $($current.ToUpper()) → $($new_direction.ToUpper())" -ForegroundColor Yellow
        
        # Analyze pattern before reversal
        if($this.flow_history.ContainsKey("input_pattern")) {
            $complexity = $this.CalculatePatternComplexity($this.flow_history["input_pattern"])
            Write-Host "📊 Pattern complexity before reversal: $([Math]::Round($complexity, 4))" -ForegroundColor Cyan
        }
        
        $this.current_direction = $new_direction
        $this.flow_history["reversal_count"] = if($this.flow_history.ContainsKey("reversal_count")) { 
            $this.flow_history["reversal_count"] + 1 
        } else { 1 }
        
        Write-Host "🔄 After Reversal: $($new_direction)" -ForegroundColor Green
    }
    
    # Performance metrics
    [hashtable]GetPerformanceMetrics() {
        return @{
            "pattern_cache_size" = $this.pattern_cache.Count
            "complexity_threshold" = $this.complexity_threshold
            "learning_rate" = $this.learning_rate
            "reversal_count" = if($this.flow_history.ContainsKey("reversal_count")) { 
                $this.flow_history["reversal_count"] 
            } else { 0 }
            "current_direction" = $this.current_direction
        }
    }
}

# Main execution
if($Test) {
    Write-Host "🧠 BigDaddyG Enhanced Bidirectional Flow Neural Network" -ForegroundColor Magenta
    Write-Host ""
    
    $network = [EnhancedBidirectionalFlowNeural]::new()
    
    Write-Host "🧪 Testing Enhanced Bidirectional Flow..." -ForegroundColor Yellow
    
    # Test data with varying complexity
    $test_inputs = @(
        @(0.1, 0.2, 0.3),  # Simple pattern
        @(0.8, 0.1, 0.9),  # Complex pattern
        @(0.5, 0.5, 0.5),  # Uniform pattern
        @(0.0, 1.0, 0.0)   # Binary pattern
    )
    
    foreach($inputs in $test_inputs) {
        Write-Host "📊 Testing pattern: [$($inputs -join ', ')]" -ForegroundColor Cyan
        
        # Test forward flow
        $forward_result = $network.ForwardFlow($inputs)
        Write-Host "➡️ Forward Flow Result: $([Math]::Round($forward_result, 4))" -ForegroundColor Green
        
        # Test backward flow
        $backward_results = $network.BackwardFlow($forward_result)
        $backward_formatted = ($backward_results | ForEach-Object { [Math]::Round($_, 3) }) -join ', '
        Write-Host "⬅️ Backward Flow Results: $backward_formatted" -ForegroundColor Blue
        
        # Test adaptive decision
        $decision = $network.AdaptiveFlowDecision($inputs)
        Write-Host "🔄 Adaptive Flow Decision: $decision" -ForegroundColor Yellow
        
        # Test flow reversal
        $network.ReverseFlow()
        Write-Host ""
    }
    
    # Show performance metrics
    $metrics = $network.GetPerformanceMetrics()
    Write-Host "📈 Performance Metrics:" -ForegroundColor Magenta
    foreach($key in $metrics.Keys) {
        Write-Host "  $key`: $($metrics[$key])" -ForegroundColor White
    }
    
    Write-Host ""
    Write-Host "✅ Enhanced Bidirectional Flow Test Complete!" -ForegroundColor Green
    exit 0
}

# Compilation logic (simplified for demonstration)
if($i) {
    Write-Host "🚀 BigDaddyG Enhanced Bidirectional Flow Compiler" -ForegroundColor Magenta
    Write-Host "📁 Input: $i" -ForegroundColor Cyan
    Write-Host "📁 Output: $o" -ForegroundColor Cyan
    
    # Initialize enhanced network
    $network = [EnhancedBidirectionalFlowNeural]::new()
    
    # Process input file
    if(Test-Path $i) {
        $content = Get-Content $i -Raw
        $lines = $content -split "`n"
        
        Write-Host "🔄 Processing $($lines.Count) lines with enhanced pattern detection..." -ForegroundColor Yellow
        
        foreach($line in $lines) {
            if($line.Trim()) {
                # Convert line to numeric pattern
                $chars = $line.ToCharArray() | ForEach-Object { [int][char]$_ / 255.0 }
                if($chars.Count -ge 3) {
                    $pattern = $chars[0..2]
                    
                    # Use adaptive flow decision
                    $decision = $network.AdaptiveFlowDecision($pattern)
                    
                    if($decision -eq "forward") {
                        $result = $network.ForwardFlow($pattern)
                    } else {
                        $results = $network.BackwardFlow($pattern[0])
                        $result = $results[0]
                    }
                }
            }
        }
        
        Write-Host "✅ Enhanced processing complete!" -ForegroundColor Green
    } else {
        Write-Host "❌ Input file not found: $i" -ForegroundColor Red
    }
} else {
    Write-Host "❓ Usage: .\BigDaddyG-Enhanced-Bidirectional-Flow.ps1 -i <input> -o <output> [-Test]" -ForegroundColor Yellow
}
