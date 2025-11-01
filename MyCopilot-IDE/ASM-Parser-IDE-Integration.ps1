# ASM Parser IDE Integration - Pure PowerShell
# Integrates with MyCopilot++ IDE for Assembly language support

# ASM Parser Core Functions
function Parse-ASMInstruction {
    param([string]$line)
    
    $result = @{
        instruction = ""
        operands = @()
        type = "UNKNOWN"
        valid = $false
    }
    
    $trimmed = $line.Trim()
    if ([string]::IsNullOrWhiteSpace($trimmed) -or $trimmed.StartsWith(";")) {
        return $result
    }
    
    # Split instruction and operands
    $parts = $trimmed -split '\s+', 2
    if ($parts.Count -gt 0) {
        $result.instruction = $parts[0].ToLower()
        $result.operands = if ($parts.Count -gt 1) { ($parts[1] -split ',') | ForEach-Object { $_.Trim() } } else { @() }
        
        # Determine instruction type
        $result.type = Get-ASMInstructionType $result.instruction
        $result.valid = $result.type -ne "UNKNOWN"
    }
    
    return $result
}

function Get-ASMInstructionType {
    param([string]$instruction)
    
    $instructionMap = @{
        # Data Movement
        "mov" = "DATA_MOVEMENT"
        "lea" = "DATA_MOVEMENT"
        "push" = "DATA_MOVEMENT"
        "pop" = "DATA_MOVEMENT"
        
        # Arithmetic
        "add" = "ARITHMETIC"
        "sub" = "ARITHMETIC"
        "mul" = "ARITHMETIC"
        "div" = "ARITHMETIC"
        "inc" = "ARITHMETIC"
        "dec" = "ARITHMETIC"
        
        # Logical
        "and" = "LOGICAL"
        "or" = "LOGICAL"
        "xor" = "LOGICAL"
        "not" = "LOGICAL"
        "shl" = "LOGICAL"
        "shr" = "LOGICAL"
        
        # Comparison
        "cmp" = "COMPARISON"
        "test" = "COMPARISON"
        
        # Control Flow
        "jmp" = "CONTROL_FLOW"
        "je" = "CONTROL_FLOW"
        "jne" = "CONTROL_FLOW"
        "jl" = "CONTROL_FLOW"
        "jg" = "CONTROL_FLOW"
        "call" = "CONTROL_FLOW"
        "ret" = "CONTROL_FLOW"
        
        # System
        "int" = "SYSTEM"
        "invoke" = "SYSTEM"
        "nop" = "SYSTEM"
    }
    
    if ($instructionMap.ContainsKey($instruction)) {
        return $instructionMap[$instruction]
    } else {
        return "UNKNOWN"
    }
}

function Validate-ASMOperands {
    param([string]$instruction, [string[]]$operands)
    
    $errors = @()
    $warnings = @()
    
    # Expected operand counts for common instructions
    $operandCounts = @{
        "mov" = 2
        "add" = 2
        "sub" = 2
        "mul" = 1
        "div" = 1
        "inc" = 1
        "dec" = 1
        "push" = 1
        "pop" = 1
        "jmp" = 1
        "call" = 1
        "ret" = 0
        "nop" = 0
    }
    
    if ($operandCounts.ContainsKey($instruction)) {
        $expected = $operandCounts[$instruction]
        $actual = $operands.Count
        
        if ($actual -ne $expected) {
            $errors += "Instruction '$instruction' expects $expected operands, got $actual"
        }
    }
    
    # Validate register names
    $validRegisters = @("eax", "ebx", "ecx", "edx", "esi", "edi", "esp", "ebp",
                       "ax", "bx", "cx", "dx", "si", "di", "sp", "bp",
                       "al", "ah", "bl", "bh", "cl", "ch", "dl", "dh")
    
    foreach ($operand in $operands) {
        $cleanOperand = $operand.Trim('[],()')
        if ($cleanOperand -match '^[a-zA-Z][a-zA-Z0-9]*$' -and $cleanOperand.Length -le 4) {
            if ($cleanOperand.ToLower() -notin $validRegisters -and $cleanOperand -notmatch '^[0-9]+[hH]?$') {
                $warnings += "Unknown register or operand: '$cleanOperand'"
            }
        }
    }
    
    return @{
        errors = $errors
        warnings = $warnings
        valid = $errors.Count -eq 0
    }
}

function Optimize-ASMInstruction {
    param([hashtable]$instruction)
    
    $optimized = $instruction.Clone()
    
    switch ($instruction.instruction) {
        "inc" {
            if ($instruction.operands.Count -eq 1) {
                $optimized.instruction = "add"
                $optimized.operands = @($instruction.operands[0], "1")
            }
        }
        "dec" {
            if ($instruction.operands.Count -eq 1) {
                $optimized.instruction = "sub"
                $optimized.operands = @($instruction.operands[0], "1")
            }
        }
        "mov" {
            if ($instruction.operands.Count -eq 2 -and $instruction.operands[0] -eq $instruction.operands[1]) {
                # mov eax, eax - remove this instruction
                return $null
            }
        }
    }
    
    return $optimized
}

