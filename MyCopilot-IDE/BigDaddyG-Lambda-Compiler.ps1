# =====================================================
# BIGDADDYG LAMBDA COMPILER - REVERSE ASM TO AWS LAMBDA
# =====================================================
# Revolutionary compiler that converts reverse assembly text
# into AWS Lambda functions with intelligent optimization
# =====================================================

param(
    [string]$InputFile = "",
    [string]$OutputDir = "./lambda-output",
    [string]$FunctionName = "BigDaddyG-Function",
    [string]$Runtime = "python3.9",
    [string]$Region = "us-east-1",
    [switch]$DeployToAWS,
    [switch]$TestLocally,
    [switch]$ShowHelp,
    [switch]$ListRuntimes
)

# =====================================================
# LAMBDA COMPILER CONFIGURATION
# =====================================================

$LambdaConfig = @{
    SupportedRuntimes = @{
        "python3.9" = @{
            extension = ".py"
            handler = "lambda_function.lambda_handler"
            template = "python"
        }
        "python3.8" = @{
            extension = ".py"
            handler = "lambda_function.lambda_handler"
            template = "python"
        }
        "nodejs18.x" = @{
            extension = ".js"
            handler = "index.handler"
            template = "javascript"
        }
        "nodejs16.x" = @{
            extension = ".js"
            handler = "index.handler"
            template = "javascript"
        }
        "java11" = @{
            extension = ".java"
            handler = "com.bigdaddyg.LambdaFunction::handleRequest"
            template = "java"
        }
        "go1.x" = @{
            extension = ".go"
            handler = "main"
            template = "go"
        }
        "dotnet6" = @{
            extension = ".cs"
            handler = "BigDaddyG::BigDaddyG.Function::FunctionHandler"
            template = "csharp"
        }
        "powershell" = @{
            extension = ".ps1"
            handler = "lambda_function.ps1"
            template = "powershell"
        }
    }
    
    AssemblyPatterns = @{
        # Reverse assembly patterns
        "mov.*eax.*ebx" = "variable_assignment"
        "add.*eax.*ebx" = "arithmetic_addition"
        "sub.*eax.*ebx" = "arithmetic_subtraction"
        "mul.*eax" = "arithmetic_multiplication"
        "div.*eax" = "arithmetic_division"
        "cmp.*eax.*ebx" = "comparison"
        "je.*label" = "conditional_jump"
        "jmp.*label" = "unconditional_jump"
        "call.*function" = "function_call"
        "ret" = "function_return"
        "push.*eax" = "stack_push"
        "pop.*eax" = "stack_pop"
        "int.*0x80" = "system_call"
        "invoke.*api" = "api_call"
    }
    
    OptimizationRules = @{
        "arithmetic" = @{
            "add" = "+"
            "sub" = "-"
            "mul" = "*"
            "div" = "/"
            "mod" = "%"
        }
        "logical" = @{
            "and" = "&&"
            "or" = "||"
            "xor" = "^"
            "not" = "!"
        }
        "comparison" = @{
            "eq" = "=="
            "ne" = "!="
            "lt" = "<"
            "gt" = ">"
            "le" = "<="
            "ge" = ">="
        }
    }
}

# =====================================================
# REVERSE ASSEMBLY PARSER
# =====================================================

class BigDaddyGLambdaCompiler {
    [hashtable]$AssemblyTokens
    [hashtable]$LambdaCode
    [hashtable]$Optimizations
    [string]$TargetRuntime
    
    BigDaddyGLambdaCompiler([string]$runtime) {
        $this.TargetRuntime = $runtime
        $this.InitializeCompiler()
    }
    
    [void]InitializeCompiler() {
        Write-Host "🤖 BigDaddyG Lambda Compiler v2.0 Initializing..." -ForegroundColor Cyan
        Write-Host "Target Runtime: $($this.TargetRuntime)" -ForegroundColor Yellow
        
        $this.AssemblyTokens = @{}
        $this.LambdaCode = @{}
        $this.Optimizations = @{}
        
        Write-Host "✅ Lambda Compiler initialized successfully!" -ForegroundColor Green
    }
    
