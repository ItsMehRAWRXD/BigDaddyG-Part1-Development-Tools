# ASM Copilot Complete - Pure Assembly Language Assistant
# Integrates with MyCopilot++ IDE for comprehensive Assembly development

param(
    [string]$Action = "help",
    [string]$InputFile = "",
    [string]$OutputFile = "",
    [string]$Prompt = "",
    [switch]$Validate,
    [switch]$Optimize,
    [switch]$Interactive
)

# ASM Copilot Core Functions
function Show-ASMCopilotHeader {
    Write-Host "🚀 ASM Copilot Complete - Pure Assembly Language Assistant" -ForegroundColor Cyan
    Write-Host "🔧 Integrated with MyCopilot++ IDE" -ForegroundColor Yellow
    Write-Host "=" * 60 -ForegroundColor Gray
}

function Get-ASMInstructionDatabase {
    return @{
        # Data Movement Instructions
        "mov" = @{ 
            type = "DATA_MOVEMENT"; 
            operands = 2; 
            description = "Move data between registers/memory";
            syntax = "mov dest, src";
            example = "mov eax, 42"
        }
        "lea" = @{ 
            type = "DATA_MOVEMENT"; 
            operands = 2; 
            description = "Load effective address";
            syntax = "lea dest, [src]";
            example = "lea eax, [ebx+4]"
        }
        "push" = @{ 
            type = "DATA_MOVEMENT"; 
            operands = 1; 
            description = "Push value onto stack";
            syntax = "push src";
            example = "push eax"
        }
        "pop" = @{ 
            type = "DATA_MOVEMENT"; 
            operands = 1; 
            description = "Pop value from stack";
            syntax = "pop dest";
            example = "pop eax"
        }
        
        # Arithmetic Instructions
        "add" = @{ 
            type = "ARITHMETIC"; 
            operands = 2; 
            description = "Add two values";
            syntax = "add dest, src";
            example = "add eax, ebx"
        }
        "sub" = @{ 
            type = "ARITHMETIC"; 
            operands = 2; 
            description = "Subtract two values";
            syntax = "sub dest, src";
            example = "sub eax, ebx"
        }
        "mul" = @{ 
            type = "ARITHMETIC"; 
            operands = 1; 
            description = "Multiply (unsigned)";
            syntax = "mul src";
            example = "mul ebx"
        }
        "div" = @{ 
            type = "ARITHMETIC"; 
            operands = 1; 
            description = "Divide (unsigned)";
            syntax = "div src";
            example = "div ebx"
        }
        "inc" = @{ 
            type = "ARITHMETIC"; 
            operands = 1; 
            description = "Increment by 1";
            syntax = "inc dest";
            example = "inc eax"
        }
        "dec" = @{ 
            type = "ARITHMETIC"; 
            operands = 1; 
            description = "Decrement by 1";
            syntax = "dec dest";
            example = "dec eax"
        }
        
        # Logical Instructions
        "and" = @{ 
            type = "LOGICAL"; 
            operands = 2; 
            description = "Bitwise AND";
            syntax = "and dest, src";
            example = "and eax, ebx"
        }
        "or" = @{ 
            type = "LOGICAL"; 
            operands = 2; 
            description = "Bitwise OR";
            syntax = "or dest, src";
            example = "or eax, ebx"
        }
        "xor" = @{ 
            type = "LOGICAL"; 
            operands = 2; 
            description = "Bitwise XOR";
            syntax = "xor dest, src";
            example = "xor eax, eax"
        }
        "not" = @{ 
            type = "LOGICAL"; 
            operands = 1; 
            description = "Bitwise NOT";
            syntax = "not dest";
            example = "not eax"
        }
        "shl" = @{ 
            type = "LOGICAL"; 
            operands = 2; 
            description = "Shift left";
            syntax = "shl dest, count";
            example = "shl eax, 2"
        }
        "shr" = @{ 
            type = "LOGICAL"; 
            operands = 2; 
            description = "Shift right";
            syntax = "shr dest, count";
            example = "shr eax, 2"
        }
        
        # Comparison Instructions
        "cmp" = @{ 
            type = "COMPARISON"; 
            operands = 2; 
            description = "Compare two values";
            syntax = "cmp dest, src";
            example = "cmp eax, ebx"
        }
        "test" = @{ 
            type = "COMPARISON"; 
            operands = 2; 
            description = "Test bits";
            syntax = "test dest, src";
            example = "test eax, eax"
        }
        
        # Control Flow Instructions
        "jmp" = @{ 
            type = "CONTROL_FLOW"; 
            operands = 1; 
            description = "Unconditional jump";
            syntax = "jmp label";
            example = "jmp start"
        }
        "je" = @{ 
            type = "CONTROL_FLOW"; 
            operands = 1; 
            description = "Jump if equal";
            syntax = "je label";
            example = "je equal_label"
        }
        "jne" = @{ 
            type = "CONTROL_FLOW"; 
            operands = 1; 
            description = "Jump if not equal";
            syntax = "jne label";
            example = "jne not_equal_label"
        }
        "jl" = @{ 
            type = "CONTROL_FLOW"; 
            operands = 1; 
            description = "Jump if less";
            syntax = "jl label";
            example = "jl less_label"
        }
        "jg" = @{ 
            type = "CONTROL_FLOW"; 
            operands = 1; 
            description = "Jump if greater";
            syntax = "jg label";
            example = "jg greater_label"
        }
        "call" = @{ 
            type = "CONTROL_FLOW"; 
            operands = 1; 
            description = "Call procedure";
            syntax = "call proc";
            example = "call my_function"
        }
        "ret" = @{ 
            type = "CONTROL_FLOW"; 
            operands = 0; 
            description = "Return from procedure";
            syntax = "ret";
            example = "ret"
        }
        
        # System Instructions
        "int" = @{ 
            type = "SYSTEM"; 
            operands = 1; 
            description = "Software interrupt";
            syntax = "int number";
            example = "int 21h"
        }
        "invoke" = @{ 
            type = "SYSTEM"; 
            operands = 1; 
            description = "Invoke procedure";
            syntax = "invoke proc, args";
            example = "invoke MessageBox, 0, addr msg, addr title, MB_OK"
        }
        "nop" = @{ 
            type = "SYSTEM"; 
            operands = 0; 
            description = "No operation";
            syntax = "nop";
            example = "nop"
        }
    }
}