# IDE Integration Functions
function Show-ASMSyntaxHelp {
    Write-Host "`n🚀 ASM Syntax Help - Pure Assembly Language" -ForegroundColor Green
    Write-Host "=" * 50 -ForegroundColor Cyan
    
    Write-Host "`n📝 Data Movement Instructions:" -ForegroundColor Yellow
    Write-Host "  mov dest, src     - Move data" -ForegroundColor White
    Write-Host "  lea dest, [src]   - Load effective address" -ForegroundColor White
    Write-Host "  push src          - Push to stack" -ForegroundColor White
    Write-Host "  pop dest          - Pop from stack" -ForegroundColor White
    
    Write-Host "`n🔢 Arithmetic Instructions:" -ForegroundColor Yellow
    Write-Host "  add dest, src     - Addition" -ForegroundColor White
    Write-Host "  sub dest, src     - Subtraction" -ForegroundColor White
    Write-Host "  mul src           - Multiplication" -ForegroundColor White
    Write-Host "  div src           - Division" -ForegroundColor White
    Write-Host "  inc dest          - Increment" -ForegroundColor White
    Write-Host "  dec dest          - Decrement" -ForegroundColor White
    
    Write-Host "`n🔀 Logical Instructions:" -ForegroundColor Yellow
    Write-Host "  and dest, src     - Bitwise AND" -ForegroundColor White
    Write-Host "  or dest, src      - Bitwise OR" -ForegroundColor White
    Write-Host "  xor dest, src     - Bitwise XOR" -ForegroundColor White
    Write-Host "  not dest          - Bitwise NOT" -ForegroundColor White
    Write-Host "  shl dest, count   - Shift left" -ForegroundColor White
    Write-Host "  shr dest, count   - Shift right" -ForegroundColor White
    
    Write-Host "`n🔄 Control Flow Instructions:" -ForegroundColor Yellow
    Write-Host "  jmp label         - Unconditional jump" -ForegroundColor White
    Write-Host "  je label          - Jump if equal" -ForegroundColor White
    Write-Host "  jne label         - Jump if not equal" -ForegroundColor White
    Write-Host "  call proc         - Call procedure" -ForegroundColor White
    Write-Host "  ret               - Return" -ForegroundColor White
    
    Write-Host "`n🏷️  Registers:" -ForegroundColor Yellow
    Write-Host "  32-bit: eax, ebx, ecx, edx, esi, edi, esp, ebp" -ForegroundColor White
    Write-Host "  16-bit: ax, bx, cx, dx, si, di, sp, bp" -ForegroundColor White
    Write-Host "  8-bit:  al, ah, bl, bh, cl, ch, dl, dh" -ForegroundColor White
    
    Write-Host "`n📋 Directives:" -ForegroundColor Yellow
    Write-Host "  .386              - 80386 processor" -ForegroundColor White
    Write-Host "  .model flat, stdcall - Memory model" -ForegroundColor White
    Write-Host "  .code             - Code segment" -ForegroundColor White
    Write-Host "  .data             - Data segment" -ForegroundColor White
    Write-Host "  .stack            - Stack segment" -ForegroundColor White
    Write-Host "  include file      - Include file" -ForegroundColor White
    Write-Host "  db data           - Define byte" -ForegroundColor White
    Write-Host "  dw data           - Define word" -ForegroundColor White
    Write-Host "  dd data           - Define doubleword" -ForegroundColor White
}

function Analyze-ASMCode {
    param([string]$asmCode)
    
    Write-Host "`n🔍 ASM Code Analysis" -ForegroundColor Green
    Write-Host "=" * 30 -ForegroundColor Cyan
    
    $lines = $asmCode -split "`n"
    $instructionCount = 0
    $labelCount = 0
    $directiveCount = 0
    $errors = @()
    $warnings = @()
    
    foreach ($line in $lines) {
        $trimmed = $line.Trim()
        
        if ([string]::IsNullOrWhiteSpace($trimmed) -or $trimmed.StartsWith(";")) {
            continue
        }
        
        if ($trimmed.EndsWith(":")) {
            $labelCount++
        } elseif ($trimmed.StartsWith(".") -or $trimmed.StartsWith("include")) {
            $directiveCount++
        } else {
            $instructionCount++
            $parsed = Parse-ASMInstruction $line
            if ($parsed.valid) {
                $validation = Validate-ASMOperands $parsed.instruction $parsed.operands
                $errors += $validation.errors
                $warnings += $validation.warnings
            } else {
                $warnings += "Unknown instruction: '$($parsed.instruction)'"
            }
        }
    }
    
    Write-Host "📊 Statistics:" -ForegroundColor Yellow
    Write-Host "  Instructions: $instructionCount" -ForegroundColor White
    Write-Host "  Labels: $labelCount" -ForegroundColor White
    Write-Host "  Directives: $directiveCount" -ForegroundColor White
    
    if ($errors.Count -gt 0) {
        Write-Host "`n❌ Errors:" -ForegroundColor Red
        foreach ($error in $errors) {
            Write-Host "  $error" -ForegroundColor Red
        }
    }
    
    if ($warnings.Count -gt 0) {
        Write-Host "`n⚠️  Warnings:" -ForegroundColor Yellow
        foreach ($warning in $warnings) {
            Write-Host "  $warning" -ForegroundColor Yellow
        }
    }
    
    if ($errors.Count -eq 0 -and $warnings.Count -eq 0) {
        Write-Host "`n✅ Code analysis complete - No issues found!" -ForegroundColor Green
    }
}

