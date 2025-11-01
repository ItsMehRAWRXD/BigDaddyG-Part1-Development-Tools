function Optimize-IR {
    param(
        [array]$IR,
        [string]$Level = 'O2'  # O0, O1, O2, O3, Os (size)
    )
    
    Write-Host "  Running optimization level: $Level" -ForegroundColor Cyan
    
    $optimized = $IR
    
    # Dead code elimination
    $optimized = Remove-DeadCode $optimized
    
    # Constant folding
    $optimized = Fold-Constants $optimized
    
    # Common subexpression elimination
    $optimized = Eliminate-CSE $optimized
    
    # Loop optimization
    $optimized = Optimize-Loops $optimized
    
    # Inline small functions
    if ($Level -in @('O2', 'O3')) {
        $optimized = Inline-Functions $optimized
    }
    
    # Vectorization (O3 only)
    if ($Level -eq 'O3') {
        $optimized = Vectorize-Loops $optimized
    }
    
    # Size optimization (Os)
    if ($Level -eq 'Os') {
        $optimized = Optimize-Size $optimized
    }
    
    Write-Host "✅ IR optimized ($($IR.Count) → $($optimized.Count) instructions)" -ForegroundColor Green
    
    return $optimized
}

function Remove-DeadCode { param($ir)
    # Remove unreachable code
    $reachable = @()
    $visited = @{}
    
    foreach ($inst in $ir) {
        if ($inst.Op -eq 'Return') { break }
        if (!$visited[$inst.Op]) {
            $reachable += $inst
            $visited[$inst.Op] = $true
        }
    }
    
    return $reachable
}

function Fold-Constants { param($ir)
    # Evaluate constant expressions at compile time
    foreach ($inst in $ir) {
        if ($inst.Op -eq 'Add' -and $inst.Left -is [int] -and $inst.Right -is [int]) {
            $inst.Op = 'Const'
            $inst.Value = $inst.Left + $inst.Right
        }
    }
    return $ir
}
