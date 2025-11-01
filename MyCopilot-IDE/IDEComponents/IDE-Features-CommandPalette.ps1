#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Command Palette Implementation - Ported from VS Code

.DESCRIPTION
    The Command Palette (Ctrl+Shift+P in VS Code) allows quick access to all commands
    TypeScript original in VS Code: src/vs/workbench/contrib/quickopen/browser/commandsQuickAccess.ts
#>

class CommandPaletteItem {
    [string]$Id
    [string]$Label
    [string]$Category
    [string]$Description
    [string]$Keybinding
    [scriptblock]$Action
    [object]$Icon
    [int]$Priority = 0
    [string[]]$Tags
    
    CommandPaletteItem([string]$id, [string]$label, [scriptblock]$action) {
        $this.Id = $id
        $this.Label = $label
        $this.Action = $action
        $this.Tags = @()
    }
}

class CommandPalette {
    [System.Collections.Generic.List[CommandPaletteItem]]$Commands
    [hashtable]$CommandMap
    [System.Collections.Generic.List[string]]$RecentCommands
    
    CommandPalette() {
        $this.Commands = [System.Collections.Generic.List[CommandPaletteItem]]::new()
        $this.CommandMap = @{}
        $this.RecentCommands = [System.Collections.Generic.List[string]]::new()
        $this.RegisterDefaultCommands()
    }
    
    [void] RegisterCommand([CommandPaletteItem]$command) {
        $this.Commands.Add($command)
        $this.CommandMap[$command.Id] = $command
    }
    
