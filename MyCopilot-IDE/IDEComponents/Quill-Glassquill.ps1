#!/usr/bin/env pwsh
# Quill.exe + Glassquill IDE Integration

param([string]$InputText)

function Start-ChameleonGlassquill {
    # Launch Glassquill IDE in browser
    $htmlPath = "file:///D:/cursor-multi-ai-extension/glassquill/Glassquill-IDE.html"
    Start-Process $htmlPath
    
    # Start chameleon text processor
    Write-Host "[Quill+Glassquill] Chameleon text processor active" -ForegroundColor Magenta
    
    while ($true) {
        $input = Read-Host "Enter code or 'exit'"
        if ($input -eq 'exit') { break }
        
        # Detect language from input
        $lang = if ($input -match 'console\.log|let |const ') { 'typescript' }
               elseif ($input -match 'println!|fn ') { 'rust' }
               elseif ($input -match 'print\(|def ') { 'python' }
               else { 'javascript' }
        
        # Process through Glassquill bridge
        & "D:\Glassquill-Bridge.ps1" -Code $input -Language $lang -Run
    }
}

if ($InputText) {
    & "D:\Glassquill-Bridge.ps1" -Code $InputText -Language "typescript" -Run
} else {
    Start-ChameleonGlassquill
}