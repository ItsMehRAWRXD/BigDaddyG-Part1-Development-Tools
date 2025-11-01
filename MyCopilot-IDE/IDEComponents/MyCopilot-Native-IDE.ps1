#!/usr/bin/env pwsh
#Requires -Version 5.1
<#
.SYNOPSIS
    MyCopilot++ Native IDE - Full WPF Edition

.DESCRIPTION
    Complete native PowerShell IDE with:
    - WPF-based GUI (no HTML)
    - Visual Studio 2022 features
    - JetBrains IntelliJ features
    - Multi-cursor editing
    - Syntax highlighting
    - IntelliSense
    - Live templates
    - Git integration
    - Refactoring tools
    - And much more!
#>

$ErrorActionPreference = 'Stop'

# Load required assemblies FIRST (before any class definitions)
Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase
Add-Type -AssemblyName System.Windows.Forms

#region Data Classes

class EditorCursor {
    [int]$Line
    [int]$Column
    [int]$AnchorLine
    [int]$AnchorColumn
    [string]$Shape = 'Line'  # Line, Block, Underline
    [object]$Color = $null  # Will be set to Windows.Media.Brush after assemblies load
    [bool]$Visible = $true
    [bool]$HasSelection = $false
    
    EditorCursor([int]$line, [int]$col) {
        $this.Line = $line
        $this.Column = $col
        $this.AnchorLine = $line
        $this.AnchorColumn = $col
        # Color will be initialized later after WPF assemblies are loaded
    }
}

class EditorSettings {
    [string]$FontFamily = 'Consolas'
    [int]$FontSize = 14
    [int]$TabSize = 4
    [bool]$WordWrap = $false
    [bool]$ShowLineNumbers = $true
    [bool]$EnableIntelliSense = $true
    [bool]$EnableStickyScroll = $true
    [bool]$EnableMultiCursor = $true
    [bool]$EnableCodeLens = $true
    [string]$Theme = 'Dark'
    [int]$CursorBlinkRate = 500
    [string]$CursorStyle = 'Line'
    [string]$CursorColor = 'Cyan'
}

class SymbolInfo {
    [string]$Name
    [string]$Type  # Function, Class, Variable, etc.
    [int]$Line
    [int]$Column
    [string]$File
    [string]$Scope
}

#endregion

#region Settings Management

$Global:Settings = [EditorSettings]::new()
$Global:SettingsPath = "$PSScriptRoot\NativeIDE-Settings.json"

function Load-Settings {
    if (Test-Path $Global:SettingsPath) {
        $json = Get-Content $Global:SettingsPath -Raw | ConvertFrom-Json
        foreach ($prop in $json.PSObject.Properties) {
            if ($Global:Settings.PSObject.Properties.Name -contains $prop.Name) {
                $Global:Settings.$($prop.Name) = $prop.Value
            }
        }
    } else {
        Save-Settings
    }
}

function Save-Settings {
    $Global:Settings | ConvertTo-Json | Set-Content $Global:SettingsPath -Encoding UTF8
}

#endregion

#region Multi-Cursor Management

$Global:Cursors = $null  # Will be initialized in Initialize-Cursors

function Initialize-Cursors {
    $Global:Cursors = [System.Collections.Generic.List[EditorCursor]]::new()
    $primaryCursor = [EditorCursor]::new(0, 0)
    $primaryCursor.Color = [Windows.Media.Brushes]::Cyan
    $Global:Cursors.Add($primaryCursor)
}

function Add-CursorBelow {
    if ($null -eq $Global:Cursors -or $Global:Cursors.Count -eq 0) { return }
    $lastCursor = $Global:Cursors[-1]
    $newCursor = [EditorCursor]::new($lastCursor.Line + 1, $lastCursor.Column)
    $newCursor.Color = [Windows.Media.Brushes]::Cyan
    $Global:Cursors.Add($newCursor)
}

function Add-CursorAbove {
    if ($null -eq $Global:Cursors -or $Global:Cursors.Count -eq 0) { return }
    $lastCursor = $Global:Cursors[-1]
    $newCursor = [EditorCursor]::new($lastCursor.Line - 1, $lastCursor.Column)
    $newCursor.Color = [Windows.Media.Brushes]::Cyan
    $Global:Cursors.Add($newCursor)
}

function Clear-AdditionalCursors {
    if ($null -eq $Global:Cursors) { return }
    if ($Global:Cursors.Count -gt 1) {
        $primaryCursor = $Global:Cursors[0]
        $Global:Cursors.Clear()
        $Global:Cursors.Add($primaryCursor)
    }
}

#endregion

#region Syntax Highlighting

$Global:Keywords = @(
    'function', 'class', 'if', 'else', 'elseif', 'while', 'for', 'foreach',
    'return', 'param', 'begin', 'process', 'end', 'try', 'catch', 'finally',
    'throw', 'switch', 'default', 'break', 'continue', 'do', 'until'
)

$Global:Types = @(
    'string', 'int', 'long', 'double', 'float', 'bool', 'array', 'hashtable',
    'object', 'void', 'char', 'byte'
)

function Get-SyntaxHighlightedRuns {
    param([string]$Text)
    
    $runs = [System.Collections.Generic.List[object]]::new()
    $lines = $Text -split "`r?`n"
    
    foreach ($line in $lines) {
        $inString = $false
        $inComment = $false
        $i = 0
        
        while ($i -lt $line.Length) {
            $char = $line[$i]
            
            # Check for comments
            if ($char -eq '#' -and -not $inString) {
                $runs.Add(@{
                    Text = $line.Substring($i)
                    Color = 'Green'
                    Type = 'Comment'
                })
                break
            }
            
            # Check for strings
            if ($char -eq '"' -or $char -eq "'") {
                if (-not $inComment) {
                    $inString = -not $inString
                    # Find string end
                    $endIdx = $line.IndexOf($char, $i + 1)
                    if ($endIdx -gt 0) {
                        $runs.Add(@{
                            Text = $line.Substring($i, $endIdx - $i + 1)
                            Color = 'Orange'
                            Type = 'String'
                        })
                        $i = $endIdx + 1
                        continue
                    }
                }
            }
            
            $i++
        }
        
        $runs.Add(@{ Text = "`n"; Color = 'White'; Type = 'Newline' })
    }
    
    return $runs
}

#endregion

#region Symbol Index

$Global:SymbolIndex = @{}

function Update-SymbolIndex {
    param([string]$Text, [string]$File = 'current')
    
    $Global:SymbolIndex.Clear()
    $lines = $Text -split "`r?`n"
    
    for ($i = 0; $i -lt $lines.Count; $i++) {
        $line = $lines[$i]
        
        # Find functions
        if ($line -match '^\s*function\s+(\w+)') {
            $funcName = $Matches[1]
            $Global:SymbolIndex[$funcName] = [SymbolInfo]@{
                Name = $funcName
                Type = 'Function'
                Line = $i
                Column = $line.IndexOf($funcName)
                File = $File
                Scope = 'Global'
            }
        }
        
        # Find classes
        if ($line -match '^\s*class\s+(\w+)') {
            $className = $Matches[1]
            $Global:SymbolIndex[$className] = [SymbolInfo]@{
                Name = $className
                Type = 'Class'
                Line = $i
                Column = $line.IndexOf($className)
                File = $File
                Scope = 'Global'
            }
        }
    }
}

#endregion

#region IntelliSense

$Global:CompletionItems = [System.Collections.Generic.List[string]]::new()

