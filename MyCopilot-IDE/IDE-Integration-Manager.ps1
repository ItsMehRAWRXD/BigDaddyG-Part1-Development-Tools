#!/usr/bin/env pwsh
<#
.SYNOPSIS
    MyCopilot++ IDE Integration Manager
    
.DESCRIPTION
    Comprehensive integration manager for MyCopilot++ Native IDE that handles:
    - Project template management
    - Workspace management
    - Build system configuration
    - Project importing
    - Development workflows
    - AI system integration
    
.EXAMPLE
    .\IDE-Integration-Manager.ps1 -Action "setup-workspace" -Path "C:\MyProjects"
    .\IDE-Integration-Manager.ps1 -Action "import-project" -SourcePath "C:\OldProject" -ProjectName "NewProject"
    .\IDE-Integration-Manager.ps1 -Action "create-project" -Template "CppProjectTemplate" -ProjectName "MyApp"
#>

param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("setup-workspace", "create-project", "import-project", "list-templates", "list-workflows", "execute-workflow", "build-project", "run-project", "ai-analyze", "ai-generate", "help")]
    [string]$Action,
    
    [string]$Path = "",
    [string]$SourcePath = "",
    [string]$ProjectName = "",
    [string]$Template = "",
    [string]$Workflow = "",
    [string]$Language = "",
    [string]$BuildSystem = "",
    [string]$Prompt = "",
    [switch]$ShowVerbose,
    [switch]$Force
)

# Set error handling
$ErrorActionPreference = "Stop"

# Configuration
$Config = @{
    WorkspacePath = if ($Path) { $Path } else { "D:\MyCopilot-IDE\Workspace" }
    TemplatesPath = "D:\MyCopilot-IDE\Templates"
    WorkflowsPath = "D:\MyCopilot-IDE\Workflows"
    BuildConfigPath = "D:\MyCopilot-IDE\build-config.json"
    AISystemPath = "D:\MyCopilot-IDE\AI-Model-Manager.ps1"
    LogPath = "D:\MyCopilot-IDE\ide-integration.log"
}

# Logging function
function Write-Log {
    param(
        [string]$Message,
        [string]$Level = "INFO"
    )
    
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "$timestamp [$Level] $Message"
    
    if ($ShowVerbose) {
        Write-Host $logMessage -ForegroundColor $(switch ($Level) {
            "ERROR" { "Red" }
            "WARNING" { "Yellow" }
            "SUCCESS" { "Green" }
            "INFO" { "Cyan" }
            default { "White" }
        })
    }
    
    Add-Content -Path $Config.LogPath -Value $logMessage
}

# Initialize workspace
function Initialize-Workspace {
    param([string]$WorkspacePath)
    
    Write-Log "Initializing workspace at: $WorkspacePath" "INFO"
    
    try {
        if (-not (Test-Path $WorkspacePath)) {
            New-Item -ItemType Directory -Path $WorkspacePath -Force | Out-Null
            Write-Log "Created workspace directory: $WorkspacePath" "SUCCESS"
        }
        
        # Create workspace structure
        $subdirs = @("Projects", "Templates", "Workflows", "Builds", "Logs", "AI-Models")
        foreach ($subdir in $subdirs) {
            $subdirPath = Join-Path $WorkspacePath $subdir
            if (-not (Test-Path $subdirPath)) {
                New-Item -ItemType Directory -Path $subdirPath -Force | Out-Null
                Write-Log "Created subdirectory: $subdirPath" "SUCCESS"
            }
        }
        
        # Create workspace configuration
        $workspaceConfig = @{
            name = "MyCopilot++ Workspace"
            created = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
            version = "1.0.0"
            mycopilotAIEnabled = $true
            settings = @{
                autoSave = $true
                formatOnSave = $true
                aiAssistance = $true
                syntaxHighlighting = $true
                codeCompletion = $true
                buildSystem = "auto-detect"
            }
            projects = @()
            workflows = @()
        }
        
        $configPath = Join-Path $WorkspacePath "workspace-config.json"
        $workspaceConfig | ConvertTo-Json -Depth 10 | Set-Content -Path $configPath
        Write-Log "Created workspace configuration: $configPath" "SUCCESS"
        
        return $true
    }
    catch {
        Write-Log "Failed to initialize workspace: $($_.Exception.Message)" "ERROR"
        return $false
    }
}