function Get-ASMRegisterDatabase {
    return @{
        # 32-bit registers
        "eax" = @{ size = 32; type = "GENERAL"; description = "Accumulator register" }
        "ebx" = @{ size = 32; type = "GENERAL"; description = "Base register" }
        "ecx" = @{ size = 32; type = "GENERAL"; description = "Counter register" }
        "edx" = @{ size = 32; type = "GENERAL"; description = "Data register" }
        "esi" = @{ size = 32; type = "GENERAL"; description = "Source index register" }
        "edi" = @{ size = 32; type = "GENERAL"; description = "Destination index register" }
        "esp" = @{ size = 32; type = "STACK"; description = "Stack pointer register" }
        "ebp" = @{ size = 32; type = "BASE"; description = "Base pointer register" }
        
        # 16-bit registers
        "ax" = @{ size = 16; type = "GENERAL"; description = "Lower 16 bits of EAX" }
        "bx" = @{ size = 16; type = "GENERAL"; description = "Lower 16 bits of EBX" }
        "cx" = @{ size = 16; type = "GENERAL"; description = "Lower 16 bits of ECX" }
        "dx" = @{ size = 16; type = "GENERAL"; description = "Lower 16 bits of EDX" }
        "si" = @{ size = 16; type = "GENERAL"; description = "Lower 16 bits of ESI" }
        "di" = @{ size = 16; type = "GENERAL"; description = "Lower 16 bits of EDI" }
        "sp" = @{ size = 16; type = "STACK"; description = "Lower 16 bits of ESP" }
        "bp" = @{ size = 16; type = "BASE"; description = "Lower 16 bits of EBP" }
        
        # 8-bit registers
        "al" = @{ size = 8; type = "GENERAL"; description = "Lower 8 bits of EAX" }
        "ah" = @{ size = 8; type = "GENERAL"; description = "Upper 8 bits of AX" }
        "bl" = @{ size = 8; type = "GENERAL"; description = "Lower 8 bits of EBX" }
        "bh" = @{ size = 8; type = "GENERAL"; description = "Upper 8 bits of BX" }
        "cl" = @{ size = 8; type = "GENERAL"; description = "Lower 8 bits of ECX" }
        "ch" = @{ size = 8; type = "GENERAL"; description = "Upper 8 bits of CX" }
        "dl" = @{ size = 8; type = "GENERAL"; description = "Lower 8 bits of EDX" }
        "dh" = @{ size = 8; type = "GENERAL"; description = "Upper 8 bits of DX" }
    }
}