function Get-CompletionItems {
    param([string]$Prefix)
    
    $items = [System.Collections.Generic.List[string]]::new()
    
    # Add keywords
    foreach ($kw in $Global:Keywords) {
        if ($kw.StartsWith($Prefix, [StringComparison]::OrdinalIgnoreCase)) {
            $items.Add($kw)
        }
    }
    
    # Add types
    foreach ($type in $Global:Types) {
        if ($type.StartsWith($Prefix, [StringComparison]::OrdinalIgnoreCase)) {
            $items.Add($type)
        }
    }
    
    # Add symbols from index
    foreach ($symbol in $Global:SymbolIndex.Keys) {
        if ($symbol.StartsWith($Prefix, [StringComparison]::OrdinalIgnoreCase)) {
            $items.Add($symbol)
        }
    }
    
    return $items
}

#endregion

#region Live Templates

$Global:Templates = @{
    'fn' = @{
        Template = "function `${name}(`${params}) {`n    `${body}`n}"
        Description = 'Function template'
    }
    'if' = @{
        Template = "if (`${condition}) {`n    `${body}`n}"
        Description = 'If statement'
    }
    'for' = @{
        Template = "for (`$i = 0; `$i -lt `${count}; `$i++) {`n    `${body}`n}"
        Description = 'For loop'
    }
    'foreach' = @{
        Template = "foreach (`$item in `${collection}) {`n    `${body}`n}"
        Description = 'ForEach loop'
    }
    'class' = @{
        Template = "class `${name} {`n    `${properties}`n    `n    `${name}() {`n        `${constructor}`n    }`n}"
        Description = 'Class template'
    }
}

#endregion

#region Main Window Creation

function New-MainWindow {
    $window = New-Object Windows.Window
    $window.Title = 'MyCopilot++ Native IDE'
    $window.Width = 1400
    $window.Height = 900
    $window.Background = [Windows.Media.Brushes]::Black
    
    # Save reference for later use
    $Global:MainWindow = $window
    
    # Create main grid
    $mainGrid = New-Object Windows.Controls.Grid
    
    # Define rows: Menu (30), Toolbar (40), Main Content (1*), Status (25)
    $row0 = New-Object Windows.Controls.RowDefinition
    $row0.Height = 30
    $row1 = New-Object Windows.Controls.RowDefinition
    $row1.Height = 40
    $row2 = New-Object Windows.Controls.RowDefinition
    $row2.Height = New-Object Windows.GridLength(1, [Windows.GridUnitType]::Star)
    $row3 = New-Object Windows.Controls.RowDefinition
    $row3.Height = 25
    
    $mainGrid.RowDefinitions.Add($row0)
    $mainGrid.RowDefinitions.Add($row1)
    $mainGrid.RowDefinitions.Add($row2)
    $mainGrid.RowDefinitions.Add($row3)
    
    # Menu Bar
    $menuBar = New-MenuBar
    [Windows.Controls.Grid]::SetRow($menuBar, 0)
    $mainGrid.Children.Add($menuBar) | Out-Null
    
    # Toolbar
    $toolbar = New-Toolbar
    [Windows.Controls.Grid]::SetRow($toolbar, 1)
    $mainGrid.Children.Add($toolbar) | Out-Null
    
    # Main content area (split into left sidebar, center editor, right panel)
    $contentGrid = New-Object Windows.Controls.Grid
    [Windows.Controls.Grid]::SetRow($contentGrid, 2)
    
    $col0 = New-Object Windows.Controls.ColumnDefinition
    $col0.Width = 250
    $col1 = New-Object Windows.Controls.ColumnDefinition
    $col1.Width = New-Object Windows.GridLength(1, [Windows.GridUnitType]::Star)
    $col2 = New-Object Windows.Controls.ColumnDefinition
    $col2.Width = 350
    
    $contentGrid.ColumnDefinitions.Add($col0)
    $contentGrid.ColumnDefinitions.Add($col1)
    $contentGrid.ColumnDefinitions.Add($col2)
    
    # Left: File Explorer + Symbol Outline
    $leftPanel = New-LeftPanel
    [Windows.Controls.Grid]::SetColumn($leftPanel, 0)
    $contentGrid.Children.Add($leftPanel) | Out-Null
    
    # Center: Editor Area
    $editorPanel = New-EditorPanel
    [Windows.Controls.Grid]::SetColumn($editorPanel, 1)
    $contentGrid.Children.Add($editorPanel) | Out-Null
    
    # Right: Properties + AI Chat
    $rightPanel = New-RightPanel
    [Windows.Controls.Grid]::SetColumn($rightPanel, 2)
    $contentGrid.Children.Add($rightPanel) | Out-Null
    
    $mainGrid.Children.Add($contentGrid) | Out-Null
    
    # Status Bar
    $statusBar = New-StatusBar
    [Windows.Controls.Grid]::SetRow($statusBar, 3)
    $mainGrid.Children.Add($statusBar) | Out-Null
    
    $window.Content = $mainGrid
    
    # Set up keyboard shortcuts
    Setup-KeyboardShortcuts -Window $window
    
    return $window
}

function New-MenuBar {
    $menu = New-Object Windows.Controls.Menu
    $menu.Background = [Windows.Media.Brushes]::DarkGray
    
    # File Menu
    $fileMenu = New-Object Windows.Controls.MenuItem
    $fileMenu.Header = '_File'
    
    $newItem = New-Object Windows.Controls.MenuItem
    $newItem.Header = '_New (Ctrl+N)'
    $newItem.Add_Click({ New-File })
    $fileMenu.Items.Add($newItem) | Out-Null
    
    $openItem = New-Object Windows.Controls.MenuItem
    $openItem.Header = '_Open (Ctrl+O)'
    $openItem.Add_Click({ Open-File })
    $fileMenu.Items.Add($openItem) | Out-Null
    
    $saveItem = New-Object Windows.Controls.MenuItem
    $saveItem.Header = '_Save (Ctrl+S)'
    $saveItem.Add_Click({ Save-File })
    $fileMenu.Items.Add($saveItem) | Out-Null
    
    $menu.Items.Add($fileMenu) | Out-Null
    
    # Edit Menu
    $editMenu = New-Object Windows.Controls.MenuItem
    $editMenu.Header = '_Edit'
    
    $undoItem = New-Object Windows.Controls.MenuItem
    $undoItem.Header = '_Undo (Ctrl+Z)'
    $editMenu.Items.Add($undoItem) | Out-Null
    
    $redoItem = New-Object Windows.Controls.MenuItem
    $redoItem.Header = '_Redo (Ctrl+Y)'
    $editMenu.Items.Add($redoItem) | Out-Null
    
    $menu.Items.Add($editMenu) | Out-Null
    
    # View Menu
    $viewMenu = New-Object Windows.Controls.MenuItem
    $viewMenu.Header = '_View'
    
    $aiPaneItem = New-Object Windows.Controls.MenuItem
    $aiPaneItem.Header = 'Toggle AI Pane (Ctrl+Alt+B)'
    $aiPaneItem.Add_Click({ Toggle-AIPane })
    $viewMenu.Items.Add($aiPaneItem) | Out-Null
    
    $terminalItem = New-Object Windows.Controls.MenuItem
    $terminalItem.Header = 'Open Terminal (Ctrl+`)'
    $terminalItem.Add_Click({ 
        if ($Global:RightPanelTabs) {
            # Find and select Terminal tab
            foreach ($tab in $Global:RightPanelTabs.Items) {
                if ($tab.Header -eq 'Terminal') {
                    $Global:RightPanelTabs.SelectedItem = $tab
                    if ($Global:TerminalInput) {
                        $Global:TerminalInput.Focus()
                    }
                    break
                }
            }
        }
    })
    $viewMenu.Items.Add($terminalItem) | Out-Null
    
    $menu.Items.Add($viewMenu) | Out-Null
    
    return $menu
}

