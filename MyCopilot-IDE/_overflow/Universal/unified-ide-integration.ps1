# Unified IDE Integration Script
param(
    [string]$Action = "install",
    [string]$IDE = "vscode"
)

function Install-IDEIntegration {
    param([string]$TargetIDE)
    
    switch ($TargetIDE.ToLower()) {
        "vscode" {
            Write-Host "Installing VS Code integration..."
            code --install-extension amazonwebservices.amazon-q-vscode
        }
        "jetbrains" {
            Write-Host "Installing JetBrains integration..."
            # Add JetBrains plugin installation logic
        }
        default {
            Write-Error "Unsupported IDE: $TargetIDE"
        }
    }
}

function Remove-IDEIntegration {
    param([string]$TargetIDE)
    
    switch ($TargetIDE.ToLower()) {
        "vscode" {
            Write-Host "Removing VS Code integration..."
            code --uninstall-extension amazonwebservices.amazon-q-vscode
        }
        default {
            Write-Error "Unsupported IDE: $TargetIDE"
        }
    }
}

switch ($Action.ToLower()) {
    "install" { Install-IDEIntegration -TargetIDE $IDE }
    "remove" { Remove-IDEIntegration -TargetIDE $IDE }
    default { Write-Error "Invalid action: $Action" }
}