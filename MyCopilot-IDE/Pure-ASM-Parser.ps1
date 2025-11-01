# Pure ASM Parser - Revolutionary Assembly Language Parser
# Zero dependencies, pure PowerShell implementation

param(
    [string]$InputFile = "",
    [string]$OutputFile = "",
    [switch]$ParseOnly,
    [switch]$Validate,
    [switch]$Optimize
)

# ASM Token Types
$TokenTypes = @{
    INSTRUCTION = "INSTRUCTION"
    REGISTER = "REGISTER"
    IMMEDIATE = "IMMEDIATE"
    MEMORY = "MEMORY"
    LABEL = "LABEL"
    DIRECTIVE = "DIRECTIVE"
    COMMENT = "COMMENT"
    STRING = "STRING"
    NUMBER = "NUMBER"
    DELIMITER = "DELIMITER"
    WHITESPACE = "WHITESPACE"
}

# ASM Instructions Database
$ASMInstructions = @{
    # Data Movement
    "mov" = @{ type = "DATA_MOVEMENT"; operands = 2; description = "Move data" }
    "lea" = @{ type = "DATA_MOVEMENT"; operands = 2; description = "Load effective address" }
    "push" = @{ type = "DATA_MOVEMENT"; operands = 1; description = "Push to stack" }
    "pop" = @{ type = "DATA_MOVEMENT"; operands = 1; description = "Pop from stack" }
    
    # Arithmetic
    "add" = @{ type = "ARITHMETIC"; operands = 2; description = "Addition" }
    "sub" = @{ type = "ARITHMETIC"; operands = 2; description = "Subtraction" }
    "mul" = @{ type = "ARITHMETIC"; operands = 1; description = "Multiplication" }
    "div" = @{ type = "ARITHMETIC"; operands = 1; description = "Division" }
    "inc" = @{ type = "ARITHMETIC"; operands = 1; description = "Increment" }
    "dec" = @{ type = "ARITHMETIC"; operands = 1; description = "Decrement" }
    
    # Logical
    "and" = @{ type = "LOGICAL"; operands = 2; description = "Bitwise AND" }
    "or" = @{ type = "LOGICAL"; operands = 2; description = "Bitwise OR" }
    "xor" = @{ type = "LOGICAL"; operands = 2; description = "Bitwise XOR" }
    "not" = @{ type = "LOGICAL"; operands = 1; description = "Bitwise NOT" }
    "shl" = @{ type = "LOGICAL"; operands = 2; description = "Shift left" }
    "shr" = @{ type = "LOGICAL"; operands = 2; description = "Shift right" }
    
    # Comparison
    "cmp" = @{ type = "COMPARISON"; operands = 2; description = "Compare" }
    "test" = @{ type = "COMPARISON"; operands = 2; description = "Test bits" }
    
    # Control Flow
    "jmp" = @{ type = "CONTROL_FLOW"; operands = 1; description = "Unconditional jump" }
    "je" = @{ type = "CONTROL_FLOW"; operands = 1; description = "Jump if equal" }
    "jne" = @{ type = "CONTROL_FLOW"; operands = 1; description = "Jump if not equal" }
    "jl" = @{ type = "CONTROL_FLOW"; operands = 1; description = "Jump if less" }
    "jg" = @{ type = "CONTROL_FLOW"; operands = 1; description = "Jump if greater" }
    "call" = @{ type = "CONTROL_FLOW"; operands = 1; description = "Call procedure" }
    "ret" = @{ type = "CONTROL_FLOW"; operands = 0; description = "Return" }
    
    # System
    "int" = @{ type = "SYSTEM"; operands = 1; description = "Interrupt" }
    "invoke" = @{ type = "SYSTEM"; operands = 1; description = "Invoke procedure" }
    "nop" = @{ type = "SYSTEM"; operands = 0; description = "No operation" }
}

