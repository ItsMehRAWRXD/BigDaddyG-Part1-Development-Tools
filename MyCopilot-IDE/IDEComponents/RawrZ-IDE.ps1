#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    RawrZ IDE - Complete Integrated Development Environment
    
.DESCRIPTION
    Full-featured IDE with:
    - File explorer and editor
    - AI-powered code assistance
    - Terminal integration
    - Project management
    - Real-time collaboration
    - Plugin system
    
.EXAMPLE
    .\RawrZ-IDE.ps1
    
.EXAMPLE
    .\RawrZ-IDE.ps1 -Project "MyApp" -Theme Dark
#>

param(
    [string]$Project = "Untitled",
    [ValidateSet("Light", "Dark", "Auto")]$Theme = "Dark",
    [string]$WorkspaceRoot = $PWD.Path,
    [switch]$FullScreen,
    [int]$Port = 8080
)

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

# Global state
$Global:IDE = @{
    MainForm = $null
    FileTree = $null
    Editor = $null
    Terminal = $null
    StatusBar = $null
    MenuBar = $null
    ToolBar = $null
    CurrentFile = $null
    OpenFiles = @{}
    Project = $Project
    WorkspaceRoot = $WorkspaceRoot
    Theme = $Theme
    AIEnabled = $false
    ServerProcess = $null
}

# Initialize AI components
function Initialize-AIComponents {
    Write-Host "Initializing AI components..." -ForegroundColor Cyan
    
    # Check for RawrZ components
    $components = @(
        "RawrZ-Agent.ps1",
        "RawrZ-ChatGPT.ps1", 
        "RawrZ-MAX-Inference.ps1"
    )
    
    $available = @()
    foreach ($comp in $components) {
        if (Test-Path "$PSScriptRoot\$comp") {
            $available += $comp
        }
    }
    
    if ($available.Count -gt 0) {
        $Global:IDE.AIEnabled = $true
        Write-Host "AI components loaded: $($available -join ', ')" -ForegroundColor Green
        
        # Start AI server if available
        if (Test-Path "$PSScriptRoot\RawrZ-MAX-Inference.ps1") {
            Start-Job -ScriptBlock {
                & "$using:PSScriptRoot\RawrZ-MAX-Inference.ps1" -Serve -Port 11434
            } | Out-Null
        }
    }
}

# Create main form
function New-MainForm {
    $form = New-Object System.Windows.Forms.Form
    $form.Text = "RawrZ IDE - $($Global:IDE.Project)"
    $form.Size = New-Object System.Drawing.Size(1400, 900)
    $form.StartPosition = "CenterScreen"
    $form.WindowState = if ($FullScreen) { "Maximized" } else { "Normal" }
    
    # Apply theme
    if ($Global:IDE.Theme -eq "Dark") {
        $form.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)
        $form.ForeColor = [System.Drawing.Color]::White
    }
    
    return $form
}

# Create menu bar
function New-MenuBar {
    $menuBar = New-Object System.Windows.Forms.MenuStrip
    
    # File menu
    $fileMenu = New-Object System.Windows.Forms.ToolStripMenuItem("&File")
    $fileMenu.DropDownItems.Add("&New", $null, { New-File })
    $fileMenu.DropDownItems.Add("&Open", $null, { Open-File })
    $fileMenu.DropDownItems.Add("&Save", $null, { Save-File })
    $fileMenu.DropDownItems.Add("-")
    $fileMenu.DropDownItems.Add("E&xit", $null, { $Global:IDE.MainForm.Close() })
    
    # Edit menu
    $editMenu = New-Object System.Windows.Forms.ToolStripMenuItem("&Edit")
    $editMenu.DropDownItems.Add("&Undo", $null, { $Global:IDE.Editor.Undo() })
    $editMenu.DropDownItems.Add("&Redo", $null, { $Global:IDE.Editor.Redo() })
    $editMenu.DropDownItems.Add("-")
    $editMenu.DropDownItems.Add("Cu&t", $null, { $Global:IDE.Editor.Cut() })
    $editMenu.DropDownItems.Add("&Copy", $null, { $Global:IDE.Editor.Copy() })
    $editMenu.DropDownItems.Add("&Paste", $null, { $Global:IDE.Editor.Paste() })
    
    # AI menu
    $aiMenu = New-Object System.Windows.Forms.ToolStripMenuItem("&AI")
    $aiMenu.DropDownItems.Add("Code &Assistant", $null, { Show-AIAssistant })
    $aiMenu.DropDownItems.Add("&Generate Code", $null, { Generate-Code })
    $aiMenu.DropDownItems.Add("&Review Code", $null, { Review-Code })
    $aiMenu.DropDownItems.Add("&Explain Code", $null, { Explain-Code })
    $aiMenu.Enabled = $Global:IDE.AIEnabled
    
    # Tools menu
    $toolsMenu = New-Object System.Windows.Forms.ToolStripMenuItem("&Tools")
    $toolsMenu.DropDownItems.Add("&Terminal", $null, { Show-Terminal })
    $toolsMenu.DropDownItems.Add("&File Explorer", $null, { Show-FileExplorer })
    $toolsMenu.DropDownItems.Add("&Dashboard", $null, { Show-Dashboard })
    
    $menuBar.Items.AddRange(@($fileMenu, $editMenu, $aiMenu, $toolsMenu))
    return $menuBar
}