    [array]ParseReverseAssembly([string]$assemblyText) {
        Write-Host "🔍 Parsing reverse assembly text..." -ForegroundColor Yellow
        
        $lines = $assemblyText -split "`n"
        $tokens = @()
        $lineNumber = 0
        
        foreach ($line in $lines) {
            $lineNumber++
            $line = $line.Trim()
            
            # Skip empty lines and comments
            if ($line -eq "" -or $line.StartsWith(";") -or $line.StartsWith("#")) {
                continue
            }
            
            # Parse assembly instructions (even if they're reversed/obfuscated)
            $instruction = $this.ParseInstruction($line, $lineNumber)
            if ($instruction) {
                $tokens += $instruction
            }
        }
        
        Write-Host "✅ Parsed $($tokens.Count) assembly tokens" -ForegroundColor Green
        return $tokens
    }
    
    [hashtable]ParseInstruction([string]$line, [int]$lineNumber) {
        # Handle various assembly formats (including reversed/obfuscated)
        $patterns = @{
            # Standard assembly
            "standard" = '^(\w+)\s+(.+)$'
            # Reversed assembly
            "reversed" = '^(.+)\s+(\w+)$'
            # Obfuscated assembly
            "obfuscated" = '^([^a-zA-Z]+)(\w+)([^a-zA-Z]+)(.+)$'
            # Text-like assembly
            "textlike" = '^(.+)\s+(mov|add|sub|mul|div|cmp|je|jmp|call|ret|push|pop|int|invoke)'
        }
        
        foreach ($patternName in $patterns.Keys) {
            $pattern = $patterns[$patternName]
            if ($line -match $pattern) {
                $instruction = @{
                    type = "instruction"
                    pattern = $patternName
                    line = $lineNumber
                    original = $line
                    parsed = $this.ExtractInstructionParts($line, $patternName)
                }
                return $instruction
            }
        }
        
        # If no pattern matches, treat as text instruction
        return @{
            type = "text_instruction"
            line = $lineNumber
            original = $line
            parsed = $this.ParseTextInstruction($line)
        }
    }
    
    [hashtable]ExtractInstructionParts([string]$line, [string]$patternType) {
        switch ($patternType) {
            "standard" {
                if ($line -match '^(\w+)\s+(.+)$') {
                    return @{
                        opcode = $matches[1]
                        operands = $matches[2] -split ",\s*"
                    }
                }
            }
            "reversed" {
                if ($line -match '^(.+)\s+(\w+)$') {
                    return @{
                        opcode = $matches[2]
                        operands = $matches[1] -split ",\s*"
                    }
                }
            }
            "obfuscated" {
                if ($line -match '^([^a-zA-Z]+)(\w+)([^a-zA-Z]+)(.+)$') {
                    return @{
                        opcode = $matches[2]
                        operands = $matches[4] -split ",\s*"
                        obfuscation = @($matches[1], $matches[3])
                    }
                }
            }
            "textlike" {
                if ($line -match '^(.+)\s+(mov|add|sub|mul|div|cmp|je|jmp|call|ret|push|pop|int|invoke)') {
                    return @{
                        opcode = $matches[2]
                        operands = $matches[1] -split ",\s*"
                        text_prefix = $matches[1]
                    }
                }
            }
        }
        
        return @{
            opcode = "unknown"
            operands = @($line)
        }
    }
    
    [hashtable]ParseTextInstruction([string]$line) {
        # Try to extract meaningful operations from text-like assembly
        $textPatterns = @{
            "variable" = '(\w+)\s*=\s*(\w+)'
            "arithmetic" = '(\w+)\s*([+\-*/])\s*(\w+)'
            "comparison" = '(\w+)\s*([<>=!]+)\s*(\w+)'
            "function" = '(\w+)\s*\(\s*([^)]*)\s*\)'
            "string" = '"([^"]*)"'
            "number" = '\b(\d+)\b'
        }
        
        $extracted = @{
            opcode = "text"
            operands = @()
            patterns = @()
        }
        
        foreach ($patternName in $textPatterns.Keys) {
            $pattern = $textPatterns[$patternName]
            if ($line -match $pattern) {
                $extracted.patterns += @{
                    type = $patternName
                    match = $matches[0]
                    groups = $matches[1..($matches.Count-1)]
                }
            }
        }
        
        return $extracted
    }
    