# ASM Registers Database
$ASMRegisters = @{
    # 32-bit registers
    "eax" = @{ size = 32; type = "GENERAL" }
    "ebx" = @{ size = 32; type = "GENERAL" }
    "ecx" = @{ size = 32; type = "GENERAL" }
    "edx" = @{ size = 32; type = "GENERAL" }
    "esi" = @{ size = 32; type = "GENERAL" }
    "edi" = @{ size = 32; type = "GENERAL" }
    "esp" = @{ size = 32; type = "STACK" }
    "ebp" = @{ size = 32; type = "BASE" }
    
    # 16-bit registers
    "ax" = @{ size = 16; type = "GENERAL" }
    "bx" = @{ size = 16; type = "GENERAL" }
    "cx" = @{ size = 16; type = "GENERAL" }
    "dx" = @{ size = 16; type = "GENERAL" }
    "si" = @{ size = 16; type = "GENERAL" }
    "di" = @{ size = 16; type = "GENERAL" }
    "sp" = @{ size = 16; type = "STACK" }
    "bp" = @{ size = 16; type = "BASE" }
    
    # 8-bit registers
    "al" = @{ size = 8; type = "GENERAL" }
    "ah" = @{ size = 8; type = "GENERAL" }
    "bl" = @{ size = 8; type = "GENERAL" }
    "bh" = @{ size = 8; type = "GENERAL" }
    "cl" = @{ size = 8; type = "GENERAL" }
    "ch" = @{ size = 8; type = "GENERAL" }
    "dl" = @{ size = 8; type = "GENERAL" }
    "dh" = @{ size = 8; type = "GENERAL" }
}

# ASM Directives Database
$ASMDirectives = @{
    ".386" = @{ type = "PROCESSOR"; description = "80386 processor" }
    ".model" = @{ type = "MODEL"; description = "Memory model" }
    ".code" = @{ type = "SEGMENT"; description = "Code segment" }
    ".data" = @{ type = "SEGMENT"; description = "Data segment" }
    ".stack" = @{ type = "SEGMENT"; description = "Stack segment" }
    ".const" = @{ type = "SEGMENT"; description = "Constant segment" }
    "include" = @{ type = "INCLUDE"; description = "Include file" }
    "includelib" = @{ type = "INCLUDE"; description = "Include library" }
    "option" = @{ type = "OPTION"; description = "Compiler option" }
    "equ" = @{ type = "EQUATE"; description = "Equate symbol" }
    "db" = @{ type = "DATA"; description = "Define byte" }
    "dw" = @{ type = "DATA"; description = "Define word" }
    "dd" = @{ type = "DATA"; description = "Define doubleword" }
    "dq" = @{ type = "DATA"; description = "Define quadword" }
    "dt" = @{ type = "DATA"; description = "Define ten bytes" }
}

# Token Structure
class ASMToken {
    [string]$Type
    [string]$Value
    [int]$Line
    [int]$Column
    [hashtable]$Metadata
    
    ASMToken([string]$type, [string]$value, [int]$line, [int]$column) {
        $this.Type = $type
        $this.Value = $value
        $this.Line = $line
        $this.Column = $column
        $this.Metadata = @{}
    }
}

# AST Node Structure
class ASTNode {
    [string]$Type
    [string]$Value
    [System.Collections.Generic.List[ASTNode]]$Children
    [hashtable]$Metadata
    
    ASTNode([string]$type, [string]$value) {
        $this.Type = $type
        $this.Value = $value
        $this.Children = [System.Collections.Generic.List[ASTNode]]::new()
        $this.Metadata = @{}
    }
}