# Create file tree
function New-FileTree {
    $treeView = New-Object System.Windows.Forms.TreeView
    $treeView.Dock = "Fill"
    $treeView.ShowLines = $true
    $treeView.ShowPlusMinus = $true
    $treeView.ShowRootLines = $true
    
    if ($Global:IDE.Theme -eq "Dark") {
        $treeView.BackColor = [System.Drawing.Color]::FromArgb(45, 45, 48)
        $treeView.ForeColor = [System.Drawing.Color]::White
    }
    
    # Load workspace
    Load-Workspace $Global:IDE.WorkspaceRoot
    
    $treeView.add_NodeMouseDoubleClick({
        param($sender, $e)
        if ($e.Node.Tag -and (Test-Path $e.Node.Tag)) {
            Open-FileInEditor $e.Node.Tag
        }
    })
    
    return $treeView
}

# Create code editor
function New-CodeEditor {
    $editor = New-Object System.Windows.Forms.RichTextBox
    $editor.Dock = "Fill"
    $editor.Font = New-Object System.Drawing.Font("Consolas", 11)
    $editor.AcceptsTab = $true
    $editor.WordWrap = $false
    $editor.ScrollBars = "Both"
    
    if ($Global:IDE.Theme -eq "Dark") {
        $editor.BackColor = [System.Drawing.Color]::FromArgb(30, 30, 30)
        $editor.ForeColor = [System.Drawing.Color]::White
    }
    
    # Add syntax highlighting
    $editor.add_TextChanged({ Apply-SyntaxHighlighting })
    
    return $editor
}

# Create terminal
function New-Terminal {
    $terminal = New-Object System.Windows.Forms.TextBox
    $terminal.Multiline = $true
    $terminal.Dock = "Fill"
    $terminal.Font = New-Object System.Drawing.Font("Consolas", 10)
    $terminal.ScrollBars = "Vertical"
    
    if ($Global:IDE.Theme -eq "Dark") {
        $terminal.BackColor = [System.Drawing.Color]::Black
        $terminal.ForeColor = [System.Drawing.Color]::Lime
    }
    
    $terminal.add_KeyDown({
        param($sender, $e)
        if ($e.KeyCode -eq "Enter") {
            Execute-Command $sender.Text.Split("`n")[-1]
        }
    })
    
    return $terminal
}

# Load workspace into file tree
function Load-Workspace($path) {
    $Global:IDE.FileTree.Nodes.Clear()
    
    $rootNode = New-Object System.Windows.Forms.TreeNode
    $rootNode.Text = Split-Path $path -Leaf
    $rootNode.Tag = $path
    
    Load-DirectoryNodes $rootNode $path
    $Global:IDE.FileTree.Nodes.Add($rootNode)
    $rootNode.Expand()
}

function Load-DirectoryNodes($parentNode, $path) {
    try {
        $items = Get-ChildItem $path -ErrorAction SilentlyContinue
        
        foreach ($item in $items) {
            $node = New-Object System.Windows.Forms.TreeNode
            $node.Text = $item.Name
            $node.Tag = $item.FullName
            
            if ($item.PSIsContainer) {
                $node.ImageIndex = 0  # Folder icon
                Load-DirectoryNodes $node $item.FullName
            } else {
                $node.ImageIndex = 1  # File icon
            }
            
            $parentNode.Nodes.Add($node)
        }
    } catch {
        # Ignore access denied errors
    }
}