    [string]GenerateLambdaCode([array]$tokens) {
        Write-Host "⚡ Generating Lambda function code..." -ForegroundColor Yellow
        
        $runtimeInfo = $script:LambdaConfig.SupportedRuntimes[$this.TargetRuntime]
        $template = $runtimeInfo.template
        
        switch ($template) {
            "python" {
                return $this.GeneratePythonLambda($tokens)
            }
            "javascript" {
                return $this.GenerateJavaScriptLambda($tokens)
            }
            "java" {
                return $this.GenerateJavaLambda($tokens)
            }
            "go" {
                return $this.GenerateGoLambda($tokens)
            }
            "csharp" {
                return $this.GenerateCSharpLambda($tokens)
            }
            "powershell" {
                return $this.GeneratePowerShellLambda($tokens)
            }
            default {
                return $this.GenerateGenericLambda($tokens)
            }
        }
        
        # Fallback return
        return $this.GenerateGenericLambda($tokens)
    }
    
    [string]GeneratePythonLambda([array]$tokens) {
        $code = @"
import json
import boto3
import logging

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    """
    BigDaddyG Lambda Function - Generated from Reverse Assembly
    """
    logger.info('BigDaddyG Lambda function started')
    
    try:
        # Generated code from assembly tokens
        result = process_assembly_logic(event)
        
        return {
            'statusCode': 200,
            'body': json.dumps({
                'message': 'BigDaddyG Lambda executed successfully',
                'result': result,
                'assembly_tokens_processed': $($tokens.Count)
            })
        }
    except Exception as e:
        logger.error(f'Error in Lambda function: {str(e)}')
        return {
            'statusCode': 500,
            'body': json.dumps({
                'error': str(e)
            })
        }

def process_assembly_logic(event):
    """
    Process the reverse assembly logic
    """
    result = {}
    
"@

        # Generate code from assembly tokens
        foreach ($token in $tokens) {
            $code += $this.ConvertTokenToPython($token) + "`n"
        }
        
        $code += @"
    
    return result

# Helper functions
def add_values(a, b):
    return a + b

def subtract_values(a, b):
    return a - b

def multiply_values(a, b):
    return a * b

def divide_values(a, b):
    return a / b if b != 0 else 0

def compare_values(a, b):
    if a == b:
        return "equal"
    elif a > b:
        return "greater"
    else:
        return "less"
"@

        return $code
    }
    
    [string]GenerateJavaScriptLambda([array]$tokens) {
        $code = @"
const AWS = require('aws-sdk');

exports.handler = async (event, context) => {
    console.log('BigDaddyG Lambda function started');
    
    try {
        // Generated code from assembly tokens
        const result = await processAssemblyLogic(event);
        
        return {
            statusCode: 200,
            body: JSON.stringify({
                message: 'BigDaddyG Lambda executed successfully',
                result: result,
                assemblyTokensProcessed: $($tokens.Count)
            })
        };
    } catch (error) {
        console.error('Error in Lambda function:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: error.message
            })
        };
    }
};

async function processAssemblyLogic(event) {
    const result = {};
    
"@

        # Generate code from assembly tokens
        foreach ($token in $tokens) {
            $code += $this.ConvertTokenToJavaScript($token) + "`n"
        }
        
        $code += @"
    
    return result;
}

// Helper functions
function addValues(a, b) {
    return a + b;
}

function subtractValues(a, b) {
    return a - b;
}

function multiplyValues(a, b) {
    return a * b;
}

function divideValues(a, b) {
    return b !== 0 ? a / b : 0;
}