# Lexer - Tokenize ASM source
function Get-ASMTokens {
    param([string]$source)
    
    $tokens = @()
    $lines = $source -split "`n"
    $lineNumber = 0
    
    foreach ($line in $lines) {
        $lineNumber++
        $column = 0
        $currentToken = ""
        $inString = $false
        $inComment = $false
        
        for ($i = 0; $i -lt $line.Length; $i++) {
            $char = $line[$i]
            $column++
            
            # Handle comments
            if ($char -eq ';' -and -not $inString) {
                if ($currentToken) {
                    $tokens += [ASMToken]::new((Get-TokenType $currentToken), $currentToken, $lineNumber, $column - $currentToken.Length)
                    $currentToken = ""
                }
                $comment = $line.Substring($i)
                $tokens += [ASMToken]::new($TokenTypes.COMMENT, $comment, $lineNumber, $column)
                break
            }
            
            # Handle strings
            if ($char -eq '"' -and -not $inComment) {
                if ($inString) {
                    $currentToken += $char
                    $tokens += [ASMToken]::new($TokenTypes.STRING, $currentToken, $lineNumber, $column - $currentToken.Length)
                    $currentToken = ""
                    $inString = $false
                } else {
                    if ($currentToken) {
                        $tokens += [ASMToken]::new((Get-TokenType $currentToken), $currentToken, $lineNumber, $column - $currentToken.Length)
                        $currentToken = ""
                    }
                    $currentToken = $char
                    $inString = $true
                }
                continue
            }
            
            # Handle delimiters
            if (($char -match '[\s,\(\)\[\]]') -and -not $inString) {
                if ($currentToken) {
                    $tokens += [ASMToken]::new((Get-TokenType $currentToken), $currentToken, $lineNumber, $column - $currentToken.Length)
                    $currentToken = ""
                }
                if ($char -match '[\s]') {
                    $tokens += [ASMToken]::new($TokenTypes.WHITESPACE, $char, $lineNumber, $column)
                } else {
                    $tokens += [ASMToken]::new($TokenTypes.DELIMITER, $char, $lineNumber, $column)
                }
                continue
            }
            
            $currentToken += $char
        }
        
        # Handle remaining token
        if ($currentToken) {
            $tokens += [ASMToken]::new((Get-TokenType $currentToken), $currentToken, $lineNumber, $column - $currentToken.Length)
        }
    }
    
    return $tokens
}

# Determine token type
function Get-TokenType {
    param([string]$token)
    
    $lowerToken = $token.ToLower()
    
    if ($ASMInstructions.ContainsKey($lowerToken)) {
        return $TokenTypes.INSTRUCTION
    }
    elseif ($ASMRegisters.ContainsKey($lowerToken)) {
        return $TokenTypes.REGISTER
    }
    elseif ($ASMDirectives.ContainsKey($lowerToken)) {
        return $TokenTypes.DIRECTIVE
    }
    elseif ($token -match '^[0-9]+[hH]?$' -or $token -match '^0x[0-9a-fA-F]+$') {
        return $TokenTypes.NUMBER
    }
    elseif ($token -match '^[a-zA-Z_][a-zA-Z0-9_]*:$') {
        return $TokenTypes.LABEL
    }
    elseif ($token -match '^[a-zA-Z_][a-zA-Z0-9_]*$') {
        return $TokenTypes.LABEL
    }
    else {
        return $TokenTypes.IMMEDIATE
    }
}

# Parser - Build AST from tokens
function Parse-ASM {
    param([ASMToken[]]$tokens)
    
    $ast = [ASTNode]::new("PROGRAM", "ASM_PROGRAM")
    $i = 0
    
    while ($i -lt $tokens.Length) {
        $token = $tokens[$i]
        
        # Skip whitespace and comments
        if ($token.Type -eq $TokenTypes.WHITESPACE -or $token.Type -eq $TokenTypes.COMMENT) {
            $i++
            continue
        }
        
        # Parse directives
        if ($token.Type -eq $TokenTypes.DIRECTIVE) {
            $directiveNode = Parse-Directive $tokens $i
            $ast.Children.Add($directiveNode.node)
            $i = $directiveNode.index
            continue
        }
        
        # Parse labels
        if ($token.Type -eq $TokenTypes.LABEL -and $token.Value.EndsWith(":")) {
            $labelNode = [ASTNode]::new("LABEL", $token.Value.TrimEnd(':'))
            $ast.Children.Add($labelNode)
            $i++
            continue
        }
        
        # Parse instructions
        if ($token.Type -eq $TokenTypes.INSTRUCTION) {
            $instructionNode = Parse-Instruction $tokens $i
            $ast.Children.Add($instructionNode.node)
            $i = $instructionNode.index
            continue
        }
        
        $i++
    }
    
    return $ast
}

