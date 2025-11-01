# Test Complete Plugin Systems
# Tests Language Plugin System and VSIX Marketplace Integration

param(
    [switch]$Verbose,
    [switch]$RunTests,
    [string]$TestType = "all"
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "Continue"

Write-Host "=== MyCopilot++ Complete Plugin Systems Test ===" -ForegroundColor Cyan
Write-Host "Testing Language Plugin System and VSIX Marketplace Integration..." -ForegroundColor Yellow

# Test configuration
$TestResults = @{
    LanguagePluginSystem = @{
        Passed = 0
        Failed = 0
        Tests = @()
    }
    VSIXMarketplace = @{
        Passed = 0
        Failed = 0
        Tests = @()
    }
    Integration = @{
        Passed = 0
        Failed = 0
        Tests = @()
    }
}

function Test-LanguagePluginSystem {
    Write-Host "`n--- Testing Language Plugin System ---" -ForegroundColor DarkCyan
    
    # Test 1: Check if language plugin system files exist
    $testName = "Language Plugin System Files"
    try {
        $requiredFiles = @(
            "native-cpp-ide\include\language_plugin_system.h",
            "native-cpp-ide\src\language_plugin_system.cpp"
        )
        
        $allFilesExist = $true
        foreach ($file in $requiredFiles) {
            if (-not (Test-Path $file)) {
                Write-Host "  ✗ Missing: $file" -ForegroundColor Red
                $allFilesExist = $false
            } else {
                Write-Host "  ✓ Found: $file" -ForegroundColor Green
            }
        }
        
        if ($allFilesExist) {
            $TestResults.LanguagePluginSystem.Passed++
            $TestResults.LanguagePluginSystem.Tests += @{Name = $testName; Status = "PASS"; Details = "All required files present"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.LanguagePluginSystem.Failed++
            $TestResults.LanguagePluginSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = "Missing required files"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.LanguagePluginSystem.Failed++
        $TestResults.LanguagePluginSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 2: Check language plugin implementations
    $testName = "Language Plugin Implementations"
    try {
        $languages = @("Cpp", "Python", "JavaScript")
        $implementationsFound = 0
        
        foreach ($lang in $languages) {
            $className = "${lang}LanguagePlugin"
            Write-Host "  Checking $className implementation..." -ForegroundColor Yellow
            
            # Check if class is defined in header
            $headerContent = Get-Content "native-cpp-ide\include\language_plugin_system.h" -Raw
            if ($headerContent -match "class ${className}") {
                Write-Host "    ✓ $className class defined in header" -ForegroundColor Green
                $implementationsFound++
            } else {
                Write-Host "    ✗ $className class not found in header" -ForegroundColor Red
            }
        }
        
        if ($implementationsFound -eq $languages.Count) {
            $TestResults.LanguagePluginSystem.Passed++
            $TestResults.LanguagePluginSystem.Tests += @{Name = $testName; Status = "PASS"; Details = "All language plugins implemented"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.LanguagePluginSystem.Failed++
            $TestResults.LanguagePluginSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = "Some language plugins missing"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.LanguagePluginSystem.Failed++
        $TestResults.LanguagePluginSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 3: Check language features
    $testName = "Language Features Support"
    try {
        $features = @(
            "SyntaxHighlighting", "CodeCompletion", "IntelliSense", "ErrorDetection",
            "Refactoring", "Formatting", "Linting", "Debugging", "Testing",
            "Documentation", "Navigation", "SymbolSearch", "CodeFolding",
            "BracketMatching", "AutoIndentation", "SnippetSupport"
        )
        
        $headerContent = Get-Content "native-cpp-ide\include\language_plugin_system.h" -Raw
        $featuresFound = 0
        
        foreach ($feature in $features) {
            if ($headerContent -match "    $feature,") {
                Write-Host "    ✓ $feature feature defined" -ForegroundColor Green
                $featuresFound++
            } else {
                Write-Host "    ✗ $feature feature missing" -ForegroundColor Red
            }
        }
        
        if ($featuresFound -eq $features.Count) {
            $TestResults.LanguagePluginSystem.Passed++
            $TestResults.LanguagePluginSystem.Tests += @{Name = $testName; Status = "PASS"; Details = "All language features supported"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.LanguagePluginSystem.Failed++
            $TestResults.LanguagePluginSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = "Some language features missing"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.LanguagePluginSystem.Failed++
        $TestResults.LanguagePluginSystem.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
}

function Test-VSIXMarketplace {
    Write-Host "`n--- Testing VSIX Marketplace System ---" -ForegroundColor DarkCyan
    
    # Test 1: Check if VSIX marketplace files exist
    $testName = "VSIX Marketplace Files"
    try {
        $requiredFiles = @(
            "native-cpp-ide\include\vsix_marketplace.h",
            "native-cpp-ide\src\vsix_marketplace.cpp"
        )
        
        $allFilesExist = $true
        foreach ($file in $requiredFiles) {
            if (-not (Test-Path $file)) {
                Write-Host "  ✗ Missing: $file" -ForegroundColor Red
                $allFilesExist = $false
            } else {
                Write-Host "  ✓ Found: $file" -ForegroundColor Green
            }
        }
        
        if ($allFilesExist) {
            $TestResults.VSIXMarketplace.Passed++
            $TestResults.VSIXMarketplace.Tests += @{Name = $testName; Status = "PASS"; Details = "All required files present"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.VSIXMarketplace.Failed++
            $TestResults.VSIXMarketplace.Tests += @{Name = $testName; Status = "FAIL"; Details = "Missing required files"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.VSIXMarketplace.Failed++
        $TestResults.VSIXMarketplace.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 2: Check VSIX marketplace classes
    $testName = "VSIX Marketplace Classes"
    try {
        $classes = @("VSIXMarketplaceAPI", "VSIXExtensionManager", "VSIXExtensionRuntime")
        $classesFound = 0
        
        $headerContent = Get-Content "native-cpp-ide\include\vsix_marketplace.h" -Raw
        
        foreach ($class in $classes) {
            if ($headerContent -match "class ${class}") {
                Write-Host "    ✓ $class class defined" -ForegroundColor Green
                $classesFound++
            } else {
                Write-Host "    ✗ $class class missing" -ForegroundColor Red
            }
        }
        
        if ($classesFound -eq $classes.Count) {
            $TestResults.VSIXMarketplace.Passed++
            $TestResults.VSIXMarketplace.Tests += @{Name = $testName; Status = "PASS"; Details = "All VSIX classes implemented"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.VSIXMarketplace.Failed++
            $TestResults.VSIXMarketplace.Tests += @{Name = $testName; Status = "FAIL"; Details = "Some VSIX classes missing"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.VSIXMarketplace.Failed++
        $TestResults.VSIXMarketplace.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 3: Check VSIX package structure
    $testName = "VSIX Package Structure"
    try {
        $headerContent = Get-Content "native-cpp-ide\include\vsix_marketplace.h" -Raw
        
        $requiredStructs = @("VSIXPackage", "VSIXManifest", "MarketplaceSearchCriteria", "MarketplaceSearchResults")
        $structsFound = 0
        
        foreach ($struct in $requiredStructs) {
            if ($headerContent -match "struct ${struct}") {
                Write-Host "    ✓ $struct struct defined" -ForegroundColor Green
                $structsFound++
            } else {
                Write-Host "    ✗ $struct struct missing" -ForegroundColor Red
            }
        }
        
        if ($structsFound -eq $requiredStructs.Count) {
            $TestResults.VSIXMarketplace.Passed++
            $TestResults.VSIXMarketplace.Tests += @{Name = $testName; Status = "PASS"; Details = "All VSIX structures defined"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.VSIXMarketplace.Failed++
            $TestResults.VSIXMarketplace.Tests += @{Name = $testName; Status = "FAIL"; Details = "Some VSIX structures missing"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.VSIXMarketplace.Failed++
        $TestResults.VSIXMarketplace.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
}

function Test-Integration {
    Write-Host "`n--- Testing Plugin System Integration ---" -ForegroundColor DarkCyan
    
    # Test 1: Check CMakeLists.txt integration
    $testName = "CMakeLists.txt Integration"
    try {
        $cmakeContent = Get-Content "native-cpp-ide\CMakeLists.txt" -Raw
        
        $requiredSources = @("language_plugin_system.cpp", "vsix_marketplace.cpp")
        $sourcesFound = 0
        
        foreach ($source in $requiredSources) {
            if ($cmakeContent -match $source) {
                Write-Host "    ✓ $source included in CMakeLists.txt" -ForegroundColor Green
                $sourcesFound++
            } else {
                Write-Host "    ✗ $source missing from CMakeLists.txt" -ForegroundColor Red
            }
        }
        
        # Check for required dependencies
        $dependencies = @("libcurl", "jsoncpp")
        $depsFound = 0
        
        foreach ($dep in $dependencies) {
            if ($cmakeContent -match $dep) {
                Write-Host "    ✓ $dep dependency configured" -ForegroundColor Green
                $depsFound++
            } else {
                Write-Host "    ✗ $dep dependency missing" -ForegroundColor Red
            }
        }
        
        if ($sourcesFound -eq $requiredSources.Count -and $depsFound -eq $dependencies.Count) {
            $TestResults.Integration.Passed++
            $TestResults.Integration.Tests += @{Name = $testName; Status = "PASS"; Details = "CMakeLists.txt properly configured"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.Integration.Failed++
            $TestResults.Integration.Tests += @{Name = $testName; Status = "FAIL"; Details = "CMakeLists.txt configuration incomplete"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.Integration.Failed++
        $TestResults.Integration.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 2: Check IDE application integration
    $testName = "IDE Application Integration"
    try {
        $appHeaderContent = Get-Content "native-cpp-ide\include\ide_application.h" -Raw
        $appSourceContent = Get-Content "native-cpp-ide\src\ide_application.cpp" -Raw
        
        $requiredIncludes = @("language_plugin_system.h", "vsix_marketplace.h")
        $includesFound = 0
        
        foreach ($include in $requiredIncludes) {
            if ($appSourceContent -match $include) {
                Write-Host "    ✓ $include included in IDE application" -ForegroundColor Green
                $includesFound++
            } else {
                Write-Host "    ✗ $include missing from IDE application" -ForegroundColor Red
            }
        }
        
        # Check for component initialization
        $components = @("LanguagePluginManager", "VSIXExtensionManager")
        $componentsFound = 0
        
        foreach ($component in $components) {
            if ($appSourceContent -match "make_unique<$component>") {
                Write-Host "    ✓ $component initialized in IDE application" -ForegroundColor Green
                $componentsFound++
            } else {
                Write-Host "    ✗ $component not initialized in IDE application" -ForegroundColor Red
            }
        }
        
        if ($includesFound -eq $requiredIncludes.Count -and $componentsFound -eq $components.Count) {
            $TestResults.Integration.Passed++
            $TestResults.Integration.Tests += @{Name = $testName; Status = "PASS"; Details = "IDE application properly integrated"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.Integration.Failed++
            $TestResults.Integration.Tests += @{Name = $testName; Status = "FAIL"; Details = "IDE application integration incomplete"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.Integration.Failed++
        $TestResults.Integration.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # Test 3: Check menu integration
    $testName = "Menu Integration"
    try {
        $appSourceContent = Get-Content "native-cpp-ide\src\ide_application.cpp" -Raw
        
        $menuItems = @("Extension Manager", "Language Settings", "VSIX Marketplace")
        $menuItemsFound = 0
        
        foreach ($item in $menuItems) {
            if ($appSourceContent -match $item) {
                Write-Host "    ✓ '$item' menu item found" -ForegroundColor Green
                $menuItemsFound++
            } else {
                Write-Host "    ✗ '$item' menu item missing" -ForegroundColor Red
            }
        }
        
        if ($menuItemsFound -eq $menuItems.Count) {
            $TestResults.Integration.Passed++
            $TestResults.Integration.Tests += @{Name = $testName; Status = "PASS"; Details = "All menu items integrated"}
            Write-Host "  ✓ $testName - PASSED" -ForegroundColor Green
        } else {
            $TestResults.Integration.Failed++
            $TestResults.Integration.Tests += @{Name = $testName; Status = "FAIL"; Details = "Some menu items missing"}
            Write-Host "  ✗ $testName - FAILED" -ForegroundColor Red
        }
    } catch {
        $TestResults.Integration.Failed++
        $TestResults.Integration.Tests += @{Name = $testName; Status = "FAIL"; Details = $_.Exception.Message}
        Write-Host "  ✗ $testName - FAILED: $($_.Exception.Message)" -ForegroundColor Red
    }
}

function Show-TestSummary {
    Write-Host "`n=== Test Summary ===" -ForegroundColor Cyan
    
    $totalPassed = 0
    $totalFailed = 0
    
    foreach ($system in $TestResults.Keys) {
        $systemResults = $TestResults[$system]
        $totalPassed += $systemResults.Passed
        $totalFailed += $systemResults.Failed
        
        Write-Host "`n${system}:" -ForegroundColor Yellow
        Write-Host "  Passed: $($systemResults.Passed)" -ForegroundColor Green
        Write-Host "  Failed: $($systemResults.Failed)" -ForegroundColor Red
        
        if ($Verbose) {
            foreach ($test in $systemResults.Tests) {
                $status = if ($test.Status -eq "PASS") { "✓" } else { "✗" }
                $color = if ($test.Status -eq "PASS") { "Green" } else { "Red" }
                Write-Host "    $status $($test.Name): $($test.Details)" -ForegroundColor $color
            }
        }
    }
    
    Write-Host "`nOverall Results:" -ForegroundColor Cyan
    Write-Host "  Total Passed: $totalPassed" -ForegroundColor Green
    Write-Host "  Total Failed: $totalFailed" -ForegroundColor Red
    Write-Host "  Success Rate: $([math]::Round(($totalPassed / ($totalPassed + $totalFailed)) * 100, 2))%" -ForegroundColor Yellow
    
    if ($totalFailed -eq 0) {
        Write-Host "`n🎉 ALL TESTS PASSED! Plugin systems are ready for use." -ForegroundColor Green
        return $true
    } else {
        Write-Host "`n⚠️  Some tests failed. Please review the issues above." -ForegroundColor Yellow
        return $false
    }
}

# Main execution
try {
    switch ($TestType.ToLower()) {
        "language" {
            Test-LanguagePluginSystem
        }
        "vsix" {
            Test-VSIXMarketplace
        }
        "integration" {
            Test-Integration
        }
        "all" {
            Test-LanguagePluginSystem
            Test-VSIXMarketplace
            Test-Integration
        }
        default {
            Write-Host "Invalid test type: $TestType" -ForegroundColor Red
            Write-Host "Valid options: language, vsix, integration, all" -ForegroundColor Yellow
            exit 1
        }
    }
    
    $success = Show-TestSummary
    
    if ($RunTests -and $success) {
        Write-Host "`nRunning additional runtime tests..." -ForegroundColor Cyan
        
        # Test compilation
        Write-Host "Testing compilation..." -ForegroundColor Yellow
        try {
            Push-Location "native-cpp-ide"
            $buildResult = & cmake --build . --config Release 2>&1
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✓ Compilation successful" -ForegroundColor Green
            } else {
                Write-Host "✗ Compilation failed" -ForegroundColor Red
                Write-Host $buildResult -ForegroundColor Red
            }
            Pop-Location
        } catch {
            Write-Host "✗ Compilation test failed: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    exit $(if ($success) { 0 } else { 1 })
    
} catch {
    Write-Host "`nFatal error during testing: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host $_.ScriptStackTrace -ForegroundColor Red
    exit 1
}
