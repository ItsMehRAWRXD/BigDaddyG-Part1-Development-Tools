# Simple ASM Parser - Pure PowerShell Implementation
# Integrates with MyCopilot++ IDE

function Parse-ASMCode {
    param([string]$asmCode)
    
    $result = @{
        instructions = @()
        labels = @()
        directives = @()
        errors = @()
        warnings = @()
    }
    
    $lines = $asmCode -split "`n"
    $lineNumber = 0
    
    foreach ($line in $lines) {
        $lineNumber++
        $trimmedLine = $line.Trim()
        
        # Skip empty lines and comments
        if ([string]::IsNullOrWhiteSpace($trimmedLine) -or $trimmedLine.StartsWith(";")) {
            continue
        }
        
        # Parse labels
        if ($trimmedLine.EndsWith(":")) {
            $label = $trimmedLine.TrimEnd(':')
            $result.labels += @{
                name = $label
                line = $lineNumber
            }
            continue
        }
        
        # Parse directives
        if ($trimmedLine.StartsWith(".") -or $trimmedLine.StartsWith("include")) {
            $result.directives += @{
                directive = $trimmedLine
                line = $lineNumber
            }
            continue
        }
        
        # Parse instructions
        $parts = $trimmedLine -split '\s+', 2
        if ($parts.Count -gt 0) {
            $instruction = $parts[0].ToLower()
            $operands = if ($parts.Count -gt 1) { $parts[1] } else { "" }
            
            $result.instructions += @{
                instruction = $instruction
                operands = $operands
                line = $lineNumber
                original = $trimmedLine
            }
        }
    }
    
    return $result
}

function Validate-ASMCode {
    param([hashtable]$parsedASM)
    
    $errors = @()
    $warnings = @()
    
    # Check for common ASM instructions
    $validInstructions = @(
        "mov", "add", "sub", "mul", "div", "inc", "dec",
        "and", "or", "xor", "not", "shl", "shr",
        "cmp", "test", "jmp", "je", "jne", "jl", "jg",
        "call", "ret", "push", "pop", "int", "invoke", "nop"
    )
    
    foreach ($inst in $parsedASM.instructions) {
        if ($inst.instruction -notin $validInstructions) {
            $warnings += "Line $($inst.line): Unknown instruction '$($inst.instruction)'"
        }
        
        # Check for common register names
        if ($inst.operands) {
            $operandWords = $inst.operands -split '[\s,]+'
            foreach ($word in $operandWords) {
                $cleanWord = $word.Trim('[],()')
                if ($cleanWord -match '^[a-zA-Z][a-zA-Z0-9]*$' -and $cleanWord.Length -le 4) {
                    $validRegisters = @("eax", "ebx", "ecx", "edx", "esi", "edi", "esp", "ebp", 
                                       "ax", "bx", "cx", "dx", "si", "di", "sp", "bp",
                                       "al", "ah", "bl", "bh", "cl", "ch", "dl", "dh")
                    if ($cleanWord.ToLower() -notin $validRegisters -and $cleanWord -notmatch '^[0-9]+[hH]?$') {
                        $warnings += "Line $($inst.line): Unknown register or operand '$cleanWord'"
                    }
                }
            }
        }
    }
    
    return @{
        errors = $errors
        warnings = $warnings
        valid = $errors.Count -eq 0
    }
}

function Optimize-ASMCode {
    param([hashtable]$parsedASM)
    
    $optimized = $parsedASM.Clone()
    $optimized.instructions = @()
    
    foreach ($inst in $parsedASM.instructions) {
        $optimizedInst = $inst.Clone()
        
        # Remove redundant moves (mov eax, eax)
        if ($inst.instruction -eq "mov" -and $inst.operands) {
            $operands = $inst.operands -split ','
            if ($operands.Count -eq 2) {
                $dest = $operands[0].Trim()
                $src = $operands[1].Trim()
                if ($dest -eq $src) {
                    # Skip this instruction
                    continue
                }
            }
        }
        
        # Convert inc to add when beneficial
        if ($inst.instruction -eq "inc" -and $inst.operands) {
            $optimizedInst.instruction = "add"
            $optimizedInst.operands = "$($inst.operands), 1"
            $optimizedInst.original = "    add $($inst.operands), 1"
        }
        
        # Convert dec to sub when beneficial
        if ($inst.instruction -eq "dec" -and $inst.operands) {
            $optimizedInst.instruction = "sub"
            $optimizedInst.operands = "$($inst.operands), 1"
            $optimizedInst.original = "    sub $($inst.operands), 1"
        }
        
        $optimized.instructions += $optimizedInst
    }
    
    return $optimized
}