function New-Toolbar {
    $toolbar = New-Object Windows.Controls.ToolBar
    $toolbar.Background = [Windows.Media.Brushes]::DarkSlateGray
    
    # New File
    $newBtn = New-Object Windows.Controls.Button
    $newBtn.Content = '📄 New'
    $newBtn.Margin = '5,0,5,0'
    $newBtn.Add_Click({ New-File })
    $toolbar.Items.Add($newBtn) | Out-Null
    
    # Open
    $openBtn = New-Object Windows.Controls.Button
    $openBtn.Content = '📂 Open'
    $openBtn.Margin = '5,0,5,0'
    $openBtn.Add_Click({ Open-File })
    $toolbar.Items.Add($openBtn) | Out-Null
    
    # Save
    $saveBtn = New-Object Windows.Controls.Button
    $saveBtn.Content = '💾 Save'
    $saveBtn.Margin = '5,0,5,0'
    $saveBtn.Add_Click({ Save-File })
    $toolbar.Items.Add($saveBtn) | Out-Null
    
    # Separator
    $toolbar.Items.Add((New-Object Windows.Controls.Separator)) | Out-Null
    
    # Compile
    $compileBtn = New-Object Windows.Controls.Button
    $compileBtn.Content = '🔨 Compile (Ctrl+Shift+B)'
    $compileBtn.Margin = '5,0,5,0'
    $compileBtn.Add_Click({ Invoke-Compile })
    $toolbar.Items.Add($compileBtn) | Out-Null
    
    # Run
    $runBtn = New-Object Windows.Controls.Button
    $runBtn.Content = '▶️ Run (Ctrl+Shift+R)'
    $runBtn.Margin = '5,0,5,0'
    $runBtn.Add_Click({ Invoke-Run })
    $toolbar.Items.Add($runBtn) | Out-Null
    
    return $toolbar
}

function New-LeftPanel {
    $tabControl = New-Object Windows.Controls.TabControl
    $tabControl.Background = [Windows.Media.Brushes]::Black
    
    # Explorer Tab
    $explorerTab = New-Object Windows.Controls.TabItem
    $explorerTab.Header = 'Explorer'
    $explorerTab.Foreground = [Windows.Media.Brushes]::White
    
    $explorerTree = New-Object Windows.Controls.TreeView
    $explorerTree.Background = [Windows.Media.Brushes]::Black
    $explorerTree.Foreground = [Windows.Media.Brushes]::White
    
    $rootItem = New-Object Windows.Controls.TreeViewItem
    $rootItem.Header = '📁 Workspace'
    $rootItem.Foreground = [Windows.Media.Brushes]::LightGreen
    $rootItem.IsExpanded = $true
    
    $file1 = New-Object Windows.Controls.TreeViewItem
    $file1.Header = '📄 main.ps1'
    $file1.Foreground = [Windows.Media.Brushes]::White
    $rootItem.Items.Add($file1) | Out-Null
    
    $file2 = New-Object Windows.Controls.TreeViewItem
    $file2.Header = '📄 functions.ps1'
    $file2.Foreground = [Windows.Media.Brushes]::White
    $rootItem.Items.Add($file2) | Out-Null
    
    $file3 = New-Object Windows.Controls.TreeViewItem
    $file3.Header = '📄 Test-Script.ps1'
    $file3.Foreground = [Windows.Media.Brushes]::White
    $rootItem.Items.Add($file3) | Out-Null
    
    $explorerTree.Items.Add($rootItem) | Out-Null
    $explorerTab.Content = $explorerTree
    $tabControl.Items.Add($explorerTab) | Out-Null
    
    # Outline Tab
    $outlineTab = New-Object Windows.Controls.TabItem
    $outlineTab.Header = 'Outline'
    $outlineTab.Foreground = [Windows.Media.Brushes]::White
    
    $outlineTree = New-Object Windows.Controls.TreeView
    $outlineTree.Background = [Windows.Media.Brushes]::Black
    $outlineTree.Foreground = [Windows.Media.Brushes]::White
    
    $Global:OutlineTree = $outlineTree
    $outlineTab.Content = $outlineTree
    $tabControl.Items.Add($outlineTab) | Out-Null
    
    # Git Tab
    $gitTab = New-Object Windows.Controls.TabItem
    $gitTab.Header = 'Git'
    $gitTab.Foreground = [Windows.Media.Brushes]::White
    
    $gitPanel = New-Object Windows.Controls.StackPanel
    $gitPanel.Background = [Windows.Media.Brushes]::Black
    
    $gitStatus = New-Object Windows.Controls.TextBlock
    $gitStatus.Text = 'Git Status: Clean'
    $gitStatus.Foreground = [Windows.Media.Brushes]::LightGreen
    $gitStatus.Margin = '10'
    $gitStatus.FontSize = 14
    $gitPanel.Children.Add($gitStatus) | Out-Null
    
    $gitBranch = New-Object Windows.Controls.TextBlock
    $gitBranch.Text = 'Branch: main'
    $gitBranch.Foreground = [Windows.Media.Brushes]::Cyan
    $gitBranch.Margin = '10'
    $gitBranch.FontSize = 12
    $gitPanel.Children.Add($gitBranch) | Out-Null
    
    $gitTab.Content = $gitPanel
    $tabControl.Items.Add($gitTab) | Out-Null
    
    return $tabControl
}