function Generate-ASMCode {
    param([string]$prompt)
    
    $lowerPrompt = $prompt.ToLower()
    
    switch -Wildcard ($lowerPrompt) {
        "*hello*" {
            return @"
; Hello World in Assembly
.386
.model flat, stdcall
option casemap:none

include \masm32\include\windows.inc
include \masm32\include\kernel32.inc
include \masm32\include\user32.inc

includelib \masm32\lib\kernel32.lib
includelib \masm32\lib\user32.lib

.data
szMsg db "Hello, World!", 0
szTitle db "ASM Hello World", 0

.code
start:
    invoke MessageBox, 0, addr szMsg, addr szTitle, MB_OK
    invoke ExitProcess, 0
end start
"@
        }
        "*calculator*" {
            return @"
; Simple Calculator in Assembly
.386
.model flat, stdcall
option casemap:none

include \masm32\include\windows.inc
include \masm32\include\kernel32.inc

includelib \masm32\lib\kernel32.lib

.data
num1 dd 10
num2 dd 5
result dd 0

.code
start:
    mov eax, num1
    add eax, num2
    mov result, eax
    
    ; result now contains 15
    invoke ExitProcess, 0
end start
"@
        }
        "*loop*" {
            return @"
; Loop Example in Assembly
.386
.model flat, stdcall
option casemap:none

include \masm32\include\windows.inc
include \masm32\include\kernel32.inc

includelib \masm32\lib\kernel32.lib

.data
counter dd 0
maxCount dd 10

.code
start:
    mov ecx, 0          ; Initialize counter
    
loop_start:
    inc ecx             ; Increment counter
    cmp ecx, maxCount   ; Compare with max
    jl loop_start       ; Jump if less
    
    ; Loop completed
    invoke ExitProcess, 0
end start
"@
        }
        default {
            return @"
; Generated ASM Code
.386
.model flat, stdcall
option casemap:none

include \masm32\include\windows.inc
include \masm32\include\kernel32.inc

includelib \masm32\lib\kernel32.lib

.data
; Data section

.code
start:
    ; Your code here
    mov eax, 0
    invoke ExitProcess, 0
end start
"@
        }
    }
}

# Main ASM Parser Interface
function Invoke-ASMParserInterface {
    param(
        [string]$action = "help",
        [string]$code = "",
        [string]$prompt = ""
    )
    
    switch ($action.ToLower()) {
        "help" {
            Show-ASMSyntaxHelp
        }
        "analyze" {
            if ($code) {
                Analyze-ASMCode $code
            } else {
                Write-Host "❌ No code provided for analysis" -ForegroundColor Red
            }
        }
        "generate" {
            if ($prompt) {
                Write-Host "`n🚀 Generating ASM code for: $prompt" -ForegroundColor Green
                $generated = Generate-ASMCode $prompt
                Write-Host "`n📄 Generated ASM Code:" -ForegroundColor Cyan
                Write-Host $generated -ForegroundColor White
            } else {
                Write-Host "❌ No prompt provided for code generation" -ForegroundColor Red
            }
        }
        "parse" {
            if ($code) {
                $lines = $code -split "`n"
                Write-Host "`n🔍 Parsing ASM Instructions:" -ForegroundColor Green
                foreach ($line in $lines) {
                    $parsed = Parse-ASMInstruction $line
                    if ($parsed.valid) {
                        Write-Host "  $($parsed.instruction) $($parsed.operands -join ', ')" -ForegroundColor White
                    }
                }
            } else {
                Write-Host "❌ No code provided for parsing" -ForegroundColor Red
            }
        }
        default {
            Write-Host "❌ Unknown action: $action" -ForegroundColor Red
            Write-Host "Available actions: help, analyze, generate, parse" -ForegroundColor Yellow
        }
    }
}

# Test the ASM Parser Interface
if ($MyInvocation.InvocationName -ne '.') {
    Write-Host "🚀 ASM Parser IDE Integration - Pure PowerShell!" -ForegroundColor Green
    Write-Host "✅ Ready for integration with MyCopilot++ IDE!" -ForegroundColor Yellow
    
    # Test with sample code
    $testCode = @"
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
    ret
end start
"@
    
    Write-Host "`n🧪 Testing ASM Parser Interface..." -ForegroundColor Magenta
    Invoke-ASMParserInterface -action "analyze" -code $testCode
    Invoke-ASMParserInterface -action "generate" -prompt "hello world"
}