function Generate-ASMOutput {
    param([hashtable]$parsedASM)
    
    $output = @()
    
    # Add directives
    foreach ($directive in $parsedASM.directives) {
        $output += $directive.directive
    }
    
    # Add labels and instructions
    $currentLine = 0
    foreach ($inst in $parsedASM.instructions) {
        # Check if there are labels for this line
        $labelsForLine = $parsedASM.labels | Where-Object { $_.line -eq $inst.line }
        foreach ($label in $labelsForLine) {
            $output += "$($label.name):"
        }
        
        $output += $inst.original
    }
    
    return $output -join "`n"
}

# Main ASM Parser Function
function Invoke-ASMParser {
    param(
        [string]$asmCode,
        [switch]$Validate,
        [switch]$Optimize,
        [switch]$ShowTokens
    )
    
    Write-Host "🚀 Simple ASM Parser - Pure PowerShell Implementation!" -ForegroundColor Green
    
    # Parse the ASM code
    $parsed = Parse-ASMCode $asmCode
    
    Write-Host "📊 Parsing Results:" -ForegroundColor Cyan
    Write-Host "  Instructions: $($parsed.instructions.Count)" -ForegroundColor White
    Write-Host "  Labels: $($parsed.labels.Count)" -ForegroundColor White
    Write-Host "  Directives: $($parsed.directives.Count)" -ForegroundColor White
    
    # Show tokens if requested
    if ($ShowTokens) {
        Write-Host "`n🔍 Instructions Found:" -ForegroundColor Yellow
        foreach ($inst in $parsed.instructions) {
            Write-Host "  Line $($inst.line): $($inst.instruction) $($inst.operands)" -ForegroundColor White
        }
        
        if ($parsed.labels.Count -gt 0) {
            Write-Host "`n🏷️  Labels Found:" -ForegroundColor Yellow
            foreach ($label in $parsed.labels) {
                Write-Host "  Line $($label.line): $($label.name)" -ForegroundColor White
            }
        }
    }
    
    # Validate if requested
    if ($Validate) {
        Write-Host "`n🔍 Validating ASM..." -ForegroundColor Yellow
        $validation = Validate-ASMCode $parsed
        
        if ($validation.valid) {
            Write-Host "✅ ASM is valid!" -ForegroundColor Green
        } else {
            Write-Host "❌ ASM validation failed:" -ForegroundColor Red
            foreach ($error in $validation.errors) {
                Write-Host "  $error" -ForegroundColor Red
            }
        }
        
        if ($validation.warnings.Count -gt 0) {
            Write-Host "⚠️  Warnings:" -ForegroundColor Yellow
            foreach ($warning in $validation.warnings) {
                Write-Host "  $warning" -ForegroundColor Yellow
            }
        }
    }
    
    # Optimize if requested
    if ($Optimize) {
        Write-Host "`n⚡ Optimizing ASM..." -ForegroundColor Yellow
        $parsed = Optimize-ASMCode $parsed
        Write-Host "✅ ASM optimized!" -ForegroundColor Green
    }
    
    return $parsed
}

# Test the parser
if ($MyInvocation.InvocationName -ne '.') {
    # Test with sample ASM code
    $testASM = @"
; Test ASM Code
.386
.model flat, stdcall

.data
szMsg db "Hello World!", 0

.code
start:
    mov eax, 1
    mov ebx, 2
    add eax, ebx
    inc eax
    invoke MessageBox, 0, addr szMsg, 0, MB_OK
    ret
end start
"@
    
    Write-Host "🧪 Testing ASM Parser with sample code..." -ForegroundColor Magenta
    $result = Invoke-ASMParser -asmCode $testASM -Validate -Optimize -ShowTokens
    
    Write-Host "`n📄 Generated Output:" -ForegroundColor Cyan
    $output = Generate-ASMOutput $result
    Write-Host $output -ForegroundColor White
}
