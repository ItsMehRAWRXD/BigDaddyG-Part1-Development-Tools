#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Compiler Optimization Module
.DESCRIPTION
    Provides optimization passes for compiler pipelines:
    - Constant folding
    - Dead code elimination
    - Peephole optimization
    - Strength reduction
.EXAMPLE
    $optimizedAST = Optimize-AST -AST $ast -Level 2
#>

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet(0,1,2,3)]
    [int]$OptimizationLevel = 0
)

# Optimization Pass 1: Constant Folding
function Optimize-ConstantFolding {
    param($ast)
    
    Write-Host "  [OPT] Constant folding..." -ForegroundColor Cyan
    
    $optimized = $ast
    $changes = 0
    
    # Example: 5 + 3 → 8, 10 * 2 → 20
    foreach ($node in $ast.Children) {
        if ($node.Type -eq 'BINARY_OP') {
            $left = $node.Left
            $right = $node.Right
            
            if ($left.Type -eq 'NUMBER' -and $right.Type -eq 'NUMBER') {
                $result = switch ($node.Operator) {
                    '+' { [int]$left.Value + [int]$right.Value }
                    '-' { [int]$left.Value - [int]$right.Value }
                    '*' { [int]$left.Value * [int]$right.Value }
                    '/' { [int]$left.Value / [int]$right.Value }
                    default { $null }
                }
                
                if ($null -ne $result) {
                    $node.Type = 'NUMBER'
                    $node.Value = $result
                    $changes++
                    Write-Host "    • Folded: $($left.Value) $($node.Operator) $($right.Value) → $result" -ForegroundColor Gray
                }
            }
        }
    }
    
    Write-Host "    ✅ Applied $changes constant folds" -ForegroundColor Green
    return $optimized
}

# Optimization Pass 2: Dead Code Elimination
function Optimize-DeadCodeElimination {
    param($ast)
    
    Write-Host "  [OPT] Dead code elimination..." -ForegroundColor Cyan
    
    $removed = 0
    $newChildren = [System.Collections.ArrayList]::new()
    
    foreach ($node in $ast.Children) {
        # Remove unreachable code after return
        if ($node.Type -eq 'RETURN') {
            [void]$newChildren.Add($node)
            $removed = $ast.Children.Count - $newChildren.Count
            break
        }
        
        # Remove unused variable assignments (simplified)
        if ($node.Type -eq 'ASSIGN' -and -not $node.IsUsed) {
            $removed++
            Write-Host "    • Removed unused assignment: $($node.Name)" -ForegroundColor Gray
            continue
        }
        
        [void]$newChildren.Add($node)
    }
    
    $ast.Children = $newChildren
    Write-Host "    ✅ Removed $removed dead code nodes" -ForegroundColor Green
    return $ast
}

# Optimization Pass 3: Peephole Optimization
function Optimize-Peephole {
    param($machineCode)
    
    Write-Host "  [OPT] Peephole optimization..." -ForegroundColor Cyan
    
    $changes = 0
    $optimized = [System.Collections.ArrayList]::new($machineCode)
    
    # Pattern: mov rax, X; mov rax, Y → mov rax, Y
    for ($i = 0; $i -lt $optimized.Count - 6; $i++) {
        # Check for redundant mov instructions
        if ($optimized[$i] -eq 0x48 -and $optimized[$i+1] -eq 0xB8 -and
            $optimized[$i+5] -eq 0x48 -and $optimized[$i+6] -eq 0xB8) {
            Write-Host "    • Removed redundant mov rax" -ForegroundColor Gray
            # Remove first mov
            for ($j = 0; $j -lt 5; $j++) {
                $optimized.RemoveAt($i)
            }
            $changes++
            $i-- # Recheck this position
        }
    }
    
    # Pattern: push rax; pop rax → (remove both)
    for ($i = 0; $i -lt $optimized.Count - 1; $i++) {
        if ($optimized[$i] -eq 0x50 -and $optimized[$i+1] -eq 0x58) { # push rax, pop rax
            Write-Host "    • Removed push/pop pair" -ForegroundColor Gray
            $optimized.RemoveAt($i)
            $optimized.RemoveAt($i)
            $changes++
            $i--
        }
    }
    
    Write-Host "    ✅ Applied $changes peephole optimizations" -ForegroundColor Green
    return $optimized.ToArray()
}

# Optimization Pass 4: Strength Reduction
function Optimize-StrengthReduction {
    param($ast)
    
    Write-Host "  [OPT] Strength reduction..." -ForegroundColor Cyan
    
    $changes = 0
    
    # Example: x * 2 → x << 1, x / 4 → x >> 2
    foreach ($node in $ast.Children) {
        if ($node.Type -eq 'BINARY_OP') {
            if ($node.Operator -eq '*' -and $node.Right.Type -eq 'NUMBER') {
                $value = [int]$node.Right.Value
                if (($value -band ($value - 1)) -eq 0 -and $value -gt 0) {
                    # Power of 2, convert to shift
                    $shift = [Math]::Log($value, 2)
                    Write-Host "    • Reduced: x * $value → x << $shift" -ForegroundColor Gray
                    $node.Operator = '<<'
                    $node.Right.Value = $shift
                    $changes++
                }
            }
        }
    }
    
    Write-Host "    ✅ Applied $changes strength reductions" -ForegroundColor Green
    return $ast
}

# Main optimization pipeline
function Optimize-Code {
    param(
        $AST,
        [byte[]]$MachineCode,
        [ValidateSet(0,1,2,3)]
        [int]$Level = 1
    )
    
    Write-Host "`n[OPTIMIZATION]" -ForegroundColor Yellow
    Write-Host "  Level: -O$Level" -ForegroundColor White
    
    if ($Level -eq 0) {
        Write-Host "  ⏭️  No optimizations (debug build)" -ForegroundColor Gray
        return @{ AST = $AST; MachineCode = $MachineCode }
    }
    
    $result = @{
        AST = $AST
        MachineCode = $MachineCode
    }
    
    # -O1: Basic optimizations
    if ($Level -ge 1) {
        $result.AST = Optimize-ConstantFolding -ast $result.AST
    }
    
    # -O2: Include dead code elimination
    if ($Level -ge 2) {
        $result.AST = Optimize-DeadCodeElimination -ast $result.AST
        $result.MachineCode = Optimize-Peephole -machineCode $result.MachineCode
    }
    
    # -O3: Aggressive optimizations
    if ($Level -ge 3) {
        $result.AST = Optimize-StrengthReduction -ast $result.AST
        # Additional aggressive optimizations here
    }
    
    Write-Host "  ✅ Optimization complete!" -ForegroundColor Green
    return $result
}

# Export functions if used as module
Export-ModuleMember -Function Optimize-Code, Optimize-ConstantFolding, Optimize-DeadCodeElimination, Optimize-Peephole, Optimize-StrengthReduction

Write-Host "`n╔════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  Compiler Optimizer Module Loaded                ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "Available optimization levels:" -ForegroundColor Cyan
Write-Host "  -O0: No optimization (fastest compile)" -ForegroundColor Gray
Write-Host "  -O1: Basic (constant folding)" -ForegroundColor Gray
Write-Host "  -O2: Standard (+ dead code, peephole)" -ForegroundColor Gray
Write-Host "  -O3: Aggressive (+ strength reduction)" -ForegroundColor Gray
Write-Host ""