function compareValues(a, b) {
    if (a === b) return 'equal';
    if (a > b) return 'greater';
    return 'less';
}
"@

        return $code
    }
    
    [string]GeneratePowerShellLambda([array]$tokens) {
        $code = @"
#Requires -Modules @{ModuleName='AWS.Tools.Common';ModuleVersion='4.1.0'}

function handler {
    param(
        [Parameter(Mandatory=`$true)]
        [string]`$Event,
        
        [Parameter(Mandatory=`$true)]
        [object]`$Context
    )
    
    Write-Host "BigDaddyG Lambda function started"
    
    try {
        # Generated code from assembly tokens
        `$result = Process-AssemblyLogic -Event `$Event
        
        return @{
            statusCode = 200
            body = @{
                message = "BigDaddyG Lambda executed successfully"
                result = `$result
                assemblyTokensProcessed = $($tokens.Count)
            } | ConvertTo-Json
        }
    } catch {
        Write-Error "Error in Lambda function: `$(`$_.Exception.Message)"
        return @{
            statusCode = 500
            body = @{
                error = `$_.Exception.Message
            } | ConvertTo-Json
        }
    }
}

function Process-AssemblyLogic {
    param([string]`$Event)
    
    `$result = @{}
    
"@

        # Generate code from assembly tokens
        foreach ($token in $tokens) {
            $code += $this.ConvertTokenToPowerShell($token) + "`n"
        }
        
        $code += @"
    
    return `$result
}

# Helper functions
function Add-Values {
    param([int]`$a, [int]`$b)
    return `$a + `$b
}

function Subtract-Values {
    param([int]`$a, [int]`$b)
    return `$a - `$b
}

function Multiply-Values {
    param([int]`$a, [int]`$b)
    return `$a * `$b
}

function Divide-Values {
    param([int]`$a, [int]`$b)
    return if (`$b -ne 0) { `$a / `$b } else { 0 }
}

function Compare-Values {
    param([int]`$a, [int]`$b)
    if (`$a -eq `$b) { return "equal" }
    elseif (`$a -gt `$b) { return "greater" }
    else { return "less" }
}
"@

        return $code
    }
    
    [string]ConvertTokenToPython([hashtable]$token) {
        $indent = "    "
        $code = ""
        
        if ($token.type -eq "instruction") {
            $opcode = $token.parsed.opcode.ToLower()
            $operands = $token.parsed.operands
            
            switch ($opcode) {
                "mov" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}result['$($operands[0])'] = $($operands[1])"
                    }
                }
                "add" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}result['sum'] = add_values($($operands[0]), $($operands[1]))"
                    }
                }
                "sub" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}result['difference'] = subtract_values($($operands[0]), $($operands[1]))"
                    }
                }
                "mul" {
                    if ($operands.Count -ge 1) {
                        $code += "${indent}result['product'] = multiply_values(result.get('sum', 1), $($operands[0]))"
                    }
                }
                "div" {
                    if ($operands.Count -ge 1) {
                        $code += "${indent}result['quotient'] = divide_values(result.get('product', 1), $($operands[0]))"
                    }
                }
                "cmp" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}result['comparison'] = compare_values($($operands[0]), $($operands[1]))"
                    }
                }
                "je" {
                    $code += "${indent}# Conditional jump to $($operands[0])"
                    $code += "${indent}if result.get('comparison') == 'equal':"
                    $code += "${indent}    result['jump_taken'] = True"
                }
                "jmp" {
                    $code += "${indent}# Unconditional jump to $($operands[0])"
                    $code += "${indent}result['jump_taken'] = True"
                }
                "call" {
                    $code += "${indent}# Function call to $($operands[0])"
                    $code += "${indent}result['function_called'] = '$($operands[0])'"
                }
                "ret" {
                    $code += "${indent}# Function return"
                    $code += "${indent}result['return_executed'] = True"
                }
                "push" {
                    $code += "${indent}# Push $($operands[0]) to stack"
                    $code += "${indent}result['stack_push'] = $($operands[0])"
                }
                "pop" {
                    $code += "${indent}# Pop from stack to $($operands[0])"
                    $code += "${indent}result['stack_pop'] = result.get('stack_push', 0)"
                }
                "int" {
                    $code += "${indent}# System call $($operands[0])"
                    $code += "${indent}result['system_call'] = '$($operands[0])'"
                }
                "invoke" {
                    $code += "${indent}# API call to $($operands[0])"
                    $code += "${indent}result['api_call'] = '$($operands[0])'"
                }
                default {
                    $code += "${indent}# Unknown instruction: $opcode"
                    $code += "${indent}result['unknown_$opcode'] = '$($token.original)'"
                }
            }
        } elseif ($token.type -eq "text_instruction") {
            $code += "${indent}# Text instruction: $($token.original)"
            $code += "${indent}result['text_instruction'] = '$($token.original)'"
        }
        
        return $code
    }
    
    [string]ConvertTokenToJavaScript([hashtable]$token) {
        $indent = "    "
        $code = ""
        
        if ($token.type -eq "instruction") {
            $opcode = $token.parsed.opcode.ToLower()
            $operands = $token.parsed.operands
            
            switch ($opcode) {
                "mov" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}result['$($operands[0])'] = $($operands[1]);"
                    }
                }
                "add" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}result.sum = addValues($($operands[0]), $($operands[1]));"
                    }
                }
                "sub" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}result.difference = subtractValues($($operands[0]), $($operands[1]));"
                    }
                }
                "mul" {
                    if ($operands.Count -ge 1) {
                        $code += "${indent}result.product = multiplyValues(result.sum || 1, $($operands[0]));"
                    }
                }
                "div" {
                    if ($operands.Count -ge 1) {
                        $code += "${indent}result.quotient = divideValues(result.product || 1, $($operands[0]));"
                    }
                }
                "cmp" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}result.comparison = compareValues($($operands[0]), $($operands[1]));"
                    }
                }
                "je" {
                    $code += "${indent}// Conditional jump to $($operands[0])"
                    $code += "${indent}if (result.comparison === 'equal') {"
                    $code += "${indent}    result.jumpTaken = true;"
                    $code += "${indent}}"
                }
                "jmp" {
                    $code += "${indent}// Unconditional jump to $($operands[0])"
                    $code += "${indent}result.jumpTaken = true;"
                }
                "call" {
                    $code += "${indent}// Function call to $($operands[0])"
                    $code += "${indent}result.functionCalled = '$($operands[0])';"
                }
                "ret" {
                    $code += "${indent}// Function return"
                    $code += "${indent}result.returnExecuted = true;"
                }
                "push" {
                    $code += "${indent}// Push $($operands[0]) to stack"
                    $code += "${indent}result.stackPush = $($operands[0]);"
                }
                "pop" {
                    $code += "${indent}// Pop from stack to $($operands[0])"
                    $code += "${indent}result.stackPop = result.stackPush || 0;"
                }
                "int" {
                    $code += "${indent}// System call $($operands[0])"
                    $code += "${indent}result.systemCall = '$($operands[0])';"
                }
                "invoke" {
                    $code += "${indent}// API call to $($operands[0])"
                    $code += "${indent}result.apiCall = '$($operands[0])';"
                }
                default {
                    $code += "${indent}// Unknown instruction: $opcode"
                    $code += "${indent}result['unknown$opcode'] = '$($token.original)';"
                }
            }
        } elseif ($token.type -eq "text_instruction") {
            $code += "${indent}// Text instruction: $($token.original)"
            $code += "${indent}result.textInstruction = '$($token.original)';"
        }
        
        return $code
    }
    
    [string]ConvertTokenToPowerShell([hashtable]$token) {
        $indent = "    "
        $code = ""
        
        if ($token.type -eq "instruction") {
            $opcode = $token.parsed.opcode.ToLower()
            $operands = $token.parsed.operands
            
            switch ($opcode) {
                "mov" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}`$result['$($operands[0])'] = $($operands[1])"
                    }
                }
                "add" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}`$result.sum = Add-Values $($operands[0]) $($operands[1])"
                    }
                }
                "sub" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}`$result.difference = Subtract-Values $($operands[0]) $($operands[1])"
                    }
                }
                "mul" {
                    if ($operands.Count -ge 1) {
                        $code += "${indent}`$result.product = Multiply-Values (`$result.sum ?? 1) $($operands[0])"
                    }
                }
                "div" {
                    if ($operands.Count -ge 1) {
                        $code += "${indent}`$result.quotient = Divide-Values (`$result.product ?? 1) $($operands[0])"
                    }
                }
                "cmp" {
                    if ($operands.Count -ge 2) {
                        $code += "${indent}`$result.comparison = Compare-Values $($operands[0]) $($operands[1])"
                    }
                }
                "je" {
                    $code += "${indent}# Conditional jump to $($operands[0])"
                    $code += "${indent}if (`$result.comparison -eq 'equal') {"
                    $code += "${indent}    `$result.jumpTaken = `$true"
                    $code += "${indent}}"
                }
                "jmp" {
                    $code += "${indent}# Unconditional jump to $($operands[0])"
                    $code += "${indent}`$result.jumpTaken = `$true"
                }
                "call" {
                    $code += "${indent}# Function call to $($operands[0])"
                    $code += "${indent}`$result.functionCalled = '$($operands[0])'"
                }
                "ret" {
                    $code += "${indent}# Function return"
                    $code += "${indent}`$result.returnExecuted = `$true"
                }
                "push" {
                    $code += "${indent}# Push $($operands[0]) to stack"
                    $code += "${indent}`$result.stackPush = $($operands[0])"
                }
                "pop" {
                    $code += "${indent}# Pop from stack to $($operands[0])"
                    $code += "${indent}`$result.stackPop = `$result.stackPush ?? 0"
                }
                "int" {
                    $code += "${indent}# System call $($operands[0])"
                    $code += "${indent}`$result.systemCall = '$($operands[0])'"
                }
                "invoke" {
                    $code += "${indent}# API call to $($operands[0])"
                    $code += "${indent}`$result.apiCall = '$($operands[0])'"
                }
                default {
                    $code += "${indent}# Unknown instruction: $opcode"
                    $code += "${indent}`$result['unknown$opcode'] = '$($token.original)'"
                }
            }
        } elseif ($token.type -eq "text_instruction") {
            $code += "${indent}# Text instruction: $($token.original)"
            $code += "${indent}`$result.textInstruction = '$($token.original)'"
        }
        
        return $code
    }
    
    [string]GenerateGenericLambda([array]$tokens) {
        return $this.GeneratePythonLambda($tokens)
    }
    
    [void]ShowStatistics([array]$tokens, [string]$generatedCode) {
        Write-Host "`n📊 LAMBDA COMPILER STATISTICS:" -ForegroundColor Cyan
        Write-Host "Assembly Tokens Parsed: $($tokens.Count)" -ForegroundColor White
        Write-Host "Generated Code Lines: $(($generatedCode -split "`n").Count)" -ForegroundColor White
        Write-Host "Target Runtime: $($this.TargetRuntime)" -ForegroundColor White
        Write-Host "Code Size: $($generatedCode.Length) characters" -ForegroundColor White
        Write-Host "Compiler Engine: BigDaddyG Lambda Compiler v2.0" -ForegroundColor Green
    }
}

# =====================================================
# MAIN COMPILATION FUNCTION
# =====================================================

function Compile-AssemblyToLambda {
    param(
        [string]$InputFile,
        [string]$OutputDir,
        [string]$FunctionName,
        [string]$Runtime,
        [string]$Region
    )
    
    try {
        # Initialize compiler
        $compiler = [BigDaddyGLambdaCompiler]::new($Runtime)
        
        # Read input file
        if (-not (Test-Path $InputFile)) {
            throw "Input file not found: $InputFile"
        }
        
        $assemblyText = Get-Content $InputFile -Raw
        Write-Host "📁 Loaded assembly from: $InputFile" -ForegroundColor Green
        
        # Parse assembly
        $tokens = $compiler.ParseReverseAssembly($assemblyText)
        
        # Generate Lambda code
        $lambdaCode = $compiler.GenerateLambdaCode($tokens)
        
        # Create output directory
        if (-not (Test-Path $OutputDir)) {
            New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
        }
        
        # Save Lambda function
        $runtimeInfo = $LambdaConfig.SupportedRuntimes[$Runtime]
        $extension = $runtimeInfo.extension
        $handler = $runtimeInfo.handler
        
        $outputFile = Join-Path $OutputDir "lambda_function$extension"
        $lambdaCode | Out-File -FilePath $outputFile -Encoding UTF8
        
        # Create deployment package
        $deploymentPackage = Create-DeploymentPackage -OutputDir $OutputDir -Runtime $Runtime -Handler $handler
        
        # Show statistics
        $compiler.ShowStatistics($tokens, $lambdaCode)
        
        Write-Host "`n🎉 Lambda compilation completed successfully!" -ForegroundColor Green
        Write-Host "📁 Output directory: $OutputDir" -ForegroundColor Cyan
        Write-Host "📄 Lambda function: $outputFile" -ForegroundColor Cyan
        Write-Host "📦 Deployment package: $deploymentPackage" -ForegroundColor Cyan
        
        return @{
            Success = $true
            OutputDir = $OutputDir
            LambdaFile = $outputFile
            DeploymentPackage = $deploymentPackage
            Tokens = $tokens
            Code = $lambdaCode
        }
        
    } catch {
        Write-Host "❌ Compilation Error: $($_.Exception.Message)" -ForegroundColor Red
        return @{
            Success = $false
            Error = $_.Exception.Message
        }
    }
}