# Parse directive
function Parse-Directive {
    param([ASMToken[]]$tokens, [int]$startIndex)
    
    $directive = $tokens[$startIndex]
    $node = [ASTNode]::new("DIRECTIVE", $directive.Value)
    $i = $startIndex + 1
    
    # Skip whitespace
    while ($i -lt $tokens.Length -and $tokens[$i].Type -eq $TokenTypes.WHITESPACE) {
        $i++
    }
    
    # Parse directive arguments
    $args = @()
    while ($i -lt $tokens.Length -and $tokens[$i].Type -ne $TokenTypes.COMMENT) {
        if ($tokens[$i].Type -ne $TokenTypes.WHITESPACE -and $tokens[$i].Type -ne $TokenTypes.DELIMITER) {
            $args += $tokens[$i].Value
        }
        $i++
    }
    
    $node.Metadata["arguments"] = $args
    return @{ node = $node; index = $i }
}

# Parse instruction
function Parse-Instruction {
    param([ASMToken[]]$tokens, [int]$startIndex)
    
    $instruction = $tokens[$startIndex]
    $node = [ASTNode]::new("INSTRUCTION", $instruction.Value)
    $i = $startIndex + 1
    
    # Skip whitespace
    while ($i -lt $tokens.Length -and $tokens[$i].Type -eq $TokenTypes.WHITESPACE) {
        $i++
    }
    
    # Parse operands
    $operands = @()
    $currentOperand = ""
    
    while ($i -lt $tokens.Length -and $tokens[$i].Type -ne $TokenTypes.COMMENT) {
        $token = $tokens[$i]
        
        if ($token.Type -eq $TokenTypes.DELIMITER -and $token.Value -eq ',') {
            if ($currentOperand) {
                $operands += $currentOperand.Trim()
                $currentOperand = ""
            }
        } elseif ($token.Type -ne $TokenTypes.WHITESPACE) {
            $currentOperand += $token.Value
        }
        
        $i++
    }
    
    if ($currentOperand) {
        $operands += $currentOperand.Trim()
    }
    
    $node.Metadata["operands"] = $operands
    $node.Metadata["instruction_info"] = $ASMInstructions[$instruction.Value.ToLower()]
    
    return @{ node = $node; index = $i }
}

# Validator - Validate ASM syntax and semantics
function Validate-ASM {
    param([ASTNode]$ast)
    
    $errors = @()
    $warnings = @()
    
    foreach ($node in $ast.Children) {
        if ($node.Type -eq "INSTRUCTION") {
            $instructionInfo = $node.Metadata["instruction_info"]
            $operands = $node.Metadata["operands"]
            
            if ($instructionInfo) {
                $expectedOperands = $instructionInfo.operands
                $actualOperands = $operands.Count
                
                if ($actualOperands -ne $expectedOperands) {
                    $errors += "Line $($node.Metadata.line): Instruction '$($node.Value)' expects $expectedOperands operands, got $actualOperands"
                }
            } else {
                $warnings += "Line $($node.Metadata.line): Unknown instruction '$($node.Value)'"
            }
        }
    }
    
    return @{
        errors = $errors
        warnings = $warnings
        valid = $errors.Count -eq 0
    }
}

# Optimizer - Optimize ASM code
function Optimize-ASM {
    param([ASTNode]$ast)
    
    $optimizedAST = [ASTNode]::new("PROGRAM", "OPTIMIZED_ASM_PROGRAM")
    
    foreach ($node in $ast.Children) {
        if ($node.Type -eq "INSTRUCTION") {
            # Apply optimizations
            $optimizedNode = Optimize-Instruction $node
            $optimizedAST.Children.Add($optimizedNode)
        } else {
            $optimizedAST.Children.Add($node)
        }
    }
    
    return $optimizedAST
}