    [void] RegisterDefaultCommands() {
        # File commands
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'file.new'
            Label = 'File: New File'
            Category = 'File'
            Keybinding = 'Ctrl+N'
            Action = { New-File }
            Tags = @('new', 'create', 'file')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'file.open'
            Label = 'File: Open File'
            Category = 'File'
            Keybinding = 'Ctrl+O'
            Action = { Open-File }
            Tags = @('open', 'load', 'file')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'file.save'
            Label = 'File: Save'
            Category = 'File'
            Keybinding = 'Ctrl+S'
            Action = { Save-File }
            Tags = @('save', 'write', 'file')
        })
        
        # Edit commands
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'edit.copy'
            Label = 'Edit: Copy'
            Category = 'Edit'
            Keybinding = 'Ctrl+C'
            Action = { Copy-Selection }
            Tags = @('copy', 'clipboard')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'edit.paste'
            Label = 'Edit: Paste'
            Category = 'Edit'
            Keybinding = 'Ctrl+V'
            Action = { Paste-Clipboard }
            Tags = @('paste', 'clipboard')
        })
        
        # View commands
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'view.toggleSidebar'
            Label = 'View: Toggle Sidebar'
            Category = 'View'
            Keybinding = 'Ctrl+B'
            Action = { Toggle-Sidebar }
            Tags = @('sidebar', 'panel', 'toggle')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'view.toggleTerminal'
            Label = 'View: Toggle Terminal'
            Category = 'View'
            Keybinding = 'Ctrl+`'
            Action = { Toggle-Terminal }
            Tags = @('terminal', 'console', 'shell')
        })
        
        # Run commands
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'run.build'
            Label = 'Run: Build/Compile'
            Category = 'Run'
            Keybinding = 'Ctrl+Shift+B'
            Action = { Invoke-Compile }
            Tags = @('build', 'compile', 'check')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'run.execute'
            Label = 'Run: Execute'
            Category = 'Run'
            Keybinding = 'Ctrl+Shift+R'
            Action = { Invoke-Run }
            Tags = @('run', 'execute', 'start')
        })
        
        # Navigation commands
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'nav.goToDefinition'
            Label = 'Go to Definition'
            Category = 'Navigation'
            Keybinding = 'F12'
            Action = { Go-ToDefinition }
            Tags = @('definition', 'goto', 'navigate')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'nav.findReferences'
            Label = 'Find All References'
            Category = 'Navigation'
            Keybinding = 'Shift+F12'
            Action = { Find-References }
            Tags = @('references', 'find', 'usage')
        })
        
        # AI commands
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'ai.toggle'
            Label = 'AI: Toggle Assistant'
            Category = 'AI'
            Keybinding = 'Ctrl+Alt+B'
            Action = { Toggle-AIPane }
            Tags = @('ai', 'assistant', 'copilot')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'ai.explain'
            Label = 'AI: Explain Selected Code'
            Category = 'AI'
            Action = { AI-ExplainCode }
            Tags = @('ai', 'explain', 'help')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'ai.generate'
            Label = 'AI: Generate Code'
            Category = 'AI'
            Keybinding = 'Ctrl+K Ctrl+G'
            Action = { AI-GenerateCode }
            Tags = @('ai', 'generate', 'create')
        })
        
        # Editor commands
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'editor.addCursorAbove'
            Label = 'Add Cursor Above'
            Category = 'Editor'
            Keybinding = 'Ctrl+Alt+Up'
            Action = { Add-CursorAbove }
            Tags = @('cursor', 'multi', 'above')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'editor.addCursorBelow'
            Label = 'Add Cursor Below'
            Category = 'Editor'
            Keybinding = 'Ctrl+Alt+Down'
            Action = { Add-CursorBelow }
            Tags = @('cursor', 'multi', 'below')
        })
        
        $this.RegisterCommand([CommandPaletteItem]@{
            Id = 'editor.selectNextOccurrence'
            Label = 'Select Next Occurrence'
            Category = 'Editor'
            Keybinding = 'Ctrl+D'
            Action = { Select-NextOccurrence }
            Tags = @('select', 'find', 'multi')
        })
    }
    
    [CommandPaletteItem[]] Search([string]$query) {
        $results = [System.Collections.Generic.List[CommandPaletteItem]]::new()
        
        if ([string]::IsNullOrWhiteSpace($query)) {
            # Show recent commands first, then all commands
            foreach ($recentId in $this.RecentCommands) {
                if ($this.CommandMap.ContainsKey($recentId)) {
                    $results.Add($this.CommandMap[$recentId])
                }
            }
            
            foreach ($cmd in $this.Commands) {
                if (-not $this.RecentCommands.Contains($cmd.Id)) {
                    $results.Add($cmd)
                }
            }
        } else {
            # Fuzzy search
            $queryLower = $query.ToLower()
            
            foreach ($cmd in $this.Commands) {
                $score = 0
                
                # Exact match
                if ($cmd.Label.ToLower() -eq $queryLower) {
                    $score = 1000
                }
                # Starts with
                elseif ($cmd.Label.ToLower().StartsWith($queryLower)) {
                    $score = 500
                }
                # Contains
                elseif ($cmd.Label.ToLower().Contains($queryLower)) {
                    $score = 250
                }
                # Tag match
                elseif ($cmd.Tags | Where-Object { $_.ToLower().Contains($queryLower) }) {
                    $score = 100
                }
                # Fuzzy match (characters in order)
                else {
                    $labelLower = $cmd.Label.ToLower()
                    $j = 0
                    for ($i = 0; $i -lt $queryLower.Length -and $j -lt $labelLower.Length; $i++) {
                        $j = $labelLower.IndexOf($queryLower[$i], $j)
                        if ($j -ge 0) {
                            $score += 10
                            $j++
                        } else {
                            $score = 0
                            break
                        }
                    }
                }
                
                if ($score -gt 0) {
                    $cmd.Priority = $score
                    $results.Add($cmd)
                }
            }
            
            # Sort by score
            $sortedResults = $results | Sort-Object -Property Priority -Descending
            return $sortedResults
        }
        
        return $results.ToArray()
    }
    
    [void] Execute([string]$commandId) {
        if ($this.CommandMap.ContainsKey($commandId)) {
            $command = $this.CommandMap[$commandId]
            
            # Add to recent
            $this.RecentCommands.Remove($commandId)
            $this.RecentCommands.Insert(0, $commandId)
            if ($this.RecentCommands.Count > 10) {
                $this.RecentCommands.RemoveAt(10)
            }
            
            # Execute
            try {
                & $command.Action
            } catch {
                Write-Error "Failed to execute command $commandId : $_"
            }
        }
    }
}