# File operations
function New-File {
    $dialog = New-Object System.Windows.Forms.SaveFileDialog
    $dialog.Filter = "All Files (*.*)|*.*|PowerShell (*.ps1)|*.ps1|Text (*.txt)|*.txt"
    
    if ($dialog.ShowDialog() -eq "OK") {
        "" | Out-File $dialog.FileName -Encoding UTF8
        Open-FileInEditor $dialog.FileName
        Load-Workspace $Global:IDE.WorkspaceRoot
    }
}

function Open-File {
    $dialog = New-Object System.Windows.Forms.OpenFileDialog
    $dialog.Filter = "All Files (*.*)|*.*|PowerShell (*.ps1)|*.ps1|Text (*.txt)|*.txt"
    
    if ($dialog.ShowDialog() -eq "OK") {
        Open-FileInEditor $dialog.FileName
    }
}

function Save-File {
    if ($Global:IDE.CurrentFile) {
        $Global:IDE.Editor.Text | Out-File $Global:IDE.CurrentFile -Encoding UTF8
        Update-StatusBar "Saved: $($Global:IDE.CurrentFile)"
    }
}

function Open-FileInEditor($filePath) {
    try {
        $content = Get-Content $filePath -Raw -ErrorAction Stop
        $Global:IDE.Editor.Text = $content
        $Global:IDE.CurrentFile = $filePath
        $Global:IDE.MainForm.Text = "RawrZ IDE - $($Global:IDE.Project) - $(Split-Path $filePath -Leaf)"
        Update-StatusBar "Opened: $filePath"
    } catch {
        [System.Windows.Forms.MessageBox]::Show("Error opening file: $($_.Exception.Message)", "Error")
    }
}

# AI functions
function Show-AIAssistant {
    if (-not $Global:IDE.AIEnabled) {
        [System.Windows.Forms.MessageBox]::Show("AI components not available", "AI Assistant")
        return
    }
    
    $prompt = [Microsoft.VisualBasic.Interaction]::InputBox("Enter your request:", "AI Assistant")
    if ($prompt) {
        $response = Invoke-AIRequest $prompt
        [System.Windows.Forms.MessageBox]::Show($response, "AI Response")
    }
}

function Generate-Code {
    if (-not $Global:IDE.AIEnabled) { return }
    
    $prompt = [Microsoft.VisualBasic.Interaction]::InputBox("Describe the code to generate:", "Generate Code")
    if ($prompt) {
        $code = Invoke-AIRequest "Generate code: $prompt"
        $Global:IDE.Editor.SelectedText = $code
    }
}

function Review-Code {
    if (-not $Global:IDE.AIEnabled) { return }
    
    $selectedText = $Global:IDE.Editor.SelectedText
    if (-not $selectedText) {
        $selectedText = $Global:IDE.Editor.Text
    }
    
    $review = Invoke-AIRequest "Review this code: $selectedText"
    [System.Windows.Forms.MessageBox]::Show($review, "Code Review")
}

function Explain-Code {
    if (-not $Global:IDE.AIEnabled) { return }
    
    $selectedText = $Global:IDE.Editor.SelectedText
    if ($selectedText) {
        $explanation = Invoke-AIRequest "Explain this code: $selectedText"
        [System.Windows.Forms.MessageBox]::Show($explanation, "Code Explanation")
    }
}

function Invoke-AIRequest($prompt) {
    try {
        # Try RawrZ-Agent first
        if (Test-Path "$PSScriptRoot\RawrZ-Agent.ps1") {
            $result = & "$PSScriptRoot\RawrZ-Agent.ps1" -Query $prompt
            return $result
        }
        
        # Fallback to ChatGPT
        if (Test-Path "$PSScriptRoot\RawrZ-ChatGPT.ps1") {
            $result = & "$PSScriptRoot\RawrZ-ChatGPT.ps1" -Query $prompt
            return $result
        }
        
        return "AI service unavailable"
    } catch {
        return "Error: $($_.Exception.Message)"
    }
}

# Terminal functions
function Execute-Command($command) {
    try {
        $output = Invoke-Expression $command 2>&1
        $Global:IDE.Terminal.AppendText("`n$output`n> ")
    } catch {
        $Global:IDE.Terminal.AppendText("`nError: $($_.Exception.Message)`n> ")
    }
}