# Create project from template
function New-ProjectFromTemplate {
    param(
        [string]$TemplateName,
        [string]$ProjectName,
        [string]$WorkspacePath,
        [string]$Description = ""
    )
    
    Write-Log "Creating project '$ProjectName' from template '$TemplateName'" "INFO"
    
    try {
        $templatePath = Join-Path $Config.TemplatesPath $TemplateName
        if (-not (Test-Path $templatePath)) {
            throw "Template '$TemplateName' not found at: $templatePath"
        }
        
        $projectPath = Join-Path $WorkspacePath "Projects" $ProjectName
        if ((Test-Path $projectPath) -and -not $Force) {
            throw "Project directory already exists: $projectPath"
        }
        
        if (Test-Path $projectPath) {
            Remove-Item -Path $projectPath -Recurse -Force
        }
        
        New-Item -ItemType Directory -Path $projectPath -Force | Out-Null
        
        # Read template configuration
        $templateConfigPath = Join-Path $templatePath "project.json"
        if (Test-Path $templateConfigPath) {
            $templateConfig = Get-Content -Path $templateConfigPath | ConvertFrom-Json
            
            # Process template files
            foreach ($file in $templateConfig.files) {
                $templateFilePath = Join-Path $templatePath $file.template
                if (Test-Path $templateFilePath) {
                    $content = Get-Content -Path $templateFilePath -Raw
                    
                    # Replace placeholders
                    $content = $content -replace '\{PROJECT_NAME\}', $ProjectName
                    $content = $content -replace '\{DESCRIPTION\}', $Description
                    $content = $content -replace '\{DATE\}', (Get-Date -Format "yyyy-MM-dd")
                    $content = $content -replace '\{YEAR\}', (Get-Date -Format "yyyy")
                    
                    $targetFilePath = Join-Path $projectPath $file.name
                    $targetFilePath = $targetFilePath -replace '\{PROJECT_NAME\}', $ProjectName
                    
                    # Ensure directory exists
                    $targetDir = Split-Path $targetFilePath -Parent
                    if (-not (Test-Path $targetDir)) {
                        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
                    }
                    
                    Set-Content -Path $targetFilePath -Value $content
                    Write-Log "Created file: $targetFilePath" "SUCCESS"
                }
            }
        }
        
        # Create MyCopilot++ IDE configuration
        $ideConfig = @{
            project = @{
                name = $ProjectName
                description = $Description
                language = $templateConfig.language
                type = $templateConfig.type
                created = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
                mycopilotAIEnabled = $true
            }
            settings = @{
                autoSave = $true
                formatOnSave = $true
                aiAssistance = $true
                syntaxHighlighting = $true
                codeCompletion = $true
                buildSystem = $templateConfig.buildSystem
            }
        }
        
        $ideConfigPath = Join-Path $projectPath "mycopilot-ide.json"
        $ideConfig | ConvertTo-Json -Depth 10 | Set-Content -Path $ideConfigPath
        
        Write-Log "Successfully created project '$ProjectName' from template '$TemplateName'" "SUCCESS"
        return $projectPath
    }
    catch {
        Write-Log "Failed to create project: $($_.Exception.Message)" "ERROR"
        return $null
    }
}

# Import existing project
function Import-ExistingProject {
    param(
        [string]$SourcePath,
        [string]$ProjectName,
        [string]$WorkspacePath
    )
    
    Write-Log "Importing project from: $SourcePath" "INFO"
    
    try {
        if (-not (Test-Path $SourcePath)) {
            throw "Source path does not exist: $SourcePath"
        }
        
        $targetPath = Join-Path $WorkspacePath "Projects" $ProjectName
        if ((Test-Path $targetPath) -and -not $Force) {
            throw "Project directory already exists: $targetPath"
        }
        
        if (Test-Path $targetPath) {
            Remove-Item -Path $targetPath -Recurse -Force
        }
        
        # Copy project files (excluding build artifacts)
        $excludePatterns = @("bin", "obj", "build", "node_modules", ".git", ".vs", ".vscode", "*.user", "*.suo", "*.cache", "*.tmp", "*.log")
        
        Copy-Item -Path $SourcePath -Destination $targetPath -Recurse -Force
        
        # Clean up build artifacts
        foreach ($pattern in $excludePatterns) {
            $items = Get-ChildItem -Path $targetPath -Recurse -Name $pattern -ErrorAction SilentlyContinue
            foreach ($item in $items) {
                $itemPath = Join-Path $targetPath $item
                if (Test-Path $itemPath) {
                    Remove-Item -Path $itemPath -Recurse -Force -ErrorAction SilentlyContinue
                }
            }
        }
        
        # Detect project type
        $projectType = Detect-ProjectType -ProjectPath $targetPath
        
        # Create MyCopilot++ IDE configuration
        $ideConfig = @{
            project = @{
                name = $ProjectName
                type = $projectType
                imported = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
                originalPath = $SourcePath
                mycopilotAIEnabled = $true
            }
            settings = @{
                autoSave = $true
                formatOnSave = $true
                aiAssistance = $true
                syntaxHighlighting = $true
                codeCompletion = $true
                buildSystem = "auto-detect"
            }
        }
        
        $ideConfigPath = Join-Path $targetPath "mycopilot-ide.json"
        $ideConfig | ConvertTo-Json -Depth 10 | Set-Content -Path $ideConfigPath
        
        Write-Log "Successfully imported project '$ProjectName' as $projectType" "SUCCESS"
        return $targetPath
    }
    catch {
        Write-Log "Failed to import project: $($_.Exception.Message)" "ERROR"
        return $null
    }
}