# Optimize individual instruction
function Optimize-Instruction {
    param([ASTNode]$instruction)
    
    $optimized = [ASTNode]::new($instruction.Type, $instruction.Value)
    $optimized.Metadata = $instruction.Metadata.Clone()
    
    # Remove redundant moves
    if ($instruction.Value.ToLower() -eq "mov") {
        $operands = $instruction.Metadata["operands"]
        if ($operands.Count -eq 2 -and $operands[0] -eq $operands[1]) {
            # mov eax, eax - remove this instruction
            return $null
        }
    }
    
    # Convert inc/dec to add/sub when beneficial
    if ($instruction.Value.ToLower() -eq "inc") {
        $operands = $instruction.Metadata["operands"]
        if ($operands.Count -eq 1) {
            $optimized.Value = "add"
            $optimized.Metadata["operands"] = @($operands[0], "1")
        }
    }
    
    return $optimized
}

# Code Generator - Generate optimized ASM
function Generate-ASM {
    param([ASTNode]$ast)
    
    $output = @()
    
    foreach ($node in $ast.Children) {
        switch ($node.Type) {
            "DIRECTIVE" {
                $args = $node.Metadata["arguments"] -join " "
                $output += "$($node.Value) $args"
            }
            "LABEL" {
                $output += "$($node.Value):"
            }
            "INSTRUCTION" {
                $operands = $node.Metadata["operands"] -join ", "
                $output += "    $($node.Value) $operands"
            }
        }
    }
    
    return $output -join "`n"
}

# Main execution
function Main {
    Write-Host "🚀 Pure ASM Parser - Revolutionary Assembly Language Parser!" -ForegroundColor Green
    Write-Host "✅ Zero dependencies, pure PowerShell implementation!" -ForegroundColor Yellow
    
    if ($InputFile -and (Test-Path $InputFile)) {
        $source = Get-Content $InputFile -Raw
        Write-Host "📁 Loaded source from: $InputFile" -ForegroundColor Cyan
    } else {
        # Default ASM source for testing
        $source = @"
; Pure ASM Parser Test
.386
.model flat, stdcall
option casemap:none

include \masm32\include\windows.inc
include \masm32\include\kernel32.inc

.data
szMsg db "Hello from Pure ASM Parser!", 0
szTitle db "ASM Parser", 0

.code
start:
    invoke MessageBox, 0, addr szMsg, addr szTitle, MB_OK
    invoke ExitProcess, 0
end start
"@
        Write-Host "📝 Using default test source" -ForegroundColor Cyan
    }
    
    # Tokenize
    Write-Host "🔍 Tokenizing ASM source..." -ForegroundColor Yellow
    $tokens = Get-ASMTokens $source
    Write-Host "✅ Found $($tokens.Count) tokens" -ForegroundColor Green
    
    # Parse
    Write-Host "🌳 Building AST..." -ForegroundColor Yellow
    $ast = Parse-ASM $tokens
    Write-Host "✅ AST built with $($ast.Children.Count) nodes" -ForegroundColor Green
    
    # Validate
    if ($Validate) {
        Write-Host "🔍 Validating ASM..." -ForegroundColor Yellow
        $validation = Validate-ASM $ast
        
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
    
    # Optimize
    if ($Optimize) {
        Write-Host "⚡ Optimizing ASM..." -ForegroundColor Yellow
        $ast = Optimize-ASM $ast
        Write-Host "✅ ASM optimized!" -ForegroundColor Green
    }
    
    # Generate output
    if ($ParseOnly) {
        Write-Host "📊 AST Structure:" -ForegroundColor Cyan
        Show-AST $ast 0
    } else {
        $output = Generate-ASM $ast
        
        if ($OutputFile) {
            Set-Content $OutputFile $output
            Write-Host "💾 Output saved to: $OutputFile" -ForegroundColor Green
        } else {
            Write-Host "📄 Generated ASM:" -ForegroundColor Cyan
            Write-Host $output -ForegroundColor White
        }
    }
    
    Write-Host "🎯 Pure ASM Parser complete!" -ForegroundColor Green
}

# Show AST structure
function Show-AST {
    param([ASTNode]$node, [int]$depth)
    
    $indent = "  " * $depth
    Write-Host "$indent$($node.Type): $($node.Value)" -ForegroundColor White
    
    foreach ($child in $node.Children) {
        Show-AST $child ($depth + 1)
    }
}

# Run main function
Main
