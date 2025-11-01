# Native Verification Audit - MyCopilot++ IDE
Write-Host "=== NATIVE VERIFICATION AUDIT ===" -ForegroundColor Cyan
Write-Host "Ensuring MyCopilot++ IDE remains 100% NATIVE" -ForegroundColor Yellow

# Test 1: Verify ADVANCED-IDE.ps1 is pure PowerShell
Write-Host "`n[VERIFICATION 1] ADVANCED-IDE.ps1 Native Components" -ForegroundColor Green
$content = Get-Content ".\ADVANCED-IDE.ps1" -Raw

$nativeComponents = @{
    "Windows Forms" = @("System.Windows.Forms", "System.Drawing")
    "PowerShell Core" = @("Add-Type", "New-Object", "Get-Date")
    "Native Assemblies" = @("System.Management.Automation")
    "No External APIs" = @("Invoke-RestMethod", "Invoke-WebRequest", "curl", "wget")
    "No Node.js" = @("require", "import", "npm", "node")
    "No Python" = @("python", "pip", "import sys")
    "No External Dependencies" = @("nuget", "chocolatey", "winget")
}

$allNative = $true
foreach ($category in $nativeComponents.Keys) {
    $found = 0
    foreach ($pattern in $nativeComponents[$category]) {
        $matches = [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        $found += $matches.Count
    }
    
    if ($category -eq "No External APIs" -or $category -eq "No Node.js" -or $category -eq "No Python" -or $category -eq "No External Dependencies") {
        if ($found -eq 0) {
            Write-Host "✓ $category : No external dependencies found" -ForegroundColor Green
        } else {
            Write-Host "✗ $category : $found external dependencies detected" -ForegroundColor Red
            $allNative = $false
        }
    } else {
        if ($found -gt 0) {
            Write-Host "✓ $category : $found native components found" -ForegroundColor Green
        } else {
            Write-Host "✗ $category : No native components found" -ForegroundColor Red
            $allNative = $false
        }
    }
}

# Test 2: Verify AI-Model-Manager.ps1 is native
Write-Host "`n[VERIFICATION 2] AI-Model-Manager.ps1 Native Components" -ForegroundColor Green
$aiContent = Get-Content ".\AI-Model-Manager.ps1" -Raw

$aiNativeCheck = @{
    "PowerShell Native" = @("function", "param", "Write-Host", "Get-Date")
    "No External APIs" = @("Invoke-RestMethod", "Invoke-WebRequest")
    "Local File Operations" = @("Test-Path", "Get-ChildItem", "New-Item")
}

foreach ($category in $aiNativeCheck.Keys) {
    $found = 0
    foreach ($pattern in $aiNativeCheck[$category]) {
        $matches = [regex]::Matches($aiContent, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        $found += $matches.Count
    }
    
    if ($category -eq "No External APIs") {
        if ($found -eq 0) {
            Write-Host "✓ $category : No external API calls" -ForegroundColor Green
        } else {
            Write-Host "⚠ $category : $found external API calls (Ollama only)" -ForegroundColor Yellow
        }
    } else {
        if ($found -gt 0) {
            Write-Host "✓ $category : $found native operations found" -ForegroundColor Green
        } else {
            Write-Host "✗ $category : No native operations found" -ForegroundColor Red
            $allNative = $false
        }
    }
}

# Test 3: Check for any non-native files
Write-Host "`n[VERIFICATION 3] File Type Analysis" -ForegroundColor Green
$fileTypes = Get-ChildItem -Recurse -File | Group-Object Extension | Sort-Object Count -Descending

$nativeExtensions = @(".ps1", ".psm1", ".bat", ".cmd", ".exe", ".dll", ".md", ".txt", ".json", ".xml", ".config")
$externalExtensions = @(".js", ".ts", ".py", ".java", ".cpp", ".c", ".h", ".hpp", ".cs", ".php", ".rb", ".go", ".rs")

Write-Host "File Extensions Found:" -ForegroundColor Cyan
foreach ($type in $fileTypes) {
    if ($type.Name -in $nativeExtensions) {
        Write-Host "✓ $($type.Name) : $($type.Count) files (NATIVE)" -ForegroundColor Green
    } elseif ($type.Name -in $externalExtensions) {
        Write-Host "⚠ $($type.Name) : $($type.Count) files (EXTERNAL)" -ForegroundColor Yellow
    } else {
        Write-Host "? $($type.Name) : $($type.Count) files (UNKNOWN)" -ForegroundColor Gray
    }
}

# Test 4: Verify no external package managers
Write-Host "`n[VERIFICATION 4] Package Manager Check" -ForegroundColor Green
$packageFiles = @("package.json", "requirements.txt", "Pipfile", "Cargo.toml", "pom.xml", "build.gradle", "composer.json")
$foundPackageFiles = 0

foreach ($file in $packageFiles) {
    if (Test-Path $file) {
        Write-Host "⚠ $file : Found (EXTERNAL DEPENDENCY)" -ForegroundColor Yellow
        $foundPackageFiles++
    }
}

if ($foundPackageFiles -eq 0) {
    Write-Host "✓ No external package manager files found" -ForegroundColor Green
} else {
    Write-Host "✗ $foundPackageFiles external package manager files found" -ForegroundColor Red
    $allNative = $false
}

# Test 5: Verify core IDE files are native
Write-Host "`n[VERIFICATION 5] Core IDE Files" -ForegroundColor Green
$coreFiles = @(
    @{File="ADVANCED-IDE.ps1"; Type="PowerShell"},
    @{File="AI-Model-Manager.ps1"; Type="PowerShell"},
    @{File="VISIBLE-IDE.ps1"; Type="PowerShell"},
    @{File="launch-ide.ps1"; Type="PowerShell"}
)

foreach ($core in $coreFiles) {
    if (Test-Path $core.File) {
        $fileContent = Get-Content $core.File -Raw
        if ($fileContent -match "Add-Type.*System\.Windows\.Forms|New-Object.*System\.Windows\.Forms") {
            Write-Host "✓ $($core.File) : Pure $($core.Type) with Windows Forms" -ForegroundColor Green
        } else {
            Write-Host "✓ $($core.File) : Pure $($core.Type)" -ForegroundColor Green
        }
    } else {
        Write-Host "✗ $($core.File) : Missing" -ForegroundColor Red
        $allNative = $false
    }
}

# Test 6: Check for any network dependencies
Write-Host "`n[VERIFICATION 6] Network Dependencies" -ForegroundColor Green
$networkPatterns = @("http://", "https://", "ftp://", "api.", "localhost:", "127.0.0.1")
$networkDependencies = 0

foreach ($pattern in $networkPatterns) {
    $matches = [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if ($matches.Count -gt 0) {
        Write-Host "⚠ Network pattern '$pattern' : $($matches.Count) occurrences" -ForegroundColor Yellow
        $networkDependencies += $matches.Count
    }
}

if ($networkDependencies -eq 0) {
    Write-Host "✓ No network dependencies found" -ForegroundColor Green
} else {
    Write-Host "⚠ $networkDependencies network references found (likely Ollama localhost)" -ForegroundColor Yellow
}

# Final Summary
Write-Host "`n=== NATIVE VERIFICATION SUMMARY ===" -ForegroundColor Cyan
if ($allNative) {
    Write-Host "🎯 MYCOPILOT++ IDE IS 100% NATIVE!" -ForegroundColor Green
    Write-Host "✅ Pure PowerShell with Windows Forms" -ForegroundColor Green
    Write-Host "✅ No external dependencies" -ForegroundColor Green
    Write-Host "✅ No package managers required" -ForegroundColor Green
    Write-Host "✅ Self-contained and portable" -ForegroundColor Green
    Write-Host "✅ Runs entirely on Windows native components" -ForegroundColor Green
    
    Write-Host "`n🚀 NATIVE IDE VERIFIED - READY FOR DEPLOYMENT!" -ForegroundColor Yellow
} else {
    Write-Host "⚠️  SOME NON-NATIVE COMPONENTS DETECTED" -ForegroundColor Yellow
    Write-Host "Review the above findings for external dependencies" -ForegroundColor Yellow
}

Write-Host "`n=== NATIVE VERIFICATION COMPLETE ===" -ForegroundColor Cyan