# UI functions
function Show-Terminal {
    $Global:IDE.Terminal.Visible = $true
    $Global:IDE.Terminal.Focus()
}

function Show-FileExplorer {
    $Global:IDE.FileTree.Visible = $true
}

function Show-Dashboard {
    if (Test-Path "$PSScriptRoot\Show-RawrZ-Dashboard.ps1") {
        Start-Process powershell -ArgumentList "-File `"$PSScriptRoot\Show-RawrZ-Dashboard.ps1`""
    }
}

function Update-StatusBar($message) {
    if ($Global:IDE.StatusBar) {
        $Global:IDE.StatusBar.Text = "$message | $(Get-Date -Format 'HH:mm:ss')"
    }
}

function Apply-SyntaxHighlighting {
    # Basic syntax highlighting for PowerShell
    $editor = $Global:IDE.Editor
    $text = $editor.Text
    
    # Keywords
    $keywords = @('function', 'param', 'if', 'else', 'foreach', 'while', 'return', 'try', 'catch')
    foreach ($keyword in $keywords) {
        $pattern = "\b$keyword\b"
        $matches = [regex]::Matches($text, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        foreach ($match in $matches) {
            $editor.Select($match.Index, $match.Length)
            $editor.SelectionColor = [System.Drawing.Color]::Blue
        }
    }
}

# Main initialization
function Initialize-IDE {
    Write-Host "Starting RawrZ IDE..." -ForegroundColor Cyan
    
    # Initialize AI
    Initialize-AIComponents
    
    # Create main form
    $Global:IDE.MainForm = New-MainForm
    
    # Create menu
    $Global:IDE.MenuBar = New-MenuBar
    $Global:IDE.MainForm.MainMenuStrip = $Global:IDE.MenuBar
    $Global:IDE.MainForm.Controls.Add($Global:IDE.MenuBar)
    
    # Create split container
    $splitContainer = New-Object System.Windows.Forms.SplitContainer
    $splitContainer.Dock = "Fill"
    $splitContainer.SplitterDistance = 300
    
    # Left panel - File tree
    $Global:IDE.FileTree = New-FileTree
    $splitContainer.Panel1.Controls.Add($Global:IDE.FileTree)
    
    # Right panel - Editor and terminal
    $rightSplit = New-Object System.Windows.Forms.SplitContainer
    $rightSplit.Dock = "Fill"
    $rightSplit.Orientation = "Horizontal"
    $rightSplit.SplitterDistance = 500
    
    # Editor
    $Global:IDE.Editor = New-CodeEditor
    $rightSplit.Panel1.Controls.Add($Global:IDE.Editor)
    
    # Terminal
    $Global:IDE.Terminal = New-Terminal
    $rightSplit.Panel2.Controls.Add($Global:IDE.Terminal)
    
    $splitContainer.Panel2.Controls.Add($rightSplit)
    $Global:IDE.MainForm.Controls.Add($splitContainer)
    
    # Status bar
    $Global:IDE.StatusBar = New-Object System.Windows.Forms.StatusStrip
    $statusLabel = New-Object System.Windows.Forms.ToolStripStatusLabel
    $statusLabel.Text = "Ready | AI: $(if ($Global:IDE.AIEnabled) { 'Enabled' } else { 'Disabled' })"
    $Global:IDE.StatusBar.Items.Add($statusLabel)
    $Global:IDE.MainForm.Controls.Add($Global:IDE.StatusBar)
    
    # Show welcome message
    $Global:IDE.Terminal.Text = @"
RawrZ IDE Terminal
==================
AI Status: $(if ($Global:IDE.AIEnabled) { 'Enabled' } else { 'Disabled' })
Workspace: $($Global:IDE.WorkspaceRoot)
Project: $($Global:IDE.Project)

Type commands here...
> "@
    
    Update-StatusBar "RawrZ IDE Ready"
    
    # Show the form
    Write-Host "RawrZ IDE initialized successfully!" -ForegroundColor Green
    [System.Windows.Forms.Application]::Run($Global:IDE.MainForm)
}

# Cleanup on exit
$Global:IDE.MainForm.add_FormClosed({
    if ($Global:IDE.ServerProcess) {
        $Global:IDE.ServerProcess | Stop-Process -Force
    }
})

# Start the IDE
Initialize-IDE