function Show-ASMHelp {
    Write-Host "`n🚀 ASM Copilot Help - Assembly Language Assistant" -ForegroundColor Green
    Write-Host "=" * 50 -ForegroundColor Cyan
    
    Write-Host "`n📝 Available Commands:" -ForegroundColor Yellow
    Write-Host "  help          - Show this help message" -ForegroundColor White
    Write-Host "  analyze       - Analyze ASM code for errors and optimization" -ForegroundColor White
    Write-Host "  generate      - Generate ASM code from natural language prompt" -ForegroundColor White
    Write-Host "  optimize      - Optimize existing ASM code" -ForegroundColor White
    Write-Host "  validate      - Validate ASM syntax and semantics" -ForegroundColor White
    Write-Host "  interactive   - Start interactive ASM development session" -ForegroundColor White
    
    Write-Host "`n🔧 Usage Examples:" -ForegroundColor Yellow
    Write-Host "  .\ASM-Copilot-Complete.ps1 -Action analyze -InputFile code.asm" -ForegroundColor White
    Write-Host "  .\ASM-Copilot-Complete.ps1 -Action generate -Prompt 'hello world program'" -ForegroundColor White
    Write-Host "  .\ASM-Copilot-Complete.ps1 -Action optimize -InputFile code.asm -OutputFile optimized.asm" -ForegroundColor White
    Write-Host "  .\ASM-Copilot-Complete.ps1 -Interactive" -ForegroundColor White
    
    Write-Host "`n📚 Instruction Categories:" -ForegroundColor Yellow
    $instructionDB = Get-ASMInstructionDatabase
    $categories = $instructionDB.Values | Group-Object type | Select-Object Name, Count
    foreach ($category in $categories) {
        Write-Host "  $($category.Name): $($category.Count) instructions" -ForegroundColor White
    }
    
    Write-Host "`n🏷️  Register Types:" -ForegroundColor Yellow
    $registerDB = Get-ASMRegisterDatabase
    $regSizes = $registerDB.Values | Group-Object size | Select-Object Name, Count
    foreach ($size in $regSizes) {
        Write-Host "  $($size.Name)-bit registers: $($size.Count) available" -ForegroundColor White
    }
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
    $optimizations = @()
    
    $instructionDB = Get-ASMInstructionDatabase
    $registerDB = Get-ASMRegisterDatabase
    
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
            $parts = $trimmed -split '\s+', 2
            if ($parts.Count -gt 0) {
                $instruction = $parts[0].ToLower()
                $operands = if ($parts.Count -gt 1) { ($parts[1] -split ',') | ForEach-Object { $_.Trim() } } else { @() }
                
                # Validate instruction
                if ($instructionDB.ContainsKey($instruction)) {
                    $instInfo = $instructionDB[$instruction]
                    $expectedOperands = $instInfo.operands
                    $actualOperands = $operands.Count
                    
                    if ($actualOperands -ne $expectedOperands) {
                        $errors += "Line $($lines.IndexOf($line) + 1): Instruction '$instruction' expects $expectedOperands operands, got $actualOperands"
                    }
                    
                    # Check for optimization opportunities
                    if ($instruction -eq "mov" -and $operands.Count -eq 2 -and $operands[0] -eq $operands[1]) {
                        $optimizations += "Line $($lines.IndexOf($line) + 1): Redundant move instruction '$trimmed' can be removed"
                    }
                    
                    if ($instruction -eq "inc" -and $operands.Count -eq 1) {
                        $optimizations += "Line $($lines.IndexOf($line) + 1): 'inc $($operands[0])' can be optimized to 'add $($operands[0]), 1'"
                    }
                } else {
                    $warnings += "Line $($lines.IndexOf($line) + 1): Unknown instruction '$instruction'"
                }
                
                # Validate registers
                foreach ($operand in $operands) {
                    $cleanOperand = $operand.Trim('[],()')
                    if ($cleanOperand -match '^[a-zA-Z][a-zA-Z0-9]*$' -and $cleanOperand.Length -le 4) {
                        if (-not $registerDB.ContainsKey($cleanOperand.ToLower()) -and $cleanOperand -notmatch '^[0-9]+[hH]?$') {
                            $warnings += "Line $($lines.IndexOf($line) + 1): Unknown register or operand '$cleanOperand'"
                        }
                    }
                }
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
    
    if ($optimizations.Count -gt 0) {
        Write-Host "`n⚡ Optimization Opportunities:" -ForegroundColor Cyan
        foreach ($opt in $optimizations) {
            Write-Host "  $opt" -ForegroundColor Cyan
        }
    }
    
    if ($errors.Count -eq 0 -and $warnings.Count -eq 0) {
        Write-Host "`n✅ Code analysis complete - No issues found!" -ForegroundColor Green
    }
    
    return @{
        instructions = $instructionCount
        labels = $labelCount
        directives = $directiveCount
        errors = $errors
        warnings = $warnings
        optimizations = $optimizations
    }
}

function Generate-ASMCode {
    param([string]$prompt)
    
    $lowerPrompt = $prompt.ToLower()
    
    switch -Wildcard ($lowerPrompt) {
        "*hello*" {
            return @"
; Hello World in Assembly - Generated by ASM Copilot
.386
.model flat, stdcall
option casemap:none

include \masm32\include\windows.inc
include \masm32\include\kernel32.inc
include \masm32\include\user32.inc

includelib \masm32\lib\kernel32.lib
includelib \masm32\lib\user32.lib

.data
szMsg db "Hello, World from ASM Copilot!", 0
szTitle db "ASM Copilot Generated", 0

.code
start:
    invoke MessageBox, 0, addr szMsg, addr szTitle, MB_OK
    invoke ExitProcess, 0
end start
"@
        }
        "*calculator*" {
            return @"
; Simple Calculator in Assembly - Generated by ASM Copilot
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
    mov eax, num1        ; Load first number
    mov ebx, num2        ; Load second number
    add eax, ebx         ; Add numbers
    mov result, eax      ; Store result
    
    ; result now contains 15 (10 + 5)
    invoke ExitProcess, 0
end start
"@
        }
        "*loop*" {
            return @"
; Loop Example in Assembly - Generated by ASM Copilot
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
    mov counter, ecx    ; Store current counter value
    cmp ecx, maxCount   ; Compare with maximum
    jl loop_start       ; Jump if less than max
    
    ; Loop completed - counter now equals maxCount
    invoke ExitProcess, 0
end start
"@
        }
        "*array*" {
            return @"
; Array Processing in Assembly - Generated by ASM Copilot
.386
.model flat, stdcall
option casemap:none

include \masm32\include\windows.inc
include \masm32\include\kernel32.inc

includelib \masm32\lib\kernel32.lib

.data
array dd 1, 2, 3, 4, 5
arraySize dd 5
sum dd 0

.code
start:
    mov esi, 0          ; Array index
    mov eax, 0          ; Sum accumulator
    mov ecx, arraySize  ; Loop counter
    
sum_loop:
    add eax, array[esi*4]  ; Add array element (4 bytes per dword)
    inc esi                 ; Increment index
    loop sum_loop           ; Decrement ecx and loop if not zero
    
    mov sum, eax        ; Store final sum
    invoke ExitProcess, 0
end start
"@
        }
        default {
            return @"
; Generated ASM Code - ASM Copilot
.386
.model flat, stdcall
option casemap:none

include \masm32\include\windows.inc
include \masm32\include\kernel32.inc

includelib \masm32\lib\kernel32.lib

.data
; Data section - add your variables here

.code
start:
    ; Your code here
    mov eax, 0          ; Initialize
    mov ebx, 1          ; Example values
    add eax, ebx        ; Example operation
    
    invoke ExitProcess, 0
end start
"@
        }
    }
}

function Optimize-ASMCode {
    param([string]$asmCode)
    
    Write-Host "`n⚡ Optimizing ASM Code..." -ForegroundColor Yellow
    
    $lines = $asmCode -split "`n"
    $optimizedLines = @()
    $optimizations = @()
    
    foreach ($line in $lines) {
        $trimmed = $line.Trim()
        $originalLine = $line
        
        # Skip comments and empty lines
        if ([string]::IsNullOrWhiteSpace($trimmed) -or $trimmed.StartsWith(";")) {
            $optimizedLines += $line
            continue
        }
        
        # Skip labels and directives
        if ($trimmed.EndsWith(":") -or $trimmed.StartsWith(".") -or $trimmed.StartsWith("include")) {
            $optimizedLines += $line
            continue
        }
        
        # Parse instruction
        $parts = $trimmed -split '\s+', 2
        if ($parts.Count -gt 0) {
            $instruction = $parts[0].ToLower()
            $operands = if ($parts.Count -gt 1) { ($parts[1] -split ',') | ForEach-Object { $_.Trim() } } else { @() }
            
            # Apply optimizations
            $optimized = $false
            
            # Remove redundant moves
            if ($instruction -eq "mov" -and $operands.Count -eq 2 -and $operands[0] -eq $operands[1]) {
                $optimizations += "Removed redundant move: $trimmed"
                $optimized = $true
            }
            
            # Convert inc to add
            if ($instruction -eq "inc" -and $operands.Count -eq 1) {
                $newLine = "    add $($operands[0]), 1"
                $optimizedLines += $newLine
                $optimizations += "Optimized inc to add: $trimmed -> $newLine"
                $optimized = $true
            }
            
            # Convert dec to sub
            if ($instruction -eq "dec" -and $operands.Count -eq 1) {
                $newLine = "    sub $($operands[0]), 1"
                $optimizedLines += $newLine
                $optimizations += "Optimized dec to sub: $trimmed -> $newLine"
                $optimized = $true
            }
            
            # Optimize xor eax, eax to mov eax, 0
            if ($instruction -eq "xor" -and $operands.Count -eq 2 -and $operands[0] -eq $operands[1]) {
                $newLine = "    mov $($operands[0]), 0"
                $optimizedLines += $newLine
                $optimizations += "Optimized xor to mov: $trimmed -> $newLine"
                $optimized = $true
            }
            
            if (-not $optimized) {
                $optimizedLines += $line
            }
        } else {
            $optimizedLines += $line
        }
    }
    
    if ($optimizations.Count -gt 0) {
        Write-Host "Applied optimizations:" -ForegroundColor Green
        foreach ($opt in $optimizations) {
            Write-Host "  ✓ $opt" -ForegroundColor Green
        }
    } else {
        Write-Host "No optimizations applied - code is already optimal" -ForegroundColor Yellow
    }
    
    return $optimizedLines -join "`n"
}

function Start-InteractiveSession {
    Write-Host "`n🤖 Starting Interactive ASM Development Session" -ForegroundColor Cyan
    Write-Host "Type 'help' for commands, 'exit' to quit" -ForegroundColor Gray
    
    $sessionCode = @()
    
    while ($true) {
        $input = Read-Host "`nASM> "
        
        switch ($input.ToLower()) {
            "exit" { 
                Write-Host "Goodbye! Happy coding!" -ForegroundColor Green
                break 
            }
            "help" { 
                Show-ASMHelp
                continue
            }
            "analyze" {
                if ($sessionCode.Count -gt 0) {
                    $code = $sessionCode -join "`n"
                    Analyze-ASMCode $code
                } else {
                    Write-Host "No code to analyze. Add some ASM code first." -ForegroundColor Yellow
                }
                continue
            }
            "optimize" {
                if ($sessionCode.Count -gt 0) {
                    $code = $sessionCode -join "`n"
                    $optimized = Optimize-ASMCode $code
                    Write-Host "`nOptimized code:" -ForegroundColor Cyan
                    Write-Host $optimized -ForegroundColor White
                } else {
                    Write-Host "No code to optimize. Add some ASM code first." -ForegroundColor Yellow
                }
                continue
            }
            "clear" {
                $sessionCode = @()
                Write-Host "Session cleared." -ForegroundColor Yellow
                continue
            }
            "show" {
                if ($sessionCode.Count -gt 0) {
                    Write-Host "`nCurrent session code:" -ForegroundColor Cyan
                    Write-Host ($sessionCode -join "`n") -ForegroundColor White
                } else {
                    Write-Host "No code in session." -ForegroundColor Yellow
                }
                continue
            }
            default {
                if ($input.Trim()) {
                    $sessionCode += $input
                    Write-Host "Added: $input" -ForegroundColor Green
                }
            }
        }
    }
}

# Main execution
function Main {
    Show-ASMCopilotHeader
    
    switch ($Action.ToLower()) {
        "help" {
            Show-ASMHelp
        }
        "analyze" {
            if ($InputFile -and (Test-Path $InputFile)) {
                $code = Get-Content $InputFile -Raw
                $result = Analyze-ASMCode $code
                
                if ($OutputFile) {
                    $result | ConvertTo-Json -Depth 3 | Out-File $OutputFile
                    Write-Host "`nAnalysis results saved to: $OutputFile" -ForegroundColor Green
                }
            } else {
                Write-Host "❌ Input file not specified or not found" -ForegroundColor Red
                Write-Host "Usage: .\ASM-Copilot-Complete.ps1 -Action analyze -InputFile code.asm" -ForegroundColor Yellow
            }
        }
        "generate" {
            if ($Prompt) {
                Write-Host "`n🚀 Generating ASM code for: $Prompt" -ForegroundColor Green
                $generated = Generate-ASMCode $Prompt
                
                if ($OutputFile) {
                    $generated | Out-File $OutputFile -Encoding UTF8
                    Write-Host "`nGenerated code saved to: $OutputFile" -ForegroundColor Green
                } else {
                    Write-Host "`n📄 Generated ASM Code:" -ForegroundColor Cyan
                    Write-Host $generated -ForegroundColor White
                }
            } else {
                Write-Host "❌ No prompt specified for code generation" -ForegroundColor Red
                Write-Host "Usage: .\ASM-Copilot-Complete.ps1 -Action generate -Prompt 'hello world program'" -ForegroundColor Yellow
            }
        }
        "optimize" {
            if ($InputFile -and (Test-Path $InputFile)) {
                $code = Get-Content $InputFile -Raw
                $optimized = Optimize-ASMCode $code
                
                if ($OutputFile) {
                    $optimized | Out-File $OutputFile -Encoding UTF8
                    Write-Host "`nOptimized code saved to: $OutputFile" -ForegroundColor Green
                } else {
                    Write-Host "`n📄 Optimized ASM Code:" -ForegroundColor Cyan
                    Write-Host $optimized -ForegroundColor White
                }
            } else {
                Write-Host "❌ Input file not specified or not found" -ForegroundColor Red
                Write-Host "Usage: .\ASM-Copilot-Complete.ps1 -Action optimize -InputFile code.asm -OutputFile optimized.asm" -ForegroundColor Yellow
            }
        }
        "interactive" {
            Start-InteractiveSession
        }
        default {
            Write-Host "❌ Unknown action: $Action" -ForegroundColor Red
            Show-ASMHelp
        }
    }
}

# Run main function
Main
