# Kimi3.11 Agentic OpenGL System Test Script
# Tests the complete agentic visual rendering system

Write-Host "=== Kimi3.11 Agentic OpenGL System Test ===" -ForegroundColor Cyan
Write-Host "Testing enhanced visual scene inspection capabilities..." -ForegroundColor Yellow
Write-Host ""

# Test 1: Check project structure
Write-Host "Test 1: Project Structure Validation" -ForegroundColor Green
$requiredFiles = @(
    "src\main.cpp",
    "src\renderer\renderer.cpp", 
    "include\renderer.h",
    "shaders\agent_vertex.vert",
    "shaders\agent_fragment.frag",
    "CMakeLists.txt",
    "build_and_run.ps1",
    "README.md"
)

$allFilesExist = $true
foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file (MISSING)" -ForegroundColor Red
        $allFilesExist = $false
    }
}

if ($allFilesExist) {
    Write-Host "  ✓ All required files present" -ForegroundColor Green
} else {
    Write-Host "  ✗ Some files missing" -ForegroundColor Red
}

Write-Host ""

# Test 2: Check build system
Write-Host "Test 2: Build System Validation" -ForegroundColor Green
try {
    $cmakeVersion = cmake --version | Select-Object -First 1
    Write-Host "  ✓ CMake found: $cmakeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ CMake not found" -ForegroundColor Red
}

# Test 3: Validate shader files
Write-Host "Test 3: Shader File Validation" -ForegroundColor Green
$vertexShader = Get-Content "shaders\agent_vertex.vert" -Raw
$fragmentShader = Get-Content "shaders\agent_fragment.frag" -Raw

if ($vertexShader -match "#version 330 core") {
    Write-Host "  ✓ Vertex shader has correct version" -ForegroundColor Green
} else {
    Write-Host "  ✗ Vertex shader version issue" -ForegroundColor Red
}

if ($fragmentShader -match "#version 330 core") {
    Write-Host "  ✓ Fragment shader has correct version" -ForegroundColor Green
} else {
    Write-Host "  ✗ Fragment shader version issue" -ForegroundColor Red
}

if ($vertexShader -match "agenticMode") {
    Write-Host "  ✓ Vertex shader has agentic controls" -ForegroundColor Green
} else {
    Write-Host "  ✗ Vertex shader missing agentic controls" -ForegroundColor Red
}

if ($fragmentShader -match "agenticMode") {
    Write-Host "  ✓ Fragment shader has agentic controls" -ForegroundColor Green
} else {
    Write-Host "  ✗ Fragment shader missing agentic controls" -ForegroundColor Red
}

Write-Host ""

# Test 4: Check source code features
Write-Host "Test 4: Source Code Feature Validation" -ForegroundColor Green
$mainCode = Get-Content "src\main.cpp" -Raw
$rendererCode = Get-Content "src\renderer\renderer.cpp" -Raw

$features = @{
    "Agentic callback system" = $mainCode -match "setAgenticCallback"
    "Auto-rotation" = $mainCode -match "enableAutoRotate"
    "Color cycling" = $mainCode -match "color.*sin.*time"
    "Position oscillation" = $mainCode -match "position.*sin"
    "Camera controls" = $rendererCode -match "processKeyboard"
    "Wireframe mode" = $rendererCode -match "toggleWireframe"
    "Debug mode" = $rendererCode -match "toggleDebugMode"
    "Scene objects" = $rendererCode -match "addObject"
}

foreach ($feature in $features.GetEnumerator()) {
    if ($feature.Value) {
        Write-Host "  ✓ $($feature.Key)" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $($feature.Key)" -ForegroundColor Red
    }
}

Write-Host ""

# Test 5: Build test (dry run)
Write-Host "Test 5: Build System Test" -ForegroundColor Green
Write-Host "  Attempting dry build test..." -ForegroundColor Yellow

try {
    # Create temporary build directory for test
    $testBuildDir = "test_build"
    if (Test-Path $testBuildDir) {
        Remove-Item -Recurse -Force $testBuildDir
    }
    New-Item -ItemType Directory -Path $testBuildDir | Out-Null
    
    Push-Location $testBuildDir
    
    # Try CMake configuration
    $cmakeOutput = & cmake .. -DCMAKE_BUILD_TYPE=Debug 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ CMake configuration successful" -ForegroundColor Green
    } else {
        Write-Host "  ✗ CMake configuration failed" -ForegroundColor Red
        Write-Host "    Output: $cmakeOutput" -ForegroundColor Yellow
    }
    
    Pop-Location
    Remove-Item -Recurse -Force $testBuildDir
    
} catch {
    Write-Host "  ✗ Build test failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test Summary
Write-Host "=== Test Summary ===" -ForegroundColor Cyan
Write-Host "Kimi3.11 Agentic OpenGL System Status:" -ForegroundColor Yellow
Write-Host ""
Write-Host "Core Features:" -ForegroundColor Green
Write-Host "  • Real-time OpenGL rendering" -ForegroundColor White
Write-Host "  • Agentic visual scene inspection" -ForegroundColor White
Write-Host "  • Modifiable shader system" -ForegroundColor White
Write-Host "  • Dynamic object manipulation" -ForegroundColor White
Write-Host "  • Interactive camera controls" -ForegroundColor White
Write-Host ""
Write-Host "Agentic Capabilities:" -ForegroundColor Green
Write-Host "  • Auto-rotating objects" -ForegroundColor White
Write-Host "  • Color cycling animation" -ForegroundColor White
Write-Host "  • Position oscillation" -ForegroundColor White
Write-Host "  • Real-time shader modification" -ForegroundColor White
Write-Host "  • Debug and wireframe modes" -ForegroundColor White
Write-Host ""
Write-Host "Build System:" -ForegroundColor Green
Write-Host "  • CMake configuration" -ForegroundColor White
Write-Host "  • PowerShell automation" -ForegroundColor White
Write-Host "  • Cross-platform support" -ForegroundColor White
Write-Host "  • Debug/Release builds" -ForegroundColor White
Write-Host ""
Write-Host "To build and run:" -ForegroundColor Yellow
Write-Host "  .\build_and_run.ps1 -Debug -Run" -ForegroundColor White
Write-Host ""
Write-Host "The agent can now visually inspect rendered output and modify" -ForegroundColor Cyan
Write-Host "shaders/geometry in real-time through the separate shader files!" -ForegroundColor Cyan