# Detect project type
function Detect-ProjectType {
    param([string]$ProjectPath)
    
    $files = Get-ChildItem -Path $ProjectPath -File -Recurse | Select-Object -First 100
    
    # Check for specific project files
    $projectFiles = $files | Where-Object { $_.Name -match '\.(csproj|sln|vcxproj|pbxproj|cmakelists\.txt|package\.json|requirements\.txt|setup\.py|pom\.xml|build\.gradle)$' }
    
    if ($projectFiles) {
        $ext = $projectFiles[0].Extension.ToLower()
        switch ($ext) {
            ".csproj" { return "csharp" }
            ".sln" { return "csharp" }
            ".vcxproj" { return "cpp" }
            ".pbxproj" { return "cpp" }
            "cmakelists.txt" { return "cpp" }
            "package.json" { return "javascript" }
            "requirements.txt" { return "python" }
            "setup.py" { return "python" }
            "pom.xml" { return "java" }
            "build.gradle" { return "java" }
        }
    }
    
    # Check for source files
    $sourceFiles = $files | Where-Object { $_.Extension -match '\.(cpp|c|h|hpp|cs|js|ts|py|ps1|java|php|rb|go|rs|swift)$' }
    if ($sourceFiles) {
        $ext = $sourceFiles[0].Extension.ToLower()
        switch ($ext) {
            { $_ -match '\.(cpp|c|h|hpp)$' } { return "cpp" }
            ".cs" { return "csharp" }
            { $_ -match '\.(js|ts)$' } { return "javascript" }
            ".py" { return "python" }
            { $_ -match '\.(ps1|psm1)$' } { return "powershell" }
            ".java" { return "java" }
            ".php" { return "php" }
            ".rb" { return "ruby" }
            ".go" { return "go" }
            ".rs" { return "rust" }
            ".swift" { return "swift" }
        }
    }
    
    return "generic"
}

# List available templates
function Get-AvailableTemplates {
    Write-Log "Listing available project templates" "INFO"
    
    try {
        if (-not (Test-Path $Config.TemplatesPath)) {
            Write-Log "Templates directory not found: $($Config.TemplatesPath)" "WARNING"
            return
        }
        
        $templates = Get-ChildItem -Path $Config.TemplatesPath -Directory
        foreach ($template in $templates) {
            $configPath = Join-Path $template.FullName "project.json"
            if (Test-Path $configPath) {
                $config = Get-Content -Path $configPath | ConvertFrom-Json
                Write-Host "Template: $($template.Name)" -ForegroundColor Green
                Write-Host "  Description: $($config.description)" -ForegroundColor Cyan
                Write-Host "  Language: $($config.language)" -ForegroundColor Yellow
                Write-Host "  Type: $($config.type)" -ForegroundColor Yellow
                Write-Host ""
            }
        }
    }
    catch {
        Write-Log "Failed to list templates: $($_.Exception.Message)" "ERROR"
    }
}

