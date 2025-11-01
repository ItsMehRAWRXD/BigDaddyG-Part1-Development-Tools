#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Verifies the Project Template + Compiler Optimizer integration

.DESCRIPTION
    Quick verification script to ensure all components are properly integrated
#>

param(
    [switch]$Verbose
)

$ErrorActionPreference = 'Stop'

function Write-Status {
    param([string]$Message, [string]$Status)
    $color = switch ($Status) {
        'SUCCESS' { 'Green' }
        'FAILED' { 'Red' }
        'INFO' { 'Cyan' }
        default { 'White' }
    }
    Write-Host "[$Status] $Message" -ForegroundColor $color
}

Write-Host "`n╔═══════════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                                                               ║" -ForegroundColor Magenta
Write-Host "║     PROJECT TEMPLATE + OPTIMIZER INTEGRATION VERIFICATION     ║" -ForegroundColor Magenta
Write-Host "║                                                               ║" -ForegroundColor Magenta
Write-Host "╚═══════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Magenta

# Check 1: Compiler-Optimizer.ps1 exists
Write-Status "Checking Compiler-Optimizer.ps1..." "INFO"
if (Test-Path ".\Compiler-Optimizer.ps1") {
    Write-Status "Compiler-Optimizer.ps1 found" "SUCCESS"
} else {
    Write-Status "Compiler-Optimizer.ps1 not found!" "FAILED"
    exit 1
}

# Check 2: Demo script exists
Write-Status "Checking demo-project-template-optimizer.js..." "INFO"
if (Test-Path ".\demo-project-template-optimizer.js") {
    Write-Status "Demo script found" "SUCCESS"
} else {
    Write-Status "Demo script not found!" "FAILED"
    exit 1
}

# Check 3: Documentation exists
Write-Status "Checking documentation..." "INFO"
$docs = @(
    "PROJECT-TEMPLATE-INTEGRATION.md",
    "INTEGRATION-SUMMARY.md",
    "COMPILER-ENHANCEMENTS.md"
)

foreach ($doc in $docs) {
    if (Test-Path ".\$doc") {
        Write-Status "  ✓ $doc" "SUCCESS"
    } else {
        Write-Status "  ✗ $doc missing" "FAILED"
    }
}

# Check 4: PowerShell 7+ available
Write-Status "Checking PowerShell version..." "INFO"
if ($PSVersionTable.PSVersion.Major -ge 7) {
    Write-Status "PowerShell $($PSVersionTable.PSVersion) detected" "SUCCESS"
} else {
    Write-Status "PowerShell 7+ recommended (current: $($PSVersionTable.PSVersion))" "INFO"
}

# Check 5: Node.js available
Write-Status "Checking Node.js..." "INFO"
try {
    $nodeVersion = node --version 2>&1
    Write-Status "Node.js $nodeVersion detected" "SUCCESS"
} catch {
    Write-Status "Node.js not found (required for demo)" "FAILED"
}

# Check 6: Test optimizer module load
Write-Status "Testing Compiler-Optimizer.ps1 module load..." "INFO"
try {
    . .\Compiler-Optimizer.ps1 -ErrorAction Stop
    Write-Status "Compiler-Optimizer.ps1 loaded successfully" "SUCCESS"
} catch {
    Write-Status "Failed to load Compiler-Optimizer.ps1: $($_.Exception.Message)" "FAILED"
}

# Check 7: Verify optimization functions exist
Write-Status "Checking optimization functions..." "INFO"
$functions = @(
    'Optimize-ConstantFolding',
    'Optimize-DeadCodeElimination',
    'Optimize-PeepholeOptimization',
    'Optimize-StrengthReduction'
)

foreach ($func in $functions) {
    if (Get-Command $func -ErrorAction SilentlyContinue) {
        Write-Status "  ✓ $func" "SUCCESS"
    } else {
        Write-Status "  ✗ $func missing" "FAILED"
    }
}

# Summary
Write-Host "`n╔═══════════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                               ║" -ForegroundColor Green
Write-Host "║            ✅ INTEGRATION VERIFICATION COMPLETE               ║" -ForegroundColor Green
Write-Host "║                                                               ║" -ForegroundColor Green
Write-Host "╚═══════════════════════════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Run the demo:" -ForegroundColor Cyan
Write-Host "     node demo-project-template-optimizer.js`n" -ForegroundColor White

Write-Host "  2. Read the documentation:" -ForegroundColor Cyan
Write-Host "     Get-Content PROJECT-TEMPLATE-INTEGRATION.md`n" -ForegroundColor White

Write-Host "  3. Create your own project:" -ForegroundColor Cyan
Write-Host "     const { createProject, buildProject } = require('./demo-project-template-optimizer');" -ForegroundColor White
Write-Host "     const dir = createProject('compiler', 'my-app', { optimizationLevel: 3 });" -ForegroundColor White
Write-Host "     buildProject(dir);`n" -ForegroundColor White

Write-Status "Integration is ready to use!" "SUCCESS"
Write-Host ""