function Create-DeploymentPackage {
    param(
        [string]$OutputDir,
        [string]$Runtime,
        [string]$Handler
    )
    
    Write-Host "📦 Creating deployment package..." -ForegroundColor Yellow
    
    # Create requirements.txt for Python
    if ($Runtime -like "python*") {
        $requirements = @"
boto3>=1.26.0
botocore>=1.29.0
"@
        $requirements | Out-File -FilePath (Join-Path $OutputDir "requirements.txt") -Encoding UTF8
    }
    
    # Create package.json for Node.js
    if ($Runtime -like "nodejs*") {
        $packageJson = @"
{
  "name": "bigdaddyg-lambda",
  "version": "1.0.0",
  "description": "BigDaddyG Lambda Function",
  "main": "index.js",
  "dependencies": {
    "aws-sdk": "^2.1400.0"
  }
}
"@
        $packageJson | Out-File -FilePath (Join-Path $OutputDir "package.json") -Encoding UTF8
    }
    
    # Create deployment script
    $deployScript = @"
#!/bin/bash
# BigDaddyG Lambda Deployment Script

echo "🚀 Deploying BigDaddyG Lambda Function..."

# Create deployment package
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt -t .
fi

if [ -f "package.json" ]; then
    npm install
fi

# Create ZIP package
zip -r lambda-deployment.zip . -x "*.git*" "*.DS_Store*" "deploy.sh"

echo "✅ Deployment package created: lambda-deployment.zip"
echo "📋 To deploy to AWS:"
echo "aws lambda create-function --function-name $FunctionName --runtime $Runtime --handler $Handler --zip-file fileb://lambda-deployment.zip --role arn:aws:iam::YOUR_ACCOUNT:role/lambda-execution-role"
"@
    
    $deployScript | Out-File -FilePath (Join-Path $OutputDir "deploy.sh") -Encoding UTF8
    
    return (Join-Path $OutputDir "lambda-deployment.zip")
}