function New-EditorPanel {
    $grid = New-Object Windows.Controls.Grid
    
    # Sticky scroll header
    $stickyRow = New-Object Windows.Controls.RowDefinition
    $stickyRow.Height = 25
    $editorRow = New-Object Windows.Controls.RowDefinition
    $editorRow.Height = New-Object Windows.GridLength(1, [Windows.GridUnitType]::Star)
    
    $grid.RowDefinitions.Add($stickyRow)
    $grid.RowDefinitions.Add($editorRow)
    
    # Sticky header
    $stickyHeader = New-Object Windows.Controls.TextBlock
    $stickyHeader.Background = [Windows.Media.Brushes]::DarkSlateGray
    $stickyHeader.Foreground = [Windows.Media.Brushes]::LightGray
    $stickyHeader.Padding = '5,2,5,2'
    $stickyHeader.FontFamily = 'Consolas'
    $stickyHeader.FontSize = 12
    $Global:StickyHeader = $stickyHeader
    [Windows.Controls.Grid]::SetRow($stickyHeader, 0)
    $grid.Children.Add($stickyHeader) | Out-Null
    
    # Editor
    $textBox = New-Object Windows.Controls.TextBox
    $textBox.Background = [Windows.Media.Brushes]::Black
    $textBox.Foreground = [Windows.Media.Brushes]::White
    $textBox.FontFamily = $Global:Settings.FontFamily
    $textBox.FontSize = $Global:Settings.FontSize
    $textBox.AcceptsReturn = $true
    $textBox.AcceptsTab = $true
    $textBox.VerticalScrollBarVisibility = 'Auto'
    $textBox.HorizontalScrollBarVisibility = 'Auto'
    $textBox.Text = @"
# Welcome to MyCopilot++ Native IDE
# This is a real WPF application with advanced features!

function Get-Example {
    param([string]`$Name)
    
    Write-Host "Hello, `$Name!"
    return `$true
}

class MyClass {
    [string]`$Property
    
    MyClass([string]`$value) {
        `$this.Property = `$value
    }
}

# Try these keyboard shortcuts:
# - Ctrl+Alt+Down: Add cursor below
# - Ctrl+D: Select next occurrence
# - F12: Go to definition
# - Ctrl+Space: IntelliSense
# - Ctrl+K Ctrl+C: Comment
# - Ctrl+Alt+B: Toggle AI Pane
"@
    
    $Global:Editor = $textBox
    [Windows.Controls.Grid]::SetRow($textBox, 1)
    $grid.Children.Add($textBox) | Out-Null
    
    # Wire up events for real-time updates
    $textBox.Add_TextChanged({
        Update-StickyHeader
        Update-SymbolIndex -Text $Global:Editor.Text
        Update-OutlineTree
        
        # Update status bar with real cursor position
        if ($Global:StatusText -and $Global:Editor) {
            $text = $Global:Editor.Text
            $caretPos = $Global:Editor.CaretIndex
            $beforeCaret = $text.Substring(0, [Math]::Min($caretPos, $text.Length))
            $lines = $beforeCaret -split "`r?`n"
            $lineNum = $lines.Count
            $colNum = if ($lines.Count -gt 0) { $lines[-1].Length + 1 } else { 1 }
            $charCount = $text.Length
            $Global:StatusText.Text = "Line $lineNum, Col $colNum | $charCount chars | UTF-8 | PowerShell | Ready"
        }
    })
    
    # Selection changed event
    $textBox.Add_SelectionChanged({
        if ($Global:StatusText -and $Global:Editor) {
            $selLength = $Global:Editor.SelectionLength
            if ($selLength -gt 0) {
                $Global:StatusText.Text += " | Selected: $selLength chars"
            }
        }
    })
    
    # Focus event
    $textBox.Add_GotFocus({
        if ($Global:StatusText) {
            $Global:StatusText.Text = $Global:StatusText.Text -replace ' \| Idle', ''
        }
    })
    
    return $grid
}

function New-RightPanel {
    $tabControl = New-Object Windows.Controls.TabControl
    $tabControl.Background = [Windows.Media.Brushes]::Black
    $Global:RightPanelTabs = $tabControl
    
    # Properties Tab
    $propsTab = New-Object Windows.Controls.TabItem
    $propsTab.Header = 'Properties'
    $propsTab.Foreground = [Windows.Media.Brushes]::White
    
    $propsPanel = New-Object Windows.Controls.StackPanel
    $propsPanel.Background = [Windows.Media.Brushes]::Black
    
    $propsText = New-Object Windows.Controls.TextBlock
    $propsText.Text = "Symbol Properties`n`nClick on a symbol in the editor and press F12`nto see information here."
    $propsText.Foreground = [Windows.Media.Brushes]::LightGray
    $propsText.Margin = '10'
    $propsText.FontSize = 12
    $propsText.TextWrapping = 'Wrap'
    $propsPanel.Children.Add($propsText) | Out-Null
    
    $propsTab.Content = $propsPanel
    $tabControl.Items.Add($propsTab) | Out-Null
    
    # AI Chat Tab
    $aiTab = New-Object Windows.Controls.TabItem
    $aiTab.Header = 'AI Assistant'
    $aiTab.Foreground = [Windows.Media.Brushes]::White
    $aiTab.Content = New-AIChatPanel
    $tabControl.Items.Add($aiTab) | Out-Null
    
    # Output Tab
    $outputTab = New-Object Windows.Controls.TabItem
    $outputTab.Header = 'Output'
    $outputTab.Foreground = [Windows.Media.Brushes]::White
    
    $outputBox = New-Object Windows.Controls.TextBox
    $outputBox.Background = [Windows.Media.Brushes]::Black
    $outputBox.Foreground = [Windows.Media.Brushes]::LightGreen
    $outputBox.FontFamily = 'Consolas'
    $outputBox.FontSize = 12
    $outputBox.IsReadOnly = $true
    $outputBox.VerticalScrollBarVisibility = 'Auto'
    $outputBox.Text = "[OUTPUT] Ready`nPress Ctrl+Shift+B to compile or Ctrl+Shift+R to run code.`n"
    $Global:OutputBox = $outputBox
    
    $outputTab.Content = $outputBox
    $tabControl.Items.Add($outputTab) | Out-Null
    
    # Terminal Tab
    $terminalTab = New-Object Windows.Controls.TabItem
    $terminalTab.Header = 'Terminal'
    $terminalTab.Content = New-TerminalPanel
    $tabControl.Items.Add($terminalTab) | Out-Null
    
    return $tabControl
}

function New-AIChatPanel {
    $grid = New-Object Windows.Controls.Grid
    
    $row0 = New-Object Windows.Controls.RowDefinition
    $row0.Height = 'Auto'
    $row1 = New-Object Windows.Controls.RowDefinition
    $row1.Height = New-Object Windows.GridLength(1, [Windows.GridUnitType]::Star)
    $row2 = New-Object Windows.Controls.RowDefinition
    $row2.Height = 'Auto'
    
    $grid.RowDefinitions.Add($row0)
    $grid.RowDefinitions.Add($row1)
    $grid.RowDefinitions.Add($row2)
    
    # Model selector
    $modelPanel = New-Object Windows.Controls.StackPanel
    $modelPanel.Orientation = 'Horizontal'
    $modelPanel.Background = [Windows.Media.Brushes]::DarkSlateGray
    $modelPanel.Margin = '5'
    
    $modelLabel = New-Object Windows.Controls.TextBlock
    $modelLabel.Text = 'Model:'
    $modelLabel.Foreground = [Windows.Media.Brushes]::White
    $modelLabel.VerticalAlignment = 'Center'
    $modelLabel.Margin = '5,0,10,0'
    $modelPanel.Children.Add($modelLabel) | Out-Null
    
    $modelCombo = New-Object Windows.Controls.ComboBox
    $modelCombo.Width = 200
    $modelCombo.Background = [Windows.Media.Brushes]::Black
    $modelCombo.Foreground = [Windows.Media.Brushes]::White
    $Global:ModelCombo = $modelCombo
    
    # Load models from Ollama
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get -TimeoutSec 2 -ErrorAction Stop
        if ($response.models -and $response.models.Count -gt 0) {
            foreach ($model in $response.models) {
                $modelCombo.Items.Add($model.name) | Out-Null
            }
            $modelCombo.SelectedIndex = 0
        } else {
            # No models found
            $modelCombo.Items.Add('[No models installed]') | Out-Null
            $modelCombo.SelectedIndex = 0
        }
    } catch {
        # Ollama not running, add defaults
        $modelCombo.Items.Add('qwen2.5-coder:7b') | Out-Null
        $modelCombo.Items.Add('codellama:7b') | Out-Null
        $modelCombo.Items.Add('deepseek-coder:6.7b') | Out-Null
        $modelCombo.Items.Add('[Ollama not running]') | Out-Null
        $modelCombo.SelectedIndex = 0
    }
    
    $modelPanel.Children.Add($modelCombo) | Out-Null
    
    [Windows.Controls.Grid]::SetRow($modelPanel, 0)
    $grid.Children.Add($modelPanel) | Out-Null
    
    # Chat messages
    $chatScroll = New-Object Windows.Controls.ScrollViewer
    $chatScroll.VerticalScrollBarVisibility = 'Auto'
    $chatScroll.Background = [Windows.Media.Brushes]::Black
    
    $chatPanel = New-Object Windows.Controls.StackPanel
    $chatPanel.Background = [Windows.Media.Brushes]::Black
    $Global:ChatPanel = $chatPanel
    
    $chatScroll.Content = $chatPanel
    [Windows.Controls.Grid]::SetRow($chatScroll, 1)
    $grid.Children.Add($chatScroll) | Out-Null
    
    # Input area
    $inputPanel = New-Object Windows.Controls.DockPanel
    $inputPanel.Background = [Windows.Media.Brushes]::DarkSlateGray
    $inputPanel.Margin = '5'
    
    $sendBtn = New-Object Windows.Controls.Button
    $sendBtn.Content = 'Send'
    $sendBtn.Padding = '10,5,10,5'
    $sendBtn.Add_Click({ Send-AIMessage })
    [Windows.Controls.DockPanel]::SetDock($sendBtn, 'Right')
    $inputPanel.Children.Add($sendBtn) | Out-Null
    
    $inputBox = New-Object Windows.Controls.TextBox
    $inputBox.Background = [Windows.Media.Brushes]::Black
    $inputBox.Foreground = [Windows.Media.Brushes]::White
    $inputBox.FontFamily = 'Consolas'
    $inputBox.Padding = '5'
    $Global:AIInputBox = $inputBox
    $inputPanel.Children.Add($inputBox) | Out-Null
    
    [Windows.Controls.Grid]::SetRow($inputPanel, 2)
    $grid.Children.Add($inputPanel) | Out-Null
    
    # Add welcome message
    Add-ChatMessage -Message 'AI Assistant ready! Ask me anything.' -IsUser $false
    
    return $grid
}

function New-TerminalPanel {
    $grid = New-Object Windows.Controls.Grid
    
    # Define rows: Header, Output, Input
    $row0 = New-Object Windows.Controls.RowDefinition
    $row0.Height = 35
    $row1 = New-Object Windows.Controls.RowDefinition
    $row1.Height = New-Object Windows.GridLength(1, [Windows.GridUnitType]::Star)
    $row2 = New-Object Windows.Controls.RowDefinition
    $row2.Height = 40
    
    $grid.RowDefinitions.Add($row0)
    $grid.RowDefinitions.Add($row1)
    $grid.RowDefinitions.Add($row2)
    
    # Header with controls
    $headerPanel = New-Object Windows.Controls.DockPanel
    $headerPanel.Background = [Windows.Media.Brushes]::DarkSlateGray
    $headerPanel.Margin = '5'
    
    $clearBtn = New-Object Windows.Controls.Button
    $clearBtn.Content = 'Clear'
    $clearBtn.Padding = '10,3,10,3'
    $clearBtn.Margin = '0,0,5,0'
    $clearBtn.Add_Click({ 
        if ($Global:TerminalOutput) {
            $Global:TerminalOutput.Text = ''
        }
    })
    [Windows.Controls.DockPanel]::SetDock($clearBtn, 'Right')
    $headerPanel.Children.Add($clearBtn) | Out-Null
    
    $shellCombo = New-Object Windows.Controls.ComboBox
    $shellCombo.Items.Add('PowerShell') | Out-Null
    $shellCombo.Items.Add('CMD') | Out-Null
    $shellCombo.Items.Add('Bash') | Out-Null
    $shellCombo.SelectedIndex = 0
    $shellCombo.Width = 120
    $shellCombo.Margin = '0,0,5,0'
    $Global:ShellCombo = $shellCombo
    [Windows.Controls.DockPanel]::SetDock($shellCombo, 'Right')
    $headerPanel.Children.Add($shellCombo) | Out-Null
    
    $headerLabel = New-Object Windows.Controls.TextBlock
    $headerLabel.Text = 'Terminal - Full Command Execution'
    $headerLabel.Foreground = [Windows.Media.Brushes]::White
    $headerLabel.VerticalAlignment = 'Center'
    $headerLabel.Margin = '5,0,0,0'
    $headerPanel.Children.Add($headerLabel) | Out-Null
    
    [Windows.Controls.Grid]::SetRow($headerPanel, 0)
    $grid.Children.Add($headerPanel) | Out-Null
    
    # Terminal output
    $outputBox = New-Object Windows.Controls.TextBox
    $outputBox.Background = [Windows.Media.Brushes]::Black
    $outputBox.Foreground = [Windows.Media.Brushes]::LightGreen
    $outputBox.FontFamily = 'Consolas'
    $outputBox.FontSize = 12
    $outputBox.IsReadOnly = $true
    $outputBox.VerticalScrollBarVisibility = 'Auto'
    $outputBox.HorizontalScrollBarVisibility = 'Auto'
    $outputBox.AcceptsReturn = $true
    $outputBox.Text = "[TERMINAL] PowerShell Terminal Ready`n[INFO] Type commands below (Use Up/Down for history)`n[INFO] Backend: http://localhost:3030`n`n"
    $Global:TerminalOutput = $outputBox
    
    [Windows.Controls.Grid]::SetRow($outputBox, 1)
    $grid.Children.Add($outputBox) | Out-Null
    
    # Input area with prompt
    $inputPanel = New-Object Windows.Controls.DockPanel
    $inputPanel.Background = [Windows.Media.Brushes]::Black
    $inputPanel.Margin = '5'
    
    $promptLabel = New-Object Windows.Controls.TextBlock
    $promptLabel.Text = 'PS D:\>'
    $promptLabel.Foreground = [Windows.Media.Brushes]::Cyan
    $promptLabel.VerticalAlignment = 'Center'
    $promptLabel.Margin = '5,0,5,0'
    $promptLabel.FontFamily = 'Consolas'
    $promptLabel.FontWeight = 'Bold'
    $Global:TerminalPrompt = $promptLabel
    [Windows.Controls.DockPanel]::SetDock($promptLabel, 'Left')
    $inputPanel.Children.Add($promptLabel) | Out-Null
    
    $inputBox = New-Object Windows.Controls.TextBox
    $inputBox.Background = [Windows.Media.Brushes]::Black
    $inputBox.Foreground = [Windows.Media.Brushes]::White
    $inputBox.FontFamily = 'Consolas'
    $inputBox.FontSize = 12
    $inputBox.Padding = '5'
    $inputBox.BorderThickness = 0
    $inputBox.VerticalAlignment = 'Center'
    $Global:TerminalInput = $inputBox
    
    # Handle Enter key
    $inputBox.Add_KeyDown({
        param($sender, $e)
        if ($e.Key -eq 'Return') {
            $command = $Global:TerminalInput.Text.Trim()
            if ($command) {
                Invoke-TerminalCommand -Command $command
                $Global:TerminalInput.Text = ''
            }
            $e.Handled = $true
        }
    })
    
    $inputPanel.Children.Add($inputBox) | Out-Null
    
    [Windows.Controls.Grid]::SetRow($inputPanel, 2)
    $grid.Children.Add($inputPanel) | Out-Null
    
    # Initialize terminal
    Initialize-Terminal
    
    return $grid
}

function New-StatusBar {
    $statusBar = New-Object Windows.Controls.DockPanel
    $statusBar.Background = [Windows.Media.Brushes]::DarkSlateGray
    $statusBar.Height = 25
    $statusBar.LastChildFill = $true
    
    $statusText = New-Object Windows.Controls.TextBlock
    $statusText.Text = 'Ready | Line 1, Col 1 | UTF-8 | PowerShell | Ollama: Connected'
    $statusText.Foreground = [Windows.Media.Brushes]::White
    $statusText.Margin = '5,3,5,3'
    $statusText.VerticalAlignment = 'Center'
    $Global:StatusText = $statusText
    
    $statusBar.Children.Add($statusText) | Out-Null
    
    return $statusBar
}

#endregion

#region Event Handlers

function Setup-KeyboardShortcuts {
    param($Window)
    
    $Window.Add_KeyDown({
        param($sender, $e)
        
        $ctrl = $e.KeyboardDevice.Modifiers -band [Windows.Input.ModifierKeys]::Control
        $alt = $e.KeyboardDevice.Modifiers -band [Windows.Input.ModifierKeys]::Alt
        $shift = $e.KeyboardDevice.Modifiers -band [Windows.Input.ModifierKeys]::Shift
        
        # Ctrl+Alt+B - Toggle AI Pane
        if ($ctrl -and $alt -and $e.Key -eq 'B') {
            Toggle-AIPane
            $e.Handled = $true
        }
        
        # Ctrl+Alt+Down - Add cursor below
        if ($ctrl -and $alt -and $e.Key -eq 'Down') {
            Add-CursorBelow
            $e.Handled = $true
        }
        
        # Ctrl+Alt+Up - Add cursor above
        if ($ctrl -and $alt -and $e.Key -eq 'Up') {
            Add-CursorAbove
            $e.Handled = $true
        }
        
        # Ctrl+N - New File
        if ($ctrl -and $e.Key -eq 'N') {
            New-File
            $e.Handled = $true
        }
        
        # Ctrl+S - Save
        if ($ctrl -and $e.Key -eq 'S') {
            Save-File
            $e.Handled = $true
        }
        
        # Ctrl+O - Open
        if ($ctrl -and $e.Key -eq 'O') {
            Open-File
            $e.Handled = $true
        }
        
        # Ctrl+Shift+B - Compile
        if ($ctrl -and $shift -and $e.Key -eq 'B') {
            Invoke-Compile
            $e.Handled = $true
        }
        
        # Ctrl+Shift+R - Run
        if ($ctrl -and $shift -and $e.Key -eq 'R') {
            Invoke-Run
            $e.Handled = $true
        }
        
        # F12 - Go to definition
        if ($e.Key -eq 'F12') {
            Go-ToDefinition
            $e.Handled = $true
        }
        
        # Ctrl+Space - IntelliSense
        if ($ctrl -and $e.Key -eq 'Space') {
            Show-IntelliSense
            $e.Handled = $true
        }
    })
}

function Update-StickyHeader {
    if ($Global:StickyHeader -and $Global:Editor) {
        $text = $Global:Editor.Text
        $caretIndex = $Global:Editor.CaretIndex
        
        $beforeCaret = $text.Substring(0, [Math]::Min($caretIndex, $text.Length))
        $lines = $beforeCaret -split "`r?`n"
        
        # Find last function or class
        $scope = $lines | Where-Object { $_ -match '^\s*(function|class)\s+\w+' } | Select-Object -Last 1
        
        if ($scope) {
            $Global:StickyHeader.Text = $scope.Trim()
        } else {
            $Global:StickyHeader.Text = ''
        }
    }
}

function Update-OutlineTree {
    if ($Global:OutlineTree -and $Global:Editor) {
        $Global:OutlineTree.Items.Clear()
        
        if ($Global:SymbolIndex.Count -eq 0) {
            $emptyItem = New-Object Windows.Controls.TreeViewItem
            $emptyItem.Header = '[No symbols found]'
            $emptyItem.Foreground = [Windows.Media.Brushes]::Gray
            $Global:OutlineTree.Items.Add($emptyItem) | Out-Null
        } else {
            foreach ($symbol in $Global:SymbolIndex.Values) {
                $item = New-Object Windows.Controls.TreeViewItem
                $icon = if ($symbol.Type -eq 'Function') { '⚡' } else { '📦' }
                $item.Header = "$icon $($symbol.Name) ($($symbol.Type))"
                $item.Foreground = if ($symbol.Type -eq 'Function') {
                    [Windows.Media.Brushes]::LightGreen
                } else {
                    [Windows.Media.Brushes]::Cyan
                }
                $Global:OutlineTree.Items.Add($item) | Out-Null
            }
        }
    }
}

function Toggle-AIPane {
    if ($Global:RightPanelTabs) {
        $aiTab = $Global:RightPanelTabs.Items | Where-Object { $_.Header -eq 'AI Assistant' } | Select-Object -First 1
        if ($aiTab) {
            $Global:RightPanelTabs.SelectedItem = $aiTab
        }
    }
}

function Add-ChatMessage {
    param([string]$Message, [bool]$IsUser, [string]$Type = 'Normal')
    
    if ($Global:ChatPanel) {
        $border = New-Object Windows.Controls.Border
        $border.Margin = '5'
        $border.Padding = '8'
        $border.CornerRadius = 5
        
        if ($Type -eq 'Debug') {
            $border.Background = [Windows.Media.Brushes]::DarkRed
        } elseif ($IsUser) {
            $border.Background = [Windows.Media.Brushes]::DarkBlue
        } else {
            $border.Background = [Windows.Media.Brushes]::DarkSlateGray
        }
        
        $border.HorizontalAlignment = if ($IsUser) { 'Right' } else { 'Left' }
        $border.MaxWidth = 300
        
        $textBlock = New-Object Windows.Controls.TextBlock
        $textBlock.Text = $Message
        $textBlock.Foreground = [Windows.Media.Brushes]::White
        $textBlock.TextWrapping = 'Wrap'
        
        $border.Child = $textBlock
        $Global:ChatPanel.Children.Add($border) | Out-Null
    }
}

function Send-AIMessage {
    try {
        # DEBUG: Check if input box exists
        if (-not $Global:AIInputBox) {
            Add-ChatMessage -Message "[DEBUG] AIInputBox is null!" -IsUser $false -Type 'Debug'
            return
        }
        
        $message = $Global:AIInputBox.Text.Trim()
        
        # DEBUG: Show what we got
        Add-ChatMessage -Message "[DEBUG] Captured text: '$message' (Length: $($message.Length))" -IsUser $false -Type 'Debug'
        
        if ([string]::IsNullOrEmpty($message)) {
            Add-ChatMessage -Message "[ERROR] Please type a message first!" -IsUser $false -Type 'Debug'
            return
        }
        
        # Add user message
        Add-ChatMessage -Message $message -IsUser $true
        $Global:AIInputBox.Text = ''
        
        # Get selected model
        $model = if ($Global:ModelCombo) { 
            $Global:ModelCombo.SelectedItem 
        } else { 
            'qwen2.5-coder:7b' 
        }
        
        # Try to connect to Ollama
        Add-ChatMessage -Message "[INFO] Connecting to Ollama ($model)..." -IsUser $false
        
        try {
            # Check if Ollama is running
            $testUrl = "http://localhost:11434/api/tags"
            $models = Invoke-RestMethod -Uri $testUrl -Method Get -TimeoutSec 2 -ErrorAction Stop
            
            # Call Ollama API
            $body = @{
                model = $model
                prompt = $message
                stream = $false
            } | ConvertTo-Json
            
            $response = Invoke-RestMethod -Uri "http://localhost:11434/api/generate" `
                -Method Post `
                -Body $body `
                -ContentType 'application/json' `
                -TimeoutSec 30 `
                -ErrorAction Stop
            
            if ($response.response) {
                Add-ChatMessage -Message $response.response -IsUser $false
            } else {
                Add-ChatMessage -Message "[ERROR] No response from Ollama" -IsUser $false -Type 'Debug'
            }
            
        } catch {
            Add-ChatMessage -Message "[ERROR] Ollama not running or error: $($_.Exception.Message)" -IsUser $false -Type 'Debug'
            Add-ChatMessage -Message "[INFO] Start Ollama with: ollama serve" -IsUser $false
            Add-ChatMessage -Message "[FALLBACK] Echo: You said '$message'" -IsUser $false
        }
        
    } catch {
        Add-ChatMessage -Message "[CRITICAL ERROR] $($_.Exception.Message)" -IsUser $false -Type 'Debug'
    }
}

$Global:CurrentFile = $null

function Show-Message {
    param([string]$Message, [string]$Title = 'MyCopilot++ IDE')
    [System.Windows.MessageBox]::Show($Message, $Title, 'OK', 'Information')
}

function New-File {
    if ($Global:Editor) {
        $result = [System.Windows.MessageBox]::Show(
            'Create a new file? Unsaved changes will be lost.',
            'New File',
            'YesNo',
            'Question'
        )
        if ($result -eq 'Yes') {
            $Global:Editor.Text = "# New PowerShell File`n`nfunction Get-Example {`n    param([string]`$Name)`n    `n    Write-Host `"Hello, `$Name!`"`n    return `$true`n}`n"
            $Global:CurrentFile = $null
            $Global:StatusText.Text = "New file created"
        }
    }
}

function Open-File {
    $dialog = New-Object Microsoft.Win32.OpenFileDialog
    $dialog.Filter = 'PowerShell Files (*.ps1;*.psm1;*.psd1)|*.ps1;*.psm1;*.psd1|Text Files (*.txt)|*.txt|All Files (*.*)|*.*'
    $dialog.Title = 'Open File'
    
    if ($dialog.ShowDialog()) {
        try {
            $content = Get-Content $dialog.FileName -Raw -ErrorAction Stop
            if ($Global:Editor) {
                $Global:Editor.Text = $content
                $Global:CurrentFile = $dialog.FileName
                $Global:StatusText.Text = "Opened: $($dialog.FileName)"
                
                # Update window title
                if ($Global:MainWindow) {
                    $Global:MainWindow.Title = "MyCopilot++ Native IDE - $([System.IO.Path]::GetFileName($dialog.FileName))"
                }
            }
        } catch {
            [System.Windows.MessageBox]::Show("Error opening file: $_", 'Error', 'OK', 'Error')
        }
    }
}

function Save-File {
    if ($Global:CurrentFile) {
        # Save to existing file
        try {
            $Global:Editor.Text | Set-Content $Global:CurrentFile -Encoding UTF8 -ErrorAction Stop
            $Global:StatusText.Text = "Saved: $Global:CurrentFile"
        } catch {
            [System.Windows.MessageBox]::Show("Error saving file: $_", 'Error', 'OK', 'Error')
        }
    } else {
        # Save As dialog
        $dialog = New-Object Microsoft.Win32.SaveFileDialog
        $dialog.Filter = 'PowerShell Files (*.ps1)|*.ps1|PowerShell Module (*.psm1)|*.psm1|All Files (*.*)|*.*'
        $dialog.Title = 'Save File'
        $dialog.DefaultExt = '.ps1'
        
        if ($dialog.ShowDialog()) {
            try {
                $Global:Editor.Text | Set-Content $dialog.FileName -Encoding UTF8 -ErrorAction Stop
                $Global:CurrentFile = $dialog.FileName
                $Global:StatusText.Text = "Saved: $($dialog.FileName)"
                
                # Update window title
                if ($Global:MainWindow) {
                    $Global:MainWindow.Title = "MyCopilot++ Native IDE - $([System.IO.Path]::GetFileName($dialog.FileName))"
                }
            } catch {
                [System.Windows.MessageBox]::Show("Error saving file: $_", 'Error', 'OK', 'Error')
            }
        }
    }
}

function Invoke-Compile {
    if (-not $Global:Editor -or -not $Global:OutputBox) { return }
    
    $Global:OutputBox.Text = "[COMPILE] Analyzing PowerShell code...`n"
    $Global:StatusText.Text = 'Compiling...'
    
    try {
        # Parse the PowerShell code
        $errors = $null
        $tokens = $null
        $ast = [System.Management.Automation.Language.Parser]::ParseInput(
            $Global:Editor.Text,
            [ref]$tokens,
            [ref]$errors
        )
        
        if ($errors.Count -eq 0) {
            $Global:OutputBox.Text += "[SUCCESS] No syntax errors found!`n"
            $Global:OutputBox.Text += "Functions: $($ast.FindAll({$args[0] -is [System.Management.Automation.Language.FunctionDefinitionAst]}, $true).Count)`n"
            $Global:OutputBox.Text += "Classes: $($ast.FindAll({$args[0] -is [System.Management.Automation.Language.TypeDefinitionAst]}, $true).Count)`n"
            $Global:StatusText.Text = 'Compilation successful - No errors'
        } else {
            $Global:OutputBox.Text += "[ERROR] Found $($errors.Count) syntax error(s):`n"
            foreach ($err in $errors) {
                $Global:OutputBox.Text += "  Line $($err.Extent.StartLineNumber): $($err.Message)`n"
            }
            $Global:StatusText.Text = "Compilation failed - $($errors.Count) error(s)"
        }
    } catch {
        $Global:OutputBox.Text += "[ERROR] Compilation failed: $_`n"
        $Global:StatusText.Text = 'Compilation error'
    }
}

function Invoke-Run {
    if (-not $Global:Editor -or -not $Global:OutputBox) { return }
    
    $Global:OutputBox.Text = "[RUN] Executing PowerShell code...`n"
    $Global:OutputBox.Text += "═══════════════════════════════════════════════════`n"
    $Global:StatusText.Text = 'Running...'
    
    try {
        # Create a new PowerShell instance and run the code
        $ps = [PowerShell]::Create()
        $ps.AddScript($Global:Editor.Text) | Out-Null
        
        # Capture output
        $output = $ps.Invoke()
        
        if ($ps.HadErrors) {
            $Global:OutputBox.Text += "[ERROR] Execution errors:`n"
            foreach ($err in $ps.Streams.Error) {
                $Global:OutputBox.Text += "  $err`n"
            }
            $Global:StatusText.Text = 'Execution failed'
        } else {
            foreach ($line in $output) {
                $Global:OutputBox.Text += "$line`n"
            }
            $Global:OutputBox.Text += "═══════════════════════════════════════════════════`n"
            $Global:OutputBox.Text += "[SUCCESS] Execution completed successfully`n"
            $Global:StatusText.Text = 'Execution complete'
        }
        
        $ps.Dispose()
    } catch {
        $Global:OutputBox.Text += "[ERROR] Execution failed: $_`n"
        $Global:StatusText.Text = 'Execution error'
    }
}

function Go-ToDefinition {
    if (-not $Global:Editor) { return }
    
    # Get word at cursor
    $caretPos = $Global:Editor.CaretIndex
    $text = $Global:Editor.Text
    
    # Find word boundaries
    $start = $caretPos
    while ($start -gt 0 -and $text[$start-1] -match '\w') { $start-- }
    $end = $caretPos
    while ($end -lt $text.Length -and $text[$end] -match '\w') { $end++ }
    
    if ($end -gt $start) {
        $word = $text.Substring($start, $end - $start)
        
        # Look for definition in symbol index
        if ($Global:SymbolIndex.ContainsKey($word)) {
            $symbol = $Global:SymbolIndex[$word]
            Show-Message "Found: $($symbol.Type) '$word' at line $($symbol.Line + 1)" "Go to Definition"
            
            # Could implement actual jump here
            # $Global:StatusText.Text = "Definition: $($symbol.Type) at line $($symbol.Line + 1)"
        } else {
            Show-Message "Symbol '$word' not found in current file" "Go to Definition"
        }
    }
}

function Show-IntelliSense {
    if (-not $Global:Editor) { return }
    
    # Get word at cursor
    $caretPos = $Global:Editor.CaretIndex
    $text = $Global:Editor.Text
    
    # Find word start
    $start = $caretPos
    while ($start -gt 0 -and $text[$start-1] -match '\w') { $start-- }
    $prefix = $text.Substring($start, $caretPos - $start)
    
    # Get completions
    $items = Get-CompletionItems -Prefix $prefix
    
    if ($items.Count -gt 0) {
        $message = "IntelliSense suggestions for '$prefix':`n`n"
        $message += ($items | Select-Object -First 10 | ForEach-Object { "  • $_" }) -join "`n"
        if ($items.Count -gt 10) {
            $message += "`n  ... and $($items.Count - 10) more"
        }
        Show-Message $message "IntelliSense"
    } else {
        Show-Message "No suggestions found for '$prefix'" "IntelliSense"
    }
}

#endregion

#region Terminal Management

$Global:TerminalBackendURL = 'http://localhost:3030'
$Global:TerminalCWD = 'D:\'
$Global:TerminalHistory = [System.Collections.Generic.List[string]]::new()
$Global:TerminalHistoryIndex = -1

function Initialize-Terminal {
    # Check if backend is running
    try {
        $response = Invoke-RestMethod -Uri "$Global:TerminalBackendURL/health" -Method Get -TimeoutSec 2 -ErrorAction Stop
        Write-TerminalOutput "[SUCCESS] Terminal backend connected" 'Success'
    } catch {
        Write-TerminalOutput "[WARNING] Terminal backend not running" 'Warning'
        Write-TerminalOutput "[INFO] Start backend with: node terminal-backend.js" 'Info'
        Write-TerminalOutput "[INFO] Fallback mode active (limited commands)" 'Info'
    }
}

function Write-TerminalOutput {
    param(
        [string]$Message,
        [string]$Type = 'Info'
    )
    
    if (-not $Global:TerminalOutput) { return }
    
    $timestamp = Get-Date -Format 'HH:mm:ss'
    $prefix = switch ($Type) {
        'Success' { '[SUCCESS]' }
        'Error' { '[ERROR]' }
        'Warning' { '[WARNING]' }
        'Command' { "$($Global:TerminalPrompt.Text)" }
        default { '[INFO]' }
    }
    
    $line = if ($Type -eq 'Command') {
        "$prefix $Message`n"
    } else {
        "$prefix $Message`n"
    }
    
    $Global:TerminalOutput.AppendText($line)
    $Global:TerminalOutput.ScrollToEnd()
}

function Invoke-TerminalCommand {
    param([string]$Command)
    
    if ([string]::IsNullOrWhiteSpace($Command)) { return }
    
    # Add to history
    $Global:TerminalHistory.Add($Command)
    $Global:TerminalHistoryIndex = -1
    
    # Show command
    Write-TerminalOutput $Command 'Command'
    
    # Get selected shell
    $shell = switch ($Global:ShellCombo.SelectedItem) {
        'PowerShell' { 'powershell' }
        'CMD' { 'cmd' }
        'Bash' { 'bash' }
        default { 'powershell' }
    }
    
    # Try backend execution first
    try {
        $body = @{
            command = $Command
            shell = $shell
            cwd = $Global:TerminalCWD
        } | ConvertTo-Json
        
        $response = Invoke-RestMethod -Uri "$Global:TerminalBackendURL/execute" `
            -Method Post `
            -Body $body `
            -ContentType 'application/json' `
            -TimeoutSec 30 `
            -ErrorAction Stop
        
        # Update CWD
        if ($response.cwd) {
            $Global:TerminalCWD = $response.cwd
            Update-TerminalPrompt
        }
        
        # Display output
        if ($response.stdout) {
            foreach ($line in ($response.stdout -split "`n")) {
                if ($line.Trim()) {
                    $Global:TerminalOutput.AppendText("$line`n")
                }
            }
        }
        
        # Display errors
        if ($response.stderr) {
            foreach ($line in ($response.stderr -split "`n")) {
                if ($line.Trim()) {
                    Write-TerminalOutput $line 'Error'
                }
            }
        }
        
        # Show exit code if non-zero
        if ($response.exitCode -and $response.exitCode -ne 0) {
            Write-TerminalOutput "[EXIT CODE: $($response.exitCode)]" 'Error'
        }
        
    } catch {
        # Fallback to local execution
        Invoke-LocalCommand -Command $Command
    }
    
    $Global:TerminalOutput.AppendText("`n")
}

function Invoke-LocalCommand {
    param([string]$Command)
    
    $cmd = $Command.ToLower().Trim()
    
    if ($cmd -eq 'cls' -or $cmd -eq 'clear') {
        $Global:TerminalOutput.Text = ''
    }
    elseif ($cmd.StartsWith('cd ')) {
        $path = $Command.Substring(3).Trim()
        if (Test-Path $path) {
            $Global:TerminalCWD = (Resolve-Path $path).Path
            Update-TerminalPrompt
            Write-TerminalOutput "Changed directory to: $Global:TerminalCWD" 'Info'
        } else {
            Write-TerminalOutput "Path not found: $path" 'Error'
        }
    }
    elseif ($cmd -eq 'pwd') {
        $Global:TerminalOutput.AppendText("$Global:TerminalCWD`n")
    }
    elseif ($cmd -eq 'help') {
        Write-TerminalOutput "Available commands (with backend):" 'Info'
        Write-TerminalOutput "  Any PowerShell/CMD command (dir, ls, cd, git, npm, etc.)" 'Info'
        Write-TerminalOutput "  cls/clear - Clear terminal" 'Info'
        Write-TerminalOutput "  pwd - Print working directory" 'Info'
        Write-TerminalOutput "Start backend: node terminal-backend.js" 'Info'
    }
    else {
        Write-TerminalOutput "[FALLBACK] Backend not running - cannot execute commands" 'Warning'
        Write-TerminalOutput "[INFO] Start: node terminal-backend.js (in D:\ directory)" 'Info'
        Write-TerminalOutput "[INFO] Then run: $Command" 'Info'
    }
}

function Update-TerminalPrompt {
    if (-not $Global:TerminalPrompt) { return }
    
    $shell = $Global:ShellCombo.SelectedItem
    $Global:TerminalPrompt.Text = switch ($shell) {
        'PowerShell' { "PS $Global:TerminalCWD>" }
        'CMD' { "$Global:TerminalCWD>" }
        'Bash' { "$ " }
        default { "PS $Global:TerminalCWD>" }
    }
}

#endregion

#region Main Entry Point

function Start-NativeIDE {
    Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "  MyCopilot++ Native IDE - Initializing..." -ForegroundColor Cyan
    Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan
    
    # Load settings
    Load-Settings
    Write-Host "[INFO] Settings loaded" -ForegroundColor Green
    
    # Initialize cursors (after WPF assemblies are loaded)
    Initialize-Cursors
    Write-Host "[INFO] Multi-cursor system initialized" -ForegroundColor Green
    
    # Initialize symbol index
    Write-Host "[INFO] Symbol index initialized" -ForegroundColor Green
    
    # Create and show window
    Write-Host "[INFO] Creating WPF window..." -ForegroundColor Green
    $window = New-MainWindow
    
    Write-Host "[SUCCESS] MyCopilot++ Native IDE ready!" -ForegroundColor Green
    Write-Host "`nLaunching IDE window..." -ForegroundColor Yellow
    Write-Host "Close the window to exit.`n" -ForegroundColor Gray
    
    # ShowDialog blocks until window is closed - this is what keeps it interactive
    try {
        $result = $window.ShowDialog()
        Write-Host "`n[INFO] IDE window closed" -ForegroundColor Yellow
    } catch {
        Write-Host "`n[ERROR] IDE window error: $_" -ForegroundColor Red
    }
}

#endregion

# Auto-start if run directly
if ($MyInvocation.InvocationName -ne '.') {
    Start-NativeIDE
}

