# Clean Build System for MyCopilot-IDE
# Prevents Monaco/Quill conflicts by ensuring clean builds

param(
    [switch]$Force,
    [switch]$Test,
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "Continue"

Write-Host "=== MyCopilot-IDE Clean Build System ===" -ForegroundColor Cyan
Write-Host "Preventing Monaco/Quill conflicts with clean builds" -ForegroundColor Yellow

# Configuration
$ProjectRoot = $PSScriptRoot
$BuildDir = Join-Path $ProjectRoot "build"
$DistDir = Join-Path $ProjectRoot "dist"
$NodeModulesDir = Join-Path $ProjectRoot "node_modules"
$LogFile = Join-Path $ProjectRoot "build.log"

# Cleanup functions
function Write-Log {
    param($Message, $Level = "INFO")
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $LogEntry = "[$Timestamp] [$Level] $Message"
    Write-Host $LogEntry
    Add-Content -Path $LogFile -Value $LogEntry
}

function Test-ProcessRunning {
    param($ProcessName)
    return Get-Process -Name $ProcessName -ErrorAction SilentlyContinue
}

function Stop-ConflictingProcesses {
    Write-Log "Stopping conflicting processes..." "INFO"
    
    $ProcessesToStop = @("electron", "node", "npm", "code", "cursor")
    
    foreach ($ProcessName in $ProcessesToStop) {
        $Processes = Test-ProcessRunning $ProcessName
        if ($Processes) {
            Write-Log "Stopping $ProcessName processes..." "WARNING"
            try {
                $Processes | Stop-Process -Force -ErrorAction SilentlyContinue
                Start-Sleep -Seconds 2
                Write-Log "Stopped $ProcessName processes" "SUCCESS"
            } catch {
                Write-Log "Failed to stop $ProcessName processes: $($_.Exception.Message)" "ERROR"
            }
        }
    }
}

function Clear-BuildArtifacts {
    Write-Log "Clearing build artifacts..." "INFO"
    
    $DirectoriesToClean = @($BuildDir, $DistDir)
    
    foreach ($Dir in $DirectoriesToClean) {
        if (Test-Path $Dir) {
            try {
                Remove-Item -Path $Dir -Recurse -Force
                Write-Log "Cleared directory: $Dir" "SUCCESS"
            } catch {
                Write-Log "Failed to clear directory $Dir : $($_.Exception.Message)" "ERROR"
            }
        }
    }
    
    # Clear specific editor-related files that might cause conflicts
    $ConflictFiles = @(
        "editor-cache.json",
        "monaco-cache.json",
        "quill-cache.json",
        "editor-settings.json"
    )
    
    foreach ($File in $ConflictFiles) {
        $FilePath = Join-Path $ProjectRoot $File
        if (Test-Path $FilePath) {
            try {
                Remove-Item -Path $FilePath -Force
                Write-Log "Removed conflict file: $File" "SUCCESS"
            } catch {
                Write-Log "Failed to remove conflict file $File : $($_.Exception.Message)" "ERROR"
            }
        }
    }
}

function Clear-NodeModules {
    if ($Force -or (Test-Path $NodeModulesDir)) {
        Write-Log "Clearing node_modules..." "INFO"
        try {
            if (Test-Path $NodeModulesDir) {
                Remove-Item -Path $NodeModulesDir -Recurse -Force
                Write-Log "Cleared node_modules" "SUCCESS"
            }
        } catch {
            Write-Log "Failed to clear node_modules: $($_.Exception.Message)" "ERROR"
        }
    }
}

function Install-Dependencies {
    Write-Log "Installing dependencies..." "INFO"
    
    try {
        # Check if npm is available
        $npmVersion = npm --version 2>$null
        if (-not $npmVersion) {
            throw "npm not found. Please install Node.js and npm."
        }
        
        Write-Log "Using npm version: $npmVersion" "INFO"
        
        # Install dependencies
        Set-Location $ProjectRoot
        npm install --no-optional --production=false
        
        if ($LASTEXITCODE -eq 0) {
            Write-Log "Dependencies installed successfully" "SUCCESS"
        } else {
            throw "npm install failed with exit code $LASTEXITCODE"
        }
        
    } catch {
        Write-Log "Failed to install dependencies: $($_.Exception.Message)" "ERROR"
        throw
    }
}

function Test-EditorSystem {
    Write-Log "Testing editor system..." "INFO"
    
    try {
        # Test if editor files exist
        $EditorFiles = @(
            "src/settings/editor-conflict-fixer.js",
            "src/settings/editor-switcher-ui.js",
            "index.html"
        )
        
        foreach ($File in $EditorFiles) {
            $FilePath = Join-Path $ProjectRoot $File
            if (-not (Test-Path $FilePath)) {
                throw "Required file not found: $File"
            }
        }
        
        Write-Log "All required editor files found" "SUCCESS"
        
        # Test HTML syntax
        $IndexHtml = Join-Path $ProjectRoot "index.html"
        $HtmlContent = Get-Content -Path $IndexHtml -Raw
        
        if ($HtmlContent -match "editor-conflict-fixer") {
            Write-Log "Editor conflict fixer properly referenced in HTML" "SUCCESS"
        } else {
            Write-Log "Warning: Editor conflict fixer not found in HTML" "WARNING"
        }
        
    } catch {
        Write-Log "Editor system test failed: $($_.Exception.Message)" "ERROR"
        throw
    }
}

function Build-Project {
    Write-Lost "Building project..." "INFO"
    
    try {
        Set-Location $ProjectRoot
        
        # Check if electron-builder is available
        $ElectronBuilderVersion = npx electron-builder --version 2>$null
        if (-not $ElectronBuilderVersion) {
            Write-Log "electron-builder not found, installing..." "WARNING"
            npm install --save-dev electron-builder
        }
        
        # Build for current platform
        $Platform = if ($IsWindows) { "win" } elseif ($IsMacOS) { "mac" } else { "linux" }
        
        Write-Log "Building for platform: $Platform" "INFO"
        
        # Build with electron-builder
        npx electron-builder --$Platform --dir
        
        if ($LASTEXITCODE -eq 0) {
            Write-Log "Build completed successfully" "SUCCESS"
        } else {
            throw "Build failed with exit code $LASTEXITCODE"
        }
        
    } catch {
        Write-Log "Build failed: $($_.Exception.Message)" "ERROR"
        throw
    }
}

function Test-Build {
    Write-Log "Testing build..." "INFO"
    
    try {
        # Test if build artifacts exist
        $BuildArtifacts = @(
            "dist",
            "build"
        )
        
        foreach ($Artifact in $BuildArtifacts) {
            $ArtifactPath = Join-Path $ProjectRoot $Artifact
            if (Test-Path $ArtifactPath) {
                Write-Log "Build artifact found: $Artifact" "SUCCESS"
            } else {
                Write-Log "Build artifact missing: $Artifact" "WARNING"
            }
        }
        
        # Test editor switching page
        $TestPage = Join-Path $ProjectRoot "test-editor-switching.html"
        if (Test-Path $TestPage) {
            Write-Log "Editor switching test page available" "SUCCESS"
        } else {
            Write-Log "Editor switching test page not found" "WARNING"
        }
        
    } catch {
        Write-Log "Build test failed: $($_.Exception.Message)" "ERROR"
    }
}

function Start-TestServer {
    Write-Log "Starting test server..." "INFO"
    
    try {
        # Start a simple HTTP server for testing
        $Port = 8080
        $TestServer = Start-Process -FilePath "python" -ArgumentList "-m", "http.server", $Port -PassThru -WindowStyle Hidden
        
        if ($TestServer) {
            Write-Log "Test server started on port $Port" "SUCCESS"
            Write-Log "Open http://localhost:$Port/test-editor-switching.html to test" "INFO"
            return $TestServer
        } else {
            throw "Failed to start test server"
        }
        
    } catch {
        Write-Log "Failed to start test server: $($_.Exception.Message)" "ERROR"
        return $null
    }
}

function Show-BuildSummary {
    Write-Log "=== Build Summary ===" "INFO"
    
    $Summary = @{
        "Project Root" = $ProjectRoot
        "Build Directory" = $BuildDir
        "Distribution Directory" = $DistDir
        "Log File" = $LogFile
        "Editor Conflict Fixer" = if (Test-Path "src/settings/editor-conflict-fixer.js") { "Available" } else { "Missing" }
        "Editor Switcher UI" = if (Test-Path "src/settings/editor-switcher-ui.js") { "Available" } else { "Missing" }
        "Test Page" = if (Test-Path "test-editor-switching.html") { "Available" } else { "Missing" }
    }
    
    foreach ($Key in $Summary.Keys) {
        Write-Host "$Key`: $($Summary[$Key])" -ForegroundColor Green
    }
    
    Write-Host "`n=== Next Steps ===" -ForegroundColor Cyan
    Write-Host "1. Open test-editor-switching.html in a browser to test editor switching" -ForegroundColor Yellow
    Write-Host "2. Run the main IDE with: npm start" -ForegroundColor Yellow
    Write-Host "3. Check build.log for detailed build information" -ForegroundColor Yellow
}

# Main execution
try {
    Write-Log "Starting clean build process..." "INFO"
    
    # Step 1: Stop conflicting processes
    Stop-ConflictingProcesses
    
    # Step 2: Clear build artifacts
    Clear-BuildArtifacts
    
    # Step 3: Clear node_modules if forced
    Clear-NodeModules
    
    # Step 4: Install dependencies
    Install-Dependencies
    
    # Step 5: Test editor system
    Test-EditorSystem
    
    # Step 6: Build project
    Build-Project
    
    # Step 7: Test build
    Test-Build
    
    # Step 8: Start test server if requested
    if ($Test) {
        $TestServer = Start-TestServer
    }
    
    # Step 9: Show summary
    Show-BuildSummary
    
    Write-Log "Clean build process completed successfully!" "SUCCESS"
    
} catch {
    Write-Log "Clean build process failed: $($_.Exception.Message)" "ERROR"
    Write-Log "Check build.log for details" "ERROR"
    exit 1
} finally {
    # Cleanup
    if ($TestServer) {
        Write-Log "Stopping test server..." "INFO"
        $TestServer | Stop-Process -Force -ErrorAction SilentlyContinue
    }
}
