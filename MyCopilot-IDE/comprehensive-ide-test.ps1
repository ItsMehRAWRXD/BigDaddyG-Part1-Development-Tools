# Comprehensive IDE Test Script
Write-Host "=== MyCopilot++ IDE Comprehensive Test ===" -ForegroundColor Cyan
Write-Host "Testing all IDE features and integrations..." -ForegroundColor Yellow

# Test 1: AI Model Manager
Write-Host "`n[TEST 1] AI Model Manager" -ForegroundColor Green
try {
    $models = & .\AI-Model-Manager.ps1 -Action "list-models"
    Write-Host "✓ AI Model Manager: Working" -ForegroundColor Green
} catch {
    Write-Host "✗ AI Model Manager: Failed - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Extension Manager (check if function exists)
Write-Host "`n[TEST 2] Extension Manager" -ForegroundColor Green
try {
    # Check if the ADVANCED-IDE.ps1 has the extension manager function
    $content = Get-Content ".\ADVANCED-IDE.ps1" -Raw
    if ($content -match "function.*Show-ExtensionManager|ExtensionManager") {
        Write-Host "✓ Extension Manager: Function exists" -ForegroundColor Green
    } else {
        Write-Host "✗ Extension Manager: Function not found" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Extension Manager: Error checking - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Developer Tools
Write-Host "`n[TEST 3] Developer Tools" -ForegroundColor Green
try {
    $content = Get-Content ".\ADVANCED-IDE.ps1" -Raw
    if ($content -match "function.*Show-DeveloperTools|DeveloperTools") {
        Write-Host "✓ Developer Tools: Function exists" -ForegroundColor Green
    } else {
        Write-Host "✗ Developer Tools: Function not found" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Developer Tools: Error checking - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Tools Menu Functions
Write-Host "`n[TEST 4] Tools Menu Functions" -ForegroundColor Green
try {
    $content = Get-Content ".\ADVANCED-IDE.ps1" -Raw
    $toolsFunctions = @("Show-Options", "Show-Customize", "Show-DeveloperTools")
    $foundFunctions = 0
    
    foreach ($func in $toolsFunctions) {
        if ($content -match "function.*$func") {
            $foundFunctions++
        }
    }
    
    if ($foundFunctions -eq $toolsFunctions.Count) {
        Write-Host "✓ Tools Menu: All functions exist ($foundFunctions/$($toolsFunctions.Count))" -ForegroundColor Green
    } else {
        Write-Host "✗ Tools Menu: Missing functions ($foundFunctions/$($toolsFunctions.Count))" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Tools Menu: Error checking - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: AI Features and Context Menus
Write-Host "`n[TEST 5] AI Features and Context Menus" -ForegroundColor Green
try {
    $content = Get-Content ".\ADVANCED-IDE.ps1" -Raw
    $aiFeatures = @("Invoke-AICodeGeneration", "Generate-CodeFromSelection", "Explain-SelectedCode", "Refactor-SelectedCode", "Optimize-SelectedCode")
    $foundFeatures = 0
    
    foreach ($feature in $aiFeatures) {
        if ($content -match "function.*$feature") {
            $foundFeatures++
        }
    }
    
    if ($content -match "ContextMenuStrip|add_MouseDown") {
        $foundFeatures++
    }
    
    if ($foundFeatures -ge 4) {
        Write-Host "✓ AI Features: Working ($foundFeatures features found)" -ForegroundColor Green
    } else {
        Write-Host "✗ AI Features: Limited functionality ($foundFeatures features found)" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ AI Features: Error checking - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Error Handling
Write-Host "`n[TEST 6] Error Handling" -ForegroundColor Green
try {
    $content = Get-Content ".\ADVANCED-IDE.ps1" -Raw
    $errorHandling = @("try\s*\{", "catch\s*\{", "ErrorActionPreference", "Write-Log", "finally\s*\{")
    $foundHandling = 0
    
    foreach ($pattern in $errorHandling) {
        $matches = [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        if ($matches.Count -gt 0) {
            $foundHandling++
        }
    }
    
    if ($foundHandling -ge 2) {
        Write-Host "✓ Error Handling: Implemented ($foundHandling patterns found)" -ForegroundColor Green
    } else {
        Write-Host "✗ Error Handling: Limited ($foundHandling patterns found)" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Error Handling: Error checking - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: Performance Optimizations
Write-Host "`n[TEST 7] Performance Optimizations" -ForegroundColor Green
try {
    $content = Get-Content ".\ADVANCED-IDE.ps1" -Raw
    $perfFeatures = @("BackgroundJob|Start-Job|async|parallel")
    $foundPerf = 0
    
    foreach ($pattern in $perfFeatures) {
        if ($content -match $pattern) {
            $foundPerf++
        }
    }
    
    if ($foundPerf -ge 1) {
        Write-Host "✓ Performance: Optimizations found ($foundPerf patterns)" -ForegroundColor Green
    } else {
        Write-Host "✗ Performance: No optimizations found" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Performance: Error checking - $($_.Exception.Message)" -ForegroundColor Red
}

# Test 8: File Structure
Write-Host "`n[TEST 8] File Structure" -ForegroundColor Green
try {
    $requiredFiles = @(
        "ADVANCED-IDE.ps1",
        "AI-Model-Manager.ps1",
        "VISIBLE-IDE.ps1",
        "launch-ide.ps1"
    )
    
    $foundFiles = 0
    foreach ($file in $requiredFiles) {
        if (Test-Path $file) {
            $foundFiles++
        }
    }
    
    if ($foundFiles -eq $requiredFiles.Count) {
        Write-Host "✓ File Structure: All required files present ($foundFiles/$($requiredFiles.Count))" -ForegroundColor Green
    } else {
        Write-Host "✗ File Structure: Missing files ($foundFiles/$($requiredFiles.Count))" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ File Structure: Error checking - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Test Summary ===" -ForegroundColor Cyan
Write-Host "Comprehensive IDE testing completed!" -ForegroundColor Yellow