# GUI Component for Command Palette
function Show-CommandPalette {
    param([CommandPalette]$Palette)
    
    # Create popup window
    $window = New-Object Windows.Window
    $window.Title = 'Command Palette'
    $window.Width = 600
    $window.Height = 400
    $window.WindowStartupLocation = 'CenterOwner'
    $window.WindowStyle = 'None'
    $window.AllowsTransparency = $true
    $window.Background = [Windows.Media.Brushes]::Transparent
    
    $border = New-Object Windows.Controls.Border
    $border.Background = [Windows.Media.Brushes]::Black
    $border.BorderBrush = [Windows.Media.Brushes]::Cyan
    $border.BorderThickness = 2
    $border.CornerRadius = 5
    
    $grid = New-Object Windows.Controls.Grid
    
    $row0 = New-Object Windows.Controls.RowDefinition
    $row0.Height = 40
    $row1 = New-Object Windows.Controls.RowDefinition
    $row1.Height = '*'
    
    $grid.RowDefinitions.Add($row0)
    $grid.RowDefinitions.Add($row1)
    
    # Search box
    $searchBox = New-Object Windows.Controls.TextBox
    $searchBox.Background = [Windows.Media.Brushes]::Black
    $searchBox.Foreground = [Windows.Media.Brushes]::White
    $searchBox.FontSize = 16
    $searchBox.Padding = '10'
    $searchBox.BorderThickness = 0
    [Windows.Controls.Grid]::SetRow($searchBox, 0)
    $grid.Children.Add($searchBox) | Out-Null
    
    # Results list
    $listBox = New-Object Windows.Controls.ListBox
    $listBox.Background = [Windows.Media.Brushes]::Black
    $listBox.Foreground = [Windows.Media.Brushes]::White
    $listBox.FontSize = 12
    $listBox.BorderThickness = 0
    [Windows.Controls.Grid]::SetRow($listBox, 1)
    $grid.Children.Add($listBox) | Out-Null
    
    # Update results on text change
    $searchBox.Add_TextChanged({
        $query = $searchBox.Text
        $results = $Palette.Search($query)
        
        $listBox.Items.Clear()
        foreach ($cmd in $results | Select-Object -First 20) {
            $item = New-Object Windows.Controls.ListBoxItem
            $item.Tag = $cmd.Id
            
            $stack = New-Object Windows.Controls.StackPanel
            $stack.Orientation = 'Horizontal'
            
            $label = New-Object Windows.Controls.TextBlock
            $label.Text = $cmd.Label
            $label.Foreground = [Windows.Media.Brushes]::White
            $stack.Children.Add($label) | Out-Null
            
            if ($cmd.Keybinding) {
                $key = New-Object Windows.Controls.TextBlock
                $key.Text = " ($($cmd.Keybinding))"
                $key.Foreground = [Windows.Media.Brushes]::Gray
                $key.Margin = '10,0,0,0'
                $stack.Children.Add($key) | Out-Null
            }
            
            $item.Content = $stack
            $listBox.Items.Add($item) | Out-Null
        }
        
        if ($listBox.Items.Count -gt 0) {
            $listBox.SelectedIndex = 0
        }
    })
    
    # Handle Enter key
    $searchBox.Add_KeyDown({
        param($sender, $e)
        if ($e.Key -eq 'Return' -and $listBox.SelectedItem) {
            $commandId = $listBox.SelectedItem.Tag
            $Palette.Execute($commandId)
            $window.Close()
        }
        elseif ($e.Key -eq 'Escape') {
            $window.Close()
        }
        elseif ($e.Key -eq 'Down') {
            if ($listBox.SelectedIndex -lt $listBox.Items.Count - 1) {
                $listBox.SelectedIndex++
            }
            $e.Handled = $true
        }
        elseif ($e.Key -eq 'Up') {
            if ($listBox.SelectedIndex -gt 0) {
                $listBox.SelectedIndex--
            }
            $e.Handled = $true
        }
    })
    
    # Show all commands initially
    $searchBox.RaiseEvent((New-Object Windows.Controls.TextChangedEventArgs([Windows.Controls.TextBox]::TextChangedEvent, 'UndoAction')))
    
    $border.Child = $grid
    $window.Content = $border
    
    $searchBox.Focus()
    $window.ShowDialog() | Out-Null
}

# Export
function New-CommandPalette {
    return [CommandPalette]::new()
}

# Functions are automatically available when dot-sourced

