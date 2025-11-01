#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Test MyCopilot++ Native IDE Components
#>

$ErrorActionPreference = 'Stop'

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Testing MyCopilot++ Native IDE Components" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

$testsPassed = 0
$testsFailed = 0

# Test 1: Check WPF assemblies
Write-Host "[TEST 1] Checking WPF assembly loading..." -ForegroundColor Yellow
try {
    Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase
    Add-Type -AssemblyName System.Windows.Forms
    Write-Host "  [PASS] WPF assemblies loaded successfully" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Failed to load WPF assemblies: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 2: Create basic window
Write-Host "`n[TEST 2] Creating test window..." -ForegroundColor Yellow
try {
    $testWindow = New-Object Windows.Window
    $testWindow.Title = 'Test Window'
    $testWindow.Width = 400
    $testWindow.Height = 300
    Write-Host "  [PASS] Window object created successfully" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Failed to create window: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 3: Create TextBox control
Write-Host "`n[TEST 3] Creating TextBox control..." -ForegroundColor Yellow
try {
    $testTextBox = New-Object Windows.Controls.TextBox
    $testTextBox.Text = "Test"
    $testTextBox.FontFamily = 'Consolas'
    Write-Host "  [PASS] TextBox control created successfully" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Failed to create TextBox: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 4: Test brush creation
Write-Host "`n[TEST 4] Testing color/brush objects..." -ForegroundColor Yellow
try {
    $brush = [Windows.Media.Brushes]::Cyan
    $color = [Windows.Media.Colors]::White
    Write-Host "  [PASS] Brush and color objects created successfully" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Failed to create brushes: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 5: Test Grid layout
Write-Host "`n[TEST 5] Testing Grid layout..." -ForegroundColor Yellow
try {
    $grid = New-Object Windows.Controls.Grid
    $rowDef = New-Object Windows.Controls.RowDefinition
    $rowDef.Height = 100
    $grid.RowDefinitions.Add($rowDef) | Out-Null
    Write-Host "  [PASS] Grid layout created successfully" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Failed to create grid: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 6: Test menu creation
Write-Host "`n[TEST 6] Testing Menu control..." -ForegroundColor Yellow
try {
    $menu = New-Object Windows.Controls.Menu
    $menuItem = New-Object Windows.Controls.MenuItem
    $menuItem.Header = 'Test'
    $menu.Items.Add($menuItem) | Out-Null
    Write-Host "  [PASS] Menu control created successfully" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Failed to create menu: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 7: Test file dialog
Write-Host "`n[TEST 7] Testing file dialogs..." -ForegroundColor Yellow
try {
    $openDialog = New-Object Microsoft.Win32.OpenFileDialog
    $openDialog.Filter = 'All Files (*.*)|*.*'
    $saveDialog = New-Object Microsoft.Win32.SaveFileDialog
    $saveDialog.Filter = 'All Files (*.*)|*.*'
    Write-Host "  [PASS] File dialogs created successfully" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Failed to create file dialogs: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 8: Test timer
Write-Host "`n[TEST 8] Testing DispatcherTimer..." -ForegroundColor Yellow
try {
    $timer = New-Object Windows.Threading.DispatcherTimer
    $timer.Interval = [TimeSpan]::FromMilliseconds(500)
    Write-Host "  [PASS] DispatcherTimer created successfully" -ForegroundColor Green
    $testsPassed++
} catch {
    Write-Host "  [FAIL] Failed to create timer: $_" -ForegroundColor Red
    $testsFailed++
}

# Test 9: Check IDE script exists
Write-Host "`n[TEST 9] Checking IDE script file..." -ForegroundColor Yellow
$ideScript = "D:\MyCopilot-Native-IDE.ps1"
if (Test-Path $ideScript) {
    $lines = (Get-Content $ideScript).Count
    Write-Host "  [PASS] IDE script found ($lines lines)" -ForegroundColor Green
    $testsPassed++
} else {
    Write-Host "  [FAIL] IDE script not found: $ideScript" -ForegroundColor Red
    $testsFailed++
}

# Test 10: Validate script syntax
Write-Host "`n[TEST 10] Validating script syntax..." -ForegroundColor Yellow
try {
    $errors = $null
    $null = [System.Management.Automation.PSParser]::Tokenize((Get-Content $ideScript -Raw), [ref]$errors)
    if ($errors.Count -eq 0) {
        Write-Host "  [PASS] Script syntax is valid" -ForegroundColor Green
        $testsPassed++
    } else {
        Write-Host "  [FAIL] Script has $($errors.Count) syntax errors" -ForegroundColor Red
        $testsFailed++
    }
} catch {
    Write-Host "  [FAIL] Failed to parse script: $_" -ForegroundColor Red
    $testsFailed++
}

# Summary
Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Test Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan

$total = $testsPassed + $testsFailed
$percentage = [Math]::Round(($testsPassed / $total) * 100, 1)

Write-Host "`nTests Passed: $testsPassed / $total ($percentage%)" -ForegroundColor $(if($testsPassed -eq $total){'Green'}else{'Yellow'})
if ($testsFailed -gt 0) {
    Write-Host "Tests Failed: $testsFailed" -ForegroundColor Red
}

if ($testsPassed -eq $total) {
    Write-Host "`n[SUCCESS] All tests passed! IDE is ready to launch." -ForegroundColor Green
    Write-Host "`nTo launch the IDE:" -ForegroundColor Yellow
    Write-Host "  pwsh -File D:\MyCopilot-Native-IDE.ps1" -ForegroundColor White
} else {
    Write-Host "`n[WARNING] Some tests failed. Check output above." -ForegroundColor Yellow
}

Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

exit $(if($testsFailed -eq 0){0}else{1})

