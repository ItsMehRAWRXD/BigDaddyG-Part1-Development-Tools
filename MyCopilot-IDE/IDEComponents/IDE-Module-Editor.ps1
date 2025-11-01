#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Editor Module - Hot-swappable editor implementations

.DESCRIPTION
    Multiple editor backends that can be swapped:
    1. WPF TextBox (simple, fast)
    2. WPF RichTextBox (syntax highlighting)
    3. AvalonEdit (advanced features)
    4. Custom Canvas (full control)
#>

# Load core architecture
. "$PSScriptRoot\IDE-Core-Architecture.ps1"

# ============================================================================
# WPF TEXTBOX EDITOR (Simple, Fast)
# ============================================================================

class WPFTextBoxEditor : IEditor {
    [object]$Control
    [hashtable]$Options
    
    WPFTextBoxEditor() {
        $this.Control = New-Object Windows.Controls.TextBox
        $this.Control.AcceptsReturn = $true
        $this.Control.AcceptsTab = $true
        $this.Control.FontFamily = 'Consolas'
        $this.Control.FontSize = 14
        $this.Control.Background = [Windows.Media.Brushes]::Black
        $this.Control.Foreground = [Windows.Media.Brushes]::White
        $this.Control.VerticalScrollBarVisibility = 'Auto'
        $this.Control.HorizontalScrollBarVisibility = 'Auto'
        
        $this.Options = @{
            TabSize = 4
            WordWrap = $false
            LineNumbers = $true
        }
    }
    
    [void] SetText([string]$text) {
        $this.Control.Text = $text
    }
    
    [string] GetText() {
        return $this.Control.Text
    }
    
    [void] SetSelection([int]$start, [int]$length) {
        $this.Control.SelectionStart = $start
        $this.Control.SelectionLength = $length
    }
    
    [object] GetSelection() {
        return @{
            Start = $this.Control.SelectionStart
            Length = $this.Control.SelectionLength
            Text = $this.Control.SelectedText
        }
    }
    
    [void] InsertText([string]$text) {
        $start = $this.Control.SelectionStart
        $this.Control.Text = $this.Control.Text.Insert($start, $text)
        $this.Control.SelectionStart = $start + $text.Length
    }
    
    [void] Focus() {
        $this.Control.Focus()
    }
}

# ============================================================================
# RICHTEXTBOX EDITOR (Syntax Highlighting)
# ============================================================================

class WPFRichTextBoxEditor : IEditor {
    [object]$Control
    [hashtable]$SyntaxRules
    [System.Windows.Threading.DispatcherTimer]$HighlightTimer
    
    WPFRichTextBoxEditor() {
        $this.Control = New-Object Windows.Controls.RichTextBox
        $this.Control.AcceptsReturn = $true
        $this.Control.AcceptsTab = $true
        $this.Control.FontFamily = New-Object Windows.Media.FontFamily('Consolas')
        $this.Control.FontSize = 14
        $this.Control.Background = [Windows.Media.Brushes]::Black
        $this.Control.Foreground = [Windows.Media.Brushes]::White
        $this.Control.VerticalScrollBarVisibility = 'Auto'
        $this.Control.HorizontalScrollBarVisibility = 'Auto'
        
        $this.InitializeSyntaxRules()
        $this.SetupHighlightTimer()
    }
    
    [void] InitializeSyntaxRules() {
        $this.SyntaxRules = @{
            Keywords = @{
                Pattern = '\b(function|param|if|else|foreach|for|while|return|class|enum)\b'
                Color = [Windows.Media.Brushes]::Cyan
            }
            Strings = @{
                Pattern = '([''"])(?:(?=(\\?))\2.)*?\1'
                Color = [Windows.Media.Brushes]::Orange
            }
            Comments = @{
                Pattern = '#.*$'
                Color = [Windows.Media.Brushes]::Green
            }
            Variables = @{
                Pattern = '\$\w+'
                Color = [Windows.Media.Brushes]::LightBlue
            }
            Numbers = @{
                Pattern = '\b\d+(\.\d+)?\b'
                Color = [Windows.Media.Brushes]::Yellow
            }
        }
    }
    