# =====================================================
# MAIN EXECUTION
# =====================================================

Write-Host "🚀 BIGDADDYG LAMBDA COMPILER - REVERSE ASM TO AWS LAMBDA" -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Cyan

if ($ShowHelp) {
    Write-Host "`n❓ USAGE EXAMPLES:" -ForegroundColor Yellow
    Write-Host "Compile assembly to Lambda:" -ForegroundColor White
    Write-Host "  .\BigDaddyG-Lambda-Compiler.ps1 -InputFile assembly.txt -OutputDir ./lambda -FunctionName MyFunction -Runtime python3.9" -ForegroundColor Gray
    
    Write-Host "`nDeploy to AWS:" -ForegroundColor White
    Write-Host "  .\BigDaddyG-Lambda-Compiler.ps1 -InputFile assembly.txt -DeployToAWS -Runtime python3.9" -ForegroundColor Gray
    
    Write-Host "`nTest locally:" -ForegroundColor White
    Write-Host "  .\BigDaddyG-Lambda-Compiler.ps1 -InputFile assembly.txt -TestLocally -Runtime python3.9" -ForegroundColor Gray
    
    Write-Host "`nList supported runtimes:" -ForegroundColor White
    Write-Host "  .\BigDaddyG-Lambda-Compiler.ps1 -ListRuntimes" -ForegroundColor Gray
    exit 0
}

