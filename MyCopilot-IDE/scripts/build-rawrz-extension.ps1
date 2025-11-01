# RawrZ Extension Build Script
# This script builds the RawrZ Agentic AI extension for your custom IDE

param(
    [switch]$Verbose,
    [switch]$Package,
    [switch]$Clean
)

$ErrorActionPreference = 'Stop'

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $color = switch ($Level) {
        "ERROR" { "Red" }
        "WARN" { "Yellow" }
        "SUCCESS" { "Green" }
        "INFO" { "Cyan" }
        default { "White" }
    }
    Write-Host "[$timestamp] [$Level] $Message" -ForegroundColor $color
}

function Test-Dependencies {
    Write-Log "Checking build dependencies..." "INFO"
    
    # Check Node.js
    try {
        $nodeVersion = node --version
        Write-Log "Node.js version: $nodeVersion" "SUCCESS"
    } catch {
        Write-Log "Node.js not found. Please install Node.js first." "ERROR"
        return $false
    }
    
    # Check npm
    try {
        $npmVersion = npm --version
        Write-Log "npm version: $npmVersion" "SUCCESS"
    } catch {
        Write-Log "npm not found. Please install npm first." "ERROR"
        return $false
    }
    
    return $true
}

function Install-Dependencies {
    param([string]$ExtensionPath)
    
    Write-Log "Installing extension dependencies..." "INFO"
    
    Push-Location $ExtensionPath
    try {
        if (Test-Path "node_modules") {
            Write-Log "Dependencies already installed." "INFO"
        } else {
            Write-Log "Running npm install..." "INFO"
            npm install
            if ($LASTEXITCODE -ne 0) {
                throw "npm install failed"
            }
            Write-Log "Dependencies installed successfully." "SUCCESS"
        }
    } finally {
        Pop-Location
    }
}

function Build-Extension {
    param([string]$ExtensionPath)
    
    Write-Log "Building RawrZ extension..." "INFO"
    
    Push-Location $ExtensionPath
    try {
        # Clean previous build
        if (Test-Path "out") {
            Remove-Item "out" -Recurse -Force
            Write-Log "Cleaned previous build." "INFO"
        }
        
        # Compile TypeScript
        Write-Log "Compiling TypeScript..." "INFO"
        npm run compile
        if ($LASTEXITCODE -ne 0) {
            throw "TypeScript compilation failed"
        }
        
        Write-Log "Extension built successfully." "SUCCESS"
    } finally {
        Pop-Location
    }
}

function Package-Extension {
    param([string]$ExtensionPath)
    
    Write-Log "Packaging RawrZ extension..." "INFO"
    
    Push-Location $ExtensionPath
    try {
        # Check if vsce is installed
        try {
            npx vsce --version | Out-Null
        } catch {
            Write-Log "Installing vsce..." "INFO"
            npm install -g vsce
        }
        
        # Package the extension
        Write-Log "Creating VSIX package..." "INFO"
        npx vsce package
        if ($LASTEXITCODE -ne 0) {
            throw "Extension packaging failed"
        }
        
        # Find the generated VSIX file
        $vsixFile = Get-ChildItem "*.vsix" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
        if ($vsixFile) {
            Write-Log "Extension packaged: $($vsixFile.Name)" "SUCCESS"
            Write-Log "VSIX file location: $($vsixFile.FullName)" "INFO"
        } else {
            throw "VSIX file not found after packaging"
        }
    } finally {
        Pop-Location
    }
}

function Clean-Build {
    param([string]$ExtensionPath)
    
    Write-Log "Cleaning build artifacts..." "INFO"
    
    Push-Location $ExtensionPath
    try {
        if (Test-Path "out") {
            Remove-Item "out" -Recurse -Force
            Write-Log "Removed out directory." "INFO"
        }
        
        if (Test-Path "node_modules") {
            Remove-Item "node_modules" -Recurse -Force
            Write-Log "Removed node_modules directory." "INFO"
        }
        
        Get-ChildItem "*.vsix" | Remove-Item -Force
        Write-Log "Removed VSIX packages." "INFO"
        
        Write-Log "Clean completed." "SUCCESS"
    } finally {
        Pop-Location
    }
}

function Show-BuildInfo {
    param([string]$ExtensionPath)
    
    Write-Log "RawrZ Extension Build Information:" "INFO"
    Write-Log "=================================" "INFO"
    
    $packageJson = Get-Content "$ExtensionPath\package.json" | ConvertFrom-Json
    Write-Log "Extension Name: $($packageJson.displayName)" "INFO"
    Write-Log "Version: $($packageJson.version)" "INFO"
    Write-Log "Publisher: $($packageJson.publisher)" "INFO"
    
    if (Test-Path "$ExtensionPath\out") {
        $outFiles = Get-ChildItem "$ExtensionPath\out" -Recurse
        Write-Log "Built files: $($outFiles.Count)" "SUCCESS"
    }
    
    $vsixFiles = Get-ChildItem "$ExtensionPath\*.vsix" -ErrorAction SilentlyContinue
    if ($vsixFiles) {
        Write-Log "VSIX packages: $($vsixFiles.Count)" "SUCCESS"
        foreach ($vsix in $vsixFiles) {
            Write-Log "  - $($vsix.Name) ($([math]::Round($vsix.Length / 1MB, 2)) MB)" "INFO"
        }
    }
}

# Main execution
Write-Log "🔨 Building RawrZ Agentic AI Extension..." "INFO"
Write-Log "=========================================" "INFO"

$extensionPath = "extensions\rawrz-agentic"

# Check if extension directory exists
if (-not (Test-Path $extensionPath)) {
    Write-Log "Extension directory not found: $extensionPath" "ERROR"
    exit 1
}

# Test dependencies
if (-not (Test-Dependencies)) {
    Write-Log "Dependency check failed. Exiting." "ERROR"
    exit 1
}

# Clean if requested
if ($Clean) {
    Clean-Build -ExtensionPath $extensionPath
    Write-Log "Clean completed. Exiting." "SUCCESS"
    exit 0
}

# Install dependencies
Install-Dependencies -ExtensionPath $extensionPath

# Build extension
Build-Extension -ExtensionPath $extensionPath

# Package if requested
if ($Package) {
    Package-Extension -ExtensionPath $extensionPath
}

# Show build information
Show-BuildInfo -ExtensionPath $extensionPath

Write-Log "" "INFO"
Write-Log "🎉 RawrZ extension build completed successfully!" "SUCCESS"
Write-Log "" "INFO"

if ($Package) {
    Write-Log "Next steps:" "INFO"
    Write-Log "1. Install the VSIX package in your IDE" "INFO"
    Write-Log "2. Start the RawrZ servers: .\scripts\start-rawrz.ps1" "INFO"
    Write-Log "3. Use RawrZ commands in your IDE!" "INFO"
} else {
    Write-Log "Next steps:" "INFO"
    Write-Log "1. Package the extension: .\scripts\build-rawrz-extension.ps1 -Package" "INFO"
    Write-Log "2. Install the VSIX package in your IDE" "INFO"
    Write-Log "3. Start the RawrZ servers: .\scripts\start-rawrz.ps1" "INFO"
    Write-Log "4. Use RawrZ commands in your IDE!" "INFO"
}