    [void] SetupHighlightTimer() {
        $this.HighlightTimer = New-Object System.Windows.Threading.DispatcherTimer
        $this.HighlightTimer.Interval = [TimeSpan]::FromMilliseconds(500)
        $this.HighlightTimer.Add_Tick({
            $this.ApplySyntaxHighlighting()
        }.GetNewClosure())
    }
    
    [void] ApplySyntaxHighlighting() {
        # Get current text
        $range = New-Object Windows.Documents.TextRange(
            $this.Control.Document.ContentStart,
            $this.Control.Document.ContentEnd
        )
        
        $text = $range.Text
        
        # Reset formatting
        $range.ApplyPropertyValue(
            [Windows.Documents.TextElement]::ForegroundProperty,
            [Windows.Media.Brushes]::White
        )
        
        # Apply syntax rules
        foreach ($ruleName in $this.SyntaxRules.Keys) {
            $rule = $this.SyntaxRules[$ruleName]
            $regex = [regex]$rule.Pattern
            
            foreach ($match in $regex.Matches($text)) {
                $start = $this.Control.Document.ContentStart.GetPositionAtOffset($match.Index + 2)
                $end = $this.Control.Document.ContentStart.GetPositionAtOffset($match.Index + $match.Length + 2)
                
                if ($start -and $end) {
                    $matchRange = New-Object Windows.Documents.TextRange($start, $end)
                    $matchRange.ApplyPropertyValue(
                        [Windows.Documents.TextElement]::ForegroundProperty,
                        $rule.Color
                    )
                }
            }
        }
    }
    
    [void] SetText([string]$text) {
        $this.Control.Document.Blocks.Clear()
        $paragraph = New-Object Windows.Documents.Paragraph
        $paragraph.Inlines.Add($text)
        $this.Control.Document.Blocks.Add($paragraph)
        $this.ApplySyntaxHighlighting()
    }
    
    [string] GetText() {
        $range = New-Object Windows.Documents.TextRange(
            $this.Control.Document.ContentStart,
            $this.Control.Document.ContentEnd
        )
        return $range.Text
    }
    
    [void] SetSelection([int]$start, [int]$length) {
        $startPos = $this.Control.Document.ContentStart.GetPositionAtOffset($start)
        $endPos = $startPos.GetPositionAtOffset($length)
        $this.Control.Selection.Select($startPos, $endPos)
    }
    
    [object] GetSelection() {
        return @{
            Start = $this.Control.Selection.Start.GetOffsetToPosition($this.Control.Document.ContentStart)
            Length = $this.Control.Selection.Text.Length
            Text = $this.Control.Selection.Text
        }
    }
    
    [void] InsertText([string]$text) {
        $this.Control.Selection.Text = $text
        $this.ApplySyntaxHighlighting()
    }
    
    [void] Focus() {
        $this.Control.Focus()
    }
}

# ============================================================================
# EDITOR SERVICE (Manages editor instances)
# ============================================================================

class EditorService {
    [hashtable]$Editors
    [string]$ActiveEditorType
    [object]$Services  # Using [object] to avoid parse-time dependency
    
    EditorService([object]$services) {
        $this.Services = $services
        $this.Editors = @{}
        $this.ActiveEditorType = 'richtextbox'  # default
    }
    
    [IEditor] CreateEditor([string]$type) {
        $typeLower = $type.ToLower()
        
        if ($typeLower -eq 'textbox') {
            return [WPFTextBoxEditor]::new()
        }
        elseif ($typeLower -eq 'richtextbox') {
            return [WPFRichTextBoxEditor]::new()
        }
        else {
            return [WPFTextBoxEditor]::new()
        }
    }
    
    [IEditor] GetEditor([string]$id) {
        if ($this.Editors.ContainsKey($id)) {
            return $this.Editors[$id]
        }
        
        $editor = $this.CreateEditor($this.ActiveEditorType)
        $this.Editors[$id] = $editor
        return $editor
    }
    
    [void] SetActiveType([string]$type) {
        $this.ActiveEditorType = $type
    }
    
    [void] CloseEditor([string]$id) {
        if ($this.Editors.ContainsKey($id)) {
            $this.Editors.Remove($id)
        }
    }
}

function New-EditorService {
    param([object]$services)  # Using [object] to avoid parse-time dependency
    return [EditorService]::new($services)
}

# Function is automatically available when dot-sourced