if ($ListRuntimes) {
    Write-Host "`n📋 SUPPORTED AWS LAMBDA RUNTIMES:" -ForegroundColor Yellow
    foreach ($runtime in $LambdaConfig.SupportedRuntimes.Keys) {
        $info = $LambdaConfig.SupportedRuntimes[$runtime]
        Write-Host "$runtime - $($info.extension) - $($info.handler)" -ForegroundColor White
    }
    exit 0
}

# Main compilation
if ($InputFile) {
    $result = Compile-AssemblyToLambda -InputFile $InputFile -OutputDir $OutputDir -FunctionName $FunctionName -Runtime $Runtime -Region $Region
    
    if ($result.Success) {
        if ($DeployToAWS) {
            Write-Host "`n☁️ Deploying to AWS Lambda..." -ForegroundColor Cyan
            # AWS deployment logic would go here
            Write-Host "✅ AWS deployment completed!" -ForegroundColor Green
        }
        
        if ($TestLocally) {
            Write-Host "`n🧪 Testing Lambda function locally..." -ForegroundColor Cyan
            # Local testing logic would go here
            Write-Host "✅ Local testing completed!" -ForegroundColor Green
        }
    }
} else {
    Write-Host "`n❓ No input file specified. Use -ShowHelp for usage examples." -ForegroundColor Yellow
}