# Build project
function Build-Project {
    param(
        [string]$ProjectPath,
        [string]$BuildSystem = "auto-detect"
    )
    
    Write-Log "Building project at: $ProjectPath" "INFO"
    
    try {
        if (-not (Test-Path $ProjectPath)) {
            throw "Project path does not exist: $ProjectPath"
        }
        
        # Detect build system if auto-detect
        if ($BuildSystem -eq "auto-detect") {
            $BuildSystem = Detect-BuildSystem -ProjectPath $ProjectPath
        }
        
        Write-Log "Using build system: $BuildSystem" "INFO"
        
        # Execute build based on system
        switch ($BuildSystem.ToLower()) {
            "cmake" {
                $buildDir = Join-Path $ProjectPath "build"
                if (-not (Test-Path $buildDir)) {
                    New-Item -ItemType Directory -Path $buildDir -Force | Out-Null
                }
                
                Push-Location $buildDir
                try {
                    cmake .. | Write-Host
                    cmake --build . | Write-Host
                    Write-Log "CMake build completed successfully" "SUCCESS"
                }
                finally {
                    Pop-Location
                }
            }
            "dotnet" {
                Push-Location $ProjectPath
                try {
                    dotnet build | Write-Host
                    Write-Log ".NET build completed successfully" "SUCCESS"
                }
                finally {
                    Pop-Location
                }
            }
            "npm" {
                Push-Location $ProjectPath
                try {
                    npm install | Write-Host
                    npm run build | Write-Host
                    Write-Log "NPM build completed successfully" "SUCCESS"
                }
                finally {
                    Pop-Location
                }
            }
            default {
                Write-Log "Build system '$BuildSystem' not supported" "WARNING"
            }
        }
    }
    catch {
        Write-Log "Build failed: $($_.Exception.Message)" "ERROR"
    }
}

# Detect build system
function Detect-BuildSystem {
    param([string]$ProjectPath)
    
    $files = Get-ChildItem -Path $ProjectPath -File | Select-Object -First 20
    
    if ($files | Where-Object { $_.Name -eq "CMakeLists.txt" }) { return "cmake" }
    if ($files | Where-Object { $_.Extension -eq ".csproj" }) { return "dotnet" }
    if ($files | Where-Object { $_.Name -eq "package.json" }) { return "npm" }
    if ($files | Where-Object { $_.Name -eq "Makefile" }) { return "make" }
    if ($files | Where-Object { $_.Name -eq "requirements.txt" }) { return "pip" }
    
    return "unknown"
}

# AI Integration functions
function Invoke-AIAnalysis {
    param(
        [string]$ProjectPath,
        [string]$Prompt = "Analyze this codebase for potential improvements"
    )
    
    Write-Log "Starting AI analysis of project: $ProjectPath" "INFO"
    
    try {
        if (Test-Path $Config.AISystemPath) {
            $aiArgs = @(
                "-ExecutionPolicy", "Bypass",
                "-File", $Config.AISystemPath,
                "-Action", "analyze",
                "-ProjectPath", $ProjectPath,
                "-Prompt", $Prompt
            )
            
            $result = & powershell.exe $aiArgs
            Write-Host $result
            Write-Log "AI analysis completed" "SUCCESS"
        }
        else {
            Write-Log "AI system not found at: $($Config.AISystemPath)" "WARNING"
        }
    }
    catch {
        Write-Log "AI analysis failed: $($_.Exception.Message)" "ERROR"
    }
}

function Invoke-AIGeneration {
    param(
        [string]$ProjectPath,
        [string]$Prompt
    )
    
    Write-Log "Starting AI code generation with prompt: $Prompt" "INFO"
    
    try {
        if (Test-Path $Config.AISystemPath) {
            $aiArgs = @(
                "-ExecutionPolicy", "Bypass",
                "-File", $Config.AISystemPath,
                "-Action", "generate",
                "-ProjectPath", $ProjectPath,
                "-Prompt", $Prompt
            )
            
            $result = & powershell.exe $aiArgs
            Write-Host $result
            Write-Log "AI code generation completed" "SUCCESS"
        }
        else {
            Write-Log "AI system not found at: $($Config.AISystemPath)" "WARNING"
        }
    }
    catch {
        Write-Log "AI generation failed: $($_.Exception.Message)" "ERROR"
    }
}

# Main execution
function Main {
    Write-Host "`n[MyCopilot++ IDE Integration Manager]" -ForegroundColor Cyan
    Write-Host "Advanced IDE integration and project management`n" -ForegroundColor Green
    
    # Ensure log directory exists
    $logDir = Split-Path $Config.LogPath -Parent
    if (-not (Test-Path $logDir)) {
        New-Item -ItemType Directory -Path $logDir -Force | Out-Null
    }
    
    Write-Log "Starting IDE Integration Manager" "INFO"
    Write-Log "Action: $Action" "INFO"
    
    try {
        switch ($Action) {
            "setup-workspace" {
                $success = Initialize-Workspace -WorkspacePath $Config.WorkspacePath
                if ($success) {
                    Write-Host "Workspace setup completed successfully!" -ForegroundColor Green
                } else {
                    Write-Host "Workspace setup failed!" -ForegroundColor Red
                    exit 1
                }
            }
            
            "create-project" {
                if (-not $Template -or -not $ProjectName) {
                    Write-Host "Template and ProjectName are required for create-project action" -ForegroundColor Red
                    exit 1
                }
                
                $projectPath = New-ProjectFromTemplate -TemplateName $Template -ProjectName $ProjectName -WorkspacePath $Config.WorkspacePath -Description $Prompt
                if ($projectPath) {
                    Write-Host "Project created successfully at: $projectPath" -ForegroundColor Green
                } else {
                    Write-Host "Project creation failed!" -ForegroundColor Red
                    exit 1
                }
            }
            
            "import-project" {
                if (-not $SourcePath -or -not $ProjectName) {
                    Write-Host "SourcePath and ProjectName are required for import-project action" -ForegroundColor Red
                    exit 1
                }
                
                $projectPath = Import-ExistingProject -SourcePath $SourcePath -ProjectName $ProjectName -WorkspacePath $Config.WorkspacePath
                if ($projectPath) {
                    Write-Host "Project imported successfully at: $projectPath" -ForegroundColor Green
                } else {
                    Write-Host "Project import failed!" -ForegroundColor Red
                    exit 1
                }
            }
            
            "list-templates" {
                Get-AvailableTemplates
            }
            
            "build-project" {
                if (-not $Path) {
                    Write-Host "Path is required for build-project action" -ForegroundColor Red
                    exit 1
                }
                
                Build-Project -ProjectPath $Path -BuildSystem $BuildSystem
            }
            
            "ai-analyze" {
                if (-not $Path) {
                    Write-Host "Path is required for ai-analyze action" -ForegroundColor Red
                    exit 1
                }
                
                Invoke-AIAnalysis -ProjectPath $Path -Prompt $Prompt
            }
            
            "ai-generate" {
                if (-not $Path -or -not $Prompt) {
                    Write-Host "Path and Prompt are required for ai-generate action" -ForegroundColor Red
                    exit 1
                }
                
                Invoke-AIGeneration -ProjectPath $Path -Prompt $Prompt
            }
            
            "help" {
                Show-Help
            }
            
            default {
                Write-Host "Unknown action: $Action" -ForegroundColor Red
                Show-Help
                exit 1
            }
        }
        
        Write-Log "Action '$Action' completed successfully" "SUCCESS"
    }
    catch {
        Write-Log "Action '$Action' failed: $($_.Exception.Message)" "ERROR"
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        exit 1
    }
}

# Help function
function Show-Help {
    Write-Host "`nMyCopilot++ IDE Integration Manager" -ForegroundColor Cyan
    Write-Host "=====================================`n" -ForegroundColor Cyan
    
    Write-Host "Usage:" -ForegroundColor Yellow
    Write-Host "  .\IDE-Integration-Manager.ps1 -Action <action> [parameters]`n" -ForegroundColor White
    
    Write-Host "Actions:" -ForegroundColor Yellow
    Write-Host "  setup-workspace     - Initialize a new workspace" -ForegroundColor White
    Write-Host "  create-project      - Create a new project from template" -ForegroundColor White
    Write-Host "  import-project      - Import an existing project" -ForegroundColor White
    Write-Host "  list-templates      - List available project templates" -ForegroundColor White
    Write-Host "  build-project       - Build a project" -ForegroundColor White
    Write-Host "  ai-analyze          - Analyze project with AI" -ForegroundColor White
    Write-Host "  ai-generate         - Generate code with AI" -ForegroundColor White
    Write-Host "  help                - Show this help message`n" -ForegroundColor White
    
    Write-Host "Examples:" -ForegroundColor Yellow
    Write-Host "  .\IDE-Integration-Manager.ps1 -Action setup-workspace -Path C:\MyWorkspace" -ForegroundColor White
    Write-Host "  .\IDE-Integration-Manager.ps1 -Action create-project -Template CppProjectTemplate -ProjectName MyApp" -ForegroundColor White
    Write-Host "  .\IDE-Integration-Manager.ps1 -Action import-project -SourcePath C:\OldProject -ProjectName NewProject" -ForegroundColor White
    Write-Host "  .\IDE-Integration-Manager.ps1 -Action build-project -Path C:\MyProject" -ForegroundColor White
    Write-Host "  .\IDE-Integration-Manager.ps1 -Action ai-analyze -Path C:\MyProject -Prompt 'Find performance issues'" -ForegroundColor White
    Write-Host "  .\IDE-Integration-Manager.ps1 -Action ai-generate -Path C:\MyProject -Prompt 'Create a login system'" -ForegroundColor White
}

# Execute main function
Main
